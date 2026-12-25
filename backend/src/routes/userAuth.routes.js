import { Router } from 'express';
import {
  getMyAccount,
  requestOtp,
  requireUserSession,
  updateMyProfile,
  verifyOtp,
} from '../controllers/userAuth.controller.js';
import { uploadLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.post('/request-otp', uploadLimiter, requestOtp);
router.post('/verify-otp', uploadLimiter, verifyOtp);
router.get('/me', requireUserSession, getMyAccount);
router.patch('/profile', requireUserSession, updateMyProfile);

export default router;
