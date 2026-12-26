import mongoose from 'mongoose';

// Anyone can comment (visitors give a name; members use their account name). Admin can delete.
const commentSchema = new mongoose.Schema(
  {
    video: { type: mongoose.Schema.Types.ObjectId, ref: 'Video', required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    actor: { type: String, required: true },
    name: { type: String, required: true, trim: true, maxlength: 40 },
    text: { type: String, required: true, trim: true, maxlength: 500 },
    isMember: { type: Boolean, default: false },
  },
  { timestamps: true }
);
commentSchema.index({ video: 1, createdAt: -1 });

export default mongoose.model('Comment', commentSchema);
