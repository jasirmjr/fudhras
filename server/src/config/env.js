import 'dotenv/config';

// PAYMENT_MODE=demo  -> checkout simulates payment (no Razorpay needed). Use only for demos.
const demoPayments = process.env.PAYMENT_MODE === 'demo';

const required = ['MONGO_URI', 'JWT_SECRET'];
if (!demoPayments) required.push('RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET');

// STORAGE=r2 -> uploads go to Cloudflare R2 instead of this machine's disk.
const storage = (process.env.STORAGE || 'local').toLowerCase();
if (storage === 'r2') required.push('R2_ACCOUNT_ID', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY', 'R2_BUCKET');

const missing = required.filter((key) => !process.env[key]);
if (missing.length) {
  console.error(`Missing environment variables: ${missing.join(', ')}. Copy .env.example to .env and fill it in.`);
  process.exit(1);
}

export const config = {
  port: Number(process.env.PORT) || 5000,
  // MONGO_URI=embedded -> built-in local database (demo). Otherwise a real MongoDB connection string.
  mongoUri: process.env.MONGO_URI,
  jwtSecret: process.env.JWT_SECRET,
  razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || '',
  demoPayments,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  storage,
  r2: {
    accountId: process.env.R2_ACCOUNT_ID || '',
    accessKeyId: process.env.R2_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || '',
    bucket: process.env.R2_BUCKET || '',
  },
  defaultPrice: Number(process.env.DEFAULT_PRICE) || 999,
};
