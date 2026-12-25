import mongoose from 'mongoose';
import { cloudinary, uploadBufferToCloudinary } from '../config/cloudinary.js';
import { hasValidImageSignature } from '../middleware/upload.js';
import { Product } from '../models/Product.model.js';
import { Review } from '../models/Review.model.js';

function serializeReview(r) {
  const productObj =
    r.productId && typeof r.productId === 'object' && '_id' in r.productId
      ? {
          id: String(r.productId._id),
          title: r.productId.title || '',
          slug: r.productId.slug || '',
        }
      : null;

  return {
    id: String(r._id),
    productId: productObj ? productObj.id : String(r.productId),
    product: productObj,
    authorName: r.authorName,
    headline: r.headline || '',
    rating: r.rating,
    comment: r.comment,
    images: (r.images || []).map((img) => ({
      url: img.url,
      publicId: img.publicId || '',
    })),
    createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : '',
  };
}

async function buildSummary(productId) {
  const rows = await Review.find({ productId }).select('rating').lean();
  const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  let sum = 0;

  for (const row of rows) {
    const val = Math.min(5, Math.max(1, Math.round(Number(row.rating) || 5)));
    counts[val] += 1;
    sum += val;
  }

  const total = rows.length;
  const average = total > 0 ? Number((sum / total).toFixed(1)) : 0;

  return { average, total, counts };
}

async function syncProductStats(productId) {
  const summary = await buildSummary(productId);
  await Product.findByIdAndUpdate(productId, {
    rating: summary.total > 0 ? summary.average : 4.9,
    reviewCount: summary.total,
  });
  return summary;
}

export async function getProductReviews(req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(200).json({
        success: true,
        reviews: [],
        summary: { average: 0, total: 0, counts: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } },
      });
    }

    const { productId } = req.params;
    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ success: false, message: 'Invalid product ID' });
    }

    const [reviews, summary] = await Promise.all([
      Review.find({ productId }).sort({ createdAt: -1 }).limit(100).lean(),
      buildSummary(productId),
    ]);

    return res.status(200).json({
      success: true,
      reviews: reviews.map(serializeReview),
      summary,
    });
  } catch (error) {
    return next(error);
  }
}

export async function createReview(req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ success: false, message: 'Database is not connected.' });
    }

    const productId = req.body?.productId;
    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ success: false, message: 'Valid productId is required' });
    }

    const productExists = await Product.exists({ _id: productId });
    if (!productExists) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const authorName =
      typeof req.body?.authorName === 'string'
        ? req.body.authorName.trim().slice(0, 60)
        : '';
    const headline =
      typeof req.body?.headline === 'string'
        ? req.body.headline.trim().slice(0, 100)
        : '';
    const comment =
      typeof req.body?.comment === 'string'
        ? req.body.comment.trim().slice(0, 1000)
        : '';
    const rating = Number(req.body?.rating);

    if (!authorName) {
      return res.status(400).json({ success: false, message: 'Your name is required' });
    }
    if (!comment) {
      return res.status(400).json({ success: false, message: 'Review comment is required' });
    }
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
    }

    const files = Array.isArray(req.files) ? req.files.slice(0, 3) : [];
    for (const file of files) {
      if (!hasValidImageSignature(file.buffer)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid image file. Only JPG, PNG, and WebP are allowed.',
        });
      }
    }

    const uploadedImages =
      files.length > 0
        ? await Promise.all(
            files.map((file) =>
              uploadBufferToCloudinary(file.buffer, 'kagaz-gully/reviews')
            )
          )
        : [];

    const images = uploadedImages.map((u) => ({
      url: u.secure_url,
      publicId: u.public_id || '',
    }));

    const doc = await Review.create({
      productId,
      authorName,
      headline,
      rating: Math.round(rating),
      comment,
      images,
    });

    const summary = await syncProductStats(productId);

    return res.status(201).json({
      success: true,
      review: serializeReview(doc),
      summary,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getAdminReviews(_req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ success: false, message: 'Database is not connected.' });
    }

    const reviews = await Review.find({})
      .populate('productId', 'title slug')
      .sort({ createdAt: -1 })
      .limit(300)
      .lean();

    return res.status(200).json({
      success: true,
      reviews: reviews.map(serializeReview),
    });
  } catch (error) {
    return next(error);
  }
}

export async function deleteReview(req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ success: false, message: 'Database is not connected.' });
    }

    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid review ID' });
    }

    const existing = await Review.findByIdAndDelete(id).lean();
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    if (Array.isArray(existing.images)) {
      await Promise.allSettled(
        existing.images
          .filter((img) => img?.publicId)
          .map((img) => cloudinary.uploader.destroy(img.publicId))
      );
    }

    await syncProductStats(existing.productId);

    return res.status(200).json({ success: true, deletedId: id });
  } catch (error) {
    return next(error);
  }
}
