import User from '../models/User.js';
import { verifyToken } from '../utils/token.js';
import { forbidden, unauthorized } from '../utils/httpError.js';

export async function requireAuth(req, _res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw unauthorized();

  let payload;
  try {
    payload = verifyToken(token, 'auth');
  } catch {
    throw unauthorized('Session expired, please log in again');
  }

  const user = await User.findById(payload.sub);
  if (!user || !user.isActive) throw unauthorized('Account not found or disabled');

  req.user = user;
  next();
}

export function requireAdmin(req, _res, next) {
  if (req.user?.role !== 'admin') throw forbidden('Admins only');
  next();
}

export function requirePurchase(req, _res, next) {
  if (req.user?.role !== 'admin' && !req.user?.purchasedAt) {
    throw forbidden('Please purchase lifetime access to watch the full stories');
  }
  next();
}
