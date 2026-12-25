import { Router } from 'express';
import {
  completeTestCheckout,
  createCheckoutOrder,
  downloadOrderPdf,
  getAdminOrders,
  verifyPayment,
} from '../controllers/orders.controller.js';
import { requireApiKey } from '../middleware/requireApiKey.js';
import { uploadLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.post('/checkout', uploadLimiter, createCheckoutOrder);
router.post('/verify', uploadLimiter, verifyPayment);
router.post('/test-complete', uploadLimiter, completeTestCheckout);
router.get('/download/:token/:productId', downloadOrderPdf);
router.get('/admin', requireApiKey, getAdminOrders);

export default router;
