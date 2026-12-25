'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { Heart } from 'lucide-react';
import type { ProductCardItem } from './ProductCard';

interface FlyingHeart {
  id: number;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  active: boolean;
}

interface WishlistContextValue {
  productIds: string[];
  products: ProductCardItem[];
  count: number;
  loading: boolean;
  justLanded: boolean;
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (
    product: ProductCardItem,
    sourceEl?: HTMLElement | null
  ) => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

const VISITOR_STORAGE_KEY = 'kg_visitor_id';
const CACHE_STORAGE_KEY = 'kg_wishlist_cache';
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

function findVisibleWishlistTarget(): DOMRect | null {
  const targets = document.querySelectorAll('[data-wishlist-target="true"]');
  for (const el of targets) {
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return rect;
    }
  }
  return null;
}

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [productIds, setProductIds] = useState<string[]>([]);
  const [products, setProducts] = useState<ProductCardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [flyingHearts, setFlyingHearts] = useState<FlyingHeart[]>([]);
  const [justLanded, setJustLanded] = useState(false);

  useEffect(() => {
    const hadVisitor = Boolean(localStorage.getItem(VISITOR_STORAGE_KEY));
    let hasCachedProducts = false;

    try {
      const cached = localStorage.getItem(CACHE_STORAGE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed.products)) {
          setProducts(parsed.products);
          setProductIds(parsed.products.map((p: ProductCardItem) => p.id));
          hasCachedProducts = parsed.products.length > 0;
        }
      }
    } catch {
      // ignore invalid cache
    }

    const visitorId = getOrCreateVisitorId();
    if (!visitorId || (!hadVisitor && !hasCachedProducts)) {
      setLoading(false);
      return;
    }

    fetch(`${API_BASE}/wishlist`, {
      headers: { 'x-visitor-id': visitorId },
      cache: 'no-store',
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.success && Array.isArray(data.products)) {
          setProducts(data.products);
          setProductIds(data.productIds || []);
          localStorage.setItem(
            CACHE_STORAGE_KEY,
            JSON.stringify({ products: data.products })
          );
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const spawnFlyingHeart = useCallback((sourceEl?: HTMLElement | null) => {
    if (!sourceEl) return;
    const startRect = sourceEl.getBoundingClientRect();
    const targetRect = findVisibleWishlistTarget();
    if (!targetRect) return;

    const id = Date.now() + Math.random();
    const startX = startRect.left + startRect.width / 2;
    const startY = startRect.top + startRect.height / 2;
    const endX = targetRect.left + targetRect.width / 2;
    const endY = targetRect.top + targetRect.height / 2;

    setFlyingHearts((prev) => [
      ...prev,
      { id, startX, startY, endX, endY, active: false },
    ]);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setFlyingHearts((prev) =>
          prev.map((h) => (h.id === id ? { ...h, active: true } : h))
        );
      });
    });

    setTimeout(() => {
      setFlyingHearts((prev) => prev.filter((h) => h.id !== id));
      setJustLanded(true);
      setTimeout(() => setJustLanded(false), 380);
    }, 620);
  }, []);

  const isWishlisted = useCallback(
    (productId: string) => productIds.includes(productId),
    [productIds]
  );

  const toggleWishlist = useCallback(
    async (product: ProductCardItem, sourceEl?: HTMLElement | null) => {
      const currentlyIn = productIds.includes(product.id);
      if (!currentlyIn) {
        spawnFlyingHeart(sourceEl);
      }

      const nextProducts = currentlyIn
        ? products.filter((p) => p.id !== product.id)
        : [product, ...products.filter((p) => p.id !== product.id)];
      const nextIds = nextProducts.map((p) => p.id);

      setProducts(nextProducts);
      setProductIds(nextIds);
      localStorage.setItem(
        CACHE_STORAGE_KEY,
        JSON.stringify({ products: nextProducts })
      );

      const visitorId = getOrCreateVisitorId();
      if (!visitorId) return;

      try {
        await fetch(`${API_BASE}/wishlist/toggle`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-visitor-id': visitorId,
          },
          body: JSON.stringify({ productId: product.id }),
        });
      } catch {
        // Keep optimistic local state if offline
      }
    },
    [productIds, products, spawnFlyingHeart]
  );

  return (
    <WishlistContext.Provider
      value={{
        productIds,
        products,
        count: productIds.length,
        loading,
        justLanded,
        isWishlisted,
        toggleWishlist,
      }}
    >
      {children}

      {/* Flying Hearts Overlay */}
      {flyingHearts.length > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[100] overflow-hidden"
        >
          {flyingHearts.map((heart) => {
            const dx = heart.endX - heart.startX;
            const dy = heart.endY - heart.startY;
            return (
              <div
                key={heart.id}
                style={{
                  left: heart.startX,
                  top: heart.startY,
                  transform: heart.active
                    ? `translate3d(${dx}px, ${dy}px, 0) scale(0.55)`
                    : 'translate3d(-50%, -50%, 0) scale(1.35)',
                  opacity: heart.active ? 0.25 : 1,
                  transition:
                    'transform 600ms cubic-bezier(0.22, 1, 0.36, 1), opacity 600ms ease-in',
                }}
                className="fixed -translate-x-1/2 -translate-y-1/2 drop-shadow-md"
              >
                <Heart className="h-7 w-7 fill-brand-red text-brand-red" />
              </div>
            );
          })}
        </div>
      )}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error('useWishlist must be used inside WishlistProvider');
  }
  return ctx;
}
