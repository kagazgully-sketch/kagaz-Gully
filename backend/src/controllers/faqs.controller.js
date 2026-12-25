import mongoose from 'mongoose';
import { Faq } from '../models/Faq.model.js';

function serializeFaq(f) {
  return {
    id: String(f._id),
    question: f.question,
    answer: f.answer,
    order: f.order ?? 0,
    isPublished: Boolean(f.isPublished),
  };
}

export async function getPublicFaqs(_req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(200).json({ success: true, faqs: [] });
    }

    const faqs = await Faq.find({ isPublished: true })
      .select('question answer order isPublished')
      .sort({ order: 1, createdAt: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      faqs: faqs.map(serializeFaq),
    });
  } catch (error) {
    return next(error);
  }
}

export async function getAdminFaqs(_req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ success: false, message: 'Database is not connected.' });
    }

    const faqs = await Faq.find({}).sort({ order: 1, createdAt: 1 }).lean();
    return res.status(200).json({
      success: true,
      faqs: faqs.map(serializeFaq),
    });
  } catch (error) {
    return next(error);
  }
}

export async function createFaq(req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ success: false, message: 'Database is not connected.' });
    }

    const question =
      typeof req.body?.question === 'string' ? req.body.question.trim() : '';
    const answer =
      typeof req.body?.answer === 'string' ? req.body.answer.trim() : '';

    if (!question || !answer) {
      return res.status(400).json({
        success: false,
        message: 'Question and answer are required.',
      });
    }

    const doc = await Faq.create({
      question,
      answer,
      order: Number(req.body?.order) || 0,
      isPublished:
        req.body?.isPublished !== false && req.body?.isPublished !== 'false',
    });

    return res.status(201).json({ success: true, faq: serializeFaq(doc) });
  } catch (error) {
    return next(error);
  }
}

export async function updateFaq(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid FAQ ID' });
    }

    const updates = {};
    if (typeof req.body?.question === 'string' && req.body.question.trim()) {
      updates.question = req.body.question.trim();
    }
    if (typeof req.body?.answer === 'string' && req.body.answer.trim()) {
      updates.answer = req.body.answer.trim();
    }
    if (req.body?.order !== undefined) {
      updates.order = Number(req.body.order) || 0;
    }
    if (req.body?.isPublished !== undefined) {
      updates.isPublished =
        req.body.isPublished === true || req.body.isPublished === 'true';
    }

    const doc = await Faq.findByIdAndUpdate(id, { $set: updates }, { new: true }).lean();
    if (!doc) {
      return res.status(404).json({ success: false, message: 'FAQ not found' });
    }

    return res.status(200).json({ success: true, faq: serializeFaq(doc) });
  } catch (error) {
    return next(error);
  }
}

export async function deleteFaq(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid FAQ ID' });
    }

    const doc = await Faq.findByIdAndDelete(id);
    if (!doc) {
      return res.status(404).json({ success: false, message: 'FAQ not found' });
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    return next(error);
  }
}
