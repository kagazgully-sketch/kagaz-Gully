import mongoose from 'mongoose';

const siteSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'homepage',
      unique: true,
    },
    heroBadge: {
      type: String,
      trim: true,
      default: 'Ages 2–5 • Screen-Free Printable Crafts',
    },
    heroTitleLine1: {
      type: String,
      trim: true,
      default: 'Little hands.',
    },
    heroTitleLine2: {
      type: String,
      trim: true,
      default: 'Big adventures.',
    },
    heroSubtitle: {
      type: String,
      trim: true,
      default:
        '11 printable activity packs for ages 2–5 — cut, fold, and play together at home.',
    },
    heroPrimaryCtaText: {
      type: String,
      trim: true,
      default: 'Explore the bundle',
    },
    heroPrimaryCtaHref: {
      type: String,
      trim: true,
      default: '/bundles',
    },
    heroSecondaryCtaText: {
      type: String,
      trim: true,
      default: 'Browse packs',
    },
    heroSecondaryCtaHref: {
      type: String,
      trim: true,
      default: '/activity-packs',
    },
    heroTrust1: {
      type: String,
      trim: true,
      default: 'Free weekly Kids News Desk',
    },
    heroTrust2: {
      type: String,
      trim: true,
      default: 'Instant printable PDFs',
    },
    navLinks: {
      type: [
        {
          label: { type: String, required: true, trim: true, maxlength: 50 },
          href: { type: String, required: true, trim: true, maxlength: 200 },
          collectionSlug: { type: String, trim: true, default: '' },
        },
      ],
      default: [
        { label: 'Activity packs', href: '/activity-packs', collectionSlug: '' },
        { label: 'Kids News Desk', href: '/kids-news-desk', collectionSlug: '' },
        { label: 'About us', href: '/about', collectionSlug: '' },
      ],
    },
    navCtaText: {
      type: String,
      trim: true,
      default: 'Explore bundle',
    },
    navCtaHref: {
      type: String,
      trim: true,
      default: '/bundles',
    },
  },
  { timestamps: true }
);

export const SiteSettings =
  mongoose.models.SiteSettings ||
  mongoose.model('SiteSettings', siteSettingsSchema);
