import Review from '../../models/Review.js';
import { notFound } from '../../utils/httpError.js';

export async function listReviews(_req, res) {
  const reviews = await Review.find().sort({ createdAt: -1 }).populate('user', 'name email').lean();
  res.json({
    reviews: reviews.map((r) => ({
      id: r._id,
      name: r.user?.name || 'Deleted user',
      email: r.user?.email || '',
      rating: r.rating,
      comment: r.comment,
      isVisible: r.isVisible,
      createdAt: r.createdAt,
    })),
  });
}

export async function setVisibility(req, res) {
  const review = await Review.findByIdAndUpdate(req.params.id, { isVisible: Boolean(req.body.isVisible) }, { returnDocument: 'after' });
  if (!review) throw notFound('Review not found');
  res.json({ review });
}

export async function deleteReview(req, res) {
  const review = await Review.findByIdAndDelete(req.params.id);
  if (!review) throw notFound('Review not found');
  res.json({ message: 'Review deleted' });
}
