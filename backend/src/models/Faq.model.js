import mongoose from 'mongoose';

const faqSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: true,
      trim: true,
      maxlength: 250,
    },
    answer: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1500,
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

faqSchema.index({ isPublished: 1, order: 1 });

export const Faq = mongoose.models.Faq || mongoose.model('Faq', faqSchema);
