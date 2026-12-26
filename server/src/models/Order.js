import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, lowercase: true, index: true },
    phone: { type: String, default: '' },
    passwordHash: { type: String, required: true, select: false },
    institute: { type: mongoose.Schema.Types.ObjectId, ref: 'Institute', default: null },
    amount: { type: Number, required: true }, // INR
    currency: { type: String, default: 'INR' },
    razorpayOrderId: { type: String, required: true, unique: true },
    razorpayPaymentId: { type: String, default: '' },
    status: { type: String, enum: ['created', 'paid', 'failed'], default: 'created' },
    paidAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);
