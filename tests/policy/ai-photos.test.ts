// A page with a photo made or edited with AI carries the line about it (C3, H1; the user's decision, 2026-11-29), and
// `ai: true` in an apartment's file is what brings the line. It must agree with `src/content/photos.md` (where a photo
// came from), or a page could show such a photo with no notice. No page says so since 2026-12-01 (ai-note.spec.ts); the record is kept.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { listFiles, ROOT } from './helpers/source-files';

/** What a row of photos.md says for a photo that counts as made or edited with AI. */
const DECLARED = 'counted as AI on the site';

/** "folder/name" of every photo whose row in photos.md counts it as AI. */
function aiInRights(): Set<string> {
  const rows = readFileSync(join(ROOT, 'src/content/photos.md'), 'utf8').split(/\r?\n/);
  return new Set(
    rows
      .filter((row) => row.startsWith('| `') && row.includes(DECLARED))
      .map((row) => row.slice(3, row.indexOf('.webp')).replace(/-\d+$/, '')),
  );
}

/** "folder/name" of every photo an apartment's file declares with `ai: true`. */
function aiInCabins(): Set<string> {
  const declared = new Set<string>();
  for (const path of listFiles('src/content/cabins', ['.md'])) {
    for (const entry of readFileSync(path, 'utf8').split(/\r?\n(?= {2}- src: )/)) {
      const src = entry.match(/- src: \/photos\/(\S+)-\d+\.webp/)?.[1];
      if (src && /\r?\n {4}ai: true\b/.test(entry)) declared.add(src);
    }
  }
  return declared;
}

describe('AI photos are declared', () => {
  it('finds AI photos', () => {
    expect(aiInCabins().size).toBeGreaterThan(0);
  });

  it('declares in the apartment files exactly the photos the rights list counts as AI', () => {
    expect([...aiInCabins()].sort()).toEqual([...aiInRights()].sort());
  });
});
