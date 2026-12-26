'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { ShoppingCart } from 'lucide-react';
import { CartDrawer } from './CartDrawer';
import type { ProductCardItem } from './ProductCard';

export interface CartItem {
  quantity: number;
  product: ProductCardItem;
}

interface FlyingCartIcon {
  id: number;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  active: boolean;
}

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  totalPrice: number;
  totalSavings: number;
  loading: boolean;
  justLanded: boolean;
  isOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addToCart: (
    product: ProductCardItem,
    sourceEl?: HTMLElement | null,
    quantity?: number
  ) => Promise<void>;
  addManyToCart: (
    products: ProductCardItem[],
    sourceEl?: HTMLElement | null
  ) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const VISITOR_STORAGE_KEY = 'kg_visitor_id';
const CART_CACHE_KEY = 'kg_cart_cache';
const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

function getOrCreateVisitorId(): string {
  if (typeof window === 'undefined') return '';
  let id = localStorage.getItem(VISITOR_STORAGE_KEY);
  if (!id || id.length < 8) {
    id = `kg_${crypto.randomUUID().replace(/-/g, '')}`;
    localStorage.setItem(VISITOR_STORAGE_KEY, id);
  }
  return id;
}

function findVisibleCartTarget(): DOMRect | null {
  const targets = document.querySelectorAll('[data-cart-target="true"]');
  for (const el of targets) {
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return rect;
    }
  }
  return null;
}

function computeTotals(items: CartItem[]) {
  let totalCount = 0;
  let totalPrice = 0;
  let totalMrp = 0;

  for (const item of items) {
    const qty = Math.max(1, item.quantity);
    const price = item.product.price ?? 0;
    const mrp =
      item.product.mrp && item.product.mrp > price ? item.product.mrp : price;
    totalCount += qty;
    totalPrice += price * qty;
    totalMrp += mrp * qty;
  }

  return {
    totalCount,
    totalPrice,
    totalSavings: Math.max(0, totalMrp - totalPrice),
  };
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [flyingIcons, setFlyingIcons] = useState<FlyingCartIcon[]>([]);
  const [justLanded, setJustLanded] = useState(false);

  useEffect(() => {
    const hadVisitor = Boolean(localStorage.getItem(VISITOR_STORAGE_KEY));
    let hasCachedItems = false;

    try {
      const cached = localStorage.getItem(CART_CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed.items)) {
          setItems(parsed.items);
          hasCachedItems = parsed.items.length > 0;
        }
      }
    } catch {
      // ignore invalid cache
    }

    const visitorId = getOrCreateVisitorId();
    if (!visitorId || (!hadVisitor && !hasCachedItems)) {
      setLoading(false);
      return;
    }

    fetch(`${API_BASE}/cart`, {
      headers: { 'x-visitor-id': visitorId },
      cache: 'no-store',
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.success && Array.isArray(data.items)) {
          setItems(data.items);
          localStorage.setItem(
            CART_CACHE_KEY,
            JSON.stringify({ items: data.items })
          );
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const spawnFlyingCart = useCallback((sourceEl?: HTMLElement | null) => {
    if (!sourceEl) return;
    const startRect = sourceEl.getBoundingClientRect();
    const targetRect = findVisibleCartTarget();
    if (!targetRect) return;

    const id = Date.now() + Math.random();
    const startX = startRect.left + startRect.width / 2;
    const startY = startRect.top + startRect.height / 2;
    const endX = targetRect.left + targetRect.width / 2;
    const endY = targetRect.top + targetRect.height / 2;

    setFlyingIcons((prev) => [
      ...prev,
      { id, startX, startY, endX, endY, active: false },
    ]);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setFlyingIcons((prev) =>
          prev.map((item) => (item.id === id ? { ...item, active: true } : item))
        );
      });
    });

    setTimeout(() => {
      setFlyingIcons((prev) => prev.filter((item) => item.id !== id));
      setJustLanded(true);
      setTimeout(() => setJustLanded(false), 380);
    }, 620);
  }, []);

  const persistLocal = useCallback((nextItems: CartItem[]) => {
    setItems(nextItems);
    localStorage.setItem(CART_CACHE_KEY, JSON.stringify({ items: nextItems }));
  }, []);

  const addToCart = useCallback(
    async (
      product: ProductCardItem,
      sourceEl?: HTMLElement | null,
      quantity = 1
    ) => {
      spawnFlyingCart(sourceEl);

      const qty = Math.max(1, quantity);
      const existing = items.find((i) => i.product.id === product.id);
      const nextItems = existing
        ? items.map((i) =>
            i.product.id === product.id
              ? { ...i, quantity: Math.min(99, i.quantity + qty) }
              : i
          )
        : [{ quantity: qty, product }, ...items];

      persistLocal(nextItems);

      const visitorId = getOrCreateVisitorId();
      if (!visitorId) return;

      try {
        const res = await fetch(`${API_BASE}/cart/add`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-visitor-id': visitorId,
          },
          body: JSON.stringify({ productId: product.id, quantity: qty }),
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.items)) persistLocal(data.items);
        }
      } catch {
        // keep optimistic state
      }
    },
    [items, persistLocal, spawnFlyingCart]
  );

  const addManyToCart = useCallback(
    async (products: ProductCardItem[], sourceEl?: HTMLElement | null) => {
      if (!products || products.length === 0) return;
      spawnFlyingCart(sourceEl);

      setItems((prev) => {
        const next = [...prev];
        for (const product of products) {
          const idx = next.findIndex((i) => i.product.id === product.id);
          if (idx >= 0) {
            next[idx] = {
              ...next[idx],
              quantity: Math.min(99, next[idx].quantity + 1),
            };
          } else {
            next.unshift({ quantity: 1, product });
          }
        }
        try {
          localStorage.setItem(CART_CACHE_KEY, JSON.stringify({ items: next }));
        } catch {
          // ignore
        }
        return next;
      });

      const visitorId = getOrCreateVisitorId();
      if (!visitorId) return;

      let latestItems: CartItem[] | null = null;
      for (const product of products) {
        try {
          const res = await fetch(`${API_BASE}/cart/add`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-visitor-id': visitorId,
            },
            body: JSON.stringify({ productId: product.id, quantity: 1 }),
          });
          if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data.items)) {
              latestItems = data.items;
            }
          }
        } catch {
          // continue remaining items
        }
      }

      if (latestItems) {
        persistLocal(latestItems);
      }
    },
    [persistLocal, spawnFlyingCart]
  );

  const updateQuantity = useCallback(
    async (productId: string, quantity: number) => {
      const nextItems =
        quantity <= 0
          ? items.filter((i) => i.product.id !== productId)
          : items.map((i) =>
              i.product.id === productId
                ? { ...i, quantity: Math.min(99, quantity) }
                : i
            );

      persistLocal(nextItems);

      const visitorId = getOrCreateVisitorId();
      if (!visitorId) return;

      try {
        const res = await fetch(`${API_BASE}/cart/item`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'x-visitor-id': visitorId,
          },
          body: JSON.stringify({ productId, quantity }),
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.items)) persistLocal(data.items);
        }
      } catch {
        // keep optimistic state
      }
    },
    [items, persistLocal]
  );

  const removeFromCart = useCallback(
    async (productId: string) => {
      const nextItems = items.filter((i) => i.product.id !== productId);
      persistLocal(nextItems);

      const visitorId = getOrCreateVisitorId();
      if (!visitorId) return;

      try {
        const res = await fetch(
          `${API_BASE}/cart/item/${encodeURIComponent(productId)}`,
          {
            method: 'DELETE',
            headers: { 'x-visitor-id': visitorId },
          }
        );
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.items)) persistLocal(data.items);
        }
      } catch {
        // keep optimistic state
      }
    },
    [items, persistLocal]
  );

  const clearCart = useCallback(() => {
    persistLocal([]);
  }, [persistLocal]);

  const totals = useMemo(() => computeTotals(items), [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount: totals.totalCount,
        totalPrice: totals.totalPrice,
        totalSavings: totals.totalSavings,
        loading,
        justLanded,
        isOpen,
        openDrawer: () => setIsOpen(true),
        closeDrawer: () => setIsOpen(false),
        addToCart,
        addManyToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
      <CartDrawer />

      {/* Flying Cart Icons Overlay */}
      {flyingIcons.length > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[100] overflow-hidden"
        >
          {flyingIcons.map((icon) => {
            const dx = icon.endX - icon.startX;
            const dy = icon.endY - icon.startY;
            return (
              <div
                key={icon.id}
                style={{
                  left: icon.startX,
                  top: icon.startY,
                  transform: icon.active
                    ? `translate3d(${dx}px, ${dy}px, 0) scale(0.55)`
                    : 'translate3d(-50%, -50%, 0) scale(1.3)',
                  opacity: icon.active ? 0.25 : 1,
                  transition:
                    'transform 600ms cubic-bezier(0.22, 1, 0.36, 1), opacity 600ms ease-in',
                }}
                className="fixed -translate-x-1/2 -translate-y-1/2 rounded-full bg-white p-1.5 shadow-md"
              >
                <ShoppingCart className="h-5 w-5 text-brand-red" />
              </div>
            );
          })}
        </div>
      )}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used inside CartProvider');
  }
  return ctx;
}
