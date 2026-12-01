// The icon of the browser's tab (the user, 2026-12-01): the owner's logo cut to the roof and the two names, made by
// `npm run brand:favicon`. The layout names each file with its real size.
import { readFileSync } from 'node:fs';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

const ICONS = [
  {
    file: 'public/brand/favicon-32.png',
    size: 32,
    link: 'rel="icon" href="/brand/favicon-32.png" type="image/png" sizes="32x32"',
  },
  {
    file: 'public/brand/favicon-192.png',
    size: 192,
    link: 'rel="icon" href="/brand/favicon-192.png" type="image/png" sizes="192x192"',
  },
  {
    file: 'public/brand/apple-touch-icon.png',
    size: 180,
    link: 'rel="apple-touch-icon" href="/brand/apple-touch-icon.png"',
  },
];

const layout = readFileSync('src/components/layout/BaseLayout.astro', 'utf8');

describe('the icon of the browser tab', () => {
  it.each(ICONS)('$file is a square of $size pixels that the layout names', async ({ file, size, link }) => {
    const { width, height, format } = await sharp(file).metadata();
    expect({ width, height, format }).toEqual({ width: size, height: size, format: 'png' });
    expect(layout).toContain(link);
  });

  // they sit beside the logo, where the photo check does not look (C3, L8): so no camera or author data is proved here
  it.each(ICONS)('$file carries no EXIF, XMP or IPTC data', async ({ file }) => {
    const { exif, xmp, iptc } = await sharp(file).metadata();
    expect([exif, xmp, iptc]).toEqual([undefined, undefined, undefined]);
  });

  // a dark tab bar must not swallow the black names: the logo stands on its own white
  it.each(ICONS)('$file carries the logo on white', async ({ file }) => {
    const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const middleOfTop = (Math.round(info.height * 0.05) * info.width + Math.floor(info.width / 2)) * 4;
    expect([...data.subarray(middleOfTop, middleOfTop + 4)]).toEqual([255, 255, 255, 255]);
    // and it is not an empty tile
    let ink = 0;
    for (let at = 0; at < data.length; at += 4) if (data[at + 3] > 0 && data[at] + data[at + 2] < 400) ink += 1;
    expect(ink).toBeGreaterThan(info.width);
  });
});
