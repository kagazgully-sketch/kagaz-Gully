import mongoose from 'mongoose';
import { Product } from '../models/Product.model.js';

const STATIC_SITE_PAGES = [
  {
    id: 'page-activity-packs',
    title: 'Activity packs',
    category: 'Page',
    href: '/activity-packs',
    keywords: ['activity', 'packs', 'craft', 'kids', 'learning'],
  },
  {
    id: 'page-kids-news-desk',
    title: 'Kids News Desk',
    category: 'Page',
    href: '/kids-news-desk',
    keywords: ['news', 'kids', 'desk', 'stories', 'reading'],
  },
  {
    id: 'page-bundles',
    title: 'Explore bundle',
    category: 'Bundle',
    href: '/bundles',
    keywords: ['bundle', 'explore', 'combo', 'pack', 'gift'],
  },
  {
    id: 'page-about',
    title: 'About us',
    category: 'Page',
    href: '/about',
    keywords: ['about', 'kagaz', 'gully', 'story'],
  },
];

/**
 * Escape special regex characters to prevent ReDoS attacks.
 */
function escapeRegex(input) {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * GET /api/search?q=<query>&limit=<1..12>
 */
export async function globalSearch(req, res, next) {
  try {
    const rawQuery = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (!rawQuery) {
      return res.status(200).json({
        success: true,
        query: '',
        results: [],
      });
    }

    const safeQuery = rawQuery.slice(0, 80);
    const parsedLimit = Number.parseInt(req.query.limit, 10);
    const limit = Number.isFinite(parsedLimit)
      ? Math.min(Math.max(parsedLimit, 1), 12)
      : 8;

    const regex = new RegExp(escapeRegex(safeQuery), 'i');
    let dbResults = [];

    if (mongoose.connection.readyState === 1) {
      const products = await Product.find({
        isPublished: true,
        $or: [
          { title: regex },
          { description: regex },
          { category: regex },
          { tags: regex },
        ],
      })
        .select('title slug category price imageUrl')
        .limit(limit)
        .lean();

      dbResults = products.map((item) => ({
        id: String(item._id),
        title: item.title,
        category: item.category,
        price: item.price,
        imageUrl: item.imageUrl || '',
        href: `/products/${item.slug}`,
      }));
    }

    const lowerQuery = safeQuery.toLowerCase();
    const pageResults = STATIC_SITE_PAGES.filter(
      (page) =>
        page.title.toLowerCase().includes(lowerQuery) ||
        page.keywords.some((kw) => kw.includes(lowerQuery))
    ).map((page) => ({
      id: page.id,
      title: page.title,
      category: page.category,
      href: page.href,
    }));

    const combined = [...dbResults, ...pageResults].slice(0, limit);

    return res.status(200).json({
      success: true,
      query: safeQuery,
      results: combined,
    });
  } catch (error) {
    return next(error);
  }
}
