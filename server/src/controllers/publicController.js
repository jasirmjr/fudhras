import Category from '../models/Category.js';
import Video from '../models/Video.js';
import Review from '../models/Review.js';
import User from '../models/User.js';
import Institute from '../models/Institute.js';
import Setting from '../models/Setting.js';
import { notFound } from '../utils/httpError.js';

// Published story titles per category (in display order). Count = titles.length.
async function videoTitlesByCategory() {
  const rows = await Video.aggregate([
    { $match: { isPublished: true } },
    { $sort: { order: 1, createdAt: 1 } },
    { $group: { _id: '$category', titles: { $push: '$title' } } },
  ]);
  return new Map(rows.map((r) => [String(r._id), r.titles]));
}

// Everything the landing page needs in one request.
export async function home(_req, res) {
  const [settings, categories, titles, reviews, members] = await Promise.all([
    Setting.get(),
    Category.find({ isActive: true }).sort({ order: 1, createdAt: 1 }).lean(),
    videoTitlesByCategory(),
    Review.find({ isVisible: true }).sort({ createdAt: -1 }).limit(12).populate('user', 'name').lean(),
    User.countDocuments({ role: 'user', purchasedAt: { $ne: null } }),
  ]);

  const ratingAvg = reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;

  res.json({
    settings: {
      siteName: settings.siteName,
      tagline: settings.tagline,
      price: settings.price,
      supportWhatsapp: settings.supportWhatsapp,
    },
    categories: categories.map((c) => ({
      id: c._id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      thumbnail: c.thumbnail,
      previewVideo: c.previewVideo,
      videoCount: (titles.get(String(c._id)) || []).length,
      videoTitles: titles.get(String(c._id)) || [],
    })),
    reviews: reviews.map((r) => ({
      id: r._id,
      name: r.user?.name || 'Member',
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt,
    })),
    stats: {
      categories: categories.length,
      videos: [...titles.values()].reduce((a, t) => a + t.length, 0),
      members,
      rating: Number(ratingAvg.toFixed(1)),
    },
  });
}

// Shared (WhatsApp) video page: preview only.
export async function videoPreview(req, res) {
  const video = await Video.findOne({ _id: req.params.id, isPublished: true })
    .select('title description thumbnail previewVideo duration category')
    .populate('category', 'name slug previewVideo')
    .lean();
  if (!video) throw notFound('Story not found');

  res.json({
    video: {
      id: video._id,
      title: video.title,
      description: video.description,
      thumbnail: video.thumbnail,
      // Fall back to the category preview if this story has no own preview clip.
      previewVideo: video.previewVideo || video.category?.previewVideo || '',
      duration: video.duration,
      category: video.category ? { name: video.category.name, slug: video.category.slug } : null,
    },
  });
}

export async function instituteByCode(req, res) {
  const code = String(req.params.code || '').trim().toUpperCase();
  const institute = await Institute.findOne({ code, isActive: true }).select('name code price place').lean();
  if (!institute) throw notFound('Invalid institute code');
  res.json({ institute: { name: institute.name, code: institute.code, price: institute.price, place: institute.place } });
}
