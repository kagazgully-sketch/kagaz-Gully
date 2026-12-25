import { Router } from 'express';
import {
  createVideo,
  deleteVideo,
  getAdminVideos,
  getPublicVideos,
  updateVideo,
} from '../controllers/videos.controller.js';
import { requireApiKey } from '../middleware/requireApiKey.js';
import { uploadLimiter } from '../middleware/rateLimiter.js';
import { uploadVideoAndThumb } from '../middleware/upload.js';

const router = Router();

const videoFields = uploadVideoAndThumb.fields([
  { name: 'video', maxCount: 1 },
  { name: 'thumbnail', maxCount: 1 },
]);

router.get('/', getPublicVideos);
router.get('/admin', requireApiKey, getAdminVideos);
router.post('/', uploadLimiter, requireApiKey, videoFields, createVideo);
router.patch('/:id', uploadLimiter, requireApiKey, videoFields, updateVideo);
router.delete('/:id', uploadLimiter, requireApiKey, deleteVideo);

export default router;
