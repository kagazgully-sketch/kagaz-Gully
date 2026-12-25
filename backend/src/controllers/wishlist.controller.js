import mongoose from 'mongoose';
import { Wishlist } from '../models/Wishlist.model.js';

const VISITOR_ID_REGEX = /^[a-zA-Z0-9_-]{8,80}$/;

function getVisitorId(req) {
  const raw = req.get('x-visitor-id') || req.query?.visitorId || '';
  const trimmed = typeof raw === 'string' ? raw.trim() : '';
  return VISITOR_ID_REGEX.test(trimmed) ? trimmed : null;
}

function serializeProduct(p) {
  return {
    id: String(p._id),
    title: p.title,
    slug: p.slug,
    description: p.description || '',
    price: p.price ?? 0,
    mrp: p.mrp ?? 0,
    imageUrl: p.imageUrl || '',
    href: p.link || `/products/${p.slug}`,
    ageGroup: p.ageGroup || '2-5',
    badge: p.badge || '',
    badgeColor: p.badgeColor || '#ffffff',
    cardTag: p.cardTag || '',
    formatLabel: p.formatLabel || 'Printable PDF',
    rating: p.rating ?? 4.8,
    reviewCount: p.reviewCount ?? 0,
    saleEndsAt: p.saleEndsAt ? new Date(p.saleEndsAt).toISOString() : '',
    saleTotalMinutes: p.saleTotalMinutes ?? 180,
  };
}

/**
 * GET /api/wishlist
 */
export async function getWishlist(req, res, next) {
  try {
    const visitorId = getVisitorId(req);
    if (!visitorId || mongoose.connection.readyState !== 1) {
      return res.status(200).json({
        success: true,
        productIds: [],
        products: [],
      });
    }

    const doc = await Wishlist.findOne({ visitorId })
      .populate({
        path: 'products',
        match: { isPublished: true },
        select:
          'title slug description price mrp imageUrl link ageGroup badge badgeColor cardTag formatLabel rating reviewCount saleEndsAt saleTotalMinutes',
      })
      .lean();

    const products = (doc?.products || []).filter(Boolean).map(serializeProduct);
    return res.status(200).json({
      success: true,
      productIds: products.map((p) => p.id),
      products,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/wishlist/toggle
 * Body: { productId: string }
 */
export async function toggleWishlist(req, res, next) {
  try {
    const visitorId = getVisitorId(req);
    const { productId } = req.body || {};

    if (!visitorId) {
      return res.status(400).json({
        success: false,
        message: 'Valid x-visitor-id header is required',
      });
    }

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Valid productId is required',
      });
    }

    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: 'Database is not connected.',
      });
    }

    const existing = await Wishlist.findOne({ visitorId });
    let wishlisted = false;
    let updatedDoc;

    if (existing && existing.products.some((id) => String(id) === productId)) {
      updatedDoc = await Wishlist.findOneAndUpdate(
        { visitorId },
        { $pull: { products: productId } },
        { new: true }
      ).lean();
      wishlisted = false;
    } else {
      updatedDoc = await Wishlist.findOneAndUpdate(
        { visitorId },
        { $addToSet: { products: productId } },
        { new: true, upsert: true }
      ).lean();
      wishlisted = true;
    }

    return res.status(200).json({
      success: true,
      wishlisted,
      productIds: (updatedDoc?.products || []).map((id) => String(id)),
    });
  } catch (error) {
    return next(error);
  }
}
