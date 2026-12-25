import mongoose from 'mongoose';
import { Collection } from '../models/Collection.model.js';
import { Product } from '../models/Product.model.js';
import { HomeSection } from '../models/HomeSection.model.js';
import { slugify } from '../utils/validators.js';
import { getReviewStatsMap } from '../utils/reviewStats.js';

export async function getCollections(_req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(200).json({ success: true, collections: [] });
    }

    const collections = await Collection.find({})
      .select('name slug description isActive createdAt')
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      collections: collections.map((c) => ({
        id: String(c._id),
        name: c.name,
        slug: c.slug,
        description: c.description || '',
        isActive: c.isActive,
      })),
    });
  } catch (error) {
    return next(error);
  }
}

export async function getCollectionBySlug(req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(404).json({ success: false, message: 'Collection not found' });
    }

    const slug = slugify(req.params.slug);
    const collection = await Collection.findOne({ slug, isActive: true }).lean();
    if (!collection) {
      return res.status(404).json({ success: false, message: 'Collection not found' });
    }

    const products = await Product.find({
      isPublished: true,
      collections: collection._id,
    })
      .select(
        'title slug description price mrp imageUrl link ageGroup badge badgeColor cardTag formatLabel rating reviewCount relatedCollectionId saleEndsAt saleTotalMinutes order'
      )
      .sort({ order: 1, createdAt: -1 })
      .lean();

    const pool = products.map((p) => ({
      id: String(p._id),
      title: p.title,
      imageUrl: p.imageUrl || '',
      href: p.link || `/products/${p.slug}`,
    }));

    const statsMap = await getReviewStatsMap(products.map((p) => p._id));

    return res.status(200).json({
      success: true,
      collection: {
        id: String(collection._id),
        name: collection.name,
        slug: collection.slug,
        description: collection.description || '',
      },
      products: products.map((p) => {
        const pid = String(p._id);
        const stats = statsMap.get(pid);
        const others = pool.filter((item) => item.id !== pid).slice(0, 3);
        return {
          id: pid,
          title: p.title,
          slug: p.slug,
          description: p.description || '',
          price: p.price ?? 0,
          mrp: p.mrp ?? 0,
          imageUrl: p.imageUrl || '',
          href: p.link || `/products/${p.slug}`,
          ageGroup: p.ageGroup || '2-5',
          badge: p.badge || '',
          badgeColor: p.badgeColor || '#ffffff',
          cardTag: p.cardTag || collection.name,
          formatLabel: p.formatLabel || 'Printable PDF',
          rating: stats ? stats.rating : 0,
          reviewCount: stats ? stats.reviewCount : 0,
          saleEndsAt: p.saleEndsAt ? new Date(p.saleEndsAt).toISOString() : '',
          saleTotalMinutes: p.saleTotalMinutes ?? 180,
          relatedThumbs: others,
          relatedCollectionHref: `/collections/${collection.slug}`,
        };
      }),
    });
  } catch (error) {
    return next(error);
  }
}

export async function createCollection(req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ success: false, message: 'Database is not connected.' });
    }

    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    if (!name) {
      return res.status(400).json({ success: false, message: 'Collection name is required' });
    }

    const slug = slugify(req.body?.slug || name);
    if (!slug) {
      return res.status(400).json({ success: false, message: 'Valid slug is required' });
    }

    const description =
      typeof req.body?.description === 'string' ? req.body.description.trim() : '';

    const doc = await Collection.create({
      name,
      slug,
      description,
      isActive: req.body?.isActive !== false,
    });

    return res.status(201).json({
      success: true,
      collection: {
        id: String(doc._id),
        name: doc.name,
        slug: doc.slug,
        description: doc.description,
        isActive: doc.isActive,
      },
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ success: false, message: 'Collection slug already exists' });
    }
    return next(error);
  }
}

export async function updateCollection(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid collection ID' });
    }

    const updates = {};
    if (typeof req.body?.name === 'string' && req.body.name.trim()) {
      updates.name = req.body.name.trim();
    }
    if (typeof req.body?.slug === 'string' && req.body.slug.trim()) {
      const nextSlug = slugify(req.body.slug);
      if (nextSlug) updates.slug = nextSlug;
    }
    if (typeof req.body?.description === 'string') {
      updates.description = req.body.description.trim();
    }
    if (req.body?.isActive !== undefined) {
      updates.isActive = req.body.isActive === true || req.body.isActive === 'true';
    }

    const doc = await Collection.findByIdAndUpdate(id, { $set: updates }, { new: true }).lean();
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Collection not found' });
    }

    return res.status(200).json({
      success: true,
      collection: {
        id: String(doc._id),
        name: doc.name,
        slug: doc.slug,
        description: doc.description || '',
        isActive: doc.isActive,
      },
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ success: false, message: 'Collection slug already exists' });
    }
    return next(error);
  }
}

export async function deleteCollection(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid collection ID' });
    }

    const doc = await Collection.findByIdAndDelete(id);
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Collection not found' });
    }

    await Promise.all([
      Product.updateMany({ collections: id }, { $pull: { collections: id } }),
      HomeSection.deleteMany({ collectionId: id }),
    ]);

    return res.status(200).json({ success: true, message: 'Collection deleted' });
  } catch (error) {
    return next(error);
  }
}
