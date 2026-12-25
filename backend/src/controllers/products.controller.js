import mongoose from 'mongoose';
import { Product } from '../models/Product.model.js';
import { PlayVideo } from '../models/PlayVideo.model.js';
import {
  cloudinary,
  uploadBufferToCloudinary,
  uploadPdfBufferToCloudinary,
} from '../config/cloudinary.js';
import { hasValidImageSignature, hasValidPdfSignature } from '../middleware/upload.js';
import { isSafeUrlOrPath, slugify } from '../utils/validators.js';
import { getReviewStatsMap } from '../utils/reviewStats.js';

function parseCollectionIds(raw) {
  if (!raw) return [];
  let arr = raw;
  if (typeof raw === 'string') {
    try {
      arr = JSON.parse(raw);
    } catch {
      arr = raw.split(',').map((s) => s.trim());
    }
  }
  if (!Array.isArray(arr)) return [];
  return arr.filter((id) => mongoose.isValidObjectId(id));
}

function parseExistingDetailImages(raw) {
  if (!raw) return [];
  let arr = raw;
  if (typeof raw === 'string') {
    try {
      arr = JSON.parse(raw);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(arr)) return [];
  return arr
    .filter((item) => item && isSafeUrlOrPath(item.url || item))
    .map((item) =>
      typeof item === 'string'
        ? { url: item.trim(), publicId: '' }
        : {
            url: String(item.url).trim(),
            publicId: typeof item.publicId === 'string' ? item.publicId : '',
          }
    );
}

function sanitizeHexColor(raw) {
  if (typeof raw !== 'string') return '#ffffff';
  const trimmed = raw.trim();
  return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed : '#ffffff';
}

function sanitizeProductHtml(raw) {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '')
    .replace(/<\/?(iframe|object|embed|form|meta|link|base)[^>]*>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(["'])\s*(javascript:|data:text\/html)/gi, '$1=$2#')
    .trim()
    .slice(0, 20000);
}

function serializeProduct(p) {
  return {
    id: String(p._id),
    title: p.title,
    slug: p.slug,
    description: p.description || '',
    detailsHtml: p.detailsHtml || '',
    price: p.price ?? 0,
    mrp: p.mrp ?? 0,
    imageUrl: p.imageUrl || '',
    detailImages: (p.detailImages || []).map((img) => ({
      url: img.url,
      publicId: img.publicId || '',
    })),
    href: p.link || `/products/${p.slug}`,
    ageGroup: p.ageGroup || '2-5',
    badge: p.badge || '',
    badgeColor: p.badgeColor || '#ffffff',
    cardTag: p.cardTag || '',
    formatLabel: p.formatLabel || 'Printable PDF',
    rating: p.rating ?? 4.8,
    reviewCount: p.reviewCount ?? 0,
    relatedCollectionId: p.relatedCollectionId ? String(p.relatedCollectionId) : '',
    saleEndsAt: p.saleEndsAt ? new Date(p.saleEndsAt).toISOString() : '',
    saleTotalMinutes: p.saleTotalMinutes ?? 180,
    collections: (p.collections || []).map((c) =>
      typeof c === 'object' && c !== null && '_id' in c
        ? { id: String(c._id), name: c.name, slug: c.slug }
        : String(c)
    ),
    order: p.order ?? 0,
    isPublished: Boolean(p.isPublished),
  };
}

async function uploadDetailFiles(files) {
  if (!Array.isArray(files) || files.length === 0) return [];
  for (const file of files) {
    if (!hasValidImageSignature(file.buffer)) {
      const err = new Error('Invalid detail image file signature');
      err.statusCode = 400;
      throw err;
    }
  }
  const results = await Promise.all(
    files.map((file) =>
      uploadBufferToCloudinary(file.buffer, 'kagaz-gully/products/details')
    )
  );
  return results.map((r) => ({ url: r.secure_url, publicId: r.public_id }));
}

export async function getPublicProducts(req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(200).json({ success: true, products: [] });
    }

    const filter = { isPublished: true };
    if (typeof req.query.collection === 'string' && mongoose.isValidObjectId(req.query.collection)) {
      filter.collections = req.query.collection;
    }

    const products = await Product.find(filter)
      .select('title slug description price mrp imageUrl link ageGroup badge badgeColor cardTag formatLabel rating reviewCount relatedCollectionId saleEndsAt saleTotalMinutes collections order isPublished')
      .populate('collections', 'name slug')
      .sort({ order: 1, createdAt: -1 })
      .limit(50)
      .lean();

    const statsMap = await getReviewStatsMap(products.map((p) => p._id));

    return res.status(200).json({
      success: true,
      products: products.map((p) => {
        const serialized = serializeProduct(p);
        const stats = statsMap.get(String(p._id));
        return {
          ...serialized,
          rating: stats ? stats.rating : 0,
          reviewCount: stats ? stats.reviewCount : 0,
        };
      }),
    });
  } catch (error) {
    return next(error);
  }
}

export async function getProductBySlug(req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const slug = slugify(req.params.slug);
    const product = await Product.findOne({ slug, isPublished: true })
      .populate('collections', 'name slug')
      .lean();

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const [linkedVideo, statsMap] = await Promise.all([
      PlayVideo.findOne({
        productId: product._id,
        isPublished: true,
      })
        .select('title videoUrl thumbnailUrl')
        .sort({ order: 1, createdAt: -1 })
        .lean(),
      getReviewStatsMap([product._id]),
    ]);

    const stats = statsMap.get(String(product._id));

    return res.status(200).json({
      success: true,
      product: {
        ...serializeProduct(product),
        rating: stats ? stats.rating : 0,
        reviewCount: stats ? stats.reviewCount : 0,
        video: linkedVideo
          ? {
              title: linkedVideo.title,
              videoUrl: linkedVideo.videoUrl,
              thumbnailUrl: linkedVideo.thumbnailUrl || '',
            }
          : null,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function getAdminProducts(_req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ success: false, message: 'Database is not connected.' });
    }

    const products = await Product.find({})
      .select('title slug description detailsHtml price mrp imageUrl detailImages pdfUrl link ageGroup badge badgeColor cardTag formatLabel rating reviewCount relatedCollectionId saleEndsAt saleTotalMinutes collections order isPublished createdAt')
      .populate('collections', 'name slug')
      .sort({ order: 1, createdAt: -1 })
      .lean();

    const statsMap = await getReviewStatsMap(products.map((p) => p._id));

    return res.status(200).json({
      success: true,
      products: products.map((p) => {
        const serialized = serializeProduct(p);
        const stats = statsMap.get(String(p._id));
        return {
          ...serialized,
          hasPdf: Boolean(p.pdfUrl),
          pdfUrl: p.pdfUrl || '',
          rating: stats ? stats.rating : 0,
          reviewCount: stats ? stats.reviewCount : 0,
        };
      }),
    });
  } catch (error) {
    return next(error);
  }
}

export async function createProduct(req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ success: false, message: 'Database is not connected.' });
    }

    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    if (!title) {
      return res.status(400).json({ success: false, message: 'Product title is required' });
    }

    const slug = slugify(req.body?.slug || title);
    if (!slug) {
      return res.status(400).json({ success: false, message: 'Valid slug is required' });
    }

    const cardFile = req.files?.image?.[0];
    let imageUrl = typeof req.body?.imageUrl === 'string' ? req.body.imageUrl.trim() : '';
    let cloudinaryPublicId =
      typeof req.body?.cloudinaryPublicId === 'string'
        ? req.body.cloudinaryPublicId.trim()
        : '';

    if (cardFile) {
      if (!hasValidImageSignature(cardFile.buffer)) {
        return res.status(400).json({ success: false, message: 'Invalid image file signature' });
      }
      const uploaded = await uploadBufferToCloudinary(cardFile.buffer, 'kagaz-gully/products');
      imageUrl = uploaded.secure_url;
      cloudinaryPublicId = uploaded.public_id;
    }

    if (!isSafeUrlOrPath(imageUrl)) {
      return res.status(400).json({ success: false, message: 'Valid card image or imageUrl is required' });
    }

    const detailFiles = req.files?.detailImages || [];
    const uploadedDetails = await uploadDetailFiles(detailFiles);
    const existingDetails = parseExistingDetailImages(req.body?.detailImages);
    const detailImages = [...existingDetails, ...uploadedDetails];

    let pdfUrl =
      typeof req.body?.pdfUrl === 'string' && isSafeUrlOrPath(req.body.pdfUrl)
        ? req.body.pdfUrl.trim()
        : '';
    let pdfPublicId = '';
    const pdfFile = req.files?.pdf?.[0];
    if (pdfFile) {
      if (!hasValidPdfSignature(pdfFile.buffer)) {
        return res.status(400).json({ success: false, message: 'Invalid PDF file signature' });
      }
      const uploadedPdf = await uploadPdfBufferToCloudinary(pdfFile.buffer, 'kagaz-gully/pdfs');
      pdfUrl = uploadedPdf.secure_url;
      pdfPublicId = uploadedPdf.public_id;
    }

    const price = Math.max(0, Number(req.body?.price) || 0);
    const mrp = Math.max(0, Number(req.body?.mrp) || 0);
    const order = Number(req.body?.order) || 0;
    const rawLink = typeof req.body?.link === 'string' ? req.body.link.trim() : '';
    const link = rawLink && isSafeUrlOrPath(rawLink) ? rawLink : `/products/${slug}`;
    const collections = parseCollectionIds(req.body?.collections);

    const doc = await Product.create({
      title,
      slug,
      description: typeof req.body?.description === 'string' ? req.body.description.trim() : '',
      detailsHtml: sanitizeProductHtml(req.body?.detailsHtml),
      price,
      mrp,
      imageUrl,
      cloudinaryPublicId,
      pdfUrl,
      pdfPublicId,
      detailImages,
      link,
      ageGroup: typeof req.body?.ageGroup === 'string' && req.body.ageGroup.trim() ? req.body.ageGroup.trim() : '2-5',
      badge: typeof req.body?.badge === 'string' ? req.body.badge.trim().slice(0, 40) : '',
      badgeColor: sanitizeHexColor(req.body?.badgeColor),
      cardTag: typeof req.body?.cardTag === 'string' ? req.body.cardTag.trim().slice(0, 40) : '',
      formatLabel:
        typeof req.body?.formatLabel === 'string' && req.body.formatLabel.trim()
          ? req.body.formatLabel.trim().slice(0, 50)
          : 'Printable PDF',
      rating: req.body?.rating !== undefined ? Math.min(Math.max(Number(req.body.rating) || 0, 0), 5) : 4.8,
      reviewCount: Math.max(0, Number(req.body?.reviewCount) || 0),
      relatedCollectionId: mongoose.isValidObjectId(req.body?.relatedCollectionId)
        ? req.body.relatedCollectionId
        : null,
      saleEndsAt:
        typeof req.body?.saleEndsAt === 'string' && req.body.saleEndsAt.trim()
          ? new Date(req.body.saleEndsAt)
          : null,
      saleTotalMinutes: Math.max(1, Number(req.body?.saleTotalMinutes) || 180),
      collections,
      order,
      isPublished: req.body?.isPublished !== 'false' && req.body?.isPublished !== false,
    });

    await doc.populate('collections', 'name slug');
    return res.status(201).json({ success: true, product: serializeProduct(doc) });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ success: false, message: 'A product with this slug already exists' });
    }
    return next(error);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid product ID' });
    }

    const existing = await Product.findById(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    if (typeof req.body?.title === 'string' && req.body.title.trim()) {
      existing.title = req.body.title.trim();
    }
    if (typeof req.body?.slug === 'string' && req.body.slug.trim()) {
      const nextSlug = slugify(req.body.slug);
      if (nextSlug) existing.slug = nextSlug;
    }
    if (typeof req.body?.description === 'string') {
      existing.description = req.body.description.trim();
    }
    if (typeof req.body?.detailsHtml === 'string') {
      existing.detailsHtml = sanitizeProductHtml(req.body.detailsHtml);
    }
    if (req.body?.price !== undefined) {
      existing.price = Math.max(0, Number(req.body.price) || 0);
    }
    if (req.body?.mrp !== undefined) {
      existing.mrp = Math.max(0, Number(req.body.mrp) || 0);
    }
    if (req.body?.order !== undefined) {
      existing.order = Number(req.body.order) || 0;
    }
    if (typeof req.body?.link === 'string' && isSafeUrlOrPath(req.body.link)) {
      existing.link = req.body.link.trim();
    }
    if (typeof req.body?.ageGroup === 'string' && req.body.ageGroup.trim()) {
      existing.ageGroup = req.body.ageGroup.trim();
    }
    if (typeof req.body?.badge === 'string') {
      existing.badge = req.body.badge.trim().slice(0, 40);
    }
    if (req.body?.badgeColor !== undefined) {
      existing.badgeColor = sanitizeHexColor(req.body.badgeColor);
    }
    if (typeof req.body?.cardTag === 'string') {
      existing.cardTag = req.body.cardTag.trim().slice(0, 40);
    }
    if (typeof req.body?.formatLabel === 'string' && req.body.formatLabel.trim()) {
      existing.formatLabel = req.body.formatLabel.trim().slice(0, 50);
    }
    if (req.body?.rating !== undefined) {
      existing.rating = Math.min(Math.max(Number(req.body.rating) || 0, 0), 5);
    }
    if (req.body?.reviewCount !== undefined) {
      existing.reviewCount = Math.max(0, Number(req.body.reviewCount) || 0);
    }
    if (req.body?.relatedCollectionId !== undefined) {
      existing.relatedCollectionId = mongoose.isValidObjectId(req.body.relatedCollectionId)
        ? req.body.relatedCollectionId
        : null;
    }
    if (req.body?.saleEndsAt !== undefined) {
      if (typeof req.body.saleEndsAt === 'string' && req.body.saleEndsAt.trim()) {
        const parsed = new Date(req.body.saleEndsAt);
        existing.saleEndsAt = Number.isNaN(parsed.getTime()) ? null : parsed;
      } else {
        existing.saleEndsAt = null;
      }
    }
    if (req.body?.saleTotalMinutes !== undefined) {
      existing.saleTotalMinutes = Math.max(1, Number(req.body.saleTotalMinutes) || 180);
    }
    if (req.body?.collections !== undefined) {
      existing.collections = parseCollectionIds(req.body.collections);
    }
    if (req.body?.isPublished !== undefined) {
      existing.isPublished = req.body.isPublished === true || req.body.isPublished === 'true';
    }

    const cardFile = req.files?.image?.[0];
    if (cardFile) {
      if (!hasValidImageSignature(cardFile.buffer)) {
        return res.status(400).json({ success: false, message: 'Invalid image file signature' });
      }
      const uploaded = await uploadBufferToCloudinary(cardFile.buffer, 'kagaz-gully/products');
      if (existing.cloudinaryPublicId) {
        await cloudinary.uploader.destroy(existing.cloudinaryPublicId).catch(() => {});
      }
      existing.imageUrl = uploaded.secure_url;
      existing.cloudinaryPublicId = uploaded.public_id;
    } else if (typeof req.body?.imageUrl === 'string' && isSafeUrlOrPath(req.body.imageUrl)) {
      existing.imageUrl = req.body.imageUrl.trim();
      if (typeof req.body?.cloudinaryPublicId === 'string' && req.body.cloudinaryPublicId.trim()) {
        existing.cloudinaryPublicId = req.body.cloudinaryPublicId.trim();
      }
    }

    const detailFiles = req.files?.detailImages || [];
    if (req.body?.detailImages !== undefined || detailFiles.length > 0) {
      const keptDetails =
        req.body?.detailImages !== undefined
          ? parseExistingDetailImages(req.body.detailImages)
          : existing.detailImages;
      const uploadedDetails = await uploadDetailFiles(detailFiles);
      existing.detailImages = [...keptDetails, ...uploadedDetails];
    }

    const pdfFile = req.files?.pdf?.[0];
    if (pdfFile) {
      if (!hasValidPdfSignature(pdfFile.buffer)) {
        return res.status(400).json({ success: false, message: 'Invalid PDF file signature' });
      }
      const uploadedPdf = await uploadPdfBufferToCloudinary(pdfFile.buffer, 'kagaz-gully/pdfs');
      if (existing.pdfPublicId) {
        await cloudinary.uploader
          .destroy(existing.pdfPublicId, { resource_type: 'raw' })
          .catch(() => {});
      }
      existing.pdfUrl = uploadedPdf.secure_url;
      existing.pdfPublicId = uploadedPdf.public_id;
    } else if (typeof req.body?.pdfUrl === 'string') {
      const trimmedPdf = req.body.pdfUrl.trim();
      if (trimmedPdf === '') {
        existing.pdfUrl = '';
      } else if (isSafeUrlOrPath(trimmedPdf)) {
        existing.pdfUrl = trimmedPdf;
      }
    }

    await existing.save();
    await existing.populate('collections', 'name slug');
    return res.status(200).json({ success: true, product: serializeProduct(existing) });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ success: false, message: 'A product with this slug already exists' });
    }
    return next(error);
  }
}

export async function deleteProduct(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid product ID' });
    }

    const doc = await Product.findByIdAndDelete(id);
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const publicIds = [
      doc.cloudinaryPublicId,
      ...(doc.detailImages || []).map((img) => img.publicId),
    ].filter(Boolean);

    await Promise.all(
      publicIds.map((pid) => cloudinary.uploader.destroy(pid).catch(() => {}))
    );

    return res.status(200).json({ success: true, message: 'Product deleted' });
  } catch (error) {
    return next(error);
  }
}
