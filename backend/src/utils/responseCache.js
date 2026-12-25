const store = new Map();
const refreshing = new Set();

const CACHEABLE_GET_PREFIXES = [
  '/api/settings',
  '/api/sections',
  '/api/packs',
  '/api/videos',
  '/api/faqs',
  '/api/products',
  '/api/collections',
  '/api/coupons/active',
  '/api/reviews/product',
];

const INVALIDATING_PREFIXES = [
  '/api/settings',
  '/api/sections',
  '/api/packs',
  '/api/videos',
  '/api/faqs',
  '/api/products',
  '/api/collections',
  '/api/coupons',
  '/api/reviews',
];

const FRESH_TTL_MS = 60_000; // 1 min fresh
const STALE_TTL_MS = 300_000; // 5 min stale-while-revalidate
const MAX_CACHE_ENTRIES = 250;

export function clearPublicCache() {
  store.clear();
  refreshing.clear();
}

function setBoundedCache(key, entry) {
  if (store.size >= MAX_CACHE_ENTRIES && !store.has(key)) {
    const oldestKey = store.keys().next().value;
    if (oldestKey !== undefined) store.delete(oldestKey);
  }
  store.set(key, entry);
}

export function publicCacheMiddleware(req, res, next) {
  const path = req.originalUrl || req.url;

  if (req.method !== 'GET') {
    if (
      ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) &&
      INVALIDATING_PREFIXES.some((prefix) => path.startsWith(prefix))
    ) {
      res.on('finish', () => {
        if (res.statusCode >= 200 && res.statusCode < 400) {
          clearPublicCache();
        }
      });
    }
    return next();
  }

  // Never cache admin endpoints
  if (path.includes('/admin')) {
    return next();
  }

  const isCacheable = CACHEABLE_GET_PREFIXES.some((prefix) =>
    path.startsWith(prefix)
  );
  if (!isCacheable) {
    return next();
  }

  const now = Date.now();
  const cached = store.get(path);

  if (cached) {
    if (cached.freshUntil > now) {
      res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=120');
      res.setHeader('X-Cache', 'HIT');
      return res.status(cached.status).json(cached.body);
    }

    // Serve stale immediately while only ONE request refreshes in the background
    if (cached.staleUntil > now && refreshing.has(path)) {
      res.setHeader('Cache-Control', 'public, max-age=15, stale-while-revalidate=120');
      res.setHeader('X-Cache', 'STALE');
      return res.status(cached.status).json(cached.body);
    }

    if (cached.staleUntil > now) {
      refreshing.add(path);
    }
  }

  const originalJson = res.json.bind(res);
  res.json = (body) => {
    refreshing.delete(path);
    if (res.statusCode >= 200 && res.statusCode < 300 && body) {
      const ts = Date.now();
      setBoundedCache(path, {
        status: res.statusCode,
        body,
        freshUntil: ts + FRESH_TTL_MS,
        staleUntil: ts + STALE_TTL_MS,
      });
      res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=120');
      res.setHeader('X-Cache', 'MISS');
    }
    return originalJson(body);
  };

  res.on('close', () => {
    refreshing.delete(path);
  });

  return next();
}
