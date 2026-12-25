import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { Order } from '../models/Order.model.js';
import { OtpCode } from '../models/OtpCode.model.js';
import { Product } from '../models/Product.model.js';
import { User } from '../models/User.model.js';
import { sendLoginOtpEmail } from '../utils/mailer.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[0-9]{10,15}$/;
const OTP_TTL_MS = 10 * 60 * 1000; // 10 min
const OTP_COOLDOWN_MS = 45 * 1000; // 45 sec
const MAX_OTP_ATTEMPTS = 5;
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

// Ephemeral fallback strictly for local dev when env secret is absent
const EPHEMERAL_DEV_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret() {
  return (
    process.env.USER_SESSION_SECRET ||
    process.env.ADMIN_API_KEY ||
    process.env.RAZORPAY_KEY_SECRET ||
    EPHEMERAL_DEV_SECRET
  );
}

function hashOtp(email, otp) {
  return crypto
    .createHmac('sha256', getSessionSecret())
    .update(`${email}:${otp}`)
    .digest('hex');
}

function timingSafeHexEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function signUserSessionToken(user) {
  const payload = Buffer.from(
    JSON.stringify({
      sub: String(user._id),
      email: user.email,
      exp: Date.now() + SESSION_TTL_MS,
    })
  ).toString('base64url');

  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');

  return `${payload}.${sig}`;
}

export function verifyUserSessionToken(token) {
  if (typeof token !== 'string' || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');

  if (!timingSafeHexEqual(sig, expectedSig)) return null;

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!decoded?.email || !decoded?.exp || decoded.exp < Date.now()) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export function requireUserSession(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const headerToken =
    bearer ||
    (typeof req.headers['x-user-token'] === 'string'
      ? req.headers['x-user-token'].trim()
      : '');

  const session = verifyUserSessionToken(headerToken);
  if (!session) {
    return res.status(401).json({
      success: false,
      message: 'Please log in to continue.',
    });
  }

  req.userSession = session;
  return next();
}

export async function requestOtp(req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ success: false, message: 'Database is not connected.' });
    }

    const email =
      typeof req.body?.email === 'string'
        ? req.body.email.trim().toLowerCase().slice(0, 120)
        : '';

    if (!EMAIL_RE.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid Gmail / email address.',
      });
    }

    const existing = await OtpCode.findOne({ email }).lean();
    if (existing?.lastSentAt) {
      const elapsed = Date.now() - new Date(existing.lastSentAt).getTime();
      if (elapsed < OTP_COOLDOWN_MS) {
        const waitSec = Math.ceil((OTP_COOLDOWN_MS - elapsed) / 1000);
        return res.status(429).json({
          success: false,
          message: `Please wait ${waitSec}s before requesting another code.`,
        });
      }
    }

    const otp = String(crypto.randomInt(100000, 1000000));
    const codeHash = hashOtp(email, otp);

    await OtpCode.findOneAndUpdate(
      { email },
      {
        email,
        codeHash,
        attempts: 0,
        lastSentAt: new Date(),
        expiresAt: new Date(Date.now() + OTP_TTL_MS),
      },
      { upsert: true, new: true }
    );

    const mailResult = await sendLoginOtpEmail(email, otp);
    if (!mailResult.sent) {
      return res.status(503).json({
        success: false,
        message:
          mailResult.error ||
          'Email service is not configured yet (add SMTP_USER & SMTP_PASS in backend/.env).',
      });
    }

    return res.status(200).json({
      success: true,
      message: `A 6-digit login code has been sent to ${email}.`,
    });
  } catch (error) {
    return next(error);
  }
}

export async function verifyOtp(req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ success: false, message: 'Database is not connected.' });
    }

    const email =
      typeof req.body?.email === 'string'
        ? req.body.email.trim().toLowerCase().slice(0, 120)
        : '';
    const otp =
      typeof req.body?.otp === 'string' ? req.body.otp.replace(/\D/g, '').slice(0, 6) : '';

    if (!EMAIL_RE.test(email) || otp.length !== 6) {
      return res.status(400).json({
        success: false,
        message: 'Enter your email and the 6-digit code.',
      });
    }

    const record = await OtpCode.findOne({ email });
    if (!record || new Date(record.expiresAt) < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Code expired. Please request a new login code.',
      });
    }

    if (record.attempts >= MAX_OTP_ATTEMPTS) {
      await OtpCode.deleteOne({ _id: record._id });
      return res.status(429).json({
        success: false,
        message: 'Too many wrong attempts. Please request a new code.',
      });
    }

    const expectedHash = hashOtp(email, otp);
    if (!timingSafeHexEqual(record.codeHash, expectedHash)) {
      record.attempts += 1;
      await record.save();
      return res.status(400).json({
        success: false,
        message: 'Invalid code. Please check and try again.',
      });
    }

    await OtpCode.deleteOne({ _id: record._id });

    // Pre-fill name/phone from latest order if user is logging in for the first time
    let user = await User.findOne({ email });
    if (!user) {
      const latestOrder = await Order.findOne({ customerEmail: email })
        .sort({ createdAt: -1 })
        .select('customerName customerPhone')
        .lean();

      user = await User.create({
        email,
        name: latestOrder?.customerName || '',
        phone: latestOrder?.customerPhone || '',
        lastLoginAt: new Date(),
      });
    } else {
      user.lastLoginAt = new Date();
      await user.save();
    }

    const token = signUserSessionToken(user);

    return res.status(200).json({
      success: true,
      token,
      user: {
        id: String(user._id),
        email: user.email,
        name: user.name || '',
        phone: user.phone || '',
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function getMyAccount(req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ success: false, message: 'Database is not connected.' });
    }

    const { email } = req.userSession;
    const user = await User.findOne({ email }).lean();
    if (!user) {
      return res.status(401).json({ success: false, message: 'Account not found.' });
    }

    const orders = await Order.find({
      customerEmail: email,
      status: 'paid',
    })
      .sort({ paidAt: -1, createdAt: -1 })
      .limit(100)
      .lean();

    const productIds = new Set();
    for (const o of orders) {
      for (const item of o.items || []) {
        if (item.productId) productIds.add(String(item.productId));
      }
    }

    const products =
      productIds.size > 0
        ? await Product.find({ _id: { $in: Array.from(productIds) } })
            .select('pdfUrl imageUrl')
            .lean()
        : [];

    const productMeta = new Map(
      products.map((p) => [
        String(p._id),
        { hasPdf: Boolean(p.pdfUrl), imageUrl: p.imageUrl || '' },
      ])
    );

    const serializedOrders = [];
    for (const o of orders) {
      // Auto-refresh expired download token for logged-in verified owners
      let downloadToken = o.downloadToken || '';
      const isExpired =
        !downloadToken ||
        !o.downloadTokenExpiresAt ||
        new Date(o.downloadTokenExpiresAt) < new Date();

      if (isExpired) {
        downloadToken = crypto.randomBytes(32).toString('hex');
        const nextExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        await Order.updateOne(
          { _id: o._id },
          { downloadToken, downloadTokenExpiresAt: nextExpiry }
        );
      }

      serializedOrders.push({
        id: String(o._id),
        orderNumber: o.orderNumber,
        totalAmount: o.totalAmount,
        discountAmount: o.discountAmount || 0,
        couponCode: o.couponCode || '',
        paidAt: o.paidAt ? new Date(o.paidAt).toISOString() : o.createdAt,
        downloadToken,
        items: (o.items || []).map((item) => {
          const meta = productMeta.get(String(item.productId));
          return {
            productId: String(item.productId),
            title: item.title,
            slug: item.slug,
            price: item.price,
            quantity: item.quantity,
            imageUrl: item.imageUrl || meta?.imageUrl || '',
            hasPdf: Boolean(meta?.hasPdf),
          };
        }),
      });
    }

    return res.status(200).json({
      success: true,
      user: {
        id: String(user._id),
        email: user.email,
        name: user.name || '',
        phone: user.phone || '',
      },
      orders: serializedOrders,
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateMyProfile(req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ success: false, message: 'Database is not connected.' });
    }

    const { email } = req.userSession;
    const name =
      typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 80) : undefined;
    const phone =
      typeof req.body?.phone === 'string'
        ? req.body.phone.replace(/[^0-9]/g, '').slice(0, 15)
        : undefined;

    if (phone !== undefined && phone !== '' && !PHONE_RE.test(phone)) {
      return res.status(400).json({
        success: false,
        message: 'Enter a valid 10-digit mobile number.',
      });
    }

    const update = {};
    if (name !== undefined) update.name = name;
    if (phone !== undefined) update.phone = phone;

    const user = await User.findOneAndUpdate({ email }, update, { new: true }).lean();
    if (!user) {
      return res.status(404).json({ success: false, message: 'Account not found.' });
    }

    return res.status(200).json({
      success: true,
      user: {
        id: String(user._id),
        email: user.email,
        name: user.name || '',
        phone: user.phone || '',
      },
    });
  } catch (error) {
    return next(error);
  }
}
