import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import User from '../../models/User.js';
import Order from '../../models/Order.js';
import Progress from '../../models/Progress.js';
import { badRequest, notFound } from '../../utils/httpError.js';
import { escapeRegex } from '../../utils/helpers.js';

export async function listUsers(req, res) {
  const { search = '', institute = '' } = req.query;
  const filter = { role: 'user' };
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: rx }, { email: rx }, { phone: rx }];
  }
  if (institute === 'none') filter.institute = null;
  else if (mongoose.isValidObjectId(institute)) filter.institute = institute;

  const users = await User.find(filter).sort({ createdAt: -1 }).populate('institute', 'name code').lean();
  const watched = await Progress.aggregate([
    { $match: { user: { $in: users.map((u) => u._id) } } },
    { $group: { _id: '$user', count: { $sum: 1 } } },
  ]);
  const watchedMap = new Map(watched.map((w) => [String(w._id), w.count]));

  res.json({
    users: users.map((u) => ({
      id: u._id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      institute: u.institute ? { id: u.institute._id, name: u.institute.name, code: u.institute.code } : null,
      amountPaid: u.amountPaid,
      paymentId: u.paymentId,
      purchasedAt: u.purchasedAt,
      lastLoginAt: u.lastLoginAt,
      isActive: u.isActive,
      watchedCount: watchedMap.get(String(u._id)) || 0,
    })),
  });
}

// Enable/disable an account or reset a member's password.
export async function updateUser(req, res) {
  const user = await User.findOne({ _id: req.params.id, role: 'user' });
  if (!user) throw notFound('User not found');

  if (typeof req.body.isActive === 'boolean') user.isActive = req.body.isActive;
  if (req.body.password) {
    if (req.body.password.length < 6) throw badRequest('Password must be at least 6 characters');
    user.passwordHash = await bcrypt.hash(req.body.password, 10);
  }
  await user.save();
  res.json({ message: 'User updated' });
}

export async function listOrders(_req, res) {
  const orders = await Order.find().sort({ createdAt: -1 }).limit(500).populate('institute', 'name').lean();
  res.json({
    orders: orders.map((o) => ({
      id: o._id,
      name: o.name,
      email: o.email,
      phone: o.phone,
      amount: o.amount,
      status: o.status,
      institute: o.institute?.name || null,
      razorpayOrderId: o.razorpayOrderId,
      razorpayPaymentId: o.razorpayPaymentId,
      createdAt: o.createdAt,
      paidAt: o.paidAt,
    })),
  });
}
