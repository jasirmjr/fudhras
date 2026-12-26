import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { signAuthToken } from '../utils/token.js';
import { badRequest, unauthorized } from '../utils/httpError.js';
import { normalizeEmail } from '../utils/helpers.js';

export async function login(req, res) {
  const email = normalizeEmail(req.body.email);
  const { password } = req.body;
  if (!email || !password) throw badRequest('Email and password are required');

  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw unauthorized('Incorrect email or password');
  }
  if (!user.isActive) throw unauthorized('This account has been disabled. Please contact support.');

  user.lastLoginAt = new Date();
  await user.save();

  res.json({ token: signAuthToken(user), user: user.toPublic() });
}

export async function me(req, res) {
  res.json({ user: req.user.toPublic() });
}

export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body;
  if (!newPassword || newPassword.length < 6) throw badRequest('New password must be at least 6 characters');

  const user = await User.findById(req.user._id).select('+passwordHash');
  if (!(await bcrypt.compare(currentPassword || '', user.passwordHash))) {
    throw badRequest('Current password is incorrect');
  }
  user.passwordHash = await bcrypt.hash(newPassword, 10);
  await user.save();
  res.json({ message: 'Password updated' });
}
