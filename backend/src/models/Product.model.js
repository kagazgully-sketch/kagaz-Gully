import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    detailsHtml: {
      type: String,
      trim: true,
      maxlength: 20000,
      default: '',
    },
    category: {
      type: String,
      enum: ['activity-pack', 'kids-news', 'bundle', 'book'],
      default: 'activity-pack',
      index: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    mrp: {
      type: Number,
      min: 0,
      default: 0,
    },
    imageUrl: {
      type: String,
      trim: true,
      default: '',
    },
    cloudinaryPublicId: {
      type: String,
      trim: true,
      default: '',
    },
    pdfUrl: {
      type: String,
      trim: true,
      default: '',
    },
    pdfPublicId: {
      type: String,
      trim: true,
      default: '',
    },
    detailImages: {
      type: [
        {
          url: { type: String, required: true, trim: true },
          publicId: { type: String, trim: true, default: '' },
        },
      ],
      default: [],
    },
    link: {
      type: String,
      trim: true,
      default: '',
    },
    ageGroup: {
      type: String,
      trim: true,
      default: '2-5',
    },
    badge: {
      type: String,
      trim: true,
      maxlength: 40,
      default: '',
    },
    badgeColor: {
      type: String,
      trim: true,
      default: '#ffffff',
    },
    cardTag: {
      type: String,
      trim: true,
      maxlength: 40,
      default: '',
    },
    formatLabel: {
      type: String,
      trim: true,
      maxlength: 50,
      default: 'Printable PDF',
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 4.8,
    },
    reviewCount: {
      type: Number,
      min: 0,
      default: 0,
    },
    relatedCollectionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Collection',
      default: null,
    },
    saleEndsAt: {
      type: Date,
      default: null,
    },
    saleTotalMinutes: {
      type: Number,
      min: 1,
      default: 180,
    },
    collections: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: 'Collection',
      default: [],
      index: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    order: {
      type: Number,
      default: 0,
      index: true,
    },
    isPublished: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true }
);

productSchema.index({ title: 'text', description: 'text', tags: 'text' });
productSchema.index({ isPublished: 1, collections: 1, order: 1 });

export const Product =
  mongoose.models.Product || mongoose.model('Product', productSchema);
