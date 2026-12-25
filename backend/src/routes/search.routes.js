import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { globalSearch } from '../controllers/search.controller.js';

const router = Router();

const searchLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many search requests, please slow down.',
  },
});

router.get('/', searchLimiter, globalSearch);

export default router;
