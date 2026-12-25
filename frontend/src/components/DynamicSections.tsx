import Link from 'next/link';
import { getPublicSections } from '@/lib/serverApi';
import { type ProductCardItem } from './ProductCard';
import { ProductCarousel } from './ProductCarousel';

interface PublicSection {
  id: string;
  title: string;
  subtitle: string;
  rightLabel: string;
  rightHref: string;
  placement?: 'top' | 'bottom';
  collection: {
    id: string;
    name: string;
    slug: string;
  };
  products: ProductCardItem[];
}

export async function DynamicSections({
  placement = 'top',
}: {
  placement?: 'top' | 'bottom';
}) {
  const allSections = (await getPublicSections()) as PublicSection[];
  const sections = allSections.filter(
    (s) => (s.placement || 'top') === placement
  );

  if (sections.length === 0) {
    return null;
  }

  return (
    <div className="space-y-6 pb-2 sm:space-y-10 sm:pb-6">
      {sections.map((section) => {
        if (section.products.length === 0) return null;

        return (
          <section
            key={section.id}
            aria-labelledby={`section-${section.id}`}
            className="mx-auto max-w-7xl py-2 sm:py-6"
          >
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2
                  id={`section-${section.id}`}
                  className="font-display text-2xl font-bold tracking-tight text-plum sm:text-3xl lg:text-[34px]"
                >
                  {section.title}
                </h2>
                {section.subtitle && (
                  <p className="mt-0.5 text-sm font-semibold text-ink-muted sm:text-base">
                    {section.subtitle}
                  </p>
                )}
              </div>

              {section.rightLabel && (
                <Link
                  href={section.rightHref}
                  className="text-xs font-bold text-ink-muted transition-colors hover:text-brand-red sm:text-sm"
                >
                  {section.rightLabel}
                </Link>
              )}
            </div>

            <ProductCarousel products={section.products} />
          </section>
        );
      })}
    </div>
  );
}
