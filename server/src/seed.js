// Creates (or resets) the admin account from ADMIN_* values in .env.
// Usage: npm run seed:admin
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Setting from './models/Setting.js';
import { normalizeEmail } from './utils/helpers.js';

const email = normalizeEmail(process.env.ADMIN_EMAIL);
const password = process.env.ADMIN_PASSWORD;
const name = process.env.ADMIN_NAME || 'Admin';

if (!email || !password || password.length < 6) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD (min 6 chars) in .env first.');
  process.exit(1);
}

await connectDB();
await Setting.get();
await User.findOneAndUpdate(
  { email },
  { name, email, role: 'admin', isActive: true, passwordHash: await bcrypt.hash(password, 10) },
  { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
);
console.log(`Admin ready: ${email}`);
await mongoose.disconnect();
