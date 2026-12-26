import mongoose from 'mongoose';

const videoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    thumbnail: { type: String, default: '' }, // public
    previewVideo: { type: String, default: '' }, // public short clip (used for WhatsApp shares)
    portraitVideo: { type: String, default: '' }, // private 9:16
    landscapeVideo: { type: String, default: '' }, // private 16:9
    duration: { type: String, default: '' }, // e.g. "6:30"
    order: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Video', videoSchema);
