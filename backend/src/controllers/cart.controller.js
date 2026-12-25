import mongoose from 'mongoose';
import { Cart } from '../models/Cart.model.js';

const VISITOR_ID_REGEX = /^[a-zA-Z0-9_-]{8,80}$/;

function getVisitorId(req) {
  const raw = req.get('x-visitor-id') || req.query?.visitorId || '';
  const trimmed = typeof raw === 'string' ? raw.trim() : '';
  return VISITOR_ID_REGEX.test(trimmed) ? trimmed : null;
}

function serializeCart(doc) {
  const items = [];
  let totalCount = 0;
  let totalPrice = 0;
  let totalMrp = 0;

  for (const entry of doc?.items || []) {
    const p = entry?.product;
    if (!p || !p._id) continue;
    const quantity = Math.max(1, Number(entry.quantity) || 1);
    const price = p.price ?? 0;
    const mrp = p.mrp && p.mrp > price ? p.mrp : price;

    totalCount += quantity;
    totalPrice += price * quantity;
    totalMrp += mrp * quantity;

    items.push({
      quantity,
      product: {
        id: String(p._id),
        title: p.title,
        slug: p.slug,
        price,
        mrp: p.mrp ?? 0,
        imageUrl: p.imageUrl || '',
        href: p.link || `/products/${p.slug}`,
        ageGroup: p.ageGroup || '2-5',
        formatLabel: p.formatLabel || 'Printable PDF',
      },
    });
  }

  return {
    items,
    totalCount,
    totalPrice,
    totalSavings: Math.max(0, totalMrp - totalPrice),
  };
}

async function fetchPopulatedCart(visitorId) {
  const doc = await Cart.findOne({ visitorId })
    .populate({
      path: 'items.product',
      match: { isPublished: true },
      select: 'title slug price mrp imageUrl link ageGroup formatLabel',
    })
    .lean();
  return serializeCart(doc);
}

/**
 * GET /api/cart
 */
export async function getCart(req, res, next) {
  try {
    const visitorId = getVisitorId(req);
    if (!visitorId || mongoose.connection.readyState !== 1) {
      return res.status(200).json({
        success: true,
        items: [],
        totalCount: 0,
        totalPrice: 0,
        totalSavings: 0,
      });
    }

    const cart = await fetchPopulatedCart(visitorId);
    return res.status(200).json({ success: true, ...cart });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/cart/add
 * Body: { productId: string, quantity?: number }
 */
export async function addToCart(req, res, next) {
  try {
    const visitorId = getVisitorId(req);
    const { productId, quantity = 1 } = req.body || {};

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

    const qtyToAdd = Math.min(Math.max(1, Number(quantity) || 1), 99);
    let doc = await Cart.findOne({ visitorId });

    if (!doc) {
      doc = await Cart.create({
        visitorId,
        items: [{ product: productId, quantity: qtyToAdd }],
      });
    } else {
      const existingItem = doc.items.find(
        (item) => String(item.product) === productId
      );
      if (existingItem) {
        existingItem.quantity = Math.min(99, existingItem.quantity + qtyToAdd);
      } else {
        doc.items.push({ product: productId, quantity: qtyToAdd });
      }
      await doc.save();
    }

    const cart = await fetchPopulatedCart(visitorId);
    return res.status(200).json({ success: true, ...cart });
  } catch (error) {
    return next(error);
  }
}

/**
 * PATCH /api/cart/item
 * Body: { productId: string, quantity: number }
 */
export async function updateCartItem(req, res, next) {
  try {
    const visitorId = getVisitorId(req);
    const { productId, quantity } = req.body || {};

    if (!visitorId || !mongoose.isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Valid visitorId and productId are required',
      });
    }
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: 'Database is not connected.',
      });
    }

    const nextQty = Number(quantity);
    if (nextQty <= 0) {
      await Cart.findOneAndUpdate(
        { visitorId },
        { $pull: { items: { product: productId } } }
      );
    } else {
      await Cart.findOneAndUpdate(
        { visitorId, 'items.product': productId },
        { $set: { 'items.$.quantity': Math.min(99, nextQty) } }
      );
    }

    const cart = await fetchPopulatedCart(visitorId);
    return res.status(200).json({ success: true, ...cart });
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE /api/cart/item/:productId
 */
export async function removeCartItem(req, res, next) {
  try {
    const visitorId = getVisitorId(req);
    const { productId } = req.params;

    if (!visitorId || !mongoose.isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Valid visitorId and productId are required',
      });
    }

    await Cart.findOneAndUpdate(
      { visitorId },
      { $pull: { items: { product: productId } } }
    );

    const cart = await fetchPopulatedCart(visitorId);
    return res.status(200).json({ success: true, ...cart });
  } catch (error) {
    return next(error);
  }
}
