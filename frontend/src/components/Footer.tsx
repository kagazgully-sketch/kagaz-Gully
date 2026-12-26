'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUp, Facebook, Instagram, Youtube } from 'lucide-react';

const EXPLORE_LINKS = [
  { label: 'Activity packs', href: '/activity-packs' },
  { label: 'All 11 packs bundle', href: '/bundles' },
  { label: 'Kids News Desk', href: '/kids-news-desk' },
  { label: 'About us', href: '/about' },
] as const;

const HELP_LINKS = [
  { label: 'How to print', href: '/#how-it-works-heading' },
  { label: 'Download help', href: '/#faq-heading' },
  { label: 'FAQs', href: '/#faq-heading' },
  { label: 'Contact us', href: '/contact' },
] as const;

export function Footer() {
  function scrollToTop() {
    const mobileScrollEl = document.getElementById('kg-mobile-scroll');
    if (mobileScrollEl && mobileScrollEl.scrollHeight > mobileScrollEl.clientHeight) {
      mobileScrollEl.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <footer className="relative z-0 mt-10 bg-[#c3100c] text-white">
      {/* Smooth wave top edge */}
      <div
        aria-hidden="true"
        className="w-full overflow-hidden bg-page leading-none"
      >
        <svg
          className="block h-5 w-full text-[#c3100c] sm:h-6"
          preserveAspectRatio="none"
        >
          <defs>
            <pattern
              id="footer-wave-pattern"
              width="72"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M0 12 Q 18 2, 36 12 T 72 12 L 72 24 L 0 24 Z"
                fill="currentColor"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#footer-wave-pattern)" />
        </svg>
      </div>

      <div className="mx-auto max-w-7xl px-4 pt-6 pb-24 sm:px-6 sm:pt-8 sm:pb-24 md:pb-8 lg:px-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-7 lg:grid-cols-12 lg:items-start lg:gap-10">
          {/* Brand Column */}
          <div className="col-span-2 space-y-3 lg:col-span-4 lg:space-y-4">
            <Link
              href="/"
              aria-label="Kagaz Gully Home"
              className="inline-block transition-transform hover:scale-[1.03]"
            >
              <Image
                src="/footer/kagaz_gully_transparent.png"
                alt="Kagaz Gully"
                width={175}
                height={95}
                className="h-14 w-auto object-contain sm:h-20"
              />
            </Link>

            <p className="max-w-[260px] text-sm font-medium leading-relaxed text-white/90">
              Screen-free printable activities for little hands aged 2–5.
            </p>

            <div className="flex items-center gap-3 pt-0.5">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/50 text-white transition-colors hover:bg-white hover:text-[#c3100c]"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/50 text-white transition-colors hover:bg-white hover:text-[#c3100c]"
              >
                <Facebook className="h-4 w-4" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/50 text-white transition-colors hover:bg-white hover:text-[#c3100c]"
              >
                <Youtube className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Explore Column */}
          <div className="col-span-1 space-y-2.5 lg:col-span-2 lg:space-y-3">
            <h3 className="font-display text-base font-bold text-white sm:text-lg">
              Explore
            </h3>
            <ul className="space-y-1.5 text-sm font-medium text-white/90 sm:space-y-2">
              {EXPLORE_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="transition-colors hover:text-white hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help Column */}
          <div className="col-span-1 space-y-2.5 lg:col-span-2 lg:space-y-3">
            <h3 className="font-display text-base font-bold text-white sm:text-lg">
              Help
            </h3>
            <ul className="space-y-1.5 text-sm font-medium text-white/90 sm:space-y-2">
              {HELP_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="transition-colors hover:text-white hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Paper Boat Character */}
          <div className="col-span-2 flex justify-center pt-1 lg:col-span-4 lg:justify-end lg:pt-0">
            <div className="animate-hero-float relative w-40 sm:w-52 lg:w-60">
              <Image
                src="/footer/Cheerful%20Red-Hatted%20Paper%20Boat%20Adventure.png"
                alt="Cheerful Kagaz Gully character in a paper boat"
                width={420}
                height={340}
                quality={85}
                sizes="(max-width: 640px) 160px, 240px"
                className="h-auto w-full object-contain drop-shadow-[0_14px_20px_rgba(0,0,0,0.2)]"
              />
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-white/25 pt-4 text-xs font-medium text-white/90 sm:mt-8 sm:flex-row sm:pt-5 sm:text-sm">
          <p>© {new Date().getFullYear()} Kagaz Gully</p>

          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5">
            <Link href="/privacy-policy" className="hover:underline">
              Privacy policy
            </Link>
            <Link href="/terms" className="hover:underline">
              Terms of use
            </Link>
            <Link href="/refund-policy" className="hover:underline">
              Refund policy
            </Link>
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/70 text-white transition-colors hover:bg-white hover:text-[#c3100c]"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
