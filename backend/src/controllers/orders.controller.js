import crypto from 'node:crypto';
import mongoose from 'mongoose';
import Razorpay from 'razorpay';
import { Coupon } from '../models/Coupon.model.js';
import { Order } from '../models/Order.model.js';
import { Product } from '../models/Product.model.js';
import {
  applyCountryMarkupInr,
  detectRequestCountry,
  getPricingContext,
  isTestCheckoutEnabled,
} from '../utils/currency.js';
import { sendOrderPdfEmail } from '../utils/mailer.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[0-9]{10,15}$/;

function getRazorpayClient() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) return null;
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}

function timingSafeHexEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function generateOrderNumber() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `KG-${datePart}-${randPart}`;
}

async function computeServerPricing(rawItems, rawCouponCode, countryCode = 'IN') {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    const err = new Error('Cart is empty');
    err.statusCode = 400;
    throw err;
  }

  const pricingCtx = getPricingContext(countryCode);
  const qtyById = new Map();
  for (const row of rawItems.slice(0, 30)) {
    const id = String(row?.productId || '').trim();
    if (!mongoose.isValidObjectId(id)) continue;
    const qty = Math.min(20, Math.max(1, Math.round(Number(row?.quantity) || 1)));
    qtyById.set(id, (qtyById.get(id) || 0) + qty);
  }

  if (qtyById.size === 0) {
    const err = new Error('No valid products in order');
    err.statusCode = 400;
    throw err;
  }

  const products = await Product.find({
    _id: { $in: Array.from(qtyById.keys()) },
    isPublished: true,
  })
    .select('title slug price imageUrl pdfUrl')
    .lean();

  if (products.length === 0) {
    const err = new Error('Selected products are unavailable');
    err.statusCode = 404;
    throw err;
  }

  const items = [];
  let subtotal = 0;

  for (const p of products) {
    const quantity = qtyById.get(String(p._id)) || 1;
    const price = applyCountryMarkupInr(p.price, pricingCtx.country);
    subtotal += price * quantity;
    items.push({
      productId: p._id,
      title: p.title,
      slug: p.slug,
      price,
      quantity,
      imageUrl: p.imageUrl || '',
      hasPdf: Boolean(p.pdfUrl),
    });
  }

  let discountAmount = 0;
  let appliedCoupon = '';
  const code = typeof rawCouponCode === 'string' ? rawCouponCode.trim().toUpperCase() : '';

  if (code) {
    const coupon = await Coupon.findOne({ code, isActive: true }).lean();
    if (coupon) {
      const notExpired = !coupon.expiresAt || new Date(coupon.expiresAt) > new Date();
      const meetsMin = subtotal >= (coupon.minOrderAmount || 0);
      if (notExpired && meetsMin) {
        if (coupon.discountType === 'percent') {
          discountAmount = Math.round((subtotal * coupon.discountValue) / 100);
          if (coupon.maxDiscount && coupon.maxDiscount > 0) {
            discountAmount = Math.min(discountAmount, coupon.maxDiscount);
          }
        } else {
          discountAmount = Math.min(subtotal, coupon.discountValue || 0);
        }
        appliedCoupon = coupon.code;
      }
    }
  }

  const totalAmount = Math.max(1, subtotal - discountAmount);
  const amountInPaise = Math.round(totalAmount * 100);

  return {
    items,
    subtotal,
    discountAmount,
    couponCode: appliedCoupon,
    totalAmount,
    amountInPaise,
  };
}

async function finalizePaidOrder(order, paymentId) {
  if (order.status === 'paid') {
    return order;
  }

  order.status = 'paid';
  order.razorpayPaymentId = paymentId;
  order.paidAt = new Date();
  if (!order.downloadToken) {
    order.downloadToken = crypto.randomBytes(32).toString('hex');
    order.downloadTokenExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  }
  await order.save();

  const productIds = order.items.map((i) => i.productId);
  const products = await Product.find({ _id: { $in: productIds } })
    .select('pdfUrl')
    .lean();
  const pdfSet = new Set(
    products.filter((p) => Boolean(p.pdfUrl)).map((p) => String(p._id))
  );

  const downloadItems = order.items.map((item) => ({
    productId: String(item.productId),
    title: item.title,
    slug: item.slug,
    price: item.price,
    quantity: item.quantity,
    hasPdf: pdfSet.has(String(item.productId)),
  }));

  if (!order.emailSent) {
    const emailResult = await sendOrderPdfEmail(order, downloadItems);
    order.emailSent = emailResult.sent;
    if (emailResult.sent) {
      order.emailSentAt = new Date();
      order.emailError = '';
    } else {
      order.emailError = emailResult.error || '';
    }
    await order.save();
  }

  return order;
}

export async function createCheckoutOrder(req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ success: false, message: 'Database is not connected.' });
    }

    const rzp = getRazorpayClient();
    const useTestMode = isTestCheckoutEnabled() && !rzp;

    if (!rzp && !useTestMode) {
      return res.status(503).json({
        success: false,
        message: 'Razorpay is not configured on the server yet (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET).',
      });
    }

    const customerName =
      typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 80) : '';
    const customerPhone =
      typeof req.body?.phone === 'string'
        ? req.body.phone.replace(/[^0-9]/g, '').slice(0, 15)
        : '';
    const customerEmail =
      typeof req.body?.email === 'string'
        ? req.body.email.trim().toLowerCase().slice(0, 120)
        : '';

    if (!customerName) {
      return res.status(400).json({ success: false, message: 'Full name is required' });
    }
    if (!PHONE_RE.test(customerPhone)) {
      return res.status(400).json({
        success: false,
        message: 'Enter a valid 10-digit mobile number',
      });
    }
    if (!EMAIL_RE.test(customerEmail)) {
      return res.status(400).json({ success: false, message: 'Enter a valid Gmail / email address' });
    }

    const country = detectRequestCountry(req);
    const pricing = await computeServerPricing(req.body?.items, req.body?.couponCode, country);
    const orderNumber = generateOrderNumber();

    const rzpOrderId = useTestMode
      ? `order_TEST_${crypto.randomBytes(6).toString('hex')}`
      : (
          await rzp.orders.create({
            amount: pricing.amountInPaise,
            currency: 'INR',
            receipt: orderNumber,
            notes: {
              orderNumber,
              customerEmail,
              customerPhone,
              country,
            },
          })
        ).id;

    const doc = await Order.create({
      orderNumber,
      customerName,
      customerPhone,
      customerEmail,
      items: pricing.items.map(({ hasPdf: _h, ...rest }) => rest),
      couponCode: pricing.couponCode,
      subtotal: pricing.subtotal,
      discountAmount: pricing.discountAmount,
      totalAmount: pricing.totalAmount,
      amountInPaise: pricing.amountInPaise,
      razorpayOrderId: rzpOrderId,
      status: 'pending',
    });

    return res.status(201).json({
      success: true,
      testMode: useTestMode,
      order: {
        id: String(doc._id),
        orderNumber: doc.orderNumber,
        razorpayOrderId: doc.razorpayOrderId,
        amountInPaise: doc.amountInPaise,
        currency: 'INR',
        keyId: process.env.RAZORPAY_KEY_ID || '',
        subtotal: doc.subtotal,
        discountAmount: doc.discountAmount,
        totalAmount: doc.totalAmount,
        country,
        customer: {
          name: doc.customerName,
          email: doc.customerEmail,
          phone: doc.customerPhone,
        },
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function completeTestCheckout(req, res, next) {
  try {
    if (!isTestCheckoutEnabled()) {
      return res.status(403).json({
        success: false,
        message: 'Test checkout is strictly disabled in production.',
      });
    }

    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ success: false, message: 'Database is not connected.' });
    }

    const razorpayOrderId =
      typeof req.body?.razorpayOrderId === 'string'
        ? req.body.razorpayOrderId.trim()
        : '';

    if (!razorpayOrderId.startsWith('order_TEST_')) {
      return res.status(400).json({
        success: false,
        message: 'Only dev test orders can be bypassed.',
      });
    }

    const order = await Order.findOne({ razorpayOrderId });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const fakePaymentId = `pay_TEST_${crypto.randomBytes(6).toString('hex')}`;
    await finalizePaidOrder(order, fakePaymentId);

    const productIds = order.items.map((i) => i.productId);
    const products = await Product.find({ _id: { $in: productIds } })
      .select('pdfUrl')
      .lean();
    const pdfSet = new Set(
      products.filter((p) => Boolean(p.pdfUrl)).map((p) => String(p._id))
    );

    return res.status(200).json({
      success: true,
      testMode: true,
      order: {
        orderNumber: order.orderNumber,
        customerName: order.customerName,
        customerEmail: order.customerEmail,
        totalAmount: order.totalAmount,
        emailSent: order.emailSent,
        downloadToken: order.downloadToken,
        items: order.items.map((item) => ({
          productId: String(item.productId),
          title: item.title,
          slug: item.slug,
          price: item.price,
          quantity: item.quantity,
          hasPdf: pdfSet.has(String(item.productId)),
        })),
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function verifyPayment(req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ success: false, message: 'Database is not connected.' });
    }

    const razorpayOrderId =
      typeof req.body?.razorpay_order_id === 'string'
        ? req.body.razorpay_order_id.trim()
        : '';
    const razorpayPaymentId =
      typeof req.body?.razorpay_payment_id === 'string'
        ? req.body.razorpay_payment_id.trim()
        : '';
    const razorpaySignature =
      typeof req.body?.razorpay_signature === 'string'
        ? req.body.razorpay_signature.trim()
        : '';

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return res.status(400).json({
        success: false,
        message: 'Incomplete Razorpay payment verification payload',
      });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return res.status(503).json({ success: false, message: 'Razorpay secret not configured' });
    }

    // 1. Cryptographic HMAC-SHA256 signature verification
    const expectedSig = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    if (!timingSafeHexEqual(expectedSig, razorpaySignature)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment signature. Verification rejected.',
      });
    }

    const order = await Order.findOne({ razorpayOrderId });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // 2. Prevent replay attack if paymentId is already used on a different order
    const replay = await Order.findOne({
      razorpayPaymentId,
      _id: { $ne: order._id },
    }).lean();
    if (replay) {
      return res.status(409).json({
        success: false,
        message: 'Payment ID already redeemed.',
      });
    }

    // 3. Double-check payment amount & status directly with Razorpay API
    const rzp = getRazorpayClient();
    if (rzp) {
      const payment = await rzp.payments.fetch(razorpayPaymentId);
      const validStatus = payment?.status === 'captured' || payment?.status === 'authorized';
      if (
        !validStatus ||
        Number(payment.amount) !== order.amountInPaise ||
        payment.order_id !== order.razorpayOrderId
      ) {
        return res.status(400).json({
          success: false,
          message: 'Payment amount or status mismatch with Razorpay.',
        });
      }
    }

    await finalizePaidOrder(order, razorpayPaymentId);

    const productIds = order.items.map((i) => i.productId);
    const products = await Product.find({ _id: { $in: productIds } })
      .select('pdfUrl')
      .lean();
    const pdfSet = new Set(
      products.filter((p) => Boolean(p.pdfUrl)).map((p) => String(p._id))
    );

    return res.status(200).json({
      success: true,
      order: {
        orderNumber: order.orderNumber,
        customerName: order.customerName,
        customerEmail: order.customerEmail,
        totalAmount: order.totalAmount,
        emailSent: order.emailSent,
        downloadToken: order.downloadToken,
        items: order.items.map((item) => ({
          productId: String(item.productId),
          title: item.title,
          slug: item.slug,
          price: item.price,
          quantity: item.quantity,
          hasPdf: pdfSet.has(String(item.productId)),
        })),
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function razorpayWebhook(req, res, next) {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!webhookSecret) {
      return res.status(200).json({ received: true });
    }

    const signature = req.headers['x-razorpay-signature'];
    const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.from(JSON.stringify(req.body || {}));

    const expected = crypto
      .createHmac('sha256', webhookSecret)
      .update(rawBody)
      .digest('hex');

    if (typeof signature !== 'string' || !timingSafeHexEqual(expected, signature)) {
      return res.status(400).json({ success: false, message: 'Invalid webhook signature' });
    }

    const event = JSON.parse(rawBody.toString('utf8'));
    if (event?.event === 'payment.captured' || event?.event === 'order.paid') {
      const paymentEntity = event?.payload?.payment?.entity;
      const rzpOrderId = paymentEntity?.order_id;
      const rzpPaymentId = paymentEntity?.id;

      if (rzpOrderId && rzpPaymentId) {
        const order = await Order.findOne({ razorpayOrderId: rzpOrderId });
        if (order && Number(paymentEntity.amount) === order.amountInPaise) {
          await finalizePaidOrder(order, rzpPaymentId);
        }
      }
    }

    return res.status(200).json({ received: true });
  } catch (error) {
    return next(error);
  }
}

export async function downloadOrderPdf(req, res, next) {
  try {
    const { token, productId } = req.params;
    if (
      typeof token !== 'string' ||
      !/^[a-f0-9]{64}$/i.test(token) ||
      !mongoose.isValidObjectId(productId)
    ) {
      return res.status(400).json({ success: false, message: 'Invalid download link' });
    }

    const order = await Order.findOne({
      downloadToken: token,
      status: 'paid',
    }).lean();

    if (!order) {
      return res.status(403).json({ success: false, message: 'Unauthorized or unpaid order' });
    }

    if (
      order.downloadTokenExpiresAt &&
      new Date(order.downloadTokenExpiresAt) < new Date()
    ) {
      return res.status(410).json({ success: false, message: 'Download link has expired' });
    }

    const purchased = order.items.find(
      (i) => String(i.productId) === String(productId)
    );
    if (!purchased) {
      return res.status(403).json({ success: false, message: 'Product not part of this order' });
    }

    const product = await Product.findById(productId).select('pdfUrl slug').lean();
    if (!product?.pdfUrl) {
      return res.status(404).json({
        success: false,
        message: 'PDF file has not been uploaded for this pack yet.',
      });
    }

    const fileRes = await fetch(product.pdfUrl);
    if (!fileRes.ok) {
      return res.status(502).json({ success: false, message: 'Failed to fetch PDF file' });
    }

    const pdfBuffer = Buffer.from(await fileRes.arrayBuffer());
    const safeFilename = `${(product.slug || 'kagaz-gully-pack').replace(/[^a-z0-9-_]/gi, '-')}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"`);
    res.setHeader('Cache-Control', 'private, no-store');
    return res.status(200).send(pdfBuffer);
  } catch (error) {
    return next(error);
  }
}

export async function getAdminOrders(_req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ success: false, message: 'Database is not connected.' });
    }

    const orders = await Order.find({})
      .sort({ createdAt: -1 })
      .limit(300)
      .lean();

    return res.status(200).json({
      success: true,
      orders: orders.map((o) => ({
        id: String(o._id),
        orderNumber: o.orderNumber,
        customerName: o.customerName,
        customerPhone: o.customerPhone,
        customerEmail: o.customerEmail,
        items: o.items || [],
        couponCode: o.couponCode || '',
        subtotal: o.subtotal,
        discountAmount: o.discountAmount || 0,
        totalAmount: o.totalAmount,
        status: o.status,
        razorpayOrderId: o.razorpayOrderId || '',
        razorpayPaymentId: o.razorpayPaymentId || '',
        emailSent: Boolean(o.emailSent),
        emailError: o.emailError || '',
        paidAt: o.paidAt ? new Date(o.paidAt).toISOString() : '',
        createdAt: o.createdAt ? new Date(o.createdAt).toISOString() : '',
      })),
    });
  } catch (error) {
    return next(error);
  }
}
