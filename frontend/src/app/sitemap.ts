import type { MetadataRoute } from 'next';
import { getPublicProducts } from '@/lib/serverApi';

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || 'https://kagazgully.com';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}`, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/bundles`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/contact`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/privacy-policy`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_URL}/terms`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_URL}/refund-policy`, changeFrequency: 'yearly', priority: 0.3 },
  ];

  const products = (await getPublicProducts()) as { slug?: string }[];
  const productRoutes: MetadataRoute.Sitemap = products
    .filter((p) => Boolean(p?.slug))
    .map((p) => ({
      url: `${SITE_URL}/products/${p.slug}`,
      changeFrequency: 'weekly',
      priority: 0.8,
    }));

  return [...staticRoutes, ...productRoutes];
}
