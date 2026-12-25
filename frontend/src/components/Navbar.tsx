'use client';

import Link from 'next/link';
import { Heart, ShoppingCart, User } from 'lucide-react';
import { useCart } from './CartProvider';
import { KagazGullyLogo } from './KagazGullyLogo';
import { NavbarSearch } from './NavbarSearch';
import { useWishlist } from './WishlistProvider';

const DEFAULT_NAV_LINKS = [
  { label: 'Activity packs', href: '/activity-packs' },
  { label: 'Kids News Desk', href: '/kids-news-desk' },
  { label: 'About us', href: '/about' },
];

export interface NavbarProps {
  navLinks?: { label: string; href: string }[];
  ctaText?: string;
  ctaHref?: string;
}

export function Navbar({
  navLinks = DEFAULT_NAV_LINKS,
  ctaText = 'Explore bundle',
  ctaHref = '/bundles',
}: NavbarProps) {
  const { count: wishlistCount, justLanded } = useWishlist();
  const {
    totalCount: cartCount,
    totalPrice: cartTotalPrice,
    justLanded: cartJustLanded,
    openDrawer: openCartDrawer,
  } = useCart();
  const links = navLinks.length > 0 ? navLinks : DEFAULT_NAV_LINKS;

  return (
    <header
      suppressHydrationWarning
      className="fixed inset-x-0 top-0 z-50 w-full md:sticky md:bg-page/90 md:px-5 md:pt-4 md:pb-2 md:backdrop-blur-sm lg:px-6"
    >
      {/* Native Single-Row Mobile App Header (Fixed = zero scroll jitter) */}
      <div className="flex items-center gap-2 border-b border-border-soft bg-white px-3 py-2 shadow-[0_2px_12px_rgba(82,10,56,0.06)] md:hidden">
        <div className="flex shrink-0 items-center">
          <KagazGullyLogo />
        </div>

        <div className="min-w-0 flex-1">
          <NavbarSearch variant="bar" />
        </div>

        <button
          type="button"
          onClick={openCartDrawer}
          data-cart-target="true"
          aria-label="Open Shopping Cart"
          className={`relative inline-flex shrink-0 items-center gap-1 rounded-full border border-border-soft bg-surface-muted/85 px-2.5 py-1.5 text-plum transition-transform duration-200 active:scale-95 ${
            cartJustLanded ? 'scale-110 text-brand-red' : ''
          }`}
        >
          <span className="relative">
            <ShoppingCart
              className={`h-4 w-4 stroke-[2.2] ${
                cartCount > 0 ? 'text-brand-red' : ''
              }`}
            />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-red px-1 text-[9px] font-extrabold text-white">
                {cartCount}
              </span>
            )}
          </span>
          {cartCount > 0 && (
            <span className="text-[11px] font-extrabold text-plum">
              ₹{cartTotalPrice}
            </span>
          )}
        </button>
      </div>

      {/* Desktop Floating Navbar */}
      <nav
        aria-label="Primary Navigation"
        className="mx-auto hidden max-w-7xl items-center justify-between rounded-2xl border border-border-soft bg-surface px-5 py-2.5 shadow-[var(--shadow-nav)] sm:px-6 md:flex"
      >
        <KagazGullyLogo />

        {/* Desktop Links + Actions */}
        <div className="hidden items-center gap-7 md:flex">
          <ul className="flex items-center gap-7">
            {links.map((item) => (
              <li key={`${item.label}-${item.href}`}>
                <Link
                  href={item.href}
                  className="text-[15px] font-bold text-plum transition-colors hover:text-brand-red"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3.5">
            <NavbarSearch />

            <Link
              href={ctaHref}
              className="rounded-xl bg-brand-red px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-red-hover"
            >
              {ctaText}
            </Link>

            <Link
              href="/account"
              aria-label="My Account & Downloads"
              className="rounded-full p-1.5 text-plum transition-colors hover:bg-surface-muted hover:text-brand-red"
            >
              <User className="h-5 w-5 stroke-[2.2]" />
            </Link>

            <Link
              href="/wishlist"
              data-wishlist-target="true"
              aria-label="Wishlist"
              className={`relative rounded-full p-1.5 text-plum transition-transform duration-200 hover:bg-surface-muted hover:text-brand-red ${
                justLanded ? 'scale-125 text-brand-red' : ''
              }`}
            >
              <Heart
                className={`h-5 w-5 stroke-[2.2] ${
                  wishlistCount > 0 ? 'fill-brand-red/15 text-brand-red' : ''
                }`}
              />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-red px-1 text-[10px] font-extrabold text-white">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={openCartDrawer}
              data-cart-target="true"
              aria-label="Open Shopping Cart"
              className={`relative inline-flex items-center gap-1.5 rounded-full px-2 py-1.5 text-plum transition-transform duration-200 hover:bg-surface-muted hover:text-brand-red ${
                cartJustLanded ? 'scale-115 text-brand-red' : ''
              }`}
            >
              <span className="relative">
                <ShoppingCart
                  className={`h-5 w-5 stroke-[2.2] ${
                    cartCount > 0 ? 'text-brand-red' : ''
                  }`}
                />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-red px-1 text-[10px] font-extrabold text-white">
                    {cartCount}
                  </span>
                )}
              </span>
              {cartCount > 0 && (
                <span className="rounded-full bg-surface-muted px-2 py-0.5 text-xs font-extrabold text-plum">
                  ₹{cartTotalPrice}
                </span>
              )}
            </button>
          </div>
        </div>
      </nav>
    </header>
  );
}
