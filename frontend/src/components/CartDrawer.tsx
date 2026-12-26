'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Download,
  Gift,
  Heart,
  Lock,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { useCart } from './CartProvider';
import { CheckoutModal } from './CheckoutModal';
import type { ProductCardItem } from './ProductCard';
import { useWishlist } from './WishlistProvider';

interface ActiveCoupon {
  id: string;
  code: string;
  title: string;
  discountType: 'percent' | 'flat';
  discountValue: number;
  minOrderAmount: number;
  isActive: boolean;
  expiresAt: string;
}

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export function CartDrawer() {
  const {
    items,
    totalCount,
    totalPrice,
    totalSavings,
    isOpen,
    closeDrawer,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();

  const [upsells, setUpsells] = useState<ProductCardItem[]>([]);
  const upsellTrackRef = useRef<HTMLDivElement>(null);

  const [couponOpen, setCouponOpen] = useState(false);
  const [activeCoupons, setActiveCoupons] = useState<ActiveCoupon[]>([]);
  const [couponsLoading, setCouponsLoading] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountAmount: number;
  } | null>(null);
  const [couponError, setCouponError] = useState('');
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  useEffect(() => {
    if (!isOpen && !couponOpen) return;

    if (isOpen && upsells.length === 0) {
      fetch('/api/products')
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (Array.isArray(data?.products)) {
            setUpsells(data.products);
          }
        })
        .catch(() => {});
    }

    if (activeCoupons.length === 0) {
      setCouponsLoading(true);
      fetch('/api/coupons/active')
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (Array.isArray(data?.coupons)) {
            setActiveCoupons(data.coupons);
          }
        })
        .catch(() => {})
        .finally(() => setCouponsLoading(false));
    }
  }, [isOpen, couponOpen, upsells.length, activeCoupons.length]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && isOpen) closeDrawer();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeDrawer]);

  const filteredUpsells = useMemo(() => {
    const inCart = new Set(items.map((i) => i.product.id));
    return upsells.filter((p) => !inCart.has(p.id));
  }, [upsells, items]);

  function scrollUpsells(dir: -1 | 1) {
    upsellTrackRef.current?.scrollBy({
      left: dir * 245,
      behavior: 'smooth',
    });
  }

  async function applyCouponCode(code: string) {
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) return;
    setCouponError('');

    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: trimmed, subtotal: totalPrice }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCouponError(data.message || 'Could not apply coupon.');
        return;
      }

      setAppliedCoupon({
        code: data.coupon.code,
        discountAmount: data.discountAmount || 0,
      });
      setCouponOpen(false);
    } catch {
      setCouponError('Failed to validate coupon.');
    }
  }

  // Re-validate applied coupon if subtotal changes to 0
  useEffect(() => {
    if (totalPrice <= 0 && appliedCoupon) {
      setAppliedCoupon(null);
    }
  }, [totalPrice, appliedCoupon]);

  if (!isOpen) return null;

  const couponDiscount = appliedCoupon
    ? Math.min(totalPrice, appliedCoupon.discountAmount)
    : 0;
  const finalTotal = Math.max(0, totalPrice - couponDiscount);
  const combinedSavings = totalSavings + couponDiscount;

  return (
    <div className="fixed inset-0 z-[90] flex justify-end p-[6px] sm:p-2 md:p-0">
      {/* Backdrop */}
      <div
        data-scroll-lock="true"
        aria-hidden="true"
        onClick={closeDrawer}
        className="fixed inset-0 touch-none overscroll-none bg-[#c3100c]/35 backdrop-blur-xs transition-opacity md:bg-plum/40"
      />

      {/* Drawer Panel (framed inside the rounded mobile red shell) */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Your cart"
        className="relative z-10 flex h-full w-full max-w-[440px] flex-col overflow-hidden rounded-[26px] border border-white/70 bg-surface shadow-[0_14px_40px_rgba(61,6,41,0.3)] md:rounded-none md:rounded-l-3xl md:border-0 md:shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border-soft px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-red/10 text-brand-red">
              <ShoppingBag className="h-4 w-4" />
            </span>
            <h2 className="font-display text-xl font-bold text-plum">
              Your cart
            </h2>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-red/15 px-1.5 text-xs font-extrabold text-brand-red">
              {totalCount}
            </span>
          </div>

          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close cart drawer"
            className="rounded-full p-1.5 text-plum hover:bg-surface-muted hover:text-brand-red"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-2.5 overflow-y-auto px-4 py-2.5">
          {/* Promo Banner */}
          <Link
            href="/bundles"
            onClick={closeDrawer}
            className="flex items-center justify-between gap-2.5 rounded-xl border border-amber-200/80 bg-amber-50/90 px-3 py-2 transition-colors hover:bg-amber-100/70"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-brand-red shadow-xs">
                <Gift className="h-4 w-4" />
              </span>
              <div className="leading-tight">
                <p className="text-xs font-extrabold text-plum">
                  Build your own bundle
                </p>
                <p className="text-[11px] font-semibold text-ink-muted">
                  Pick more packs for your child.
                </p>
              </div>
            </div>
            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-plum" />
          </Link>

          {/* Cart Items */}
          {items.length === 0 ? (
            <div className="rounded-2xl border border-border-soft bg-surface-muted px-5 py-10 text-center">
              <p className="font-display text-lg font-bold text-plum">
                Your cart is empty
              </p>
              <p className="mt-1 text-xs font-semibold text-ink-muted">
                Add activity packs to see them here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border-soft">
              {items.map(({ product, quantity }) => {
                const lineTotal = product.price * quantity;
                const lineMrp = product.mrp * quantity;
                const isPdf = (product.formatLabel || 'Printable PDF')
                  .toLowerCase()
                  .includes('pdf');

                return (
                  <div key={product.id} className="flex gap-3.5 py-3.5">
                    <Link
                      href={product.href}
                      onClick={closeDrawer}
                      className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-border-soft bg-surface-muted"
                    >
                      <Image
                        src={product.imageUrl}
                        alt={product.title}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </Link>

                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link
                            href={product.href}
                            onClick={closeDrawer}
                            className="font-display text-sm font-bold text-plum hover:text-brand-red line-clamp-1"
                          >
                            {product.title}
                          </Link>

                          <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] font-bold">
                            <span
                              className={`rounded-md px-2 py-0.5 ${
                                isPdf
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-brand-red/10 text-brand-red'
                              }`}
                            >
                              {product.formatLabel || 'Printable PDF'}
                            </span>
                            <span className="text-ink-muted">
                              Ages {product.ageGroup || '2–5'}
                            </span>
                          </div>

                          {isPdf && (
                            <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-ink-muted">
                              <Download className="h-3 w-3 text-brand-red" />
                              <span>Download after payment</span>
                            </p>
                          )}
                        </div>

                        <div className="text-right">
                          <p className="text-sm font-extrabold text-plum">
                            ₹{lineTotal}
                          </p>
                          {product.mrp > product.price && (
                            <p className="text-[11px] font-semibold text-ink-muted line-through">
                              ₹{lineMrp}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <div className="flex items-center rounded-lg border border-border-soft bg-surface">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(product.id, quantity - 1)
                            }
                            aria-label="Decrease quantity"
                            className="px-2 py-1 text-plum hover:text-brand-red"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-6 text-center text-xs font-extrabold text-plum">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(product.id, quantity + 1)
                            }
                            aria-label="Increase quantity"
                            className="px-2 py-1 text-plum hover:text-brand-red"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => {
                              if (!isWishlisted(product.id)) {
                                toggleWishlist(product);
                              }
                              removeFromCart(product.id);
                            }}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-plum underline underline-offset-2 hover:text-brand-red"
                          >
                            <Heart className="h-3 w-3" />
                            <span>Save for later</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => removeFromCart(product.id)}
                            aria-label={`Remove ${product.title}`}
                            className="text-ink-muted hover:text-brand-red"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Pinned "You might also like" Compact Strip (Always visible above footer) */}
        {filteredUpsells.length > 0 && (
          <div className="shrink-0 border-t border-border-soft bg-brand-red/5 px-4 py-2.5">
            <div className="mb-1.5 flex items-center justify-between">
              <p className="font-display text-xs font-bold text-plum">
                You might also like
              </p>
              {filteredUpsells.length > 1 && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => scrollUpsells(-1)}
                    aria-label="Scroll recommendations left"
                    className="flex h-5 w-5 items-center justify-center rounded-md border border-border-soft bg-surface text-plum hover:text-brand-red"
                  >
                    <ChevronLeft className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollUpsells(1)}
                    aria-label="Scroll recommendations right"
                    className="flex h-5 w-5 items-center justify-center rounded-md border border-border-soft bg-surface text-plum hover:text-brand-red"
                  >
                    <ChevronRight className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>

            <div
              ref={upsellTrackRef}
              className="flex snap-x snap-mandatory gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {filteredUpsells.map((item) => (
                <div
                  key={item.id}
                  className="flex w-[225px] shrink-0 snap-start items-center justify-between gap-2 rounded-xl bg-surface p-1.5 shadow-2xs"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <Link
                      href={item.href}
                      onClick={closeDrawer}
                      className="relative h-9 w-11 shrink-0 overflow-hidden rounded-lg bg-surface-muted"
                    >
                      <Image
                        src={item.imageUrl}
                        alt={item.title}
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    </Link>
                    <div className="min-w-0">
                      <Link
                        href={item.href}
                        onClick={closeDrawer}
                        className="block truncate text-[11px] font-bold text-plum hover:text-brand-red"
                      >
                        {item.title}
                      </Link>
                      <p className="truncate text-[10px] font-extrabold text-brand-red">
                        ₹{item.price}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => addToCart(item, e.currentTarget)}
                    className="shrink-0 rounded-full border border-plum/30 px-2 py-0.5 text-[10px] font-bold text-plum transition-colors hover:border-brand-red hover:bg-brand-red hover:text-white"
                  >
                    + Add
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Sticky Footer (Coupons open right here!) */}
        <div className="shrink-0 space-y-2.5 border-t border-border-soft bg-surface px-4 py-3 sm:px-5 sm:py-3.5">
          {couponOpen && (
            <div className="max-h-36 space-y-1.5 overflow-y-auto rounded-xl border border-brand-red/20 bg-surface-muted p-2.5">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-extrabold uppercase tracking-wide text-plum">
                  Available Coupons ({activeCoupons.length})
                </p>
                <button
                  type="button"
                  onClick={() => setCouponOpen(false)}
                  className="text-[11px] font-bold text-ink-muted hover:text-brand-red"
                >
                  Close
                </button>
              </div>

              {couponError && (
                <p className="text-[11px] font-bold text-brand-red">
                  {couponError}
                </p>
              )}

              {couponsLoading && activeCoupons.length === 0 ? (
                <p className="text-[11px] font-semibold text-ink-muted">
                  Loading...
                </p>
              ) : activeCoupons.length === 0 ? (
                <p className="text-[11px] font-semibold text-ink-muted">
                  No coupons available.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {activeCoupons.map((c) => {
                    const isExpired =
                      Boolean(c.expiresAt) &&
                      new Date(c.expiresAt).getTime() <= Date.now();
                    const needsMore =
                      c.minOrderAmount > 0 && totalPrice < c.minOrderAmount
                        ? c.minOrderAmount - totalPrice
                        : 0;
                    const eligible = c.isActive && !isExpired && needsMore === 0;

                    let statusLabel = 'Apply';
                    if (!c.isActive) statusLabel = 'Inactive';
                    else if (isExpired) statusLabel = 'Expired';
                    else if (needsMore > 0) statusLabel = `+₹${needsMore}`;

                    return (
                      <button
                        key={c.id}
                        type="button"
                        disabled={!eligible}
                        onClick={() => applyCouponCode(c.code)}
                        className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left transition-colors ${
                          eligible
                            ? 'border-dashed border-brand-red/50 bg-surface hover:bg-brand-red/5'
                            : 'cursor-not-allowed border-border-soft bg-surface/60 opacity-60'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-extrabold text-plum">
                            {c.code}{' '}
                            <span className="text-brand-red">
                              (
                              {c.discountType === 'percent'
                                ? `${c.discountValue}%`
                                : `₹${c.discountValue}`}
                              )
                            </span>
                            {c.minOrderAmount > 0 && (
                              <span className="ml-1.5 text-[10px] font-semibold text-ink-muted">
                                • Min ₹{c.minOrderAmount}
                              </span>
                            )}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-extrabold ${
                            eligible
                              ? 'bg-brand-red text-white'
                              : 'bg-surface-muted text-ink-muted'
                          }`}
                        >
                          {statusLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          <div className="flex items-start justify-between gap-3">
            <div>
              {appliedCoupon ? (
                <div className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">
                  <Tag className="h-3.5 w-3.5" />
                  <span>
                    {appliedCoupon.code} (-₹{couponDiscount})
                  </span>
                  <button
                    type="button"
                    onClick={() => setAppliedCoupon(null)}
                    aria-label="Remove coupon"
                    className="ml-1 text-emerald-900 hover:text-brand-red"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setCouponError('');
                    setCouponOpen((prev) => !prev);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-plum hover:text-brand-red"
                >
                  <Tag className="h-3.5 w-3.5 text-brand-red" />
                  <span>{couponOpen ? 'Hide coupons' : 'Apply coupon'}</span>
                  <ChevronRight
                    className={`h-3.5 w-3.5 transition-transform ${
                      couponOpen ? 'rotate-90' : ''
                    }`}
                  />
                </button>
              )}
              <p className="mt-0.5 text-[10.5px] font-semibold text-ink-muted">
                Instant PDF download • No shipping
              </p>
            </div>

            <div className="text-right">
              <p className="text-xs font-bold text-plum">
                Subtotal ({totalCount} {totalCount === 1 ? 'item' : 'items'}){' '}
                <span className="ml-1 text-base font-extrabold text-plum">
                  ₹{finalTotal}
                </span>
              </p>
              {combinedSavings > 0 && (
                <p className="text-xs font-extrabold text-emerald-700">
                  You save ₹{combinedSavings}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={items.length === 0}
            onClick={() => setCheckoutOpen(true)}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-red py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-red-hover disabled:opacity-50"
          >
            <Lock className="h-4 w-4" />
            <span>Proceed to checkout</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={closeDrawer}
            className="block w-full text-center text-xs font-bold text-plum underline underline-offset-4 hover:text-brand-red"
          >
            Continue shopping
          </button>
        </div>
      </aside>

      <CheckoutModal
        open={checkoutOpen}
        onClose={() => {
          setCheckoutOpen(false);
          if (items.length === 0) closeDrawer();
        }}
        items={items}
        totalAmount={finalTotal}
        couponCode={appliedCoupon?.code}
        onSuccessClearCart={clearCart}
      />
    </div>
  );
}
