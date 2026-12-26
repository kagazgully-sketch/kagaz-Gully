'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRight, Loader2, Search, X } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import type { NavbarProps } from './Navbar';
import { useWishlist } from './WishlistProvider';

const FALLBACK_LINKS = [
  { label: 'Activity packs', href: '/activity-packs' },
  { label: 'All 11 packs bundle', href: '/bundles' },
  { label: 'Kids News Desk', href: '/kids-news-desk' },
  { label: 'About', href: '/about' },
];

const QUICK_TAGS = ['Story', 'Activity', 'Bundle', 'Colouring'];

interface SearchResult {
  id: string;
  title: string;
  category: string;
  href: string;
}

interface SearchResponse {
  success: boolean;
  query: string;
  results: SearchResult[];
}

/* --- Cute Playful Kids Icons (chubby rounded shapes & tiny happy details) --- */

function CuteHomeIcon({ active }: { active: boolean }) {
  return (
    <svg
      viewBox="0 0 28 28"
      className={`h-[22px] w-[22px] transition-transform duration-200 ${active ? 'scale-110' : ''}`}
      aria-hidden="true"
    >
      {/* Cute roof */}
      <path
        d="M4.5 13.2L14 5.2L23.5 13.2"
        fill={active ? '#ffd6d6' : 'none'}
        stroke={active ? '#e11d1d' : '#520a38'}
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Chubby house body */}
      <path
        d="M7.5 12.2V21.5C7.5 22.6 8.4 23.5 9.5 23.5H18.5C19.6 23.5 20.5 22.6 20.5 21.5V12.2"
        fill={active ? '#fff0f0' : '#f9eef2'}
        stroke={active ? '#e11d1d' : '#520a38'}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Happy tiny eyes */}
      <circle cx="11.6" cy="15.8" r="1.05" fill={active ? '#e11d1d' : '#520a38'} />
      <circle cx="16.4" cy="15.8" r="1.05" fill={active ? '#e11d1d' : '#520a38'} />
      {/* Little innocent smile */}
      <path
        d="M12.2 18.8C13 19.7 15 19.7 15.8 18.8"
        fill="none"
        stroke={active ? '#e11d1d' : '#520a38'}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      {/* Tiny chimney dot */}
      <circle cx="19.5" cy="7.2" r="1.4" fill="#ffb703" />
    </svg>
  );
}

function CuteBundleIcon({ active }: { active: boolean }) {
  return (
    <svg
      viewBox="0 0 28 28"
      className={`h-[22px] w-[22px] transition-transform duration-200 ${active ? 'scale-110' : ''}`}
      aria-hidden="true"
    >
      {/* Back tilted pack */}
      <rect
        x="6.2"
        y="6.8"
        width="15.6"
        height="15.4"
        rx="4"
        transform="rotate(-6 14 14.5)"
        fill="#ffe599"
        stroke={active ? '#e11d1d' : '#520a38'}
        strokeWidth="1.8"
      />
      {/* Front chubby pack */}
      <rect
        x="5.5"
        y="9.2"
        width="17"
        height="14"
        rx="4.2"
        fill={active ? '#ffe3e3' : '#fff5f8'}
        stroke={active ? '#e11d1d' : '#520a38'}
        strokeWidth="2.1"
      />
      {/* Ribbon / bow dot */}
      <circle cx="14" cy="9.2" r="2.2" fill="#e11d1d" />
      {/* Cute face */}
      <circle cx="11.2" cy="15.6" r="1.05" fill={active ? '#e11d1d' : '#520a38'} />
      <circle cx="16.8" cy="15.6" r="1.05" fill={active ? '#e11d1d' : '#520a38'} />
      <path
        d="M12.3 18.6C13.1 19.5 14.9 19.5 15.7 18.6"
        fill="none"
        stroke={active ? '#e11d1d' : '#520a38'}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CuteSearchMascotIcon() {
  return (
    <svg viewBox="0 0 28 28" className="h-[23px] w-[23px]" aria-hidden="true">
      {/* Clean, plump glossy magnifying glass */}
      <circle
        cx="12.5"
        cy="12.5"
        r="6.8"
        fill="rgba(255,255,255,0.16)"
        stroke="#ffffff"
        strokeWidth="2.6"
      />
      {/* Soft top-left lens shine */}
      <path
        d="M9.6 10.2C10.2 9.2 11.2 8.6 12.4 8.5"
        fill="none"
        stroke="#ffffff"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.9"
      />
      {/* Rounded handle */}
      <path
        d="M17.6 17.6L22.2 22.2"
        stroke="#ffffff"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      {/* Tiny playful sparkle star */}
      <circle cx="21.5" cy="7.2" r="1.6" fill="#ffd166" />
    </svg>
  );
}

function CuteWishlistIcon({ active }: { active: boolean }) {
  return (
    <svg
      viewBox="0 0 28 28"
      className={`h-[22px] w-[22px] transition-transform duration-200 ${active ? 'scale-110' : ''}`}
      aria-hidden="true"
    >
      <path
        d="M14 23.4C14 23.4 4.8 17.6 4.8 10.9C4.8 7.5 7.4 5 10.5 5C12.2 5 13.4 5.9 14 7.1C14.6 5.9 15.8 5 17.5 5C20.6 5 23.2 7.5 23.2 10.9C23.2 17.6 14 23.4 14 23.4Z"
        fill={active ? '#ff4d6d' : '#ffe3ea'}
        stroke={active ? '#e11d1d' : '#520a38'}
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      {/* Tiny eyes */}
      <circle cx="11.3" cy="12.2" r="1.05" fill={active ? '#ffffff' : '#520a38'} />
      <circle cx="16.7" cy="12.2" r="1.05" fill={active ? '#ffffff' : '#520a38'} />
      {/* Tiny smile */}
      <path
        d="M12.3 15.1C13.1 16 14.9 16 15.7 15.1"
        fill="none"
        stroke={active ? '#ffffff' : '#520a38'}
        strokeWidth="1.65"
        strokeLinecap="round"
      />
      {/* Sparkle dot */}
      <circle cx="22.5" cy="5.8" r="1.35" fill="#ffb703" />
    </svg>
  );
}

function CuteMoreIcon({ active }: { active: boolean }) {
  return (
    <svg
      viewBox="0 0 28 28"
      className={`h-[22px] w-[22px] transition-transform duration-200 ${active ? 'scale-110' : ''}`}
      aria-hidden="true"
    >
      <circle
        cx="6.8"
        cy="14"
        r="3.1"
        fill={active ? '#ffccd5' : '#ffe599'}
        stroke={active ? '#e11d1d' : '#520a38'}
        strokeWidth="1.9"
      />
      <circle
        cx="14"
        cy="14"
        r="3.4"
        fill={active ? '#e11d1d' : '#ffd6e0'}
        stroke={active ? '#e11d1d' : '#520a38'}
        strokeWidth="1.9"
      />
      <circle
        cx="21.2"
        cy="14"
        r="3.1"
        fill={active ? '#ffccd5' : '#d8f3dc'}
        stroke={active ? '#e11d1d' : '#520a38'}
        strokeWidth="1.9"
      />
      {/* Tiny sparkle above center bubble */}
      <circle cx="14" cy="7.2" r="1.3" fill="#ffb703" />
    </svg>
  );
}

function CuteProfileMiniIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#ffe5ec" stroke="#e11d1d" strokeWidth="1.6" />
      <circle cx="9.2" cy="10.5" r="1" fill="#520a38" />
      <circle cx="14.8" cy="10.5" r="1" fill="#520a38" />
      <path
        d="M9.5 14C10.5 15.2 13.5 15.2 14.5 14"
        fill="none"
        stroke="#e11d1d"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MobileBottomNav({
  navLinks,
  ctaText = 'Explore bundle',
  ctaHref = '/bundles',
}: NavbarProps) {
  const [mounted, setMounted] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const pathname = usePathname();
  const { count: wishlistCount } = useWishlist();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setMoreOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (searchOpen) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 60);
      return () => window.clearTimeout(id);
    }
  }, [searchOpen]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!searchOpen || !trimmed) {
      setResults([]);
      setSearched(false);
      setLoading(false);
      return;
    }

    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const data = await apiFetch<SearchResponse>(
          `/search?q=${encodeURIComponent(trimmed)}`
        );
        setResults(data.results || []);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
        setSearched(true);
      }
    }, 220);

    return () => window.clearTimeout(timer);
  }, [query, searchOpen]);

  if (!mounted) {
    return null;
  }

  const links = navLinks && navLinks.length > 0 ? navLinks : FALLBACK_LINKS;
  const isHome = pathname === '/';
  const isBundle = pathname.startsWith('/bundles');
  const isWishlist = pathname === '/wishlist';
  const isAccount = pathname.startsWith('/account');

  const activeIndex = searchOpen
    ? -1
    : moreOpen || isAccount
      ? 4
      : isHome
        ? 0
        : isBundle
          ? 1
          : isWishlist
            ? 3
            : -1;

  function closeSearch() {
    setSearchOpen(false);
    setQuery('');
    setResults([]);
    setSearched(false);
  }

  return (
    <>
      {/* Premium Top Glassy Search Overlay (Keyboard-safe, zero overlap with AI or dock) */}
      {searchOpen && (
        <div
          data-scroll-lock="true"
          onClick={closeSearch}
          className="fixed inset-0 z-[70] touch-none overscroll-none bg-plum/30 px-3 pt-[max(0.85rem,env(safe-area-inset-top))] backdrop-blur-[4px] lg:hidden"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="mx-auto max-w-md touch-auto rounded-[26px] border border-white/85 bg-white/95 p-3.5 shadow-[0_22px_50px_rgba(61,6,41,0.28)] ring-1 ring-plum/5 backdrop-blur-sm"
          >
            <div className="flex items-center gap-2 rounded-2xl border border-plum/10 bg-page/80 px-3.5 py-2.5 focus-within:border-brand-red/50 focus-within:bg-white focus-within:ring-2 focus-within:ring-brand-red/12">
              <Search className="h-4 w-4 shrink-0 text-brand-red" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search stories, activity packs..."
                aria-label="Search packs and stories"
                maxLength={80}
                className="w-full min-w-0 bg-transparent text-sm font-semibold text-plum placeholder:text-ink-muted/70 focus:outline-none"
              />
              {loading ? (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin text-brand-red" />
              ) : query.length > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setResults([]);
                    setSearched(false);
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="rounded-full p-0.5 text-ink-muted hover:text-brand-red"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : null}
              <button
                type="button"
                onClick={closeSearch}
                aria-label="Close search"
                className="ml-0.5 rounded-full bg-white px-2.5 py-1 text-xs font-bold text-plum shadow-2xs transition-colors hover:text-brand-red"
              >
                Cancel
              </button>
            </div>

            {/* Quick playful suggestion chips */}
            {query.trim().length === 0 && (
              <div className="mt-3 px-0.5">
                <p className="mb-1.5 text-[11px] font-bold tracking-wide text-ink-muted uppercase">
                  Popular searches
                </p>
                <div className="flex flex-wrap gap-2">
                  {QUICK_TAGS.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setQuery(tag)}
                      className="rounded-full border border-plum/10 bg-page px-3.5 py-1.5 text-xs font-bold text-plum transition-all active:scale-95 hover:border-brand-red/30 hover:bg-brand-red hover:text-white"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Live results */}
            {query.trim().length > 0 && (
              <div className="mt-3 max-h-[42vh] overflow-y-auto rounded-2xl border border-border-soft bg-surface">
                {loading && !searched ? (
                  <p className="px-4 py-3 text-xs font-semibold text-ink-muted">
                    Finding packs...
                  </p>
                ) : results.length > 0 ? (
                  <ul className="divide-y divide-border-soft">
                    {results.map((item) => (
                      <li key={item.id}>
                        <Link
                          href={item.href}
                          onClick={closeSearch}
                          className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-surface-muted"
                        >
                          <span className="line-clamp-1 font-bold text-plum">
                            {item.title}
                          </span>
                          <span className="shrink-0 rounded-full bg-page px-2.5 py-0.5 text-[10.5px] font-bold capitalize text-ink-muted">
                            {item.category.replace('-', ' ')}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : searched ? (
                  <p className="px-4 py-3 text-xs font-semibold text-ink-muted">
                    No packs found for &ldquo;{query.trim()}&rdquo;
                  </p>
                ) : null}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Glassy Bottom Sheet for Three-Dots Menu (includes Profile!) */}
      {moreOpen && (
        <div
          data-scroll-lock="true"
          onClick={() => setMoreOpen(false)}
          className="fixed inset-0 z-40 touch-none overscroll-none bg-black/25 backdrop-blur-[2px] lg:hidden"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="fixed inset-x-3 bottom-[5.4rem] mx-auto max-w-md touch-auto rounded-3xl border border-white/75 bg-white/95 p-4 shadow-[0_14px_40px_rgba(82,10,56,0.2)] ring-1 ring-plum/5 backdrop-blur-sm"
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
                  className="flex items-center justify-between rounded-2xl bg-brand-red/8 px-3 py-2.5 text-sm font-bold text-brand-red transition-colors hover:bg-brand-red/12"
                >
                  <span className="flex items-center gap-2.5">
                    <CuteProfileMiniIcon />
                    <span>My Profile &amp; Downloads</span>
                  </span>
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

      {/* Floating Glassy Bottom Dock with Raised Center Search Mascot & Cute Icons */}
      <nav
        aria-label="Mobile bottom navigation"
        className="animate-page-enter fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-md rounded-full border border-white/70 bg-white/92 px-1.5 py-1.5 shadow-[0_12px_34px_rgba(82,10,56,0.18)] ring-1 ring-plum/5 backdrop-blur-sm lg:hidden"
      >
        <div className="relative grid grid-cols-5 items-center">
          {/* Sliding Glass Pill Indicator */}
          <div
            aria-hidden="true"
            style={{
              transform: `translateX(${Math.max(0, activeIndex) * 100}%)`,
            }}
            className={`pointer-events-none absolute inset-y-0 left-0 w-1/5 rounded-full bg-page/90 shadow-xs transition-[transform,opacity] duration-350 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
              activeIndex >= 0 ? 'opacity-100' : 'opacity-0'
            }`}
          />

          {/* 0: Home */}
          <Link
            href="/"
            onClick={() => {
              setMoreOpen(false);
              setSearchOpen(false);
            }}
            className={`relative z-10 flex flex-col items-center justify-center gap-0.5 rounded-full py-1 text-[10px] font-extrabold transition-colors duration-200 active:scale-95 ${
              activeIndex === 0 ? 'text-brand-red' : 'text-plum/85 hover:text-plum'
            }`}
          >
            <CuteHomeIcon active={activeIndex === 0} />
            <span>Home</span>
          </Link>

          {/* 1: Bundle */}
          <Link
            href="/bundles"
            onClick={() => {
              setMoreOpen(false);
              setSearchOpen(false);
            }}
            className={`relative z-10 flex flex-col items-center justify-center gap-0.5 rounded-full py-1 text-[10px] font-extrabold transition-colors duration-200 active:scale-95 ${
              activeIndex === 1 ? 'text-brand-red' : 'text-plum/85 hover:text-plum'
            }`}
          >
            <CuteBundleIcon active={activeIndex === 1} />
            <span>Bundle</span>
          </Link>

          {/* 2: Center Raised Google-style Search Button */}
          <div className="relative z-20 flex flex-col items-center justify-center">
            <button
              type="button"
              onClick={() => {
                setMoreOpen(false);
                setSearchOpen((prev) => !prev);
              }}
              aria-expanded={searchOpen}
              aria-label="Search Kagaz Gully"
              className={`-mt-5 flex h-12 w-12 items-center justify-center rounded-full border-[3px] border-white bg-gradient-to-br from-[#e62323] to-[#b80e0a] shadow-[0_8px_20px_rgba(184,14,10,0.36),inset_0_1px_1px_rgba(255,255,255,0.35)] transition-transform duration-200 active:scale-90 ${
                searchOpen ? 'scale-105 ring-2 ring-brand-red/30' : ''
              }`}
            >
              <CuteSearchMascotIcon />
            </button>
            <span
              className={`mt-0.5 text-[10px] font-extrabold ${
                searchOpen ? 'text-brand-red' : 'text-plum/85'
              }`}
            >
              Search
            </span>
          </div>

          {/* 3: Wishlist */}
          <Link
            href="/wishlist"
            data-wishlist-target="true"
            onClick={() => {
              setMoreOpen(false);
              setSearchOpen(false);
            }}
            className={`relative z-10 flex flex-col items-center justify-center gap-0.5 rounded-full py-1 text-[10px] font-extrabold transition-colors duration-200 active:scale-95 ${
              activeIndex === 3 ? 'text-brand-red' : 'text-plum/85 hover:text-plum'
            }`}
          >
            <span className="relative">
              <CuteWishlistIcon active={activeIndex === 3} />
              {wishlistCount > 0 && (
                <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-red px-1 text-[9px] font-extrabold text-white shadow-2xs">
                  {wishlistCount}
                </span>
              )}
            </span>
            <span>Wishlist</span>
          </Link>

          {/* 4: More (contains Profile!) */}
          <button
            type="button"
            onClick={() => {
              setSearchOpen(false);
              setMoreOpen((o) => !o);
            }}
            aria-expanded={moreOpen}
            aria-label="More menu and Profile"
            className={`relative z-10 flex flex-col items-center justify-center gap-0.5 rounded-full py-1 text-[10px] font-extrabold transition-colors duration-200 active:scale-95 ${
              activeIndex === 4 ? 'text-brand-red' : 'text-plum/85 hover:text-plum'
            }`}
          >
            <CuteMoreIcon active={activeIndex === 4} />
            <span>More</span>
          </button>
        </div>
      </nav>
    </>
  );
}
