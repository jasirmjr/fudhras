import Setting from '../../models/Setting.js';
import { badRequest } from '../../utils/httpError.js';

export async function getSettings(_req, res) {
  res.json({ settings: await Setting.get() });
}

export async function updateSettings(req, res) {
  const settings = await Setting.get();
  const { siteName, tagline, price, supportWhatsapp } = req.body;

  if (price !== undefined) {
    if (!(Number(price) >= 1)) throw badRequest('Price must be at least ₹1');
    settings.price = Number(price);
  }
  if (siteName !== undefined) settings.siteName = String(siteName).trim() || settings.siteName;
  if (tagline !== undefined) settings.tagline = String(tagline).trim();
  if (supportWhatsapp !== undefined) settings.supportWhatsapp = String(supportWhatsapp).replace(/[^\d]/g, '');

  await settings.save();
  res.json({ settings });
}
