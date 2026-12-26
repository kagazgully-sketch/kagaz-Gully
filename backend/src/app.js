import compression from 'compression';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import hpp from 'hpp';
import morgan from 'morgan';
import multer from 'multer';
import { apiLimiter } from './middleware/rateLimiter.js';
import { sanitizeRequest } from './middleware/sanitize.js';
import { publicCacheMiddleware } from './utils/responseCache.js';
import assistantRoutes from './routes/assistant.routes.js';
import cartRoutes from './routes/cart.routes.js';
import collectionsRoutes from './routes/collections.routes.js';
import couponsRoutes from './routes/coupons.routes.js';
import faqsRoutes from './routes/faqs.routes.js';
import healthRoutes from './routes/health.routes.js';
import ordersRoutes from './routes/orders.routes.js';
import packsRoutes from './routes/packs.routes.js';
import { razorpayWebhook } from './controllers/orders.controller.js';
import productsRoutes from './routes/products.routes.js';
import reviewsRoutes from './routes/reviews.routes.js';
import searchRoutes from './routes/search.routes.js';
import sectionsRoutes from './routes/sections.routes.js';
import settingsRoutes from './routes/settings.routes.js';
import uploadRoutes from './routes/upload.routes.js';
import userAuthRoutes from './routes/userAuth.routes.js';
import videosRoutes from './routes/videos.routes.js';
import wishlistRoutes from './routes/wishlist.routes.js';

const app = express();
const isProd = process.env.NODE_ENV === 'production';

// Hide framework fingerprint & trust reverse proxy for accurate rate-limit IPs
app.disable('x-powered-by');
app.set('trust proxy', 1);

// Strict HTTP security headers
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'none'"],
        frameAncestors: ["'none'"],
      },
    },
    crossOriginResourcePolicy: { policy: 'same-origin' },
    frameguard: { action: 'deny' },
    referrerPolicy: { policy: 'no-referrer' },
    hsts: isProd
      ? { maxAge: 31536000, includeSubDomains: true, preload: true }
      : false,
  })
);

// Strict CORS allowlist (supports comma-separated origins in CLIENT_URL)
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:3000')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser server-to-server/curl requests with no Origin header
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      const err = new Error('Not allowed by CORS');
      err.statusCode = 403;
      return callback(err);
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key', 'X-Visitor-Id'],
    credentials: true,
    maxAge: 600,
  })
);

// Razorpay webhook needs raw body for HMAC-SHA256 signature verification
app.post(
  '/api/orders/webhook',
  express.raw({ type: 'application/json' }),
  razorpayWebhook
);

app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false, limit: '100kb' }));
app.use(compression({ threshold: 512 }));
app.use(hpp());
app.use(sanitizeRequest);

// Serve RAM-cached public GET responses in <1ms before rate-limiting
app.use(publicCacheMiddleware);
app.use('/api', apiLimiter);

app.use(morgan(isProd ? 'combined' : 'dev'));

app.use('/api/assistant', assistantRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/collections', collectionsRoutes);
app.use('/api/coupons', couponsRoutes);
app.use('/api/faqs', faqsRoutes);
app.use('/api/health', healthRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/packs', packsRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/reviews', reviewsRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/sections', sectionsRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/auth', userAuthRoutes);
app.use('/api/videos', videosRoutes);
app.use('/api/wishlist', wishlistRoutes);

app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    const status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    return res.status(status).json({
      success: false,
      message: err.message,
    });
  }

  const statusCode = err.statusCode || 500;
  const message =
    isProd && statusCode >= 500
      ? 'Internal Server Error'
      : err.message || 'Internal Server Error';

  return res.status(statusCode).json({
    success: false,
    message,
  });
});

export default app;
