'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Check,
  Eye,
  FileText,
  Heart,
  ShoppingCart,
  Star,
  X,
} from 'lucide-react';
import { useCart } from './CartProvider';
import { useCurrency } from './CurrencyProvider';
import { SaleCountdown } from './SaleCountdown';
import { useWishlist } from './WishlistProvider';

export interface RelatedThumbItem {
  id: string;
  title: string;
  imageUrl: string;
  href: string;
}

export interface ProductCardItem {
  id: string;
  title: string;
  slug: string;
  description?: string;
  price: number;
  mrp: number;
  imageUrl: string;
  href: string;
  ageGroup?: string;
  badge?: string;
  badgeColor?: string;
  cardTag?: string;
  formatLabel?: string;
  rating?: number;
  reviewCount?: number;
  relatedThumbs?: RelatedThumbItem[];
  relatedCollectionHref?: string;
  saleEndsAt?: string;
  saleTotalMinutes?: number;
}

function isLightHex(hex?: string): boolean {
  if (!hex || !/^#[0-9a-fA-F]{6}$/.test(hex)) return true;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.65;
}

export function ProductCard({ product }: { product: ProductCardItem }) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { formatPrice, isIndia, usdRate } = useCurrency();
  const wishlisted = isWishlisted(product.id);
  const [added, setAdded] = useState(false);
  const [quickViewOpen, setQuickViewOpen] = useState(false);

  const hasDiscount = product.mrp > product.price;
  const savings = hasDiscount ? product.mrp - product.price : 0;
  const savingsLabel = isIndia
    ? `Save ₹${savings}`
    : `Save $${(savings / usdRate).toFixed(2)}`;
  const thumbs = product.relatedThumbs || [];

  function handleAddToCart(e: React.MouseEvent<HTMLElement>) {
    addToCart(product, e.currentTarget);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  }

  return (
    <>
      <article className="group flex w-full flex-col overflow-hidden rounded-2xl border border-border-soft bg-surface shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
        {/* Flush 16:9 Image with Overlay Controls */}
        <div className="relative aspect-video w-full overflow-hidden rounded-t-2xl rounded-b-lg bg-surface-muted">
          <Link href={product.href} className="block h-full w-full">
            <Image
              src={product.imageUrl}
              alt={product.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </Link>

          {/* Top-Left Badge (e.g. Bestseller) */}
          {product.badge && (
            <span
              style={{
                backgroundColor: product.badgeColor || '#ffffff',
                color: isLightHex(product.badgeColor) ? '#520a38' : '#ffffff',
              }}
              className="pointer-events-none absolute top-2.5 left-2.5 rounded-full px-3 py-1 text-xs font-extrabold shadow-sm"
            >
              {product.badge}
            </span>
          )}

          {/* Top-Right Heart + Cart Icons */}
          <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={(e) => toggleWishlist(product, e.currentTarget)}
              aria-label={
                wishlisted
                  ? `Remove ${product.title} from wishlist`
                  : `Add ${product.title} to wishlist`
              }
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-plum shadow-sm transition-transform hover:scale-105 hover:text-brand-red"
            >
              <Heart
                className={`h-4 w-4 stroke-[2.2] transition-transform duration-200 ${
                  wishlisted ? 'scale-110 fill-brand-red text-brand-red' : ''
                }`}
              />
            </button>

            <button
              type="button"
              onClick={handleAddToCart}
              aria-label={`Add ${product.title} to cart`}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-plum shadow-sm transition-transform hover:scale-105 hover:text-brand-red"
            >
              {added ? (
                <Check className="h-4 w-4 stroke-[2.5] text-emerald-600" />
              ) : (
                <ShoppingCart className="h-4 w-4 stroke-[2.2]" />
              )}
            </button>
          </div>

          {/* Bottom-Right Quick View Pill */}
          <button
            type="button"
            onClick={() => setQuickViewOpen(true)}
            className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-extrabold text-plum shadow-sm transition-transform hover:scale-105 hover:text-brand-red"
          >
            <Eye className="h-3.5 w-3.5 stroke-[2.2]" />
            <span>Quick view</span>
          </button>
        </div>

        {/* Rich Card Content */}
        <div className="p-3.5">
          <div className="space-y-1.5">
            {/* Eyebrow Tag & Rating */}
            {(product.cardTag || (product.rating && product.rating > 0)) && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-brand-red line-clamp-1">
                  {product.cardTag || ''}
                </span>
                {product.rating !== undefined && product.rating > 0 && (
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-plum">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    <span>{product.rating.toFixed(1)}</span>
                    {product.reviewCount ? (
                      <span className="text-ink-muted">
                        ({product.reviewCount})
                      </span>
                    ) : null}
                  </span>
                )}
              </div>
            )}

            {/* Title */}
            <Link href={product.href} className="block">
              <h3 className="font-display text-lg font-bold leading-snug tracking-tight text-plum line-clamp-1 hover:text-brand-red">
                {product.title}
              </h3>
            </Link>

            {/* 2-Line Short Description */}
            {product.description && (
              <p className="mt-1 text-xs font-medium leading-snug text-ink-muted line-clamp-2">
                {product.description}
              </p>
            )}

            {/* Format & Age Row */}
            <div className="flex items-center gap-1.5 pt-0.5 text-xs font-semibold text-plum/85">
              <FileText className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
              <span>{product.formatLabel || 'Printable PDF'}</span>
              <span>•</span>
              <span>Ages {product.ageGroup || '2–5'}</span>
            </div>

            {/* Price Row */}
            <div className="flex flex-wrap items-baseline gap-2 pt-0.5">
              <span className="text-xl font-extrabold text-brand-red">
                {formatPrice(product.price)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-xs font-semibold text-ink-muted line-through sm:text-sm">
                    {formatPrice(product.mrp)}
                  </span>
                  <span className="rounded-full bg-red-800 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                    {savingsLabel}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Bottom Row: Buy Now + Random Collection Thumbs + See All */}
          <div className="mt-3 flex items-center justify-between gap-2">
            <Link
              href={product.href}
              className="shrink-0 rounded-xl bg-brand-red px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-brand-red-hover"
            >
              Buy now
            </Link>

            {thumbs.length > 0 && (
              <div className="flex items-center gap-1.5 overflow-hidden">
                <div className="flex items-center gap-1">
                  {thumbs.map((thumb) => (
                    <Link
                      key={thumb.id}
                      href={thumb.href}
                      title={thumb.title}
                      className="relative h-8 w-8 shrink-0 overflow-hidden rounded-lg border border-border-soft bg-surface-muted transition-transform hover:scale-105"
                    >
                      <Image
                        src={thumb.imageUrl}
                        alt={thumb.title}
                        fill
                        sizes="32px"
                        className="object-cover"
                      />
                    </Link>
                  ))}
                </div>

                {product.relatedCollectionHref && (
                  <Link
                    href={product.relatedCollectionHref}
                    className="shrink-0 text-[11px] font-extrabold text-plum hover:text-brand-red"
                  >
                    See all →
                  </Link>
                )}
              </div>
            )}
          </div>

          <SaleCountdown
            endIso={product.saleEndsAt}
            totalMinutes={product.saleTotalMinutes}
          />
        </div>
      </article>

      {/* Lightweight Quick View Modal */}
      {quickViewOpen && (
        <div
          data-scroll-lock="true"
          role="dialog"
          aria-modal="true"
          aria-label={product.title}
          onClick={() => setQuickViewOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center touch-none overscroll-none bg-plum/45 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md overflow-hidden rounded-3xl border border-border-soft bg-surface shadow-xl"
          >
            <button
              type="button"
              onClick={() => setQuickViewOpen(false)}
              aria-label="Close quick view"
              className="absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white text-plum shadow-sm hover:text-brand-red"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative aspect-video w-full bg-surface-muted">
              <Image
                src={product.imageUrl}
                alt={product.title}
                fill
                sizes="450px"
                className="object-cover"
              />
              {product.badge && (
                <span
                  style={{
                    backgroundColor: product.badgeColor || '#ffffff',
                    color: isLightHex(product.badgeColor) ? '#520a38' : '#ffffff',
                  }}
                  className="absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-extrabold shadow-sm"
                >
                  {product.badge}
                </span>
              )}
            </div>

            <div className="space-y-3 p-5">
              {product.cardTag && (
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-brand-red">
                  {product.cardTag}
                </p>
              )}

              <h3 className="font-display text-2xl font-bold text-plum">
                {product.title}
              </h3>

              {product.description && (
                <p className="text-sm leading-relaxed text-ink-muted">
                  {product.description}
                </p>
              )}

              <div className="flex flex-wrap items-baseline gap-2.5">
                <span className="text-2xl font-extrabold text-brand-red">
                  {formatPrice(product.price)}
                </span>
                {hasDiscount && (
                  <>
                    <span className="text-sm font-semibold text-ink-muted line-through">
                      {formatPrice(product.mrp)}
                    </span>
                    <span className="rounded-full bg-red-800 px-2.5 py-0.5 text-xs font-bold text-white">
                      {savingsLabel}
                    </span>
                  </>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="rounded-xl border border-plum/35 bg-surface py-2.5 text-sm font-bold text-plum hover:bg-surface-muted"
                >
                  {added ? 'Added!' : 'Add to cart'}
                </button>
                <Link
                  href={product.href}
                  onClick={() => setQuickViewOpen(false)}
                  className="flex items-center justify-center rounded-xl bg-brand-red py-2.5 text-sm font-bold text-white hover:bg-brand-red-hover"
                >
                  View Details
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
