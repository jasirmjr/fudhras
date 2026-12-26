import mongoose from 'mongoose';
import Comment from '../../models/Comment.js';
import Video from '../../models/Video.js';
import { notFound } from '../../utils/httpError.js';

// Newest comments across all stories (optionally one story), for moderation.
export async function listComments(req, res) {
  const filter = mongoose.isValidObjectId(req.query.video) ? { video: req.query.video } : {};
  const comments = await Comment.find(filter).sort({ createdAt: -1 }).limit(300).populate('video', 'title').lean();
  res.json({
    comments: comments.map((c) => ({
      id: c._id,
      name: c.name,
      text: c.text,
      isMember: c.isMember,
      createdAt: c.createdAt,
      video: c.video ? { id: c.video._id, title: c.video.title } : null,
    })),
  });
}

export async function deleteComment(req, res) {
  const comment = await Comment.findById(req.params.id);
  if (!comment) throw notFound('Comment not found');
  await comment.deleteOne();
  await Video.updateOne({ _id: comment.video, commentsCount: { $gt: 0 } }, { $inc: { commentsCount: -1 } });
  res.json({ message: 'Comment deleted' });
}
