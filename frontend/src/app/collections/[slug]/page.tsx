import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ProductCard, type ProductCardItem } from '@/components/ProductCard';

interface CollectionPageData {
  collection: {
    id: string;
    name: string;
    slug: string;
    description: string;
  };
  products: ProductCardItem[];
}

async function fetchCollectionBySlug(
  slug: string
): Promise<CollectionPageData | null> {
  const apiBase =
    process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
  try {
    const res = await fetch(
      `${apiBase}/collections/${encodeURIComponent(slug)}`,
      {
        next: { revalidate: 60 },
        signal: AbortSignal.timeout(3000),
      }
    );
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await fetchCollectionBySlug(slug);

  if (!data) {
    notFound();
  }

  return (
    <section className="mx-auto max-w-7xl py-6 sm:py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-plum sm:text-4xl">
            {data.collection.name}
          </h1>
          {data.collection.description && (
            <p className="mt-1.5 max-w-2xl text-base font-semibold text-ink-muted">
              {data.collection.description}
            </p>
          )}
        </div>

        <Link
          href="/"
          className="text-sm font-bold text-plum underline underline-offset-4 hover:text-brand-red"
        >
          Back to home
        </Link>
      </div>

      {data.products.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {data.products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-border-soft bg-surface p-10 text-center">
          <p className="text-sm font-semibold text-ink-muted">
            No products in this collection yet.
          </p>
        </div>
      )}
    </section>
  );
}
