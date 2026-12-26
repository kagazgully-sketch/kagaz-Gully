import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FileText, Star, User } from 'lucide-react';
import { FloatingProductVideo } from '@/components/FloatingProductVideo';
import { PriceText, SavingsPill } from '@/components/PriceText';
import type { ProductCardItem } from '@/components/ProductCard';
import { ProductBundleBox } from '@/components/ProductBundleBox';
import { ProductCarousel } from '@/components/ProductCarousel';
import { ProductDetailActions } from '@/components/ProductDetailActions';
import { ProductGallery } from '@/components/ProductGallery';
import { ProductReviewsSection } from '@/components/ProductReviewsSection';
import { ProductShareButton } from '@/components/ProductShareButton';
import { ProductWishlistButton } from '@/components/ProductWishlistButton';

interface ProductDetailData {
  product: {
    id: string;
    title: string;
    slug: string;
    description: string;
    detailsHtml?: string;
    price: number;
    mrp: number;
    imageUrl: string;
    detailImages: { url: string }[];
    ageGroup: string;
    badge?: string;
    cardTag?: string;
    formatLabel?: string;
    rating?: number;
    reviewCount?: number;
    relatedCollectionId?: string | null;
    collections: { id: string; name: string; slug: string }[];
    video?: {
      title: string;
      videoUrl: string;
      thumbnailUrl?: string;
    } | null;
  };
}

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || 'https://kagazgully.com';

function sanitizeProductHtml(raw?: string): string {
  if (!raw || typeof raw !== 'string') return '';
  return raw
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '')
    .replace(/<\/?(iframe|object|embed|form|meta|link|base)[^>]*>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(["'])\s*(javascript:|data:text\/html)/gi, '$1=$2#')
    .trim();
}

async function fetchProductBySlug(slug: string): Promise<ProductDetailData | null> {
  try {
    const res = await fetch(`${API_BASE}/products/${encodeURIComponent(slug)}`, {
      next: { revalidate: 30 },
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

async function fetchRecommendedProducts(
  excludeId: string,
  relatedCollectionId?: string | null
): Promise<ProductCardItem[]> {
  try {
    const endpoint = relatedCollectionId
      ? `${API_BASE}/products?collection=${encodeURIComponent(relatedCollectionId)}`
      : `${API_BASE}/products`;
    const res = await fetch(endpoint, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(2500),
    });
    const data = res.ok ? await res.json() : { products: [] };
    let list: ProductCardItem[] = Array.isArray(data.products)
      ? data.products.filter((p: ProductCardItem) => p.id !== excludeId)
      : [];

    if (relatedCollectionId && list.length < 4) {
      const fallbackRes = await fetch(`${API_BASE}/products`, {
        next: { revalidate: 60 },
        signal: AbortSignal.timeout(2500),
      });
      if (fallbackRes.ok) {
        const fallbackData = await fallbackRes.json();
        const extra: ProductCardItem[] = Array.isArray(fallbackData.products)
          ? fallbackData.products
          : [];
        const seen = new Set(list.map((p) => p.id));
        for (const item of extra) {
          if (item.id !== excludeId && !seen.has(item.id)) {
            list.push(item);
            seen.add(item.id);
          }
        }
      }
    }

    return list.slice(0, 8);
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await fetchProductBySlug(slug);

  if (!data) {
    return {
      title: 'Activity Pack Not Found | Kagaz Gully',
    };
  }

  const { product } = data;
  const canonicalUrl = `${SITE_URL}/products/${product.slug}`;
  const description =
    product.description?.trim() ||
    `${product.title} — Screen-free printable paper activity pack for ages ${product.ageGroup || '2–5'} by Kagaz Gully.`;
  const ogImage = product.detailImages?.[0]?.url || product.imageUrl;

  return {
    title: `${product.title} | Printable Activity Pack | Kagaz Gully`,
    description,
    keywords: [
      product.title,
      'Kagaz Gully',
      'printable activity pack',
      'screen-free kids activities',
      `ages ${product.ageGroup || '2-5'}`,
      ...(product.collections?.map((c) => c.name) || []),
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: 'website',
      url: canonicalUrl,
      title: `${product.title} | Kagaz Gully`,
      description,
      images: ogImage
        ? [{ url: ogImage, alt: product.title }]
        : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${product.title} | Kagaz Gully`,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await fetchProductBySlug(slug);

  if (!data) {
    notFound();
  }

  const { product } = data;
  const recommendedProducts = await fetchRecommendedProducts(
    product.id,
    product.relatedCollectionId
  );
  const bundleItems = recommendedProducts.slice(0, 2);

  const gallery =
    product.detailImages && product.detailImages.length > 0
      ? product.detailImages.map((img) => img.url)
      : [product.imageUrl];

  const hasDiscount = product.mrp > product.price;
  const savings = hasDiscount ? product.mrp - product.price : 0;
  const primaryCollection = product.collections?.[0] || null;
  const categoryLabel = primaryCollection?.name || 'Activity packs';
  const categoryHref = primaryCollection
    ? `/collections/${primaryCollection.slug}`
    : '/collections/all';

  const pillLabel =
    product.cardTag || product.badge || primaryCollection?.name || 'Activity pack';
  const ratingValue = product.rating ?? 0;
  const reviewCount = product.reviewCount ?? 0;
  const formatLabel = product.formatLabel || 'Printable PDF';

  const productCardItem: ProductCardItem = {
    id: product.id,
    title: product.title,
    slug: product.slug,
    description: product.description,
    price: product.price,
    mrp: product.mrp,
    imageUrl: product.imageUrl,
    href: `/products/${product.slug}`,
    ageGroup: product.ageGroup,
    badge: product.badge,
    cardTag: product.cardTag,
    formatLabel: product.formatLabel,
    rating: ratingValue,
    reviewCount,
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: SITE_URL,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: categoryLabel,
        item: `${SITE_URL}${categoryHref}`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: product.title,
        item: `${SITE_URL}/products/${product.slug}`,
      },
    ],
  };

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    image: gallery,
    description:
      product.description ||
      `Printable paper activity pack for ages ${product.ageGroup || '2–5'}.`,
    brand: {
      '@type': 'Brand',
      name: 'Kagaz Gully',
    },
    offers: {
      '@type': 'Offer',
      url: `${SITE_URL}/products/${product.slug}`,
      priceCurrency: 'INR',
      price: product.price,
      availability: 'https://schema.org/InStock',
    },
    ...(reviewCount > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: Number(ratingValue.toFixed(1)),
            reviewCount,
          },
        }
      : {}),
  };

  return (
    <section className="mx-auto w-full max-w-6xl overflow-x-hidden pt-1 pb-6 sm:pt-2 sm:pb-8">
      {/* Structured Data for Google SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />

      {/* Semantic SEO Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-2 sm:mb-4">
        <ol className="flex flex-wrap items-center gap-2 text-xs font-medium text-ink-muted sm:text-sm">
          <li>
            <Link href="/" className="transition-colors hover:text-brand-red">
              Home
            </Link>
          </li>
          <li aria-hidden="true" className="text-ink-muted/60">
            /
          </li>
          <li>
            <Link
              href={categoryHref}
              className="transition-colors hover:text-brand-red"
            >
              {categoryLabel}
            </Link>
          </li>
          <li aria-hidden="true" className="text-ink-muted/60">
            /
          </li>
          <li aria-current="page" className="font-bold text-plum">
            {product.title}
          </li>
        </ol>
      </nav>

      <div className="grid gap-2.5 sm:gap-5 lg:grid-cols-12 lg:items-start lg:gap-10">
        {/* Left: Sticky Gallery */}
        <div className="min-w-0 lg:sticky lg:top-24 lg:col-span-6 lg:self-start">
          <ProductGallery title={product.title} images={gallery} />
        </div>

        {/* Right: Product Info & Actions */}
        <div className="min-w-0 space-y-2.5 rounded-3xl border border-border-soft bg-surface p-3.5 shadow-2xs sm:space-y-4 sm:p-6 lg:col-span-6 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none">
          {/* Category Pill, Share & Wishlist */}
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center rounded-full bg-[#FBE0DF] px-2.5 py-0.5 text-[11px] font-bold text-[#9C2B27] sm:px-3 sm:py-1 sm:text-xs">
              {pillLabel}
            </span>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <ProductShareButton title={product.title} />
              <ProductWishlistButton product={productCardItem} />
            </div>
          </div>

          {/* Product Title */}
          <h1 className="font-display text-[1.55rem] font-extrabold leading-tight tracking-tight text-plum sm:text-4xl">
            {product.title}
          </h1>

          {/* Rating, Age Group, Format */}
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-ink-muted sm:gap-x-3 sm:text-sm">
            <a
              href="#reviews"
              className="inline-flex items-center gap-1 text-plum transition-colors hover:text-brand-red"
            >
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              {reviewCount > 0 ? (
                <>
                  <strong className="font-bold">{ratingValue.toFixed(1)}</strong>
                  <span className="text-ink-muted">
                    ({reviewCount} {reviewCount === 1 ? 'review' : 'reviews'})
                  </span>
                </>
              ) : (
                <span className="text-ink-muted">No reviews yet</span>
              )}
            </a>

            <span aria-hidden="true" className="text-border-soft">
              |
            </span>

            <span className="inline-flex items-center gap-1.5 text-plum">
              <User className="h-3.5 w-3.5 text-ink-muted" />
              <span>Ages {product.ageGroup || '2–5'}</span>
            </span>

            <span aria-hidden="true" className="text-border-soft">
              |
            </span>

            <span className="inline-flex items-center gap-1.5 text-plum">
              <FileText className="h-3.5 w-3.5 text-ink-muted" />
              <span>{formatLabel}</span>
            </span>
          </div>

          {/* Short Description */}
          {product.description && (
            <p className="line-clamp-2 text-[13.5px] leading-snug text-ink-muted sm:line-clamp-none sm:text-base sm:leading-relaxed">
              {product.description}
            </p>
          )}

          {/* Price */}
          <div className="flex flex-wrap items-baseline gap-2.5 pt-0.5 sm:gap-3 sm:pt-1">
            <PriceText
              amount={product.price}
              className="font-display text-[1.65rem] font-extrabold leading-none text-plum sm:text-4xl"
            />
            {hasDiscount && (
              <>
                <PriceText
                  amount={product.mrp}
                  className="text-sm font-semibold text-ink-muted line-through sm:text-lg"
                />
                <SavingsPill
                  mrp={product.mrp}
                  price={product.price}
                  className="rounded-full bg-[#8B1A1A] px-2.5 py-0.5 text-[11px] font-bold text-white sm:text-xs"
                />
              </>
            )}
          </div>

          {/* Quantity + Add to Cart + Buy Now */}
          <div className="pt-0.5 sm:pt-1">
            <ProductDetailActions product={productCardItem} />
          </div>

          {/* Create a Bundle With */}
          <div className="pt-0.5 sm:pt-2">
            <ProductBundleBox
              items={bundleItems}
              viewAllHref={categoryHref}
            />
          </div>

          {/* Full Product Description (HTML Supported) */}
          {(product.detailsHtml || product.description) && (
            <article className="rounded-2xl border border-border-soft bg-surface p-5 shadow-2xs sm:p-6">
              <h2 className="mb-2.5 font-display text-lg font-bold text-plum sm:text-xl">
                About this activity pack
              </h2>
              {product.detailsHtml ? (
                <div
                  className="space-y-3 text-sm leading-relaxed text-ink-muted sm:text-base [&_a]:font-semibold [&_a]:text-brand-red [&_a]:underline [&_b]:font-bold [&_b]:text-plum [&_h2]:mt-4 [&_h2]:font-display [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-plum [&_h3]:mt-3 [&_h3]:font-display [&_h3]:text-base [&_h3]:font-bold [&_h3]:text-plum [&_li]:my-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:leading-relaxed [&_strong]:font-bold [&_strong]:text-plum [&_ul]:list-disc [&_ul]:pl-5"
                  dangerouslySetInnerHTML={{
                    __html: sanitizeProductHtml(product.detailsHtml),
                  }}
                />
              ) : (
                <p className="whitespace-pre-line text-sm leading-relaxed text-ink-muted sm:text-base">
                  {product.description}
                </p>
              )}
            </article>
          )}
        </div>
      </div>

      {/* Recommended Products Section */}
      {recommendedProducts.length > 0 && (
        <div className="mt-12 border-t border-border-soft/70 pt-8 sm:mt-14 sm:pt-10">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-plum sm:text-3xl">
                You may also like
              </h2>
              <p className="mt-1 text-sm font-medium text-ink-muted">
                More screen-free printable packs for curious little hands
              </p>
            </div>
            <Link
              href={categoryHref}
              className="shrink-0 text-sm font-bold text-plum underline-offset-4 hover:text-brand-red hover:underline"
            >
              View all →
            </Link>
          </div>

          <ProductCarousel products={recommendedProducts} />
        </div>
      )}

      {/* Customer Reviews Section */}
      <ProductReviewsSection
        productId={product.id}
        productTitle={product.title}
        fallbackRating={ratingValue}
        fallbackCount={reviewCount}
      />

      {product.video?.videoUrl && (
        <FloatingProductVideo
          title={product.video.title || product.title}
          videoUrl={product.video.videoUrl}
          thumbnailUrl={product.video.thumbnailUrl || product.imageUrl}
        />
      )}
    </section>
  );
}
