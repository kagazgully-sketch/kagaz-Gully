import { Router } from 'express';
import {
  createCoupon,
  deleteCoupon,
  getActiveCoupons,
  getAdminCoupons,
  updateCoupon,
  validateCoupon,
} from '../controllers/coupons.controller.js';
import { requireApiKey } from '../middleware/requireApiKey.js';
import { uploadLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.get('/active', getActiveCoupons);
router.post('/validate', validateCoupon);

router.get('/admin', requireApiKey, getAdminCoupons);
router.post('/', uploadLimiter, requireApiKey, createCoupon);
router.patch('/:id', uploadLimiter, requireApiKey, updateCoupon);
router.delete('/:id', uploadLimiter, requireApiKey, deleteCoupon);

export default router;
