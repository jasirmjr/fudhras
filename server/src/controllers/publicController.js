import mongoose from 'mongoose';
import Category from '../models/Category.js';
import Video from '../models/Video.js';
import Like from '../models/Like.js';
import Comment from '../models/Comment.js';
import Institute from '../models/Institute.js';
import Setting from '../models/Setting.js';
import { badRequest, notFound } from '../utils/httpError.js';
import { useR2, publicUrl } from '../utils/storage.js';

// Who is liking/commenting: a logged-in user, or an anonymous browser (random id kept in localStorage).
function actorOf(req) {
  if (req.user) return `u:${req.user._id}`;
  const device = String(req.headers['x-device-id'] || '');
  return /^[A-Za-z0-9-]{8,64}$/.test(device) ? `d:${device}` : null;
}

// In R2 mode, hand the browser the direct (signed) file link, so thumbnails and previews load straight
// from Cloudflare instead of each one making an extra trip through this server for a redirect.
const directFile = async (name) => (name && useR2 ? publicUrl(name) : name);

const storyCard = async (v, liked) => ({
  id: v._id,
  title: v.title,
  description: v.description,
  thumbnail: await directFile(v.thumbnail),
  previewVideo: await directFile(v.previewVideo),
  duration: v.duration,
  likes: v.likesCount || 0,
  comments: v.commentsCount || 0,
  liked: liked.has(String(v._id)),
  hasPortrait: Boolean(v.portraitVideo),
});

// The home page: every visible category with its published stories (each plays a 60 s preview).
export async function feed(req, res) {
  const [settings, categories, videos] = await Promise.all([
    Setting.get(),
    Category.find({ isActive: true }).sort({ order: 1, createdAt: 1 }).lean(),
    Video.find({ isPublished: true })
      .sort({ order: 1, createdAt: 1 })
      .select('title description thumbnail previewVideo portraitVideo duration category likesCount commentsCount')
      .lean(),
  ]);

  const actor = actorOf(req);
  const liked = new Set(
    actor ? (await Like.find({ actor, video: { $in: videos.map((v) => v._id) } }).select('video').lean()).map((l) => String(l.video)) : []
  );

  const cards = await Promise.all(videos.map((v) => storyCard(v, liked)));
  const byCategory = new Map();
  videos.forEach((v, i) => {
    const key = String(v.category);
    if (!byCategory.has(key)) byCategory.set(key, []);
    byCategory.get(key).push(cards[i]);
  });

  res.json({
    settings: {
      siteName: settings.siteName,
      tagline: settings.tagline,
      price: settings.price,
      supportWhatsapp: settings.supportWhatsapp,
    },
    categories: categories
      .map((c) => ({ id: c._id, name: c.name, slug: c.slug, description: c.description, stories: byCategory.get(String(c._id)) || [] }))
      .filter((c) => c.stories.length),
  });
}

async function publishedVideo(id) {
  if (!mongoose.isValidObjectId(id)) throw notFound('Story not found');
  const video = await Video.findOne({ _id: id, isPublished: true }).select('_id likesCount commentsCount');
  if (!video) throw notFound('Story not found');
  return video;
}

// PUT /videos/:id/like { liked: true|false } -> sets the like state (idempotent, safe to retry).
export async function setLike(req, res) {
  const video = await publishedVideo(req.params.id);
  const actor = actorOf(req);
  if (!actor) throw badRequest('Missing viewer id');

  let change = 0;
  if (req.body?.liked === false) {
    const { deletedCount } = await Like.deleteOne({ video: video._id, actor });
    change = -deletedCount;
  } else {
    const { upsertedCount } = await Like.updateOne({ video: video._id, actor }, { $setOnInsert: { video: video._id, actor } }, { upsert: true });
    change = upsertedCount;
  }
  const updated = change
    ? await Video.findByIdAndUpdate(video._id, { $inc: { likesCount: change } }, { returnDocument: 'after' }).select('likesCount')
    : video;
  res.json({ liked: req.body?.liked !== false, likes: Math.max(updated.likesCount, 0) });
}

const commentView = (c) => ({ id: c._id, name: c.name, text: c.text, isMember: c.isMember, createdAt: c.createdAt });

export async function listComments(req, res) {
  const video = await publishedVideo(req.params.id);
  const comments = await Comment.find({ video: video._id }).sort({ createdAt: -1 }).limit(200).lean();
  res.json({ comments: comments.map(commentView), total: video.commentsCount });
}

// Simple flood protection: at most 5 comments per viewer per minute (per server instance).
const recent = new Map();
function tooFast(key) {
  const now = Date.now();
  const times = (recent.get(key) || []).filter((t) => now - t < 60_000);
  if (times.length >= 5) return true;
  times.push(now);
  recent.set(key, times);
  if (recent.size > 5000) recent.clear();
  return false;
}

export async function addComment(req, res) {
  const video = await publishedVideo(req.params.id);
  const actor = actorOf(req);
  if (!actor) throw badRequest('Missing viewer id');

  const text = String(req.body?.text || '').trim().slice(0, 500);
  const name = req.user ? req.user.name : String(req.body?.name || '').trim().slice(0, 40);
  if (!text) throw badRequest('Write a comment first');
  if (!name) throw badRequest('Please enter your name');
  if (tooFast(`${actor}|${req.ip}`)) throw badRequest('You are commenting too fast. Please wait a minute.');

  const comment = await Comment.create({
    video: video._id,
    user: req.user?._id || null,
    actor,
    name,
    text,
    isMember: Boolean(req.user && (req.user.role === 'admin' || req.user.purchasedAt)),
  });
  const updated = await Video.findByIdAndUpdate(video._id, { $inc: { commentsCount: 1 } }, { returnDocument: 'after' }).select('commentsCount');
  res.status(201).json({ comment: commentView(comment), total: updated.commentsCount });
}

export async function instituteByCode(req, res) {
  const code = String(req.params.code || '').trim().toUpperCase();
  const institute = await Institute.findOne({ code, isActive: true }).select('name code price place').lean();
  if (!institute) throw notFound('Invalid institute code');
  res.json({ institute: { name: institute.name, code: institute.code, price: institute.price, place: institute.place } });
}
