'use client';

import { usePathname } from 'next/navigation';
import { CartProvider } from './CartProvider';
import { CurrencyProvider } from './CurrencyProvider';
import { Footer } from './Footer';
import { KagazAssistant } from './KagazAssistant';
import { MobileBottomNav } from './MobileBottomNav';
import { Navbar, type NavbarProps } from './Navbar';
import { WishlistProvider } from './WishlistProvider';

export function AppShell({
  children,
  navbarProps,
  initialCountry = 'IN',
  usdRate = 84,
  markupInr = 100,
}: {
  children: React.ReactNode;
  navbarProps?: NavbarProps;
  initialCountry?: string;
  usdRate?: number;
  markupInr?: number;
}) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith('/admin');

  if (isAdminRoute) {
    return <main className="min-h-screen w-full">{children}</main>;
  }

  return (
    <CurrencyProvider
      initialCountry={initialCountry}
      usdRate={usdRate}
      markupInr={markupInr}
    >
      <WishlistProvider>
        <CartProvider>
          <div
            suppressHydrationWarning
            className="min-h-screen bg-[#c3100c] pb-[6px] md:bg-transparent md:pb-0"
          >
            <Navbar {...navbarProps} />

            {/* Natural window scroll so Chrome address bar auto-hides, framed inside exact rounded-[26px] red corners */}
            <div
              id="kg-mobile-scroll"
              className="mx-[6px] overflow-x-clip rounded-[26px] bg-page md:m-0 md:overflow-visible md:rounded-none md:bg-transparent"
            >
              <main className="animate-page-enter relative z-10 mx-auto max-w-7xl px-3.5 pt-3 pb-10 sm:px-6 sm:pt-4 sm:pb-8 md:pt-2 lg:px-8">
                {children}
              </main>
              <Footer />
            </div>

            {/* Always-visible thin red side & bottom frame with concave rounded-[26px] bottom corners (mobile only) */}
            <div
              suppressHydrationWarning
              aria-hidden="true"
              className="pointer-events-none fixed inset-y-0 left-0 z-30 w-[6px] bg-[#c3100c] md:hidden"
            />
            <div
              suppressHydrationWarning
              aria-hidden="true"
              className="pointer-events-none fixed inset-y-0 right-0 z-30 w-[6px] bg-[#c3100c] md:hidden"
            />
            <div
              suppressHydrationWarning
              aria-hidden="true"
              className="pointer-events-none fixed inset-x-0 bottom-0 z-30 h-[6px] bg-[#c3100c] md:hidden"
            />
            <svg
              suppressHydrationWarning
              aria-hidden="true"
              viewBox="0 0 26 26"
              className="pointer-events-none fixed bottom-[6px] left-[6px] z-30 h-[26px] w-[26px] md:hidden"
            >
              <path d="M0 26 H26 A26 26 0 0 1 0 0 Z" fill="#c3100c" />
            </svg>
            <svg
              suppressHydrationWarning
              aria-hidden="true"
              viewBox="0 0 26 26"
              className="pointer-events-none fixed right-[6px] bottom-[6px] z-30 h-[26px] w-[26px] md:hidden"
            >
              <path d="M26 26 H0 A26 26 0 0 0 26 0 Z" fill="#c3100c" />
            </svg>

            <MobileBottomNav {...navbarProps} />
            <KagazAssistant />
          </div>
        </CartProvider>
      </WishlistProvider>
    </CurrencyProvider>
  );
}
