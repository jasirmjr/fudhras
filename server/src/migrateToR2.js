// One-time copy of existing local uploads (server/uploads/public + private) into the R2 bucket.
// Usage: set STORAGE=r2 and the R2_* values in .env, then run: npm run migrate:r2
// Safe to run again: files already in the bucket are simply uploaded again (same name).
import fs from 'node:fs';
import path from 'node:path';
import { useR2, putFile, dirFor } from './utils/storage.js';

if (!useR2) {
  console.error('Set STORAGE=r2 (and the R2_* values) in .env first.');
  process.exit(1);
}

let count = 0;
for (const visibility of ['public', 'private']) {
  const dir = dirFor(visibility);
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => fs.statSync(path.join(dir, f)).isFile()) : [];
  for (const name of files) {
    process.stdout.write(`Uploading ${visibility}/${name} ... `);
    await putFile(visibility, name, path.join(dir, name));
    console.log('done');
    count++;
  }
}
console.log(`\nFinished: ${count} file(s) copied to R2. The local copies were left untouched.`);
