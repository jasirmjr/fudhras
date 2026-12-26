import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

export const UPLOAD_ROOT = path.resolve(here, '../../uploads');
// Public: thumbnails and preview clips (anyone can see them).
export const PUBLIC_DIR = path.join(UPLOAD_ROOT, 'public');
// Private: full videos, only streamed to members with a valid stream token.
export const PRIVATE_DIR = path.join(UPLOAD_ROOT, 'private');

// Temporary folder for uploads on their way to R2.
export const TMP_DIR = path.join(UPLOAD_ROOT, 'tmp');

for (const dir of [PUBLIC_DIR, PRIVATE_DIR, TMP_DIR]) fs.mkdirSync(dir, { recursive: true });

// Delete a stored file (local disk or R2, whichever is active).
export async function removeFile(dir, filename) {
  const { removeStored } = await import('./storage.js');
  return removeStored(dir === PRIVATE_DIR ? 'private' : 'public', filename);
}
