// One-off for the photos that were added before the thumbnail existed:  npm run photos:thumbs
// Writes name-320.webp next to every photo that lacks one, from the photo's widest file (the originals are not kept).
// New photos get theirs from "npm run photos:add"; this script only fills the gap, and never touches an existing file.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { encodeThumbnail } from './encode.mjs';
import { PHOTOS_DIR, THUMB_WIDTH } from './limits.mjs';

const FILE = /^(.+)-(\d+)\.webp$/;
let written = 0;

for (const apartment of readdirSync(PHOTOS_DIR, { withFileTypes: true }).filter((entry) => entry.isDirectory())) {
  const folder = join(PHOTOS_DIR, apartment.name);
  const widest = new Map();
  for (const name of readdirSync(folder)) {
    const found = FILE.exec(name);
    if (!found) continue;
    const [, base, width] = found;
    if (Number(width) !== THUMB_WIDTH && Number(width) > (widest.get(base)?.width ?? 0)) {
      widest.set(base, { width: Number(width), name });
    }
  }
  for (const [base, { name }] of widest) {
    const target = join(folder, `${base}-${THUMB_WIDTH}.webp`);
    if (existsSync(target)) continue;
    const thumb = await encodeThumbnail(readFileSync(join(folder, name)));
    writeFileSync(target, thumb.data);
    written += 1;
  }
}
console.log(`Thumbnails written: ${written}.`);
