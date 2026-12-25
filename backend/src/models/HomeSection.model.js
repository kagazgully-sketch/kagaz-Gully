import mongoose from 'mongoose';

const homeSectionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    subtitle: {
      type: String,
      trim: true,
      maxlength: 200,
      default: '',
    },
    rightLabel: {
      type: String,
      trim: true,
      maxlength: 80,
      default: '',
    },
    rightHref: {
      type: String,
      trim: true,
      maxlength: 200,
      default: '',
    },
    collectionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Collection',
      required: true,
      index: true,
    },
    limit: {
      type: Number,
      min: 1,
      max: 24,
      default: 6,
    },
    order: {
      type: Number,
      default: 0,
      index: true,
    },
    placement: {
      type: String,
      enum: ['top', 'bottom'],
      default: 'top',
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

homeSectionSchema.index({ isPublished: 1, order: 1 });

export const HomeSection =
  mongoose.models.HomeSection ||
  mongoose.model('HomeSection', homeSectionSchema);
