import express from 'express';
import cors from 'cors';
import { config } from './config/env.js';
import path from 'node:path';
import { PUBLIC_DIR } from './utils/paths.js';
import { useR2, publicUrl } from './utils/storage.js';
import { streamVideo } from './controllers/libraryController.js';
import authRoutes from './routes/authRoutes.js';
import publicRoutes from './routes/publicRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import libraryRoutes from './routes/libraryRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/error.js';

const app = express();

app.use(cors({ origin: config.clientUrl.split(',').map((s) => s.trim()) }));
app.use(express.json({ limit: '1mb' }));

// Public files: thumbnails + preview clips. Full videos are NEVER served statically.
if (useR2) {
  // Send the browser straight to R2, so file traffic never passes through this server.
  app.get('/uploads/:name', async (req, res) => {
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.redirect(302, await publicUrl(path.basename(req.params.name)));
  });
} else {
  app.use('/uploads', express.static(PUBLIC_DIR, { maxAge: '7d' }));
}

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/library', libraryRoutes);
app.use('/api/admin', adminRoutes);
app.get('/api/stream/:id/:orientation', streamVideo);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
