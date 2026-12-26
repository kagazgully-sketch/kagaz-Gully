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
            <div
              id="kg-mobile-scroll"
              className="mx-[6px] overflow-x-clip rounded-[26px] bg-page shadow-[0_8px_28px_rgba(61,6,41,0.28)] md:m-0 md:overflow-visible md:rounded-none md:bg-transparent md:shadow-none"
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
