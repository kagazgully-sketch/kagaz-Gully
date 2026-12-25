import mongoose from 'mongoose';
import { Review } from '../models/Review.model.js';

export async function getReviewStatsMap(productIds) {
  const map = new Map();
  if (!Array.isArray(productIds) || productIds.length === 0) return map;

  const validIds = productIds
    .map((id) => String(id))
    .filter((id) => mongoose.isValidObjectId(id))
    .map((id) => new mongoose.Types.ObjectId(id));

  if (validIds.length === 0) return map;

  const rows = await Review.aggregate([
    { $match: { productId: { $in: validIds } } },
    {
      $group: {
        _id: '$productId',
        average: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  for (const row of rows) {
    map.set(String(row._id), {
      rating: Number((row.average || 0).toFixed(1)),
      reviewCount: row.count || 0,
    });
  }

  return map;
}
