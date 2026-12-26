import mongoose from 'mongoose';
import { config } from '../config/env.js';

// Single document holding site-wide settings.
const settingSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'site', unique: true },
    siteName: { type: String, default: 'Fudhras' },
    tagline: { type: String, default: 'Islamic cartoon stories for little hearts' },
    price: { type: Number, default: config.defaultPrice, min: 1 }, // default lifetime price in INR
    supportWhatsapp: { type: String, default: '' },
  },
  { timestamps: true }
);

settingSchema.statics.get = async function getSettings() {
  return this.findOneAndUpdate({ key: 'site' }, {}, { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true });
};

export default mongoose.model('Setting', settingSchema);
