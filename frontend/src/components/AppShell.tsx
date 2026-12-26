'use client';

import { useEffect, useRef } from 'react';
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
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollContainerRef.current && scrollContainerRef.current.scrollTop > 0) {
      scrollContainerRef.current.scrollTo({ top: 0 });
    }
  }, [pathname]);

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
            className="fixed inset-0 flex flex-col overflow-hidden bg-[#c3100c] md:static md:block md:min-h-screen md:overflow-visible md:bg-transparent"
          >
            <Navbar {...navbarProps} />
            <div
              id="kg-mobile-scroll"
              ref={scrollContainerRef}
              className="mx-[6px] mb-[6px] min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain rounded-[26px] bg-page shadow-[0_8px_28px_rgba(61,6,41,0.28)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:m-0 md:flex-none md:overflow-visible md:rounded-none md:bg-transparent md:shadow-none"
            >
              <main className="animate-page-enter relative z-10 mx-auto max-w-7xl px-3.5 pt-3 pb-10 sm:px-6 sm:pt-4 sm:pb-8 md:pt-2 lg:px-8">
                {children}
              </main>
              <Footer />
            </div>
            <MobileBottomNav {...navbarProps} />
            <KagazAssistant />
          </div>
        </CartProvider>
      </WishlistProvider>
    </CurrencyProvider>
  );
}
