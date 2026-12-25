import { Router } from 'express';
import {
  createCollection,
  deleteCollection,
  getCollectionBySlug,
  getCollections,
  updateCollection,
} from '../controllers/collections.controller.js';
import { requireApiKey } from '../middleware/requireApiKey.js';
import { uploadLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.get('/', getCollections);
router.get('/:slug', getCollectionBySlug);
router.post('/', uploadLimiter, requireApiKey, createCollection);
router.patch('/:id', uploadLimiter, requireApiKey, updateCollection);
router.delete('/:id', uploadLimiter, requireApiKey, deleteCollection);

export default router;
