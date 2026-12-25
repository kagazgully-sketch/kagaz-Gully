import mongoose from 'mongoose';
import { ActivityPack } from '../models/ActivityPack.model.js';
import { cloudinary, uploadBufferToCloudinary } from '../config/cloudinary.js';
import { hasValidImageSignature } from '../middleware/upload.js';

function slugify(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function isSafeUrlOrPath(value) {
  if (typeof value !== 'string' || !value.trim()) return false;
  const trimmed = value.trim();
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * GET /api/packs
 * Public: returns published individual activity packs for the homepage carousel.
 */
export async function getPacks(req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(200).json({
        success: true,
        total: 0,
        packs: [],
      });
    }

    const parsedLimit = Number.parseInt(req.query.limit, 10);
    const limit = Number.isFinite(parsedLimit)
      ? Math.min(Math.max(parsedLimit, 1), 50)
      : 20;

    const [packs, total] = await Promise.all([
      ActivityPack.find({ isPublished: true })
        .select('title slug imageUrl link price ageGroup order')
        .sort({ order: 1, createdAt: -1 })
        .limit(limit)
        .lean(),
      ActivityPack.countDocuments({ isPublished: true }),
    ]);

    return res.status(200).json({
      success: true,
      total,
      packs: packs.map((pack) => ({
        id: String(pack._id),
        title: pack.title,
        slug: pack.slug,
        imageUrl: pack.imageUrl,
        href: pack.link || `/activity-packs/${pack.slug}`,
        price: pack.price,
        ageGroup: pack.ageGroup,
      })),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/packs
 * Protected (requireApiKey): pushes a new pack to MongoDB (and uploads image to Cloudinary if file provided).
 */
export async function createPack(req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: 'Database is not connected.',
      });
    }

    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    if (!title) {
      return res.status(400).json({
        success: false,
        message: 'title is required',
      });
    }

    const slug = slugify(req.body?.slug || title);
    if (!slug) {
      return res.status(400).json({
        success: false,
        message: 'Valid slug or title is required',
      });
    }

    let imageUrl =
      typeof req.body?.imageUrl === 'string' ? req.body.imageUrl.trim() : '';
    let cloudinaryPublicId = '';

    if (req.file) {
      if (!hasValidImageSignature(req.file.buffer)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid image file signature',
        });
      }
      const uploaded = await uploadBufferToCloudinary(
        req.file.buffer,
        'kagaz-gully/packs'
      );
      imageUrl = uploaded.secure_url;
      cloudinaryPublicId = uploaded.public_id;
    }

    if (!isSafeUrlOrPath(imageUrl)) {
      return res.status(400).json({
        success: false,
        message: 'Valid image file or imageUrl is required',
      });
    }

    const rawLink = typeof req.body?.link === 'string' ? req.body.link.trim() : '';
    const link = rawLink && isSafeUrlOrPath(rawLink) ? rawLink : `/activity-packs/${slug}`;

    const price = Number(req.body?.price) || 0;
    const order = Number(req.body?.order) || 0;
    const ageGroup =
      typeof req.body?.ageGroup === 'string' && req.body.ageGroup.trim()
        ? req.body.ageGroup.trim()
        : '2-5';

    const pack = await ActivityPack.create({
      title,
      slug,
      imageUrl,
      cloudinaryPublicId,
      link,
      price: Math.max(0, price),
      ageGroup,
      order,
      isPublished: true,
    });

    return res.status(201).json({
      success: true,
      pack: {
        id: String(pack._id),
        title: pack.title,
        slug: pack.slug,
        imageUrl: pack.imageUrl,
        href: pack.link,
        price: pack.price,
        ageGroup: pack.ageGroup,
      },
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A pack with this slug already exists',
      });
    }
    return next(error);
  }
}

/**
 * GET /api/packs/admin
 * Protected (requireApiKey): returns all packs (including unpublished) for the admin panel.
 */
export async function getAdminPacks(_req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: 'Database is not connected.',
      });
    }

    const packs = await ActivityPack.find({})
      .select('title slug imageUrl link price ageGroup order isPublished createdAt')
      .sort({ order: 1, createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      total: packs.length,
      packs: packs.map((pack) => ({
        id: String(pack._id),
        title: pack.title,
        slug: pack.slug,
        imageUrl: pack.imageUrl,
        href: pack.link || `/activity-packs/${pack.slug}`,
        price: pack.price,
        ageGroup: pack.ageGroup,
        order: pack.order,
        isPublished: pack.isPublished,
      })),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PATCH /api/packs/:id
 * Protected (requireApiKey): updates pack fields and/or replaces image on Cloudinary.
 */
export async function updatePack(req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: 'Database is not connected.',
      });
    }

    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid pack ID' });
    }

    const existing = await ActivityPack.findById(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Pack not found' });
    }

    if (typeof req.body?.title === 'string' && req.body.title.trim()) {
      existing.title = req.body.title.trim();
    }
    if (typeof req.body?.slug === 'string' && req.body.slug.trim()) {
      const nextSlug = slugify(req.body.slug);
      if (nextSlug) existing.slug = nextSlug;
    }
    if (typeof req.body?.link === 'string' && req.body.link.trim()) {
      const nextLink = req.body.link.trim();
      if (isSafeUrlOrPath(nextLink)) existing.link = nextLink;
    }
    if (req.body?.price !== undefined) {
      existing.price = Math.max(0, Number(req.body.price) || 0);
    }
    if (req.body?.order !== undefined) {
      existing.order = Number(req.body.order) || 0;
    }
    if (typeof req.body?.ageGroup === 'string' && req.body.ageGroup.trim()) {
      existing.ageGroup = req.body.ageGroup.trim();
    }
    if (req.body?.isPublished !== undefined) {
      existing.isPublished =
        req.body.isPublished === true || req.body.isPublished === 'true';
    }

    if (req.file) {
      if (!hasValidImageSignature(req.file.buffer)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid image file signature',
        });
      }
      const uploaded = await uploadBufferToCloudinary(
        req.file.buffer,
        'kagaz-gully/packs'
      );
      if (existing.cloudinaryPublicId) {
        await cloudinary.uploader.destroy(existing.cloudinaryPublicId).catch(() => {});
      }
      existing.imageUrl = uploaded.secure_url;
      existing.cloudinaryPublicId = uploaded.public_id;
    } else if (
      typeof req.body?.imageUrl === 'string' &&
      isSafeUrlOrPath(req.body.imageUrl)
    ) {
      existing.imageUrl = req.body.imageUrl.trim();
    }

    await existing.save();

    return res.status(200).json({
      success: true,
      pack: {
        id: String(existing._id),
        title: existing.title,
        slug: existing.slug,
        imageUrl: existing.imageUrl,
        href: existing.link || `/activity-packs/${existing.slug}`,
        price: existing.price,
        ageGroup: existing.ageGroup,
        order: existing.order,
        isPublished: existing.isPublished,
      },
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A pack with this slug already exists',
      });
    }
    return next(error);
  }
}

/**
 * DELETE /api/packs/:id
 * Protected (requireApiKey): deletes a pack from MongoDB and its image from Cloudinary.
 */
export async function deletePack(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid pack ID' });
    }

    const pack = await ActivityPack.findByIdAndDelete(id);
    if (!pack) {
      return res.status(404).json({ success: false, message: 'Pack not found' });
    }

    if (pack.cloudinaryPublicId) {
      await cloudinary.uploader.destroy(pack.cloudinaryPublicId).catch(() => {});
    }

    return res.status(200).json({
      success: true,
      message: 'Pack deleted successfully',
    });
  } catch (error) {
    return next(error);
  }
}
