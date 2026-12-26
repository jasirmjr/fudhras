import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, trim: true, default: '' },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    institute: { type: mongoose.Schema.Types.ObjectId, ref: 'Institute', default: null },
    amountPaid: { type: Number, default: 0 },
    paymentId: { type: String, default: '' },
    purchasedAt: { type: Date, default: null },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true }
);

userSchema.methods.toPublic = function toPublic() {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    phone: this.phone,
    role: this.role,
    purchasedAt: this.purchasedAt,
    hasAccess: this.role === 'admin' || Boolean(this.purchasedAt),
  };
};

export default mongoose.model('User', userSchema);
