import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';

export function signAuthToken(user) {
  return jwt.sign({ sub: String(user._id), role: user.role, typ: 'auth' }, config.jwtSecret, {
    expiresIn: '30d',
  });
}

// Short-lived token placed in the <video> src so full videos are never public URLs.
export function signStreamToken(userId, videoId) {
  return jwt.sign({ sub: String(userId), vid: String(videoId), typ: 'stream' }, config.jwtSecret, {
    expiresIn: '4h',
  });
}

export function verifyToken(token, expectedType) {
  const payload = jwt.verify(token, config.jwtSecret);
  if (payload.typ !== expectedType) throw new Error('Wrong token type');
  return payload;
}
