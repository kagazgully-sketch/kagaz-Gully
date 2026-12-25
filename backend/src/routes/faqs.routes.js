import { Router } from 'express';
import {
  createFaq,
  deleteFaq,
  getAdminFaqs,
  getPublicFaqs,
  updateFaq,
} from '../controllers/faqs.controller.js';
import { requireApiKey } from '../middleware/requireApiKey.js';
import { uploadLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.get('/', getPublicFaqs);
router.get('/admin', requireApiKey, getAdminFaqs);
router.post('/', uploadLimiter, requireApiKey, createFaq);
router.patch('/:id', uploadLimiter, requireApiKey, updateFaq);
router.delete('/:id', uploadLimiter, requireApiKey, deleteFaq);

export default router;
