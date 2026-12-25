import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getPublicPacks } from '@/lib/serverApi';
import { PacksCarousel, type ActivityPackItem } from './PacksCarousel';

export async function ShopPacksSection() {
  const { total, packs } = await getPublicPacks();
  const displayTotal = total > 0 ? total : 11;
  const packItems = packs as ActivityPackItem[];

  return (
    <section
      aria-labelledby="shop-packs-heading"
      className="mx-auto max-w-7xl py-8 sm:py-12"
    >
      <div className="mb-6 flex items-baseline justify-between gap-4">
        <h2
          id="shop-packs-heading"
          className="font-display text-2xl font-bold tracking-tight text-plum sm:text-3xl lg:text-[34px]"
        >
          Shop individual packs
        </h2>

        <Link
          href="/activity-packs"
          className="group inline-flex items-center gap-1.5 text-sm font-bold text-plum underline underline-offset-4 transition-colors hover:text-brand-red sm:text-base"
        >
          <span>View all {displayTotal}</span>
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>
      </div>

      {packs.length > 0 ? (
        <PacksCarousel packs={packItems} />
      ) : (
        <div className="rounded-2xl border border-dashed border-border-soft bg-surface/70 px-6 py-10 text-center">
          <p className="text-sm font-semibold text-ink-muted">
            No activity packs pushed yet. Add packs via{' '}
            <code className="font-bold text-plum">POST /api/packs</code> to
            display them here.
          </p>
        </div>
      )}
    </section>
  );
}
