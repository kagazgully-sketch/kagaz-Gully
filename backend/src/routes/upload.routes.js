import { Router } from 'express';
import { hasValidImageSignature, uploadImage, uploadVideoAndThumb } from '../middleware/upload.js';
import { requireApiKey } from '../middleware/requireApiKey.js';
import { uploadLimiter } from '../middleware/rateLimiter.js';
import {
  cloudinary,
  uploadBufferToCloudinary,
  uploadVideoBufferToCloudinary,
} from '../config/cloudinary.js';

const router = Router();

const SAFE_FOLDER_REGEX = /^[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*$/;

function sanitizeFolder(rawFolder, fallback = 'kagaz-gully') {
  if (typeof rawFolder !== 'string' || !rawFolder.trim()) {
    return fallback;
  }
  const trimmed = rawFolder.trim();
  if (trimmed.includes('..') || !SAFE_FOLDER_REGEX.test(trimmed)) {
    return null;
  }
  return trimmed;
}

router.use(uploadLimiter);
router.use(requireApiKey);

/**
 * POST /api/upload/image
 */
router.post('/image', uploadImage.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image file provided' });
    }

    if (!hasValidImageSignature(req.file.buffer)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid image file signature',
      });
    }

    const folder = sanitizeFolder(req.body?.folder, 'kagaz-gully');
    if (!folder) {
      return res.status(400).json({ success: false, message: 'Invalid folder name' });
    }

    const result = await uploadBufferToCloudinary(req.file.buffer, folder);
    return res.status(201).json({
      success: true,
      data: {
        url: result.secure_url,
        publicId: result.public_id,
      },
    });
  } catch (error) {
    return next(error);
  }
});

/**
 * POST /api/upload/video
 */
router.post('/video', uploadVideoAndThumb.single('video'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No video file provided' });
    }

    const folder = sanitizeFolder(req.body?.folder, 'kagaz-gully/videos');
    if (!folder) {
      return res.status(400).json({ success: false, message: 'Invalid folder name' });
    }

    const result = await uploadVideoBufferToCloudinary(req.file.buffer, folder);
    return res.status(201).json({
      success: true,
      data: {
        url: result.secure_url,
        publicId: result.public_id,
      },
    });
  } catch (error) {
    return next(error);
  }
});

/**
 * DELETE /api/upload/image
 */
router.delete('/image', async (req, res, next) => {
  try {
    const { publicId } = req.body;
    if (typeof publicId !== 'string' || !publicId || publicId.includes('..')) {
      return res.status(400).json({ success: false, message: 'Valid publicId is required' });
    }

    const result = await cloudinary.uploader.destroy(publicId);
    return res.status(200).json({ success: true, result });
  } catch (error) {
    return next(error);
  }
});

export default router;
