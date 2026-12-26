'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Check,
  Eye,
  FileText,
  Package,
  ShoppingCart,
  Sparkles,
  X,
} from 'lucide-react';
import { useCart } from './CartProvider';
import type { ProductCardItem } from './ProductCard';

const BUNDLE_STORAGE_KEY = 'kg_bundle_selection';

export function BundleBuilder({
  products,
}: {
  products: ProductCardItem[];
}) {
  const { items: cartItems, addManyToCart, openDrawer } = useCart();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [adding, setAdding] = useState(false);
  const [addedDone, setAddedDone] = useState(false);
  const [inlineCtaVisible, setInlineCtaVisible] = useState(false);
  const inlineCtaRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const el = inlineCtaRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInlineCtaVisible(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hydrated, selectedIds.length]);

  // Restore saved bundle selection from localStorage (so navigating away keeps user's bundle)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(BUNDLE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const validSet = new Set(products.map((p) => p.id));
          setSelectedIds(
            parsed.filter((id): id is string => typeof id === 'string' && validSet.has(id))
          );
        }
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, [products]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(BUNDLE_STORAGE_KEY, JSON.stringify(selectedIds));
    } catch {
      // Ignore storage errors
    }
  }, [selectedIds, hydrated]);

  const cartIdSet = useMemo(
    () => new Set(cartItems.map((ci) => ci.product.id)),
    [cartItems]
  );

  const selectedProducts = useMemo(() => {
    const byId = new Map(products.map((p) => [p.id, p]));
    return selectedIds
      .map((id) => byId.get(id))
      .filter((p): p is ProductCardItem => Boolean(p));
  }, [products, selectedIds]);

  const subtotal = useMemo(
    () => selectedProducts.reduce((sum, p) => sum + (p.price || 0), 0),
    [selectedProducts]
  );

  const totalSavings = useMemo(
    () =>
      selectedProducts.reduce(
        (sum, p) => sum + (p.mrp > p.price ? p.mrp - p.price : 0),
        0
      ),
    [selectedProducts]
  );

  function toggleProduct(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleAddBundle(e: React.MouseEvent<HTMLButtonElement>) {
    if (selectedProducts.length === 0 || adding) return;
    setAdding(true);
    const triggerEl = e.currentTarget;

    try {
      const toAdd = selectedProducts.filter((p) => !cartIdSet.has(p.id));
      if (toAdd.length > 0) {
        await addManyToCart(toAdd, triggerEl);
      }
      setAddedDone(true);
      openDrawer();
      setTimeout(() => setAddedDone(false), 1600);
    } finally {
      setAdding(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-start lg:gap-7">
      {/* Left: Choose Your Books */}
      <div className="space-y-4 lg:col-span-8">
        <div>
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-plum sm:text-3xl">
            Choose your books
          </h2>
        </div>

        {products.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border-soft bg-surface p-8 text-center">
            <p className="font-display text-lg font-bold text-plum">
              No packs available yet
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            {products.map((item) => {
              const isSelected = selectedIds.includes(item.id);
              const fmt = item.formatLabel || 'Printable PDF';
              const href = item.slug ? `/products/${item.slug}` : item.href || '#';

              return (
                <div
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => toggleProduct(item.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleProduct(item.id);
                    }
                  }}
                  aria-pressed={isSelected}
                  className={`group flex cursor-pointer flex-col overflow-hidden rounded-2xl border bg-surface p-2 transition-all active:scale-[0.98] sm:p-2.5 ${
                    isSelected
                      ? 'border-brand-red ring-2 ring-brand-red/15 shadow-sm'
                      : 'border-border-soft hover:border-plum/25 hover:shadow-xs'
                  }`}
                >
                  {/* 16:9 Cover Image */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-surface-muted">
                    <Image
                      src={item.imageUrl}
                      alt={item.title}
                      fill
                      sizes="(max-width: 640px) 46vw, 240px"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />

                    {/* Selection Circle */}
                    <span
                      aria-hidden="true"
                      className={`absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full border transition-all ${
                        isSelected
                          ? 'border-brand-red bg-brand-red text-white shadow-xs'
                          : 'border-plum/35 bg-white/90 text-transparent'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                    </span>

                    {/* Quick View Link */}
                    <Link
                      href={href}
                      onClick={(e) => e.stopPropagation()}
                      aria-label={`View ${item.title}`}
                      className="absolute right-2 bottom-2 flex h-7 w-7 items-center justify-center rounded-full border border-border-soft bg-white/95 text-plum shadow-2xs transition-transform hover:scale-110 hover:text-brand-red"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  {/* Card Info */}
                  <div className="flex flex-1 flex-col justify-between pt-2.5 pb-1 px-0.5">
                    <div>
                      <h3 className="line-clamp-1 font-display text-sm font-bold text-plum sm:text-[15px]">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 line-clamp-1 text-[11px] font-medium text-ink-muted">
                        {fmt} • Ages {item.ageGroup || '2–5'}
                      </p>
                    </div>

                    <div className="mt-2 flex flex-wrap items-baseline gap-1.5">
                      <span className="font-display text-base font-extrabold text-brand-red sm:text-lg">
                        ₹{item.price}
                      </span>
                      {item.mrp > item.price && (
                        <>
                          <span className="text-xs font-semibold text-ink-muted line-through">
                            ₹{item.mrp}
                          </span>
                          <span className="rounded-full bg-[#8B1A1A] px-2 py-0.5 text-[10px] font-bold text-white">
                            Save ₹{item.mrp - item.price}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Right: Your Bundle Summary (Sticky on desktop) */}
      <aside className="space-y-4 lg:sticky lg:top-24 lg:col-span-4">
        <div className="rounded-3xl border border-border-soft bg-surface p-5 shadow-[var(--shadow-nav)]">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-display text-xl font-extrabold text-plum">
              Your bundle
            </h2>
            <div className="flex items-center gap-2">
              {selectedProducts.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedIds([])}
                  className="text-xs font-bold text-ink-muted underline-offset-2 hover:text-brand-red hover:underline"
                >
                  Clear
                </button>
              )}
              <span className="rounded-full bg-[#FBE0DF] px-2.5 py-0.5 text-xs font-bold text-[#9C2B27]">
                {selectedProducts.length}{' '}
                {selectedProducts.length === 1 ? 'book' : 'books'}
              </span>
            </div>
          </div>

          {selectedProducts.length === 0 ? (
            <p className="rounded-2xl bg-surface-muted/70 px-3.5 py-5 text-center text-xs font-semibold text-ink-muted">
              Tap any pack on the left to build your custom bundle!
            </p>
          ) : (
            <ul className="max-h-72 divide-y divide-border-soft overflow-y-auto pr-1">
              {selectedProducts.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-2.5 py-2.5 first:pt-1 last:pb-1"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="relative h-10 w-12 shrink-0 overflow-hidden rounded-lg bg-surface-muted">
                      <Image
                        src={item.imageUrl}
                        alt={item.title}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-plum sm:text-sm">
                        {item.title}
                      </p>
                      <p className="text-[11px] font-medium text-ink-muted">
                        {item.formatLabel || 'Printable PDF'}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-sm font-extrabold text-plum">
                      ₹{item.price}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleProduct(item.id)}
                      aria-label={`Remove ${item.title}`}
                      className="flex h-6 w-6 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-surface-muted hover:text-brand-red"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* Subtotal */}
          <div className="mt-3 border-t border-border-soft pt-3">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-display text-base font-bold text-plum">
                Subtotal
              </span>
              <div className="flex items-baseline gap-2">
                {totalSavings > 0 && (
                  <span className="rounded-full bg-[#8B1A1A] px-2.5 py-0.5 text-[11px] font-bold text-white">
                    Save ₹{totalSavings}
                  </span>
                )}
                <span className="font-display text-2xl font-extrabold text-plum">
                  ₹{subtotal}
                </span>
              </div>
            </div>
            <p className="mt-0.5 text-[11px] font-medium text-ink-muted">
              Instant digital download • Zero shipping fees on PDFs
            </p>
          </div>

          {/* CTA Button */}
          <button
            ref={inlineCtaRef}
            type="button"
            disabled={selectedProducts.length === 0 || adding}
            onClick={handleAddBundle}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-red px-5 py-3 text-sm font-bold text-white shadow-xs transition-all hover:bg-brand-red-hover active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {addedDone ? (
              <>
                <Check className="h-4 w-4" />
                <span>Added bundle to cart!</span>
              </>
            ) : (
              <>
                <ShoppingCart className="h-4 w-4" />
                <span>
                  {adding ? 'Adding...' : 'Add bundle to cart'}
                </span>
              </>
            )}
          </button>

          <div className="mt-3.5 space-y-1.5 text-xs font-semibold text-ink-muted">
            <p className="flex items-center gap-2">
              <FileText className="h-3.5 w-3.5 shrink-0 text-plum/70" />
              <span>PDF available right after payment</span>
            </p>
            <p className="flex items-center gap-2">
              <Package className="h-3.5 w-3.5 shrink-0 text-plum/70" />
              <span>Print only the pages you need</span>
            </p>
          </div>
        </div>

        {/* Complete Bundle Promo Card */}
        <div className="flex items-center gap-3.5 rounded-3xl border border-[#F2D2CF] bg-[#FFF5F4] p-4 shadow-2xs">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-brand-red shadow-2xs">
            <Sparkles className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <h3 className="font-display text-base font-extrabold text-plum">
              Want all {products.length > 0 ? products.length : 'our'} packs?
            </h3>
            <p className="mt-0.5 text-xs font-medium leading-snug text-ink-muted">
              Browse all printable activity packs and curated collections.
            </p>
            <Link
              href="/collections/all"
              className="mt-1.5 inline-block text-xs font-bold text-plum underline underline-offset-2 hover:text-brand-red"
            >
              View all packs →
            </Link>
          </div>
        </div>
      </aside>

      {/* Mobile Floating Glassy Pill Bundle Bar (auto-hides when inline CTA is visible) */}
      {hydrated && selectedProducts.length > 0 && (
        <div
          aria-hidden={inlineCtaVisible}
          className={`fixed inset-x-3 bottom-[5.4rem] z-40 mx-auto flex max-w-md items-center justify-between gap-2.5 rounded-full border border-white/75 bg-white/95 py-1.5 pr-1.5 pl-2.5 shadow-[0_12px_36px_rgba(82,10,56,0.2)] ring-1 ring-plum/5 backdrop-blur-sm transition-all duration-300 lg:hidden ${
            inlineCtaVisible
              ? 'pointer-events-none translate-y-6 opacity-0'
              : 'translate-y-0 opacity-100'
          }`}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            {/* Overlapping Mini Stacked Thumbnails */}
            <div className="flex shrink-0 -space-x-2.5">
              {selectedProducts.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  className="relative h-8 w-8 overflow-hidden rounded-full border-2 border-white bg-surface-muted shadow-2xs"
                >
                  <Image
                    src={item.imageUrl}
                    alt={item.title}
                    fill
                    sizes="32px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>

            <div className="min-w-0">
              <p className="truncate font-display text-sm font-extrabold leading-tight text-plum">
                {selectedProducts.length}{' '}
                {selectedProducts.length === 1 ? 'book' : 'books'} • ₹{subtotal}
              </p>
              {totalSavings > 0 ? (
                <p className="truncate text-[11px] font-bold leading-tight text-emerald-700">
                  Saving ₹{totalSavings}
                </p>
              ) : (
                <p className="truncate text-[11px] font-medium leading-tight text-ink-muted">
                  Ready to add
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={adding}
            onClick={handleAddBundle}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-brand-red px-4 py-2.5 text-xs font-bold text-white shadow-[0_4px_14px_rgba(225,29,29,0.35)] transition-transform active:scale-95 disabled:opacity-60"
          >
            {addedDone ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Added!</span>
              </>
            ) : (
              <>
                <ShoppingCart className="h-3.5 w-3.5" />
                <span>{adding ? 'Adding...' : 'Add bundle'}</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
