// Bulk-upload stories from a folder, exactly like the admin panel would (same storage, same
// automatic 1-minute preview + thumbnail), but run from this computer.
//
//   npm run bulk -- "<folder>"                  one subfolder per category, videos inside
//   npm run bulk -- "<folder>" --plan plan.json  flat folder + a plan: { "Category": ["file prefix", ...] }
//   add --dry-run to only print what would happen
//
// File names: "01 Title - Portrait.mp4" / "01 Title - Landscape.mp4" (the number sets the order and is
// dropped from the title; orientation is also detected from the video itself). An image with the same
// base name ("01 Title.jpg") is used as the thumbnail. Stories whose title already exists in the
// category are skipped, so the script is safe to re-run.
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import ffmpegPath from 'ffmpeg-static';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import Category from './models/Category.js';
import Video from './models/Video.js';
import { PRIVATE_DIR, PUBLIC_DIR, TMP_DIR } from './utils/paths.js';
import { useR2, putFile, mimeFor } from './utils/storage.js';
import { makePreview, makeThumbnail } from './utils/media.js';
import { slugify } from './utils/helpers.js';

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const planPath = args.includes('--plan') ? args[args.indexOf('--plan') + 1] : null;
const root = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--plan');
if (!root || !fs.existsSync(root)) {
  console.error('Usage: npm run bulk -- "<folder>" [--plan plan.json] [--dry-run]');
  process.exit(1);
}

const VIDEO_EXT = new Set(['.mp4', '.m4v', '.mov', '.webm', '.mkv']);
const IMAGE_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const byName = (a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });

// "03 Uppante Pant (Awrah) - Portrait.mp4" -> { order: 3, title: "Uppante Pant (Awrah)", orientation: "portrait" }
function parseName(file) {
  let base = path.basename(file, path.extname(file)).trim();
  let orientation = null;
  const o = base.match(/\s*[-_–]\s*(portrait|landscape)\s*$/i);
  if (o) {
    orientation = o[1].toLowerCase();
    base = base.slice(0, o.index).trim();
  }
  const n = base.match(/^(\d+)[\s._-]+/);
  const order = n ? Number(n[1]) : 0;
  const title = (n ? base.slice(n[0].length) : base).trim();
  return { key: base, order, title, orientation };
}

function probe(file) {
  return new Promise((resolve) => {
    execFile(ffmpegPath, ['-hide_banner', '-i', file], (_err, _out, stderr = '') => {
      const size = stderr.match(/Video: .*?, (\d{2,5})x(\d{2,5})/);
      const dur = stderr.match(/Duration: (\d+):(\d+):(\d+)/);
      const secs = dur ? Number(dur[1]) * 3600 + Number(dur[2]) * 60 + Number(dur[3]) : 0;
      resolve({
        portrait: size ? Number(size[2]) >= Number(size[1]) : null,
        duration: secs ? `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}` : '',
      });
    });
  });
}

// Group files of one category into stories: { key, order, title, portrait, landscape, thumbnail }.
async function storiesFrom(files) {
  const map = new Map();
  for (const file of files.sort(byName)) {
    const ext = path.extname(file).toLowerCase();
    const info = parseName(file);
    const story = map.get(info.key) || { key: info.key, order: info.order, title: info.title };
    if (IMAGE_EXT.has(ext)) story.thumbnail = file;
    else if (VIDEO_EXT.has(ext)) {
      const { portrait, duration } = await probe(file);
      const orientation = info.orientation || (portrait === false ? 'landscape' : 'portrait');
      if (story[orientation]) console.warn(`  ! two ${orientation} files for "${info.title}", using ${path.basename(file)}`);
      story[orientation] = file;
      story.duration ||= duration;
    }
    map.set(info.key, story);
  }
  return [...map.values()].filter((s) => s.portrait || s.landscape);
}

async function buildPlan() {
  const entries = fs.readdirSync(root, { withFileTypes: true });
  if (planPath) {
    const plan = JSON.parse(fs.readFileSync(planPath, 'utf8'));
    const files = entries.filter((e) => e.isFile()).map((e) => path.join(root, e.name));
    const out = [];
    for (const [category, prefixes] of Object.entries(plan)) {
      const picked = prefixes.flatMap((p) => files.filter((f) => parseName(f).key.toLowerCase().startsWith(p.toLowerCase())));
      const stories = await storiesFrom(picked);
      // Keep the order given in the plan (1, 2, 3 within the category).
      stories.sort((a, b) => prefixes.findIndex((p) => a.key.toLowerCase().startsWith(p.toLowerCase())) - prefixes.findIndex((p) => b.key.toLowerCase().startsWith(p.toLowerCase())));
      stories.forEach((s, i) => (s.order = i + 1));
      out.push({ category, stories });
    }
    return out;
  }
  const out = [];
  for (const dir of entries.filter((e) => e.isDirectory()).sort((a, b) => byName(a.name, b.name))) {
    const folder = path.join(root, dir.name);
    const files = fs.readdirSync(folder).map((f) => path.join(folder, f)).filter((f) => fs.statSync(f).isFile());
    out.push({ category: parseName(dir.name).title || dir.name, stories: await storiesFrom(files) });
  }
  return out;
}

const newName = (field, ext) => `${field}-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;

// Store a local file the same way the upload middleware does (R2 bucket or local uploads folder).
async function store(visibility, localPath, ext, field, { move = false } = {}) {
  const name = newName(field, ext);
  if (useR2) {
    await putFile(visibility, name, localPath, mimeFor(name));
    if (move) fs.promises.unlink(localPath).catch(() => {});
  } else {
    const dest = path.join(visibility === 'private' ? PRIVATE_DIR : PUBLIC_DIR, name);
    if (move) fs.renameSync(localPath, dest);
    else fs.copyFileSync(localPath, dest);
  }
  return name;
}

async function uniqueSlug(name) {
  const base = slugify(name) || 'category';
  let slug = base;
  for (let i = 2; await Category.exists({ slug }); i += 1) slug = `${base}-${i}`;
  return slug;
}

const plan = await buildPlan();
console.log(`\nPlan (${dryRun ? 'dry run, nothing is uploaded' : 'uploading'}):`);
for (const { category, stories } of plan) {
  console.log(`\n■ ${category}`);
  for (const s of stories) {
    const parts = [s.portrait && 'portrait', s.landscape && 'landscape', s.thumbnail && 'thumbnail'].filter(Boolean);
    console.log(`  ${s.order}. ${s.title}  [${parts.join(' + ')}${s.duration ? `, ${s.duration}` : ''}]`);
  }
}
if (dryRun) process.exit(0);

await connectDB();
let created = 0;
let skipped = 0;
const categoryCount = await Category.countDocuments();
for (const [ci, { category: name, stories }] of plan.entries()) {
  let category = await Category.findOne({ name: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') });
  if (!category) {
    category = await Category.create({ name, slug: await uniqueSlug(name), order: categoryCount + ci + 1 });
    console.log(`\n+ Created category "${name}"`);
  } else console.log(`\n= Category "${name}" exists`);

  for (const s of stories) {
    if (await Video.exists({ category: category._id, title: s.title })) {
      skipped += 1;
      console.log(`  - skip "${s.title}" (already uploaded)`);
      continue;
    }
    const t0 = Date.now();
    const source = s.portrait || s.landscape;
    const previewTmp = path.join(TMP_DIR, newName('previewVideo', '.mp4'));
    await makePreview(source, previewTmp, { compress: true });
    let thumbnail;
    if (s.thumbnail) thumbnail = await store('public', s.thumbnail, path.extname(s.thumbnail).toLowerCase(), 'thumbnail');
    else {
      const thumbTmp = path.join(TMP_DIR, newName('thumbnail', '.jpg'));
      await makeThumbnail(source, thumbTmp);
      thumbnail = await store('public', thumbTmp, '.jpg', 'thumbnail', { move: true });
    }
    const previewVideo = await store('public', previewTmp, '.mp4', 'previewVideo', { move: true });
    const portraitVideo = s.portrait ? await store('private', s.portrait, path.extname(s.portrait).toLowerCase(), 'portraitVideo') : '';
    const landscapeVideo = s.landscape ? await store('private', s.landscape, path.extname(s.landscape).toLowerCase(), 'landscapeVideo') : '';

    await Video.create({
      title: s.title,
      category: category._id,
      duration: s.duration,
      order: s.order,
      isPublished: true,
      thumbnail,
      previewVideo,
      portraitVideo,
      landscapeVideo,
    });
    created += 1;
    console.log(`  ✓ ${s.order}. ${s.title}  (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
  }
}
console.log(`\nDone: ${created} uploaded, ${skipped} skipped.`);
await mongoose.disconnect();
