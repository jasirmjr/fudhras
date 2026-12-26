import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import Razorpay from 'razorpay';
import { config } from '../config/env.js';
import Order from '../models/Order.js';
import User from '../models/User.js';
import Institute from '../models/Institute.js';
import Setting from '../models/Setting.js';
import { signAuthToken } from '../utils/token.js';
import { badRequest, conflict, notFound } from '../utils/httpError.js';
import { isEmail, normalizeEmail } from '../utils/helpers.js';

let razorpay = null;
const getRazorpay = () => {
  if (!razorpay) razorpay = new Razorpay({ key_id: config.razorpayKeyId, key_secret: config.razorpayKeySecret });
  return razorpay;
};

const DEMO_PREFIX = 'demo_order_';

// Step 1: visitor fills the checkout form -> we create a Razorpay order.
export async function createOrder(req, res) {
  const name = String(req.body.name || '').trim();
  const email = normalizeEmail(req.body.email);
  const phone = String(req.body.phone || '').trim();
  const { password } = req.body;
  const instituteCode = String(req.body.instituteCode || '').trim().toUpperCase();

  if (!name) throw badRequest('Please enter your name');
  if (!isEmail(email)) throw badRequest('Please enter a valid email');
  if (!/^\+?\d{10,13}$/.test(phone.replace(/\s/g, ''))) throw badRequest('Please enter a valid phone number');
  if (!password || password.length < 6) throw badRequest('Password must be at least 6 characters');

  const existing = await User.findOne({ email });
  if (existing?.purchasedAt || existing?.role === 'admin') {
    throw conflict('This email already has lifetime access. Please log in.');
  }

  const settings = await Setting.get();
  let amount = settings.price;
  let institute = null;
  if (instituteCode) {
    institute = await Institute.findOne({ code: instituteCode, isActive: true });
    if (!institute) throw notFound('Invalid institute code');
    amount = institute.price;
  }

  // Demo mode: no Razorpay call, the client shows a "simulate payment" step instead.
  const rzpOrder = config.demoPayments
    ? { id: `${DEMO_PREFIX}${crypto.randomBytes(8).toString('hex')}`, amount: Math.round(amount * 100), currency: 'INR' }
    : await getRazorpay().orders.create({
        amount: Math.round(amount * 100), // paise
        currency: 'INR',
        receipt: `rcpt_${Date.now()}`,
        notes: { email, institute: institute?.code || '' },
      });

  await Order.create({
    name,
    email,
    phone,
    passwordHash: await bcrypt.hash(password, 10),
    institute: institute?._id || null,
    amount,
    razorpayOrderId: rzpOrder.id,
  });

  res.status(201).json({
    demo: config.demoPayments,
    keyId: config.razorpayKeyId,
    orderId: rzpOrder.id,
    amount: rzpOrder.amount,
    currency: rzpOrder.currency,
    siteName: settings.siteName,
    prefill: { name, email, contact: phone },
  });
}

function signatureIsValid(orderId, paymentId, signature) {
  const expected = crypto
    .createHmac('sha256', config.razorpayKeySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  const a = Buffer.from(expected);
  const b = Buffer.from(String(signature || ''));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// Step 2: Razorpay checkout succeeded -> verify signature, give lifetime access, log the user in.
export async function verifyPayment(req, res) {
  const { razorpay_order_id: orderId, razorpay_signature: signature } = req.body;
  let { razorpay_payment_id: paymentId } = req.body;

  const isDemo = config.demoPayments && String(orderId || '').startsWith(DEMO_PREFIX);
  if (isDemo) {
    paymentId = `demo_pay_${String(orderId).slice(DEMO_PREFIX.length)}`;
  } else if (!orderId || !paymentId || !signatureIsValid(orderId, paymentId, signature)) {
    throw badRequest('Payment verification failed');
  }

  const order = await Order.findOne({ razorpayOrderId: orderId }).select('+passwordHash');
  if (!order) throw notFound('Order not found');

  if (order.status !== 'paid') {
    order.status = 'paid';
    order.razorpayPaymentId = paymentId;
    order.paidAt = new Date();
    await order.save();
  }

  let user = await User.findOne({ email: order.email });
  if (!user) {
    user = new User({ email: order.email, role: 'user' });
  }
  if (!user.purchasedAt) {
    user.name = order.name;
    user.phone = order.phone;
    user.passwordHash = order.passwordHash;
    user.institute = order.institute;
    user.amountPaid = order.amount;
    user.paymentId = paymentId;
    user.purchasedAt = order.paidAt;
  }
  user.lastLoginAt = new Date();
  await user.save();

  res.json({ token: signAuthToken(user), user: user.toPublic() });
}
