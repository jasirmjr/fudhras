import fs from 'node:fs';
import path from 'node:path';
import { config } from '../config/env.js';
import { PRIVATE_DIR, PUBLIC_DIR } from './paths.js';

// Where uploaded files live.
//   STORAGE=local (default) -> server/uploads/public + server/uploads/private on this machine.
//   STORAGE=r2              -> Cloudflare R2 bucket, keys "public/<name>" and "private/<name>".
// The database only stores the bare file name, so switching modes needs no data change
// (run `npm run migrate:r2` once to copy existing local files into the bucket).

export const useR2 = config.storage === 'r2';

const DAY = 24 * 60 * 60;
const MIME = {
  '.mp4': 'video/mp4', '.m4v': 'video/mp4', '.mov': 'video/quicktime', '.webm': 'video/webm',
  '.mkv': 'video/x-matroska', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
  '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.avif': 'image/avif',
};
export const mimeFor = (name) => MIME[path.extname(name).toLowerCase()] || 'application/octet-stream';

const keyFor = (visibility, name) => `${visibility}/${path.basename(name)}`;
export const dirFor = (visibility) => (visibility === 'private' ? PRIVATE_DIR : PUBLIC_DIR);

// The AWS SDK is loaded only in R2 mode.
let sdk = null;
async function r2() {
  if (sdk) return sdk;
  const [{ S3Client, DeleteObjectCommand, GetObjectCommand }, { Upload }, { getSignedUrl }] = await Promise.all([
    import('@aws-sdk/client-s3'),
    import('@aws-sdk/lib-storage'),
    import('@aws-sdk/s3-request-presigner'),
  ]);
  const client = new S3Client({
    region: 'auto',
    endpoint: `https://${config.r2.accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: config.r2.accessKeyId, secretAccessKey: config.r2.secretAccessKey },
  });
  sdk = { client, Upload, getSignedUrl, DeleteObjectCommand, GetObjectCommand };
  return sdk;
}

// Upload a file from local disk to the bucket (multipart, streamed: fine for multi-GB videos).
export async function putFile(visibility, name, localPath, contentType = mimeFor(name)) {
  const { client, Upload } = await r2();
  await new Upload({
    client,
    params: {
      Bucket: config.r2.bucket,
      Key: keyFor(visibility, name),
      Body: fs.createReadStream(localPath),
      ContentType: contentType,
    },
    partSize: 16 * 1024 * 1024,
    queueSize: 2,
  }).done();
}

export async function removeStored(visibility, name) {
  if (!name) return;
  if (!useR2) {
    fs.promises.unlink(path.join(dirFor(visibility), path.basename(name))).catch(() => {});
    return;
  }
  const { client, DeleteObjectCommand } = await r2();
  await client
    .send(new DeleteObjectCommand({ Bucket: config.r2.bucket, Key: keyFor(visibility, name) }))
    .catch((err) => console.error(`R2 delete failed for ${name}:`, err.message));
}

// Short-lived direct link to a private video (members only; checked before calling this).
export async function privateUrl(name, expiresIn = 4 * 60 * 60) {
  const { client, getSignedUrl, GetObjectCommand } = await r2();
  return getSignedUrl(client, new GetObjectCommand({ Bucket: config.r2.bucket, Key: keyFor('private', name) }), {
    expiresIn,
  });
}

// Direct link to a public file (thumbnail / preview). Signed from the start of the UTC day so the
// URL stays identical all day and browsers can cache it; always valid for at least 24 hours.
export async function publicUrl(name) {
  const { client, getSignedUrl, GetObjectCommand } = await r2();
  const startOfDay = new Date();
  startOfDay.setUTCHours(0, 0, 0, 0);
  return getSignedUrl(client, new GetObjectCommand({ Bucket: config.r2.bucket, Key: keyFor('public', name) }), {
    expiresIn: 2 * DAY,
    signingDate: startOfDay,
  });
}
