import path from 'node:path';
import Category from '../models/Category.js';
import Video from '../models/Video.js';
import Progress from '../models/Progress.js';
import User from '../models/User.js';
import { PRIVATE_DIR } from '../utils/paths.js';
import { useR2, privateUrl } from '../utils/storage.js';
import { signStreamToken, verifyToken } from '../utils/token.js';
import { badRequest, forbidden, notFound, unauthorized } from '../utils/httpError.js';

async function completedSet(userId) {
  const rows = await Progress.find({ user: userId }).select('video').lean();
  return new Set(rows.map((r) => String(r.video)));
}

const videoCard = (v, done) => ({
  id: v._id,
  title: v.title,
  description: v.description,
  thumbnail: v.thumbnail,
  duration: v.duration,
  completed: done.has(String(v._id)),
});

// Member dashboard: all categories with progress.
export async function listCategories(req, res) {
  const [categories, videos, done] = await Promise.all([
    Category.find({ isActive: true }).sort({ order: 1, createdAt: 1 }).lean(),
    Video.find({ isPublished: true }).select('category').lean(),
    completedSet(req.user._id),
  ]);

  const stats = new Map();
  for (const v of videos) {
    const key = String(v.category);
    const s = stats.get(key) || { total: 0, completed: 0 };
    s.total += 1;
    if (done.has(String(v._id))) s.completed += 1;
    stats.set(key, s);
  }

  res.json({
    categories: categories.map((c) => ({
      id: c._id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      thumbnail: c.thumbnail,
      videoCount: stats.get(String(c._id))?.total || 0,
      completedCount: stats.get(String(c._id))?.completed || 0,
    })),
    totals: { videos: videos.length, completed: videos.filter((v) => done.has(String(v._id))).length },
  });
}

export async function categoryVideos(req, res) {
  const category = await Category.findOne({ slug: req.params.slug, isActive: true }).lean();
  if (!category) throw notFound('Category not found');

  const [videos, done] = await Promise.all([
    Video.find({ category: category._id, isPublished: true }).sort({ order: 1, createdAt: 1 }).lean(),
    completedSet(req.user._id),
  ]);

  res.json({
    category: { id: category._id, name: category.name, slug: category.slug, description: category.description },
    videos: videos.map((v) => videoCard(v, done)),
  });
}

export async function getVideo(req, res) {
  const video = await Video.findOne({ _id: req.params.id, isPublished: true }).populate('category', 'name slug').lean();
  if (!video) throw notFound('Story not found');

  const [siblings, done] = await Promise.all([
    Video.find({ category: video.category._id, isPublished: true }).sort({ order: 1, createdAt: 1 }).lean(),
    completedSet(req.user._id),
  ]);

  const token = signStreamToken(req.user._id, video._id);
  const streamUrl = (orientation) => `/api/stream/${video._id}/${orientation}?token=${token}`;

  res.json({
    video: {
      ...videoCard(video, done),
      category: { name: video.category.name, slug: video.category.slug },
      sources: {
        portrait: video.portraitVideo ? streamUrl('portrait') : null,
        landscape: video.landscapeVideo ? streamUrl('landscape') : null,
      },
    },
    playlist: siblings.map((v) => videoCard(v, done)),
  });
}

export async function markCompleted(req, res) {
  const exists = await Video.exists({ _id: req.params.id });
  if (!exists) throw notFound('Story not found');
  await Progress.updateOne(
    { user: req.user._id, video: req.params.id },
    { $setOnInsert: { completedAt: new Date() } },
    { upsert: true }
  );
  res.json({ completed: true });
}

export async function unmarkCompleted(req, res) {
  await Progress.deleteOne({ user: req.user._id, video: req.params.id });
  res.json({ completed: false });
}

// Streams the full video. Express' sendFile supports HTTP range requests (seeking).
export async function streamVideo(req, res) {
  const { id, orientation } = req.params;
  if (!['portrait', 'landscape'].includes(orientation)) throw badRequest('Invalid orientation');

  let payload;
  try {
    payload = verifyToken(String(req.query.token || ''), 'stream');
  } catch {
    throw unauthorized('Video link expired, please reload the page');
  }
  if (payload.vid !== id) throw forbidden();

  const [user, video] = await Promise.all([
    User.findById(payload.sub).select('role purchasedAt isActive').lean(),
    Video.findById(id).select('portraitVideo landscapeVideo').lean(),
  ]);
  if (!user?.isActive || (user.role !== 'admin' && !user.purchasedAt)) throw forbidden();

  const file = orientation === 'portrait' ? video?.portraitVideo : video?.landscapeVideo;
  if (!file) throw notFound('Video file not found');

  res.setHeader('Cache-Control', 'private, no-store');
  // R2: access is checked above, then the player streams directly from R2 via a short-lived link.
  if (useR2) return res.redirect(302, await privateUrl(path.basename(file)));
  res.sendFile(path.basename(file), { root: PRIVATE_DIR });
}
