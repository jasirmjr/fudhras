import Review from '../models/Review.js';
import { badRequest } from '../utils/httpError.js';

export async function myReview(req, res) {
  const review = await Review.findOne({ user: req.user._id }).lean();
  res.json({ review });
}

// Only purchased members reach this (requirePurchase). One review per member; posting again updates it.
export async function saveReview(req, res) {
  const rating = Number(req.body.rating);
  const comment = String(req.body.comment || '').trim();
  if (!(rating >= 1 && rating <= 5)) throw badRequest('Please choose a rating from 1 to 5');
  if (comment.length < 5) throw badRequest('Please write a few words about your experience');
  if (comment.length > 600) throw badRequest('Review is too long (max 600 characters)');

  const review = await Review.findOneAndUpdate(
    { user: req.user._id },
    { rating, comment },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true, runValidators: true }
  );
  res.json({ review });
}
