'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ChevronRight,
  Heart,
  Home,
  Layers,
  MoreHorizontal,
  User,
  X,
} from 'lucide-react';
import type { NavbarProps } from './Navbar';
import { useWishlist } from './WishlistProvider';

const FALLBACK_LINKS = [
  { label: 'Activity packs', href: '/activity-packs' },
  { label: 'All 11 packs bundle', href: '/bundles' },
  { label: 'Kids News Desk', href: '/kids-news-desk' },
  { label: 'About', href: '/about' },
];

export function MobileBottomNav({
  navLinks,
  ctaText = 'Explore bundle',
  ctaHref = '/bundles',
}: NavbarProps) {
  const [mounted, setMounted] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const pathname = usePathname();
  const { count: wishlistCount } = useWishlist();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

  if (!mounted) {
    return null;
  }

  const links = navLinks && navLinks.length > 0 ? navLinks : FALLBACK_LINKS;
  const isHome = pathname === '/';
  const isBundle = pathname.startsWith('/bundles');
  const isWishlist = pathname === '/wishlist';
  const isAccount = pathname.startsWith('/account');

  const activeIndex = moreOpen
    ? 4
    : isHome
      ? 0
      : isBundle
        ? 1
        : isWishlist
          ? 2
          : isAccount
            ? 3
            : -1;

  return (
    <>
      {/* Glassy Bottom Sheet for Three-Dots Menu */}
      {moreOpen && (
        <div
          onClick={() => setMoreOpen(false)}
          className="fixed inset-0 z-40 bg-black/25 backdrop-blur-[2px] lg:hidden"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="fixed inset-x-3 bottom-[4.75rem] mx-auto max-w-md rounded-3xl border border-white/70 bg-white/85 p-4 shadow-[0_14px_40px_rgba(82,10,56,0.2)] ring-1 ring-plum/5 backdrop-blur-xl"
          >
            <div className="mb-3 flex items-center justify-between px-1">
              <span className="font-display text-base font-bold text-plum">
                Explore Kagaz Gully
              </span>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close menu"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-surface-muted text-plum hover:text-brand-red"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <ul className="space-y-1">
              <li>
                <Link
                  href="/account"
                  onClick={() => setMoreOpen(false)}
                  className="flex items-center justify-between rounded-xl bg-brand-red/5 px-3 py-2.5 text-sm font-bold text-brand-red transition-colors hover:bg-brand-red/10"
                >
                  <span>My Account &amp; Downloads</span>
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </li>
              {links.map((item) => (
                <li key={`${item.label}-${item.href}`}>
                  <Link
                    href={item.href}
                    onClick={() => setMoreOpen(false)}
                    className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-bold text-plum transition-colors hover:bg-white/90 hover:text-brand-red"
                  >
                    <span>{item.label}</span>
                    <ChevronRight className="h-4 w-4 text-ink-muted" />
                  </Link>
                </li>
              ))}
            </ul>

            <Link
              href={ctaHref}
              onClick={() => setMoreOpen(false)}
              className="mt-3 block w-full rounded-2xl bg-brand-red px-4 py-2.5 text-center text-sm font-bold text-white shadow-xs transition-colors hover:bg-brand-red-hover"
            >
              {ctaText}
            </Link>
          </div>
        </div>
      )}

      {/* Floating Glassy Bottom Dock with Smooth Sliding Pill */}
      <nav
        aria-label="Mobile bottom navigation"
        className="animate-page-enter fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-md rounded-full border border-white/65 bg-white/75 p-1.5 shadow-[0_10px_32px_rgba(82,10,56,0.15)] ring-1 ring-plum/5 backdrop-blur-xl lg:hidden"
      >
        <div className="relative grid grid-cols-5 items-center">
          {/* Sliding Glass Pill Indicator */}
          <div
            aria-hidden="true"
            style={{
              transform: `translateX(${Math.max(0, activeIndex) * 100}%)`,
            }}
            className={`pointer-events-none absolute inset-y-0 left-0 w-1/5 rounded-full bg-white/95 shadow-xs transition-[transform,opacity] duration-350 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
              activeIndex >= 0 ? 'opacity-100' : 'opacity-0'
            }`}
          />

          <Link
            href="/"
            onClick={() => setMoreOpen(false)}
            className={`relative z-10 flex flex-col items-center justify-center gap-0.5 rounded-full py-1.5 text-[10.5px] font-bold transition-colors duration-200 active:scale-95 ${
              activeIndex === 0 ? 'text-brand-red' : 'text-plum/80 hover:text-plum'
            }`}
          >
            <Home className="h-4 w-4" />
            <span>Home</span>
          </Link>

          <Link
            href="/bundles"
            onClick={() => setMoreOpen(false)}
            className={`relative z-10 flex flex-col items-center justify-center gap-0.5 rounded-full py-1.5 text-[10.5px] font-bold transition-colors duration-200 active:scale-95 ${
              activeIndex === 1 ? 'text-brand-red' : 'text-plum/80 hover:text-plum'
            }`}
          >
            <Layers className="h-4 w-4" />
            <span>Bundle</span>
          </Link>

          <Link
            href="/wishlist"
            data-wishlist-target="true"
            onClick={() => setMoreOpen(false)}
            className={`relative z-10 flex flex-col items-center justify-center gap-0.5 rounded-full py-1.5 text-[10.5px] font-bold transition-colors duration-200 active:scale-95 ${
              activeIndex === 2 ? 'text-brand-red' : 'text-plum/80 hover:text-plum'
            }`}
          >
            <span className="relative">
              <Heart
                className={`h-4 w-4 ${activeIndex === 2 ? 'fill-current' : ''}`}
              />
              {wishlistCount > 0 && (
                <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-red px-1 text-[9px] font-extrabold text-white shadow-2xs">
                  {wishlistCount}
                </span>
              )}
            </span>
            <span>Wishlist</span>
          </Link>

          <Link
            href="/account"
            onClick={() => setMoreOpen(false)}
            className={`relative z-10 flex flex-col items-center justify-center gap-0.5 rounded-full py-1.5 text-[10.5px] font-bold transition-colors duration-200 active:scale-95 ${
              activeIndex === 3 ? 'text-brand-red' : 'text-plum/80 hover:text-plum'
            }`}
          >
            <User className="h-4 w-4" />
            <span>Profile</span>
          </Link>

          <button
            type="button"
            onClick={() => setMoreOpen((o) => !o)}
            aria-expanded={moreOpen}
            aria-label="More menu"
            className={`relative z-10 flex flex-col items-center justify-center gap-0.5 rounded-full py-1.5 text-[10.5px] font-bold transition-colors duration-200 active:scale-95 ${
              activeIndex === 4 ? 'text-brand-red' : 'text-plum/80 hover:text-plum'
            }`}
          >
            <MoreHorizontal className="h-4 w-4" />
            <span>More</span>
          </button>
        </div>
      </nav>
    </>
  );
}
