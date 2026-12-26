import mongoose from 'mongoose';
import Video from '../../models/Video.js';
import Category from '../../models/Category.js';
import Progress from '../../models/Progress.js';
import { uploaded } from '../../middleware/upload.js';
import { PRIVATE_DIR, PUBLIC_DIR, removeFile } from '../../utils/paths.js';
import { signStreamToken } from '../../utils/token.js';
import { badRequest, notFound } from '../../utils/httpError.js';
import { toBool } from '../../utils/helpers.js';

const FILE_FIELDS = {
  thumbnail: PUBLIC_DIR,
  previewVideo: PUBLIC_DIR,
  portraitVideo: PRIVATE_DIR,
  landscapeVideo: PRIVATE_DIR,
};

function withAdminSources(video, adminId) {
  const token = signStreamToken(adminId, video._id);
  const url = (o) => `/api/stream/${video._id}/${o}?token=${token}`;
  return {
    ...video,
    id: video._id,
    sources: {
      portrait: video.portraitVideo ? url('portrait') : null,
      landscape: video.landscapeVideo ? url('landscape') : null,
    },
  };
}

export async function listVideos(req, res) {
  const filter = {};
  if (mongoose.isValidObjectId(req.query.category)) filter.category = req.query.category;
  const videos = await Video.find(filter).sort({ order: 1, createdAt: 1 }).populate('category', 'name').lean();
  res.json({ videos: videos.map((v) => withAdminSources(v, req.user._id)) });
}

export async function createVideo(req, res) {
  const title = String(req.body.title || '').trim();
  if (!title) throw badRequest('Title is required');
  if (!mongoose.isValidObjectId(req.body.category) || !(await Category.exists({ _id: req.body.category }))) {
    throw badRequest('Please choose a category');
  }
  if (!uploaded(req, 'portraitVideo') && !uploaded(req, 'landscapeVideo')) {
    throw badRequest('Upload at least one full video (portrait or landscape)');
  }

  const video = await Video.create({
    title,
    description: req.body.description || '',
    category: req.body.category,
    duration: req.body.duration || '',
    order: Number(req.body.order) || 0,
    isPublished: req.body.isPublished === undefined ? true : toBool(req.body.isPublished),
    ...Object.fromEntries(Object.keys(FILE_FIELDS).map((f) => [f, uploaded(req, f) || ''])),
  });
  res.status(201).json({ video });
}

export async function updateVideo(req, res) {
  const video = await Video.findById(req.params.id);
  if (!video) throw notFound('Story not found');

  if (req.body.title !== undefined) {
    const title = String(req.body.title).trim();
    if (!title) throw badRequest('Title is required');
    video.title = title;
  }
  if (req.body.category !== undefined) {
    if (!mongoose.isValidObjectId(req.body.category) || !(await Category.exists({ _id: req.body.category }))) {
      throw badRequest('Please choose a category');
    }
    video.category = req.body.category;
  }
  for (const f of ['description', 'duration']) if (req.body[f] !== undefined) video[f] = req.body[f];
  if (req.body.order !== undefined) video.order = Number(req.body.order) || 0;
  if (req.body.isPublished !== undefined) video.isPublished = toBool(req.body.isPublished);

  // Work out the final file for each field before deleting anything.
  const next = {};
  for (const field of Object.keys(FILE_FIELDS)) {
    next[field] = uploaded(req, field) || (toBool(req.body[`remove_${field}`]) ? '' : video[field]);
  }
  if (!next.portraitVideo && !next.landscapeVideo) {
    throw badRequest('A story needs at least one full video (portrait or landscape)');
  }
  for (const [field, dir] of Object.entries(FILE_FIELDS)) {
    if (next[field] !== video[field]) {
      removeFile(dir, video[field]);
      video[field] = next[field];
    }
  }

  await video.save();
  res.json({ video });
}

export async function deleteVideo(req, res) {
  const video = await Video.findById(req.params.id);
  if (!video) throw notFound('Story not found');
  for (const [field, dir] of Object.entries(FILE_FIELDS)) removeFile(dir, video[field]);
  await Progress.deleteMany({ video: video._id });
  await video.deleteOne();
  res.json({ message: 'Story deleted' });
}
