'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Loader2, Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { useCart } from '@/components/CartProvider';

export default function CartPage() {
  const {
    items,
    totalCount,
    totalPrice,
    totalSavings,
    loading,
    updateQuantity,
    removeFromCart,
  } = useCart();

  return (
    <section className="mx-auto max-w-6xl py-6 sm:py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-plum sm:text-4xl">
            Your Cart {totalCount > 0 ? `(${totalCount})` : ''}
          </h1>
          <p className="mt-1 text-sm font-semibold text-ink-muted sm:text-base">
            Review your printable activity packs before checkout.
          </p>
        </div>

        <Link
          href="/"
          className="text-sm font-bold text-plum underline underline-offset-4 hover:text-brand-red"
        >
          Continue shopping
        </Link>
      </div>

      {loading && items.length === 0 ? (
        <div className="flex items-center gap-2 py-12 text-sm font-semibold text-ink-muted">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Loading your cart...</span>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-3xl border border-border-soft bg-surface p-12 text-center shadow-[var(--shadow-nav)]">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-surface-muted text-brand-red">
            <ShoppingCart className="h-6 w-6" />
          </div>
          <h2 className="font-display text-xl font-bold text-plum">
            Your cart is empty
          </h2>
          <p className="mt-1 text-sm font-semibold text-ink-muted">
            Tap the cart icon on any pack to add it here.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex rounded-xl bg-brand-red px-6 py-2.5 text-sm font-bold text-white hover:bg-brand-red-hover"
          >
            Explore packs
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          {/* Items List */}
          <div className="space-y-4 lg:col-span-8">
            {items.map(({ product, quantity }) => {
              const lineTotal = product.price * quantity;
              return (
                <div
                  key={product.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border-soft bg-surface p-4 shadow-xs"
                >
                  <div className="flex items-center gap-4">
                    <Link
                      href={product.href}
                      className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl border border-border-soft bg-surface-muted"
                    >
                      <Image
                        src={product.imageUrl}
                        alt={product.title}
                        fill
                        sizes="112px"
                        className="object-cover"
                      />
                    </Link>

                    <div>
                      <Link href={product.href}>
                        <h2 className="font-display text-lg font-bold text-plum hover:text-brand-red">
                          {product.title}
                        </h2>
                      </Link>
                      <div className="mt-1 flex items-baseline gap-2">
                        <span className="text-base font-extrabold text-brand-red">
                          ₹{product.price}
                        </span>
                        {product.mrp > product.price && (
                          <span className="text-xs font-semibold text-ink-muted line-through">
                            ₹{product.mrp}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex items-center rounded-xl border border-border-soft bg-surface-muted">
                      <button
                        type="button"
                        onClick={() => updateQuantity(product.id, quantity - 1)}
                        aria-label="Decrease quantity"
                        className="p-2 text-plum hover:text-brand-red"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-7 text-center text-sm font-extrabold text-plum">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(product.id, quantity + 1)}
                        aria-label="Increase quantity"
                        className="p-2 text-plum hover:text-brand-red"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <span className="min-w-16 text-right text-base font-extrabold text-plum">
                      ₹{lineTotal}
                    </span>

                    <button
                      type="button"
                      onClick={() => removeFromCart(product.id)}
                      aria-label={`Remove ${product.title}`}
                      className="rounded-lg bg-brand-red/10 p-2 text-brand-red hover:bg-brand-red/20"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Summary */}
          <div className="space-y-4 rounded-3xl border border-border-soft bg-surface p-6 shadow-[var(--shadow-nav)] lg:col-span-4">
            <h2 className="font-display text-xl font-bold text-plum">
              Order Summary
            </h2>

            <div className="space-y-2 border-b border-border-soft pb-4 text-sm font-semibold">
              <div className="flex justify-between text-ink-muted">
                <span>Items ({totalCount})</span>
                <span>₹{totalPrice + totalSavings}</span>
              </div>
              {totalSavings > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Total Savings</span>
                  <span>−₹{totalSavings}</span>
                </div>
              )}
            </div>

            <div className="flex items-baseline justify-between">
              <span className="text-base font-bold text-plum">Total</span>
              <span className="text-2xl font-extrabold text-brand-red">
                ₹{totalPrice}
              </span>
            </div>

            <button
              type="button"
              className="w-full rounded-xl bg-brand-red py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-red-hover"
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
