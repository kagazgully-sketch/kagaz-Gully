import { Router } from 'express';
import { getSettings, updateSettings } from '../controllers/settings.controller.js';
import { requireApiKey } from '../middleware/requireApiKey.js';
import { uploadLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.get('/', getSettings);
router.put('/', uploadLimiter, requireApiKey, updateSettings);

export default router;
