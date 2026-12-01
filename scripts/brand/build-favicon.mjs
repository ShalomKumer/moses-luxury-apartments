// Makes the icons of the browser's tab from the site's own cut logo (the roof and the two names; the user, 2026-12-01):
//   npm run brand:favicon
// public/brand/favicon-32.png and favicon-192.png   the tab and the bookmarks
// public/brand/apple-touch-icon.png                 a phone's home screen
// The source is public/brand/logo-name.webp, made from the owner's file by `npm run brand:build` (C3). The logo is wider
// than it is tall, so it is laid across a white square with the same room above and below.
import sharp from 'sharp';

const SOURCE = 'public/brand/logo-name.webp';

/** Each file with its side in pixels, the part of the side the logo takes across, and how round its corners are. */
const ICONS = [
  { file: 'public/brand/favicon-32.png', size: 32, across: 1, radius: 0.18 },
  { file: 'public/brand/favicon-192.png', size: 192, across: 0.96, radius: 0.18 },
  // a phone rounds the corners itself, and needs a full square
  { file: 'public/brand/apple-touch-icon.png', size: 180, across: 0.9, radius: 0 },
];

/** A white square of the given side, with corners rounded by that part of the side. */
function whiteSquare(size, radius) {
  const corner = Math.round(size * radius);
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${corner}" fill="#fff"/></svg>`,
  );
}

// the empty paper around the drawing is cut off, so the drawing itself gets the whole width
const logo = await sharp(SOURCE).flatten({ background: '#ffffff' }).trim({ threshold: 12 }).png().toBuffer();

for (const { file, size, across, radius } of ICONS) {
  const drawing = await sharp(logo)
    .resize({ width: Math.round(size * across), height: size, fit: 'inside' })
    .toBuffer();
  const icon = await sharp(whiteSquare(size, radius))
    // `multiply` drops the drawing's own white, so the rounded corners stay
    .composite([{ input: drawing, gravity: 'centre', blend: 'multiply' }])
    .png({ palette: true })
    .toFile(file);
  console.log(`${file}  ${icon.width} x ${icon.height}  ${(icon.size / 1000).toFixed(1)} KB`);
}
