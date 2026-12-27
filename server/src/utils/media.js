import { execFile } from 'node:child_process';
import fs from 'node:fs';
import ffmpegPath from 'ffmpeg-static';

// Length of the free preview every visitor can watch (the first N seconds of the story).
export const PREVIEW_SECONDS = 60;

function run(args, timeoutMs) {
  return new Promise((resolve, reject) => {
    execFile(ffmpegPath, ['-hide_banner', '-loglevel', 'error', '-y', ...args], { timeout: timeoutMs }, (err, _out, stderr) => {
      if (err) reject(new Error(stderr?.trim() || err.message));
      else resolve();
    });
  });
}

const nonEmpty = (file) => fs.existsSync(file) && fs.statSync(file).size > 0;

/**
 * Cut the first PREVIEW_SECONDS of a video into a separate MP4.
 * input: local file path or an https URL (ffmpeg reads only the part it needs).
 * compress: true  -> always re-encode a small 720p clip (a few MB instead of 20-40 MB: loads fast and
 *                   can be shared as a WhatsApp video). Used by the scripts that run on your computer.
 * compress: false -> fast path copies the streams (seconds, low memory: right for the small free server);
 *                   re-encodes only if the source codecs can't go into MP4.
 */
export async function makePreview(input, output, { compress = false } = {}) {
  const common = ['-ss', '0', '-i', input, '-t', String(PREVIEW_SECONDS), '-map', '0:v:0', '-map', '0:a:0?'];
  if (!compress) {
    try {
      await run([...common, '-c', 'copy', '-movflags', '+faststart', output], 5 * 60_000);
      if (nonEmpty(output)) return output;
    } catch {
      // fall through to re-encode
    }
  }
  await run(
    [
      ...common,
      '-vf', 'scale=w=min(720\\,iw):h=-2',
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '28', '-pix_fmt', 'yuv420p',
      '-c:a', 'aac', '-b:a', '96k',
      '-movflags', '+faststart',
      output,
    ],
    20 * 60_000
  );
  if (!nonEmpty(output)) throw new Error('Preview could not be created from this video');
  return output;
}

/** Grab one frame (1 second in) as a JPEG thumbnail. */
export async function makeThumbnail(input, output) {
  await run(['-ss', '1', '-i', input, '-frames:v', '1', '-vf', 'scale=w=min(720\\,iw):h=-2', '-q:v', '4', output], 2 * 60_000);
  if (!nonEmpty(output)) throw new Error('Thumbnail could not be created from this video');
  return output;
}
