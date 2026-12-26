import mongoose from 'mongoose';

const instituteSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    contactPerson: { type: String, trim: true, default: '' },
    phone: { type: String, trim: true, default: '' },
    place: { type: String, trim: true, default: '' },
    price: { type: Number, required: true, min: 1 }, // custom price in INR
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Institute', instituteSchema);
