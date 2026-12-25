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
          <Navbar {...navbarProps} />
          <main className="animate-page-enter mx-auto max-w-7xl px-3.5 pt-[74px] pb-20 sm:px-6 sm:pt-[76px] sm:pb-8 md:pt-2 lg:px-8">
            {children}
          </main>
          <Footer />
          <MobileBottomNav {...navbarProps} />
          <KagazAssistant />
        </CartProvider>
      </WishlistProvider>
    </CurrencyProvider>
  );
}
