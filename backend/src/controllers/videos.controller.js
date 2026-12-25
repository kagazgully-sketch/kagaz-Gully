import mongoose from 'mongoose';
import {
  cloudinary,
  uploadBufferToCloudinary,
  uploadVideoBufferToCloudinary,
} from '../config/cloudinary.js';
import { hasValidImageSignature } from '../middleware/upload.js';
import { PlayVideo } from '../models/PlayVideo.model.js';
import { Product } from '../models/Product.model.js';
import { isSafeUrlOrPath } from '../utils/validators.js';

function serializeVideo(v) {
  const prod =
    v.productId && typeof v.productId === 'object' && '_id' in v.productId
      ? v.productId
      : null;

  return {
    id: String(v._id),
    title: v.title || prod?.title || '',
    videoUrl: v.videoUrl,
    thumbnailUrl: v.thumbnailUrl || '',
    productId: prod ? String(prod._id) : String(v.productId),
    productTitle: prod?.title || v.title || '',
    productSlug: prod?.slug || '',
    productPrice: prod?.price ?? 0,
    productMrp: prod?.mrp ?? 0,
    productImageUrl: prod?.imageUrl || v.thumbnailUrl || '',
    productHref: prod ? prod.link || `/products/${prod.slug}` : '/',
    order: v.order ?? 0,
    isPublished: Boolean(v.isPublished),
  };
}

export async function getPublicVideos(_req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(200).json({ success: true, videos: [] });
    }

    const videos = await PlayVideo.find({ isPublished: true })
      .populate('productId', 'title slug price mrp link imageUrl isPublished')
      .sort({ order: 1, createdAt: -1 })
      .lean();

    const active = videos.filter(
      (v) => v.productId && v.productId.isPublished !== false
    );

    return res.status(200).json({
      success: true,
      videos: active.map(serializeVideo),
    });
  } catch (error) {
    return next(error);
  }
}

export async function getAdminVideos(_req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ success: false, message: 'Database is not connected.' });
    }

    const videos = await PlayVideo.find({})
      .populate('productId', 'title slug price mrp link imageUrl')
      .sort({ order: 1, createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      videos: videos.map(serializeVideo),
    });
  } catch (error) {
    return next(error);
  }
}

export async function createVideo(req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ success: false, message: 'Database is not connected.' });
    }

    const productId = req.body?.productId;
    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Valid productId is required.',
      });
    }

    const linkedProduct = await Product.findById(productId).select('title').lean();
    const rawTitle = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const title = rawTitle || linkedProduct?.title || 'Pack Video';

    const videoFile = req.files?.video?.[0];
    let videoUrl =
      typeof req.body?.videoUrl === 'string' ? req.body.videoUrl.trim() : '';
    let videoPublicId =
      typeof req.body?.videoPublicId === 'string'
        ? req.body.videoPublicId.trim()
        : '';

    if (videoFile) {
      const uploaded = await uploadVideoBufferToCloudinary(
        videoFile.buffer,
        'kagaz-gully/videos'
      );
      videoUrl = uploaded.secure_url;
      videoPublicId = uploaded.public_id;
    }

    if (!isSafeUrlOrPath(videoUrl)) {
      return res.status(400).json({
        success: false,
        message: 'Valid video file or videoUrl is required.',
      });
    }

    const thumbFile = req.files?.thumbnail?.[0];
    let thumbnailUrl =
      typeof req.body?.thumbnailUrl === 'string'
        ? req.body.thumbnailUrl.trim()
        : '';
    let thumbnailPublicId =
      typeof req.body?.thumbnailPublicId === 'string'
        ? req.body.thumbnailPublicId.trim()
        : '';

    if (thumbFile) {
      if (!hasValidImageSignature(thumbFile.buffer)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid thumbnail image signature.',
        });
      }
      const uploadedThumb = await uploadBufferToCloudinary(
        thumbFile.buffer,
        'kagaz-gully/videos/thumbs'
      );
      thumbnailUrl = uploadedThumb.secure_url;
      thumbnailPublicId = uploadedThumb.public_id;
    }

    const doc = await PlayVideo.create({
      title,
      videoUrl,
      videoPublicId,
      thumbnailUrl: isSafeUrlOrPath(thumbnailUrl) ? thumbnailUrl : '',
      thumbnailPublicId,
      productId,
      order: Number(req.body?.order) || 0,
      isPublished:
        req.body?.isPublished !== 'false' && req.body?.isPublished !== false,
    });

    await doc.populate('productId', 'title slug price mrp link imageUrl');
    return res.status(201).json({ success: true, video: serializeVideo(doc) });
  } catch (error) {
    return next(error);
  }
}

export async function updateVideo(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid video ID' });
    }

    const existing = await PlayVideo.findById(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Video not found' });
    }

    if (typeof req.body?.title === 'string' && req.body.title.trim()) {
      existing.title = req.body.title.trim();
    }
    if (mongoose.isValidObjectId(req.body?.productId)) {
      existing.productId = req.body.productId;
      if (typeof req.body?.title !== 'string' || !req.body.title.trim()) {
        const linked = await Product.findById(req.body.productId)
          .select('title')
          .lean();
        if (linked?.title) {
          existing.title = linked.title;
        }
      }
    }
    if (req.body?.order !== undefined) {
      existing.order = Number(req.body.order) || 0;
    }
    if (req.body?.isPublished !== undefined) {
      existing.isPublished =
        req.body.isPublished === true || req.body.isPublished === 'true';
    }

    const videoFile = req.files?.video?.[0];
    if (videoFile) {
      const uploaded = await uploadVideoBufferToCloudinary(
        videoFile.buffer,
        'kagaz-gully/videos'
      );
      if (existing.videoPublicId) {
        await cloudinary.uploader
          .destroy(existing.videoPublicId, { resource_type: 'video' })
          .catch(() => {});
      }
      existing.videoUrl = uploaded.secure_url;
      existing.videoPublicId = uploaded.public_id;
    } else if (
      typeof req.body?.videoUrl === 'string' &&
      isSafeUrlOrPath(req.body.videoUrl)
    ) {
      existing.videoUrl = req.body.videoUrl.trim();
    }

    const thumbFile = req.files?.thumbnail?.[0];
    if (thumbFile) {
      if (!hasValidImageSignature(thumbFile.buffer)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid thumbnail image signature.',
        });
      }
      const uploadedThumb = await uploadBufferToCloudinary(
        thumbFile.buffer,
        'kagaz-gully/videos/thumbs'
      );
      if (existing.thumbnailPublicId) {
        await cloudinary.uploader
          .destroy(existing.thumbnailPublicId)
          .catch(() => {});
      }
      existing.thumbnailUrl = uploadedThumb.secure_url;
      existing.thumbnailPublicId = uploadedThumb.public_id;
    } else if (
      typeof req.body?.thumbnailUrl === 'string' &&
      isSafeUrlOrPath(req.body.thumbnailUrl)
    ) {
      existing.thumbnailUrl = req.body.thumbnailUrl.trim();
    }

    await existing.save();
    await existing.populate('productId', 'title slug price mrp link imageUrl');
    return res.status(200).json({ success: true, video: serializeVideo(existing) });
  } catch (error) {
    return next(error);
  }
}

export async function deleteVideo(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid video ID' });
    }

    const doc = await PlayVideo.findByIdAndDelete(id);
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Video not found' });
    }

    await Promise.all([
      doc.videoPublicId
        ? cloudinary.uploader
            .destroy(doc.videoPublicId, { resource_type: 'video' })
            .catch(() => {})
        : Promise.resolve(),
      doc.thumbnailPublicId
        ? cloudinary.uploader.destroy(doc.thumbnailPublicId).catch(() => {})
        : Promise.resolve(),
    ]);

    return res.status(200).json({ success: true });
  } catch (error) {
    return next(error);
  }
}
