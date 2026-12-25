import { Router } from 'express';
import {
  createPack,
  deletePack,
  getAdminPacks,
  getPacks,
  updatePack,
} from '../controllers/packs.controller.js';
import { requireApiKey } from '../middleware/requireApiKey.js';
import { uploadLimiter } from '../middleware/rateLimiter.js';
import { uploadImage } from '../middleware/upload.js';

const router = Router();

router.get('/', getPacks);
router.get('/admin', requireApiKey, getAdminPacks);
router.post('/', uploadLimiter, requireApiKey, uploadImage.single('image'), createPack);
router.patch('/:id', uploadLimiter, requireApiKey, uploadImage.single('image'), updatePack);
router.delete('/:id', uploadLimiter, requireApiKey, deletePack);

export default router;
