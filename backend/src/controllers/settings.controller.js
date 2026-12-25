import mongoose from 'mongoose';
import { SiteSettings } from '../models/SiteSettings.model.js';
import { isSafeUrlOrPath } from '../utils/validators.js';

const DEFAULT_NAV_LINKS = [
  { label: 'Activity packs', href: '/activity-packs', collectionSlug: '' },
  { label: 'Kids News Desk', href: '/kids-news-desk', collectionSlug: '' },
  { label: 'About us', href: '/about', collectionSlug: '' },
];

const DEFAULT_SETTINGS = {
  heroBadge: 'Ages 2–5 • Screen-Free Printable Crafts',
  heroTitleLine1: 'Little hands.',
  heroTitleLine2: 'Big adventures.',
  heroSubtitle:
    '11 printable activity packs for ages 2–5 — cut, fold, and play together at home.',
  heroPrimaryCtaText: 'Explore the bundle',
  heroPrimaryCtaHref: '/bundles',
  heroSecondaryCtaText: 'Browse packs',
  heroSecondaryCtaHref: '/activity-packs',
  heroTrust1: 'Free weekly Kids News Desk',
  heroTrust2: 'Instant printable PDFs',
  navLinks: DEFAULT_NAV_LINKS,
  navCtaText: 'Explore bundle',
  navCtaHref: '/bundles',
};

const STRING_FIELDS = Object.keys(DEFAULT_SETTINGS).filter(
  (key) => key !== 'navLinks'
);

function sanitizeNavLinks(rawLinks) {
  if (!Array.isArray(rawLinks)) return null;
  const cleaned = [];
  for (const item of rawLinks.slice(0, 10)) {
    const label = typeof item?.label === 'string' ? item.label.trim().slice(0, 50) : '';
    const collectionSlug =
      typeof item?.collectionSlug === 'string' ? item.collectionSlug.trim() : '';
    const rawHref =
      typeof item?.href === 'string' && item.href.trim()
        ? item.href.trim()
        : collectionSlug
          ? `/collections/${collectionSlug}`
          : '';

    if (label && isSafeUrlOrPath(rawHref)) {
      cleaned.push({ label, href: rawHref, collectionSlug });
    }
  }
  return cleaned;
}

function formatSettings(doc) {
  const settings = {};
  for (const field of STRING_FIELDS) {
    settings[field] = doc?.[field] ?? DEFAULT_SETTINGS[field];
  }
  settings.navLinks =
    Array.isArray(doc?.navLinks) && doc.navLinks.length > 0
      ? doc.navLinks.map((l) => ({
          label: l.label,
          href: l.href,
          collectionSlug: l.collectionSlug || '',
        }))
      : DEFAULT_NAV_LINKS;
  return settings;
}

/**
 * GET /api/settings
 */
export async function getSettings(_req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(200).json({ success: true, settings: DEFAULT_SETTINGS });
    }

    const doc = await SiteSettings.findOne({ key: 'homepage' }).lean();
    return res.status(200).json({
      success: true,
      settings: formatSettings(doc),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PUT /api/settings (Protected)
 */
export async function updateSettings(req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: 'Database is not connected.',
      });
    }

    const updates = {};
    for (const field of STRING_FIELDS) {
      if (typeof req.body?.[field] === 'string') {
        const val = req.body[field].trim().slice(0, 300);
        if (field.endsWith('Href') && val && !isSafeUrlOrPath(val)) {
          continue;
        }
        updates[field] = val;
      }
    }

    if (req.body?.navLinks !== undefined) {
      const cleanedLinks = sanitizeNavLinks(req.body.navLinks);
      if (cleanedLinks !== null) {
        updates.navLinks = cleanedLinks;
      }
    }

    const doc = await SiteSettings.findOneAndUpdate(
      { key: 'homepage' },
      { $set: updates },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    ).lean();

    return res.status(200).json({
      success: true,
      settings: formatSettings(doc),
    });
  } catch (error) {
    return next(error);
  }
}
