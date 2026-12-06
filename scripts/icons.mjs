// Draws the home-screen icons from one SVG, so they always match.
//   node scripts/icons.mjs
// Writes public/icons/*.png (the manifest's icons) and app/apple-icon.png
// (iPhone and iPad). Run again after changing the drawing; the files are committed.
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

// DESIGN.md colors.
const BLUE = '#004AAD';
const INK = '#14274A';
const WHITE = '#FFFFFF';

// A rounded white "C" on Carlo blue, with the sticker motif's hard offset
// shadow in ink. The C stays inside the central circle (radius 205 of 512)
// that Android keeps when it crops a maskable icon to its own shape.
const C = 'M 340.85 171.15 A 120 120 0 1 0 340.85 340.85';
const drawing = ({ rounded }) => `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" ${rounded ? 'rx="112"' : ''} fill="${BLUE}"/>
  <path d="${C}" transform="translate(14 14)" fill="none" stroke="${INK}" stroke-width="72" stroke-linecap="round"/>
  <path d="${C}" fill="none" stroke="${WHITE}" stroke-width="72" stroke-linecap="round"/>
</svg>`;

// rounded: "any" icons, which the system shows as drawn. Full-bleed squares
// for maskable and Apple icons, which the system crops itself.
export const ICONS = [
  { file: 'public/icons/icon-192.png', size: 192, rounded: true },
  { file: 'public/icons/icon-512.png', size: 512, rounded: true },
  { file: 'public/icons/maskable-512.png', size: 512, rounded: false },
  { file: 'app/apple-icon.png', size: 180, rounded: false },
];

const render = ({ size, rounded }) =>
  sharp(Buffer.from(drawing({ rounded }))).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

if (import.meta.url === `file://${process.argv[1]}`) {
  await mkdir('public/icons', { recursive: true });
  for (const icon of ICONS) {
    await writeFile(icon.file, await render(icon));
    console.log(`wrote ${icon.file}`);
  }
}
