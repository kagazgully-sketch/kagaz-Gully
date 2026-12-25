import type { Metadata } from 'next';
import Image from 'next/image';
import { BundleBuilder } from '@/components/BundleBuilder';
import type { ProductCardItem } from '@/components/ProductCard';
import { getPublicProducts } from '@/lib/serverApi';

export const metadata: Metadata = {
  title: 'Build Your Bundle | Kagaz Gully',
  description:
    'Pick the printable activity packs and stories your child will love and build your custom Kagaz Gully bundle.',
};

export default async function BundlesPage() {
  const products = (await getPublicProducts()) as ProductCardItem[];

  return (
    <section className="mx-auto max-w-6xl space-y-6 pt-1 pb-8 sm:space-y-7 sm:pt-2">
      {/* Top Bundle Banner */}
      <div className="overflow-hidden rounded-3xl border border-border-soft bg-[#FDF2D0] shadow-[var(--shadow-nav)]">
        <Image
          src="/bundle-banner/bundle%20banner.png"
          alt="Build your bundle — Pick the books your child will love"
          width={1400}
          height={260}
          priority
          sizes="(max-width: 1200px) 100vw, 1152px"
          className="h-20 w-full object-cover object-center sm:h-24 md:h-28"
        />
      </div>

      {/* Interactive Bundle Builder */}
      <BundleBuilder products={products} />
    </section>
  );
}
