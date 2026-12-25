'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Check, Plus } from 'lucide-react';
import { useCart } from './CartProvider';
import type { ProductCardItem } from './ProductCard';

export function ProductBundleBox({
  items,
  viewAllHref = '/collections/all',
}: {
  items: ProductCardItem[];
  viewAllHref?: string;
}) {
  const { addToCart } = useCart();
  const [addedId, setAddedId] = useState<string | null>(null);

  if (!items || items.length === 0) return null;

  async function handleAdd(
    item: ProductCardItem,
    e: React.MouseEvent<HTMLButtonElement>
  ) {
    await addToCart(item, e.currentTarget, 1);
    setAddedId(item.id);
    setTimeout(() => {
      setAddedId((prev) => (prev === item.id ? null : prev));
    }, 1200);
  }

  return (
    <div className="rounded-2xl border border-[#F2D2CF] bg-[#FFF5F4] p-4 shadow-2xs">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="font-display text-base font-bold text-plum">
          Create a bundle with
        </h2>
        <Link
          href={viewAllHref}
          className="text-xs font-bold text-plum underline-offset-2 hover:text-brand-red hover:underline"
        >
          View all →
        </Link>
      </div>

      <div className="space-y-2.5">
        {items.map((item) => {
          const isAdded = addedId === item.id;
          const href = item.slug ? `/products/${item.slug}` : item.href || '#';

          return (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-border-soft/70 bg-white p-2 shadow-2xs"
            >
              <Link
                href={href}
                className="flex min-w-0 flex-1 items-center gap-3"
              >
                <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded-lg bg-surface-muted">
                  <Image
                    src={item.imageUrl}
                    alt={item.title}
                    fill
                    sizes="60px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-plum hover:text-brand-red">
                    {item.title}
                  </p>
                  <p className="text-sm font-extrabold text-brand-red">
                    ₹{item.price}
                  </p>
                </div>
              </Link>

              <button
                type="button"
                onClick={(e) => handleAdd(item, e)}
                className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
                  isAdded
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                    : 'border-plum/30 bg-white text-plum hover:border-brand-red hover:text-brand-red'
                }`}
              >
                {isAdded ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Added</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
