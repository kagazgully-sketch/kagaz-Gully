'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Minus, Plus, ShoppingCart } from 'lucide-react';
import { useCart } from './CartProvider';
import type { ProductCardItem } from './ProductCard';

export function ProductDetailActions({ product }: { product: ProductCardItem }) {
  const { addToCart, openDrawer } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const inlineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const el = inlineRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        // Show sticky bar only once the inline buttons scroll above the top navbar
        const scrolledPast =
          !entry.isIntersecting && entry.boundingClientRect.bottom < 70;
        setShowStickyBar(scrolledPast);
      },
      { threshold: 0 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  async function handleAddToCart(e: React.MouseEvent<HTMLButtonElement>) {
    await addToCart(product, e.currentTarget, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  }

  async function handleBuyNow(e: React.MouseEvent<HTMLButtonElement>) {
    await addToCart(product, e.currentTarget, quantity);
    openDrawer();
  }

  const hasDiscount = product.mrp > product.price;

  return (
    <>
      <div
        ref={inlineRef}
        className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3"
      >
        {/* Quantity Selector */}
        <div className="flex items-center justify-start gap-2.5">
          <span className="text-xs font-bold text-ink-muted sm:hidden">
            Qty
          </span>
          <div className="inline-flex h-8 items-center rounded-xl border border-border-soft bg-surface px-0.5 shadow-2xs sm:h-11 sm:px-1">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="flex h-6 w-6 items-center justify-center rounded-lg text-plum transition-colors hover:bg-surface-muted disabled:opacity-40 sm:h-8 sm:w-8"
              disabled={quantity <= 1}
            >
              <Minus className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            </button>
            <span className="min-w-[22px] text-center text-xs font-extrabold text-plum sm:min-w-[28px] sm:text-sm">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(20, q + 1))}
              aria-label="Increase quantity"
              className="flex h-6 w-6 items-center justify-center rounded-lg text-plum transition-colors hover:bg-surface-muted sm:h-8 sm:w-8"
            >
              <Plus className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            </button>
          </div>
        </div>

        {/* Add to Cart + Buy Now */}
        <div className="grid flex-1 grid-cols-2 gap-2 sm:gap-3">
          <button
            type="button"
            onClick={handleAddToCart}
            className="inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-plum/30 bg-surface px-3 text-xs font-bold text-plum transition-colors hover:bg-surface-muted sm:h-11 sm:px-4 sm:text-sm"
          >
            {added ? (
              <>
                <Check className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>Added!</span>
              </>
            ) : (
              <>
                <ShoppingCart className="h-4 w-4 shrink-0" />
                <span>Add to cart</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleBuyNow}
            className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-xl bg-brand-red px-4 text-xs font-bold text-white shadow-xs transition-colors hover:bg-brand-red-hover sm:h-11 sm:px-5 sm:text-sm"
          >
            Buy now
          </button>
        </div>
      </div>

      {/* Mobile Sticky Bottom Bar (Floating glassy bar above bottom dock on scroll) */}
      {mounted && (
        <div
          suppressHydrationWarning
          aria-hidden={!showStickyBar}
          className={`fixed inset-x-3 bottom-[5.4rem] z-50 mx-auto max-w-md rounded-2xl border border-white/65 bg-white/95 px-3.5 py-2 shadow-[0_10px_30px_rgba(82,10,56,0.18)] ring-1 ring-plum/5 backdrop-blur-xl transition-all duration-300 lg:hidden ${
            showStickyBar
              ? 'translate-y-0 opacity-100'
              : 'pointer-events-none translate-y-6 opacity-0'
          }`}
        >
          <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
            <div className="shrink-0">
              <p className="font-display text-lg font-extrabold leading-tight text-plum">
                ₹{product.price}
              </p>
              {hasDiscount && (
                <p className="text-[11px] font-semibold leading-tight text-ink-muted line-through">
                  ₹{product.mrp}
                </p>
              )}
            </div>

            <div className="flex flex-1 items-center justify-end gap-2">
              <button
                type="button"
                onClick={handleAddToCart}
                className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-plum/30 bg-surface px-3 text-xs font-bold text-plum transition-colors hover:bg-surface-muted sm:text-sm"
              >
                {added ? (
                  <>
                    <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>Added!</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart className="h-3.5 w-3.5 shrink-0" />
                    <span>Add to cart</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                className="inline-flex h-10 flex-1 items-center justify-center whitespace-nowrap rounded-xl bg-brand-red px-4 text-xs font-bold text-white shadow-xs transition-colors hover:bg-brand-red-hover sm:text-sm"
              >
                Buy now
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
