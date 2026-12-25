import mongoose from 'mongoose';

const playVideoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    videoUrl: {
      type: String,
      required: true,
      trim: true,
    },
    videoPublicId: {
      type: String,
      trim: true,
      default: '',
    },
    thumbnailUrl: {
      type: String,
      trim: true,
      default: '',
    },
    thumbnailPublicId: {
      type: String,
      trim: true,
      default: '',
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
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

playVideoSchema.index({ isPublished: 1, order: 1 });
playVideoSchema.index({ productId: 1, isPublished: 1, order: 1 });

export const PlayVideo =
  mongoose.models.PlayVideo || mongoose.model('PlayVideo', playVideoSchema);
