import mongoose from 'mongoose';

// One like per viewer per story. Viewers are members (u:<userId>) or anonymous devices (d:<deviceId>).
const likeSchema = new mongoose.Schema(
  {
    video: { type: mongoose.Schema.Types.ObjectId, ref: 'Video', required: true },
    actor: { type: String, required: true },
  },
  { timestamps: true }
);
likeSchema.index({ video: 1, actor: 1 }, { unique: true });
likeSchema.index({ actor: 1 });

export default mongoose.model('Like', likeSchema);
