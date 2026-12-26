'use client';

import Image from 'next/image';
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

function CuteCartIcon({ hasItems }: { hasItems: boolean }) {
  return (
    <svg viewBox="0 0 28 28" className="h-[22px] w-[22px]" aria-hidden="true">
      {/* Handle */}
      <path
        d="M3.5 6.8H6.5L8.2 17.2C8.4 18.4 9.4 19.3 10.6 19.3H20.8C22 19.3 23 18.4 23.2 17.2L24.5 9.8H7.2"
        fill={hasItems ? '#ffe3e3' : '#f9eef2'}
        stroke={hasItems ? '#e11d1d' : '#520a38'}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Tiny eyes */}
      <circle cx="13.2" cy="13.4" r="1.05" fill={hasItems ? '#e11d1d' : '#520a38'} />
      <circle cx="18.2" cy="13.4" r="1.05" fill={hasItems ? '#e11d1d' : '#520a38'} />
      {/* Cute little smile */}
      <path
        d="M14.2 16C15 16.8 16.4 16.8 17.2 16"
        fill="none"
        stroke={hasItems ? '#e11d1d' : '#520a38'}
        strokeWidth="1.65"
        strokeLinecap="round"
      />
      {/* Rosy cheeks */}
      <circle cx="11.2" cy="14.9" r="0.95" fill="#ff9ebb" opacity="0.85" />
      <circle cx="20.2" cy="14.9" r="0.95" fill="#ff9ebb" opacity="0.85" />
      {/* Chunky playful wheels */}
      <circle cx="11.5" cy="22.8" r="2.1" fill="#ffd166" stroke={hasItems ? '#e11d1d' : '#520a38'} strokeWidth="1.6" />
      <circle cx="20.2" cy="22.8" r="2.1" fill="#ffd166" stroke={hasItems ? '#e11d1d' : '#520a38'} strokeWidth="1.6" />
    </svg>
  );
}

function CuteHeaderProfileIcon() {
  return (
    <svg viewBox="0 0 26 26" className="h-[21px] w-[21px]" aria-hidden="true">
      <circle cx="13" cy="13" r="9.5" fill="rgba(255,255,255,0.22)" stroke="#ffffff" strokeWidth="1.8" />
      <circle cx="9.8" cy="11.5" r="1.2" fill="#ffffff" />
      <circle cx="16.2" cy="11.5" r="1.2" fill="#ffffff" />
      <path
        d="M9.8 15.2C10.9 16.7 15.1 16.7 16.2 15.2"
        fill="none"
        stroke="#ffd166"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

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
      className="sticky top-0 z-50 w-full bg-[#c3100c] md:bg-page/90 md:px-5 md:pt-4 md:pb-2 md:backdrop-blur-sm lg:px-6"
    >
      {/* Always-visible rounded-[26px] top corners hanging directly below the sticky red mobile header */}
      <svg
        aria-hidden="true"
        viewBox="0 0 26 26"
        className="pointer-events-none absolute top-full left-[6px] h-[26px] w-[26px] md:hidden"
      >
        <path d="M0 0 H26 A26 26 0 0 0 0 26 Z" fill="#c3100c" />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 26 26"
        className="pointer-events-none absolute top-full right-[6px] h-[26px] w-[26px] md:hidden"
      >
        <path d="M26 0 H0 A26 26 0 0 1 26 26 Z" fill="#c3100c" />
      </svg>
      {/* Native Luxury Mobile App Header on Red Frame */}
      <div className="flex items-center justify-between gap-3 bg-[#c3100c] px-4 pt-[max(0.625rem,env(safe-area-inset-top))] pb-2.5 md:hidden">
        <Link
          href="/"
          aria-label="Kagaz Gully Home"
          className="inline-flex shrink-0 items-center select-none transition-transform duration-200 active:scale-95"
        >
          <Image
            src="/footer/kagaz_gully_transparent.png"
            alt="Kagaz Gully"
            width={132}
            height={60}
            priority
            className="h-10 w-auto object-contain"
          />
        </Link>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/account"
            aria-label="My Account & Downloads"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-white/15 text-white backdrop-blur-xs transition-all active:scale-95 hover:bg-white/25"
          >
            <CuteHeaderProfileIcon />
          </Link>

          <button
            type="button"
            onClick={openCartDrawer}
            data-cart-target="true"
            aria-label="Open Shopping Cart"
            className={`relative inline-flex h-9 shrink-0 items-center gap-2 rounded-full border border-white/60 bg-white/95 px-2.5 pr-3 text-plum shadow-[0_3px_12px_rgba(61,6,41,0.18)] transition-transform duration-200 active:scale-95 ${
              cartJustLanded ? 'scale-110 text-brand-red' : ''
            }`}
          >
            <span className="relative flex items-center justify-center">
              <CuteCartIcon hasItems={cartCount > 0} />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full border border-white bg-brand-red px-1 text-[9px] font-extrabold text-white shadow-2xs">
                  {cartCount}
                </span>
              )}
            </span>
            {cartCount > 0 ? (
              <span className="pl-0.5 text-[11.5px] font-extrabold text-plum">
                ₹{cartTotalPrice}
              </span>
            ) : (
              <span className="text-[11.5px] font-extrabold text-plum">
                Cart
              </span>
            )}
          </button>
        </div>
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
