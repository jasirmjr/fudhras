import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import { PRIVATE_DIR, PUBLIC_DIR, TMP_DIR } from '../utils/paths.js';
import { useR2, putFile } from '../utils/storage.js';
import { badRequest } from '../utils/httpError.js';

// Full videos go to the private folder; thumbnails and previews are public.
const PRIVATE_FIELDS = new Set(['portraitVideo', 'landscapeVideo']);
const IMAGE_FIELDS = new Set(['thumbnail']);

const storage = multer.diskStorage({
  // In R2 mode files land in a temp folder first, then move to the bucket (see toStorage below).
  destination: (_req, file, cb) =>
    cb(null, useR2 ? TMP_DIR : PRIVATE_FIELDS.has(file.fieldname) ? PRIVATE_DIR : PUBLIC_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '';
    cb(null, `${file.fieldname}-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
  },
});

function fileFilter(_req, file, cb) {
  const isImage = file.mimetype.startsWith('image/');
  const isVideo = file.mimetype.startsWith('video/');
  if (IMAGE_FIELDS.has(file.fieldname) ? isImage : isVideo) return cb(null, true);
  cb(badRequest(`${file.fieldname} must be ${IMAGE_FIELDS.has(file.fieldname) ? 'an image' : 'a video'} file`));
}

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 * 1024 }, // 2 GB per file
});

// R2 mode: push each uploaded temp file to the bucket, then delete the temp copy.
async function toStorage(req, _res, next) {
  if (!useR2 || !req.files) return next();
  const files = Object.values(req.files).flat();
  try {
    for (const f of files) {
      await putFile(PRIVATE_FIELDS.has(f.fieldname) ? 'private' : 'public', f.filename, f.path, f.mimetype);
    }
    next();
  } catch (err) {
    console.error('Upload to R2 failed:', err.message);
    next(err);
  } finally {
    for (const f of files) fs.promises.unlink(f.path).catch(() => {});
  }
}

export const categoryUpload = [
  upload.fields([
    { name: 'thumbnail', maxCount: 1 },
    { name: 'previewVideo', maxCount: 1 },
  ]),
  toStorage,
];

export const videoUpload = [
  upload.fields([
    { name: 'thumbnail', maxCount: 1 },
    { name: 'previewVideo', maxCount: 1 },
    { name: 'portraitVideo', maxCount: 1 },
    { name: 'landscapeVideo', maxCount: 1 },
  ]),
  toStorage,
];

// Helper: name of the uploaded file for a field, if any.
export const uploaded = (req, field) => req.files?.[field]?.[0]?.filename;
