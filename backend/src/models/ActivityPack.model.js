import mongoose from 'mongoose';

const activityPackSchema = new mongoose.Schema(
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
    imageUrl: {
      type: String,
      required: true,
      trim: true,
    },
    cloudinaryPublicId: {
      type: String,
      trim: true,
      default: '',
    },
    link: {
      type: String,
      trim: true,
      default: '',
    },
    price: {
      type: Number,
      min: 0,
      default: 0,
    },
    ageGroup: {
      type: String,
      trim: true,
      default: '2-5',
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

activityPackSchema.index({ isPublished: 1, order: 1, createdAt: -1 });

export const ActivityPack =
  mongoose.models.ActivityPack ||
  mongoose.model('ActivityPack', activityPackSchema);
