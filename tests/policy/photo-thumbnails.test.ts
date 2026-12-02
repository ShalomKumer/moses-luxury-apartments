import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { photoSources } from '../../src/domain/photos/photo-sources';
import { readText, ROOT } from './helpers/source-files';

const CABINS = join(ROOT, 'src/content/cabins');

/** Every `src:` of a photo with widths in the apartments' frontmatter: a path of ours under /photos. */
function photoPaths(): { cabin: string; src: string }[] {
  return readdirSync(CABINS)
    .filter((file) => file.endsWith('.md'))
    .flatMap((file) =>
      [...readText(join(CABINS, file)).matchAll(/^\s*-?\s*src:\s*(\/photos\/[^\s]+\.webp)\s*$/gm)].map((match) => ({
        cabin: file,
        src: match[1],
      })),
    );
}

describe('every photo has its thumbnail (the row carousel on the home page)', () => {
  it("finds the apartments' photos", () => {
    expect(photoPaths().length).toBeGreaterThan(50);
  });

  it.each(photoPaths().map((photo) => [photo.cabin, photo.src]))('%s: %s has its -320 file', (_cabin, src) => {
    const thumb = photoSources(src, [Number(/-(\d+)\.webp$/.exec(src)?.[1])]).thumb;
    expect(existsSync(join(ROOT, 'public', thumb)), thumb).toBe(true);
  });
});
