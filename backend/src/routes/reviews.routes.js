import { Router } from 'express';
import {
  createReview,
  deleteReview,
  getAdminReviews,
  getProductReviews,
} from '../controllers/reviews.controller.js';
import { requireApiKey } from '../middleware/requireApiKey.js';
import { uploadLimiter } from '../middleware/rateLimiter.js';
import { uploadProductMedia } from '../middleware/upload.js';

const router = Router();

router.get('/product/:productId', getProductReviews);
router.post('/', uploadLimiter, uploadProductMedia.array('images', 3), createReview);

router.get('/admin', requireApiKey, getAdminReviews);
router.delete('/:id', uploadLimiter, requireApiKey, deleteReview);

export default router;
