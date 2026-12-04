#!/usr/bin/env node
// Genera los iconos PNG de la PWA (pixel art 16×16 ampliado) sin dependencias.
//   node tools/make-icons.mjs
import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const OUT = fileURLToPath(new URL('../icons/', import.meta.url));
mkdirSync(OUT, { recursive: true });

// Casita con la luz encendida y un corazón (16×16)
const ART = [
  '................',
  '.....hh..hh.....',
  '....hhhhhhhh....',
  '....hhhhhhhh....',
  '.....hhhhhh.....',
  '......hhhh......',
  '.......hh.......',
  '.......rr.......',
  '.....rrrrrr.....',
  '...rrrrrrrrrr...',
  '....wwwwwwww....',
  '....wyywwyyw....',
  '....wyywwyyw....',
  '....wwwddwww....',
  '....wwwddwww....',
  '..ssssssssssss..',
];
const STARS = [[1, 2], [13, 1], [14, 6], [2, 9], [12, 9]];
const COLORS = {
  bg: [42, 33, 72], h: [224, 71, 91], r: [184, 58, 58], w: [243, 230, 208],
  y: [255, 217, 138], d: [138, 90, 60], s: [232, 238, 247], star: [255, 250, 230],
};

function render(size, scale) {
  const px = Buffer.alloc(size * size * 4);
  const pad = Math.floor((size - 16 * scale) / 2);
  for (let i = 0; i < size * size; i++) px.set([...COLORS.bg, 255], i * 4);
  const put = (gx, gy, rgb) => {
    for (let y = 0; y < scale; y++) for (let x = 0; x < scale; x++) {
      const X = pad + gx * scale + x, Y = pad + gy * scale + y;
      if (X >= 0 && Y >= 0 && X < size && Y < size) px.set([...rgb, 255], (Y * size + X) * 4);
    }
  };
  for (const [x, y] of STARS) put(x, y, COLORS.star);
  ART.forEach((row, y) => [...row].forEach((c, x) => { if (COLORS[c]) put(x, y, COLORS[c]); }));
  return px;
}

const CRC = new Int32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c;
});
function crc32(buf) {
  let c = -1;
  for (const b of buf) c = CRC[(c ^ b) & 255] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(size, rgba) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) rgba.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ]);
}

const files = [
  ['icon-192.png', 192, 10],
  ['icon-512.png', 512, 28],
  ['icon-maskable-512.png', 512, 22],
  ['apple-touch-icon.png', 180, 10],
  ['favicon.png', 32, 2],
];
for (const [name, size, scale] of files) {
  writeFileSync(OUT + name, png(size, render(size, scale)));
  console.log('icons/' + name);
}
