import mongoose from 'mongoose';
import { Coupon } from '../models/Coupon.model.js';

function serializeCoupon(c) {
  return {
    id: String(c._id),
    code: c.code,
    title: c.title || '',
    discountType: c.discountType,
    discountValue: c.discountValue,
    minOrderAmount: c.minOrderAmount ?? 0,
    maxDiscount: c.maxDiscount ?? 0,
    isActive: Boolean(c.isActive),
    expiresAt: c.expiresAt ? new Date(c.expiresAt).toISOString() : '',
  };
}

function calculateDiscount(coupon, subtotal) {
  if (coupon.discountType === 'percent') {
    let disc = Math.round((subtotal * coupon.discountValue) / 100);
    if (coupon.maxDiscount > 0) {
      disc = Math.min(disc, coupon.maxDiscount);
    }
    return Math.min(subtotal, Math.max(0, disc));
  }
  return Math.min(subtotal, Math.max(0, coupon.discountValue));
}

/**
 * GET /api/coupons/active
 * Public: returns all coupons so the cart drawer can display eligible & locked coupons.
 */
export async function getActiveCoupons(_req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(200).json({ success: true, coupons: [] });
    }

    const coupons = await Coupon.find({})
      .select('code title discountType discountValue minOrderAmount maxDiscount isActive expiresAt')
      .sort({ isActive: -1, createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      coupons: coupons.map(serializeCoupon),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/coupons/validate
 * Public: validates { code, subtotal } and returns computed discount.
 */
export async function validateCoupon(req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ success: false, message: 'Database is not connected.' });
    }

    const code = typeof req.body?.code === 'string' ? req.body.code.trim().toUpperCase() : '';
    const subtotal = Math.max(0, Number(req.body?.subtotal) || 0);

    if (!code) {
      return res.status(400).json({ success: false, message: 'Coupon code is required.' });
    }

    const coupon = await Coupon.findOne({ code, isActive: true }).lean();
    if (!coupon) {
      return res.status(404).json({ success: false, message: 'Invalid or inactive coupon.' });
    }

    if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() <= Date.now()) {
      return res.status(400).json({ success: false, message: 'This coupon has expired.' });
    }

    if (coupon.minOrderAmount > 0 && subtotal < coupon.minOrderAmount) {
      return res.status(400).json({
        success: false,
        message: `Minimum order ₹${coupon.minOrderAmount} required for ${coupon.code}.`,
      });
    }

    const discountAmount = calculateDiscount(coupon, subtotal);
    return res.status(200).json({
      success: true,
      coupon: serializeCoupon(coupon),
      discountAmount,
      finalTotal: Math.max(0, subtotal - discountAmount),
    });
  } catch (error) {
    return next(error);
  }
}

export async function getAdminCoupons(_req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ success: false, message: 'Database is not connected.' });
    }
    const coupons = await Coupon.find({}).sort({ createdAt: -1 }).lean();
    return res.status(200).json({
      success: true,
      coupons: coupons.map(serializeCoupon),
    });
  } catch (error) {
    return next(error);
  }
}

export async function createCoupon(req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ success: false, message: 'Database is not connected.' });
    }

    const code = typeof req.body?.code === 'string'
      ? req.body.code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '')
      : '';
    const discountValue = Number(req.body?.discountValue) || 0;

    if (!code || discountValue <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid coupon code and discountValue (> 0) are required.',
      });
    }

    const doc = await Coupon.create({
      code,
      title: typeof req.body?.title === 'string' ? req.body.title.trim() : '',
      discountType: req.body?.discountType === 'flat' ? 'flat' : 'percent',
      discountValue,
      minOrderAmount: Math.max(0, Number(req.body?.minOrderAmount) || 0),
      maxDiscount: Math.max(0, Number(req.body?.maxDiscount) || 0),
      isActive: req.body?.isActive !== false && req.body?.isActive !== 'false',
      expiresAt:
        typeof req.body?.expiresAt === 'string' && req.body.expiresAt.trim()
          ? new Date(req.body.expiresAt)
          : null,
    });

    return res.status(201).json({ success: true, coupon: serializeCoupon(doc) });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ success: false, message: 'Coupon code already exists.' });
    }
    return next(error);
  }
}

export async function updateCoupon(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid coupon ID' });
    }

    const updates = {};
    if (typeof req.body?.code === 'string' && req.body.code.trim()) {
      updates.code = req.body.code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    }
    if (typeof req.body?.title === 'string') updates.title = req.body.title.trim();
    if (req.body?.discountType === 'flat' || req.body?.discountType === 'percent') {
      updates.discountType = req.body.discountType;
    }
    if (req.body?.discountValue !== undefined) {
      updates.discountValue = Math.max(1, Number(req.body.discountValue) || 1);
    }
    if (req.body?.minOrderAmount !== undefined) {
      updates.minOrderAmount = Math.max(0, Number(req.body.minOrderAmount) || 0);
    }
    if (req.body?.maxDiscount !== undefined) {
      updates.maxDiscount = Math.max(0, Number(req.body.maxDiscount) || 0);
    }
    if (req.body?.isActive !== undefined) {
      updates.isActive = req.body.isActive === true || req.body.isActive === 'true';
    }
    if (req.body?.expiresAt !== undefined) {
      updates.expiresAt =
        typeof req.body.expiresAt === 'string' && req.body.expiresAt.trim()
          ? new Date(req.body.expiresAt)
          : null;
    }

    const doc = await Coupon.findByIdAndUpdate(id, { $set: updates }, { new: true }).lean();
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Coupon not found' });
    }
    return res.status(200).json({ success: true, coupon: serializeCoupon(doc) });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ success: false, message: 'Coupon code already exists.' });
    }
    return next(error);
  }
}

export async function deleteCoupon(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid coupon ID' });
    }
    const doc = await Coupon.findByIdAndDelete(id);
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Coupon not found' });
    }
    return res.status(200).json({ success: true });
  } catch (error) {
    return next(error);
  }
}
