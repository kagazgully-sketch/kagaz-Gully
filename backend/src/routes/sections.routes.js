import { Router } from 'express';
import {
  createSection,
  deleteSection,
  getAdminSections,
  getPublicSections,
  updateSection,
} from '../controllers/sections.controller.js';
import { requireApiKey } from '../middleware/requireApiKey.js';
import { uploadLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.get('/', getPublicSections);
router.get('/admin', requireApiKey, getAdminSections);
router.post('/', uploadLimiter, requireApiKey, createSection);
router.patch('/:id', uploadLimiter, requireApiKey, updateSection);
router.delete('/:id', uploadLimiter, requireApiKey, deleteSection);

export default router;
