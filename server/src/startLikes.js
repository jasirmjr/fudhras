// Gives every story that has fewer than 1000 likes a starting count between 1000 and 2000
// (each story a different number), keeping the real likes it already has on top.
// Safe to run again: stories already at 1000+ are left alone.
//   npm run likes:start
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import Video, { startingLikes } from './models/Video.js';

await connectDB();
const videos = await Video.find({ likesCount: { $lt: 1000 } }).select('title likesCount');
const used = new Set((await Video.find({ likesCount: { $gte: 1000 } }).select('likesCount').lean()).map((v) => v.likesCount));
for (const video of videos) {
  let start;
  do start = startingLikes();
  while (used.has(start + video.likesCount));
  used.add(start + video.likesCount);
  await Video.updateOne({ _id: video._id }, { $inc: { likesCount: start } });
  console.log(`  ${video.title}: ${video.likesCount} -> ${video.likesCount + start}`);
}
console.log(`Done: ${videos.length} stor${videos.length === 1 ? 'y' : 'ies'} updated.`);
await mongoose.disconnect();
