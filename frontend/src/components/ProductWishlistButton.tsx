'use client';

import { Heart } from 'lucide-react';
import { useWishlist } from './WishlistProvider';
import type { ProductCardItem } from './ProductCard';

export function ProductWishlistButton({
  product,
}: {
  product: ProductCardItem;
}) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const active = isWishlisted(product.id);

  return (
    <button
      type="button"
      onClick={(e) => toggleWishlist(product, e.currentTarget)}
      aria-label={active ? 'Remove from wishlist' : 'Add to wishlist'}
      className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all hover:scale-105 ${
        active
          ? 'border-brand-red/30 bg-brand-red/10 text-brand-red'
          : 'border-border-soft bg-surface text-plum/70 hover:text-brand-red'
      }`}
    >
      <Heart className={`h-4.5 w-4.5 ${active ? 'fill-current' : ''}`} />
    </button>
  );
}
