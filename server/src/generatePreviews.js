// Creates the 60-second free preview (and a thumbnail, if missing) for stories that were
// uploaded before previews were generated automatically.
//   npm run previews            -> only stories without a preview
//   npm run previews -- --all   -> rebuild every preview (replaces hand-uploaded preview clips)
// Previews made here are compressed to 720p (a few MB each), so they load fast and can be shared.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import Video from './models/Video.js';
import { PRIVATE_DIR, PUBLIC_DIR, TMP_DIR, removeFile } from './utils/paths.js';
import { useR2, putFile, privateUrl } from './utils/storage.js';
import { makePreview, makeThumbnail } from './utils/media.js';

const all = process.argv.includes('--all');
const newName = (field, ext) => `${field}-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;

// Where ffmpeg reads the full video from: a short-lived R2 link, or the local file.
const sourceOf = async (file) => (useR2 ? privateUrl(file, 60 * 60) : path.join(PRIVATE_DIR, file));

// Put a generated file where public files live (R2 bucket or local public folder).
async function store(localPath, name, type) {
  if (useR2) {
    await putFile('public', name, localPath, type);
    fs.promises.unlink(localPath).catch(() => {});
  } else {
    fs.renameSync(localPath, path.join(PUBLIC_DIR, name));
  }
}

await connectDB();
const videos = await Video.find(all ? {} : { $or: [{ previewVideo: '' }, { previewVideo: null }, { thumbnail: '' }] });
console.log(`${videos.length} stor${videos.length === 1 ? 'y' : 'ies'} to process${all ? ' (--all)' : ''}`);

let done = 0;
let failed = 0;
for (const video of videos) {
  const file = video.portraitVideo || video.landscapeVideo;
  if (!file) continue;
  try {
    const input = await sourceOf(file);
    if (all || !video.previewVideo) {
      const name = newName('previewVideo', '.mp4');
      await makePreview(input, path.join(TMP_DIR, name), { compress: true });
      await store(path.join(TMP_DIR, name), name, 'video/mp4');
      if (video.previewVideo) await removeFile(PUBLIC_DIR, video.previewVideo);
      video.previewVideo = name;
    }
    if (!video.thumbnail) {
      const name = newName('thumbnail', '.jpg');
      await makeThumbnail(input, path.join(TMP_DIR, name));
      await store(path.join(TMP_DIR, name), name, 'image/jpeg');
      video.thumbnail = name;
    }
    await video.save();
    done += 1;
    console.log(`  ✓ ${video.title}`);
  } catch (err) {
    failed += 1;
    console.error(`  ✗ ${video.title}: ${err.message}`);
  }
}
console.log(`Done: ${done} updated, ${failed} failed.`);
await mongoose.disconnect();
