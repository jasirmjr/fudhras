import mongoose from 'mongoose';

export const startingLikes = () => 1000 + Math.floor(Math.random() * 1001);

const videoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    thumbnail: { type: String, default: '' }, // public
    previewVideo: { type: String, default: '' }, // public: first 60 s, generated on upload
    portraitVideo: { type: String, default: '' }, // private 9:16
    landscapeVideo: { type: String, default: '' }, // private 16:9
    duration: { type: String, default: '' }, // e.g. "6:30"
    order: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
    // New stories start with a random count between 1000 and 2000; real likes add to it.
    likesCount: { type: Number, default: startingLikes, min: 0 },
    commentsCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('Video', videoSchema);
