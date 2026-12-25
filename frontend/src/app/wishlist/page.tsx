'use client';

import Link from 'next/link';
import { Heart, Loader2 } from 'lucide-react';
import { ProductCard } from '@/components/ProductCard';
import { useWishlist } from '@/components/WishlistProvider';

export default function WishlistPage() {
  const { products, loading } = useWishlist();

  return (
    <section className="mx-auto max-w-7xl py-6 sm:py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-plum sm:text-4xl">
            Your Wishlist
          </h1>
          <p className="mt-1 text-sm font-semibold text-ink-muted sm:text-base">
            Saved activity packs &amp; stories you love.
          </p>
        </div>

        <Link
          href="/"
          className="text-sm font-bold text-plum underline underline-offset-4 hover:text-brand-red"
        >
          Continue shopping
        </Link>
      </div>

      {loading && products.length === 0 ? (
        <div className="flex items-center gap-2 py-12 text-sm font-semibold text-ink-muted">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Loading your wishlist...</span>
        </div>
      ) : products.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-border-soft bg-surface p-12 text-center shadow-[var(--shadow-nav)]">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-surface-muted text-brand-red">
            <Heart className="h-6 w-6" />
          </div>
          <h2 className="font-display text-xl font-bold text-plum">
            Your wishlist is empty
          </h2>
          <p className="mt-1 text-sm font-semibold text-ink-muted">
            Tap the heart icon on any pack to save it here.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex rounded-xl bg-brand-red px-6 py-2.5 text-sm font-bold text-white hover:bg-brand-red-hover"
          >
            Explore packs
          </Link>
        </div>
      )}
    </section>
  );
}
