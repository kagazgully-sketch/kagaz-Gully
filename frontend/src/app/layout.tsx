import { cookies, headers } from 'next/headers';
import type { Metadata, Viewport } from 'next';
import { AppShell } from '@/components/AppShell';
import { getSiteSettings } from '@/lib/serverApi';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(max-width: 767px)', color: '#c3100c' },
    { media: '(min-width: 768px)', color: '#efe7e4' },
  ],
};

export const metadata: Metadata = {
  title: 'Kagaz Gully | Activity Packs & Kids News Desk',
  description: 'Playful activity packs, kids news desk, and curated bundles by Kagaz Gully.',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Kagaz Gully',
  },
};

async function fetchNavbarSettings() {
  const settings = await getSiteSettings();
  if (!settings) return undefined;
  return {
    navLinks: settings.navLinks as { label: string; href: string }[] | undefined,
    ctaText: settings.navCtaText as string | undefined,
    ctaHref: settings.navCtaHref as string | undefined,
  };
}

async function detectInitialCountry(): Promise<string> {
  const h = await headers();
  const cf = h.get('cf-ipcountry')?.trim().toUpperCase();
  if (cf && /^[A-Z]{2}$/.test(cf)) return cf;
  const vercel = h.get('x-vercel-ip-country')?.trim().toUpperCase();
  if (vercel && /^[A-Z]{2}$/.test(vercel)) return vercel;
  if (process.env.NODE_ENV !== 'production') {
    const c = await cookies();
    const override = c.get('kg_country')?.value?.trim().toUpperCase();
    if (override && /^[A-Z]{2}$/.test(override)) return override;
  }
  return 'IN';
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [navbarProps, initialCountry] = await Promise.all([
    fetchNavbarSettings(),
    detectInitialCountry(),
  ]);
  const usdRate = Number(process.env.NEXT_PUBLIC_USD_INR_RATE) || 84;
  const markupInr = Number(process.env.NEXT_PUBLIC_USD_MARKUP_INR) || 100;

  return (
    <html lang="en" className="bg-[#c3100c] md:bg-page">
      <head>
        <link
          rel="preload"
          href="/fonts/fredoka.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/nunito.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-screen bg-[#c3100c] text-ink font-sans antialiased md:bg-page">
        <AppShell
          navbarProps={navbarProps}
          initialCountry={initialCountry}
          usdRate={usdRate}
          markupInr={markupInr}
        >
          {children}
        </AppShell>
      </body>
    </html>
  );
}
