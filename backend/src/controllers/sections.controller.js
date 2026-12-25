import mongoose from 'mongoose';
import { Collection } from '../models/Collection.model.js';
import { HomeSection } from '../models/HomeSection.model.js';
import { Product } from '../models/Product.model.js';
import { isSafeUrlOrPath } from '../utils/validators.js';
import { getReviewStatsMap } from '../utils/reviewStats.js';

function pickRandomOthers(pool, excludeId, count = 3) {
  const candidates = pool.filter((item) => item.id !== excludeId);
  for (let i = candidates.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }
  return candidates.slice(0, count);
}

/**
 * GET /api/sections
 * Public: single batched query for all published homepage sections + their collection's products + related thumbs.
 */
export async function getPublicSections(_req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(200).json({ success: true, sections: [] });
    }

    const sections = await HomeSection.find({ isPublished: true })
      .populate('collectionId', 'name slug isActive')
      .sort({ order: 1, createdAt: 1 })
      .lean();

    const activeSections = sections.filter(
      (s) => s.collectionId && s.collectionId.isActive !== false
    );

    if (activeSections.length === 0) {
      return res.status(200).json({ success: true, sections: [] });
    }

    const sectionColIds = activeSections.map((s) => String(s.collectionId._id));

    const sectionProducts = await Product.find({
      isPublished: true,
      collections: { $in: sectionColIds },
    })
      .select(
        'title slug description price mrp imageUrl link ageGroup badge badgeColor cardTag formatLabel rating reviewCount relatedCollectionId saleEndsAt saleTotalMinutes collections order'
      )
      .sort({ order: 1, createdAt: -1 })
      .lean();

    // Batch-fetch any extra relatedCollectionId products + collection slugs
    const extraColIds = [
      ...new Set(
        sectionProducts
          .map((p) => (p.relatedCollectionId ? String(p.relatedCollectionId) : ''))
          .filter((id) => id && !sectionColIds.includes(id))
      ),
    ];

    const allColIds = [...new Set([...sectionColIds, ...extraColIds])];

    const [extraProducts, relatedCols] = await Promise.all([
      extraColIds.length > 0
        ? Product.find({
            isPublished: true,
            collections: { $in: extraColIds },
          })
            .select('title slug imageUrl link collections')
            .lean()
        : Promise.resolve([]),
      Collection.find({ _id: { $in: allColIds } })
        .select('name slug')
        .lean(),
    ]);

    const colSlugMap = new Map(
      relatedCols.map((c) => [String(c._id), { name: c.name, slug: c.slug }])
    );

    const thumbsByCollection = new Map();
    for (const p of [...sectionProducts, ...extraProducts]) {
      const thumb = {
        id: String(p._id),
        title: p.title,
        imageUrl: p.imageUrl || '',
        href: p.link || `/products/${p.slug}`,
      };
      for (const cid of p.collections || []) {
        const key = String(cid);
        if (!thumbsByCollection.has(key)) thumbsByCollection.set(key, []);
        const list = thumbsByCollection.get(key);
        if (!list.some((x) => x.id === thumb.id)) {
          list.push(thumb);
        }
      }
    }

    const statsMap = await getReviewStatsMap(sectionProducts.map((p) => p._id));
    const productsByCollection = new Map();
    for (const p of sectionProducts) {
      const pid = String(p._id);
      const stats = statsMap.get(pid);
      const relColId = p.relatedCollectionId ? String(p.relatedCollectionId) : '';
      const relPool = relColId ? thumbsByCollection.get(relColId) || [] : [];
      const relColMeta = relColId ? colSlugMap.get(relColId) : null;

      const serialized = {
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
        cardTag: p.cardTag || '',
        formatLabel: p.formatLabel || 'Printable PDF',
        rating: stats ? stats.rating : 0,
        reviewCount: stats ? stats.reviewCount : 0,
        saleEndsAt: p.saleEndsAt ? new Date(p.saleEndsAt).toISOString() : '',
        saleTotalMinutes: p.saleTotalMinutes ?? 180,
        relatedThumbs: pickRandomOthers(relPool, pid, 3),
        relatedCollectionHref: relColMeta ? `/collections/${relColMeta.slug}` : '',
      };

      for (const cid of p.collections || []) {
        const key = String(cid);
        if (!productsByCollection.has(key)) {
          productsByCollection.set(key, []);
        }
        productsByCollection.get(key).push(serialized);
      }
    }

    const payload = activeSections.map((s) => {
      const colId = String(s.collectionId._id);
      const colProducts = productsByCollection.get(colId) || [];
      return {
        id: String(s._id),
        title: s.title,
        subtitle: s.subtitle || '',
        rightLabel: s.rightLabel || '',
        rightHref: s.rightHref || `/collections/${s.collectionId.slug}`,
        placement: s.placement === 'bottom' ? 'bottom' : 'top',
        collection: {
          id: colId,
          name: s.collectionId.name,
          slug: s.collectionId.slug,
        },
        products: colProducts,
      };
    });

    return res.status(200).json({ success: true, sections: payload });
  } catch (error) {
    return next(error);
  }
}

export async function getAdminSections(_req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ success: false, message: 'Database is not connected.' });
    }

    const sections = await HomeSection.find({})
      .populate('collectionId', 'name slug')
      .sort({ order: 1, createdAt: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      sections: sections.map((s) => ({
        id: String(s._id),
        title: s.title,
        subtitle: s.subtitle || '',
        rightLabel: s.rightLabel || '',
        rightHref: s.rightHref || '',
        collectionId: s.collectionId ? String(s.collectionId._id) : '',
        collectionName: s.collectionId?.name || 'Deleted Collection',
        limit: s.limit ?? 6,
        order: s.order ?? 0,
        placement: s.placement === 'bottom' ? 'bottom' : 'top',
        isPublished: Boolean(s.isPublished),
      })),
    });
  } catch (error) {
    return next(error);
  }
}

export async function createSection(req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ success: false, message: 'Database is not connected.' });
    }

    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const collectionId = req.body?.collectionId;
    if (!title || !mongoose.isValidObjectId(collectionId)) {
      return res.status(400).json({
        success: false,
        message: 'Section title and valid collectionId are required',
      });
    }

    const rightHref =
      typeof req.body?.rightHref === 'string' && isSafeUrlOrPath(req.body.rightHref)
        ? req.body.rightHref.trim()
        : '';

    const doc = await HomeSection.create({
      title,
      subtitle: typeof req.body?.subtitle === 'string' ? req.body.subtitle.trim() : '',
      rightLabel: typeof req.body?.rightLabel === 'string' ? req.body.rightLabel.trim() : '',
      rightHref,
      collectionId,
      limit: Math.min(Math.max(Number(req.body?.limit) || 6, 1), 24),
      order: Number(req.body?.order) || 0,
      placement: req.body?.placement === 'bottom' ? 'bottom' : 'top',
      isPublished: req.body?.isPublished !== false && req.body?.isPublished !== 'false',
    });

    return res.status(201).json({ success: true, id: String(doc._id) });
  } catch (error) {
    return next(error);
  }
}

export async function updateSection(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid section ID' });
    }

    const updates = {};
    if (typeof req.body?.title === 'string' && req.body.title.trim()) {
      updates.title = req.body.title.trim();
    }
    if (typeof req.body?.subtitle === 'string') {
      updates.subtitle = req.body.subtitle.trim();
    }
    if (typeof req.body?.rightLabel === 'string') {
      updates.rightLabel = req.body.rightLabel.trim();
    }
    if (typeof req.body?.rightHref === 'string') {
      updates.rightHref = isSafeUrlOrPath(req.body.rightHref)
        ? req.body.rightHref.trim()
        : '';
    }
    if (mongoose.isValidObjectId(req.body?.collectionId)) {
      updates.collectionId = req.body.collectionId;
    }
    if (req.body?.limit !== undefined) {
      updates.limit = Math.min(Math.max(Number(req.body.limit) || 6, 1), 24);
    }
    if (req.body?.order !== undefined) {
      updates.order = Number(req.body.order) || 0;
    }
    if (req.body?.placement === 'top' || req.body?.placement === 'bottom') {
      updates.placement = req.body.placement;
    }
    if (req.body?.isPublished !== undefined) {
      updates.isPublished = req.body.isPublished === true || req.body.isPublished === 'true';
    }

    const doc = await HomeSection.findByIdAndUpdate(id, { $set: updates }, { new: true });
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Section not found' });
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    return next(error);
  }
}

export async function deleteSection(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid section ID' });
    }

    const doc = await HomeSection.findByIdAndDelete(id);
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Section not found' });
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    return next(error);
  }
}
