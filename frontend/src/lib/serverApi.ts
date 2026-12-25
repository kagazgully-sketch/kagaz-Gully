import { cache } from 'react';

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

async function fetchJson<T>(path: string, timeoutMs = 2500): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export const getSiteSettings = cache(async () => {
  const data = await fetchJson<{ settings?: Record<string, unknown> }>(
    '/settings',
    2000
  );
  return data?.settings || null;
});

export const getPublicPacks = cache(async () => {
  const data = await fetchJson<{ total?: number; packs?: unknown[] }>('/packs');
  const packs = Array.isArray(data?.packs) ? data.packs : [];
  return {
    total: data?.total || packs.length || 0,
    packs,
  };
});

export const getPublicSections = cache(async () => {
  const data = await fetchJson<{ sections?: unknown[] }>('/sections');
  return Array.isArray(data?.sections) ? data.sections : [];
});

export const getPublicVideos = cache(async () => {
  const data = await fetchJson<{ videos?: unknown[] }>('/videos');
  return Array.isArray(data?.videos) ? data.videos : [];
});

export const getPublicFaqs = cache(async () => {
  const data = await fetchJson<{ faqs?: unknown[] }>('/faqs');
  return Array.isArray(data?.faqs) ? data.faqs : [];
});

export const getPublicProducts = cache(async () => {
  const data = await fetchJson<{ products?: unknown[] }>('/products');
  return Array.isArray(data?.products) ? data.products : [];
});
