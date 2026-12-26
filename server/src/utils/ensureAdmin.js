import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { normalizeEmail } from './helpers.js';

/** Creates the admin from ADMIN_* env values on first start, if no admin exists yet. */
export async function ensureAdmin() {
  if (await User.exists({ role: 'admin' })) return;
  const email = normalizeEmail(process.env.ADMIN_EMAIL);
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 6) {
    console.warn('No admin account yet. Set ADMIN_EMAIL and ADMIN_PASSWORD in .env and restart.');
    return;
  }
  await User.findOneAndUpdate(
    { email },
    { name: process.env.ADMIN_NAME || 'Admin', email, role: 'admin', isActive: true, passwordHash: await bcrypt.hash(password, 10) },
    { upsert: true, setDefaultsOnInsert: true }
  );
  console.log(`Admin account created: ${email}`);
}
