// Capa base del piso (se hornea una sola vez): suelos, muros, ventanas, fachadas
// y el rellano. Lo que se pinta transparente deja ver el cielo dinámico.
import { makeCanvas, R, P, line } from './pixels.js';
import { PAL } from './palette.js';
import { WORLD } from '../world/layout.js';

function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function clip(ctx, x, y, w, h, fn) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  fn();
  ctx.restore();
}

// ---------------------------------------------------------------- suelos
export function woodFloor(ctx, x0, y0, w, h, seed = 1) {
  const r = rng(seed);
  clip(ctx, x0, y0, w, h, () => {
    R(ctx, x0, y0, w, h, PAL.wood2);
    const ph = 6;
    for (let y = y0; y < y0 + h; y += ph) {
      R(ctx, x0, y + ph - 1, w, 1, PAL.woodGap);
      let x = x0 - Math.floor(r() * 40);
      while (x < x0 + w) {
        const len = 30 + Math.floor(r() * 26);
        const tone = [PAL.wood1, PAL.wood2, PAL.wood3, PAL.wood2][Math.floor(r() * 4)];
        R(ctx, x, y, len, ph - 1, tone);
        R(ctx, x, y, len, 1, tone === PAL.wood1 ? '#dfb284' : '#d4a573');
        for (let k = 0; k < 3; k++) {
          const gx = x + 2 + Math.floor(r() * (len - 4));
          R(ctx, gx, y + 2 + Math.floor(r() * 2), 2 + Math.floor(r() * 3), 1, PAL.wood3 === tone ? '#b07f4f' : '#c08c5a');
        }
        R(ctx, x + len, y, 1, ph - 1, PAL.woodGap);
        x += len + 1;
      }
    }
  });
}

export function tileFloor(ctx, x0, y0, w, h, size, c1, c2, gap, seed = 2, speck = null) {
  const r = rng(seed);
  clip(ctx, x0, y0, w, h, () => {
    R(ctx, x0, y0, w, h, gap);
    for (let ty = y0; ty < y0 + h; ty += size) {
      for (let tx = x0; tx < x0 + w; tx += size) {
        const alt = (Math.round((tx - x0) / size) + Math.round((ty - y0) / size)) % 2 === 0;
        R(ctx, tx, ty, size - 1, size - 1, alt ? c1 : c2);
        R(ctx, tx, ty, size - 1, 1, alt ? lighten(c1) : lighten(c2));
        if (speck) for (let k = 0; k < 2; k++) P(ctx, tx + 1 + Math.floor(r() * (size - 3)), ty + 1 + Math.floor(r() * (size - 3)), speck);
      }
    }
  });
}

const LIGHT = new Map();
function lighten(hex) {
  if (LIGHT.has(hex)) return LIGHT.get(hex);
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.min(255, v + 10);
  const out = '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(f).map((v) => v.toString(16).padStart(2, '0')).join('');
  LIGHT.set(hex, out);
  return out;
}

// ---------------------------------------------------------------- muros
export function wallTop(ctx, x, y, w, h) {
  R(ctx, x, y, w, h, PAL.wallTop);
}
export function wallTopH(ctx, x, y, w, h) {
  // canto de muro horizontal: arista clara abajo (donde empieza la cara)
  R(ctx, x, y, w, h, PAL.wallTop);
  R(ctx, x, y, w, 1, '#3a2d3d');
  R(ctx, x, y + h - 1, w, 1, PAL.wallTopLight);
}
export function wallFace(ctx, x, y, w, h) {
  R(ctx, x, y, w, h, PAL.wallFace);
  R(ctx, x, y, w, 2, PAL.wallFaceShade);
  R(ctx, x, y + 2, w, 1, '#e9dcc8');
  R(ctx, x, y + h - 4, w, 1, PAL.baseboardDark);
  R(ctx, x, y + h - 3, w, 3, PAL.baseboard);
  R(ctx, x, y + h - 1, w, 1, '#c6b293');
}
export function facade(ctx, x, y, w, h) {
  R(ctx, x, y, w, h, PAL.facade);
  for (let j = y + 5; j < y + h; j += 7) R(ctx, x, j, w, 1, PAL.facadeShade);
  R(ctx, x, y, w, 3, PAL.facadeLine);
}
function tiledFace(ctx, x, y, w, h) {
  // pared alicatada del baño
  R(ctx, x, y, w, h, '#f4f7f7');
  for (let j = y + 2; j < y + h - 3; j += 6) R(ctx, x, j, w, 1, '#d5e0e2');
  for (let j = y + 2, row = 0; j < y + h - 3; j += 6, row++) {
    for (let i = x + (row % 2 ? 3 : 0); i < x + w; i += 6) R(ctx, i, j, 1, 6, '#d5e0e2');
  }
  R(ctx, x, y, w, 2, '#dfe7e8');
  R(ctx, x, y + h - 3, w, 3, '#cfd9db');
}

// ---------------------------------------------------------------- vidrio
export function glassPane(ctx, x, y, w, h) {
  ctx.clearRect(x, y, w, h);
  ctx.fillStyle = 'rgba(191,227,242,0.22)';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(255,255,255,0.32)';
  // dos reflejos diagonales
  for (const [off, width] of [[2, 3], [10, 1]]) {
    for (let s = 0; s < h; s++) {
      const px = x + off + Math.floor(s / 2);
      if (px >= x + w) break;
      ctx.fillRect(px, y + h - 1 - s, Math.min(width, x + w - px), 1);
    }
  }
}

// ---------------------------------------------------------------- piezas
function terraceRailingFace(ctx) {
  // Barandilla de vidrio (y 45..59) con pasamanos metálico
  ctx.clearRect(66, 45, 209, 14);
  ctx.fillStyle = 'rgba(200,235,248,0.28)';
  ctx.fillRect(66, 47, 209, 11);
  R(ctx, 66, 45, 209, 2, PAL.metalLight);
  R(ctx, 66, 46, 209, 1, PAL.metal);
  R(ctx, 66, 57, 209, 2, PAL.metalDark);
  for (let x = 70; x < 272; x += 33) R(ctx, x, 47, 2, 10, PAL.metal);
  R(ctx, 268, 47, 2, 10, PAL.metal);
}

function planter(ctx) {
  // Jardinera de obra en el lado oeste de la terraza (x 78..86)
  const r = rng(77);
  R(ctx, 76, 60, 11, 118, '#cfc4b4');
  R(ctx, 76, 60, 11, 2, '#e0d7ca');
  R(ctx, 78, 62, 7, 114, PAL.soil);
  for (let y = 63; y < 174; y += 4) {
    const c = [PAL.leaf, PAL.leafDark, PAL.leafLight][Math.floor(r() * 3)];
    R(ctx, 77 + Math.floor(r() * 2), y, 8, 4, c);
    R(ctx, 78 + Math.floor(r() * 5), y + 1, 2, 1, PAL.leafLight);
    if (r() < 0.22) P(ctx, 79 + Math.floor(r() * 5), y + Math.floor(r() * 3), r() < 0.5 ? PAL.pink : '#f7e07a');
  }
  R(ctx, 86, 60, 1, 118, '#b8ad9c');
}

function northWallDecor(ctx) {
  // Frente al sofá hay una PARED (no una cristalera): balda sobre la tele y un cuadro
  // con nuestra foto en la piscina de bolas.
  R(ctx, 97, 191, 34, 2, PAL.oak);
  R(ctx, 97, 193, 34, 1, PAL.oakDark);
  R(ctx, 99, 185, 2, 6, '#4f7cb3'); R(ctx, 101, 186, 2, 5, PAL.red); R(ctx, 103, 184, 2, 7, PAL.gold);
  R(ctx, 105, 186, 3, 5, '#6aa86a'); R(ctx, 109, 188, 5, 3, '#f3efe6');
  R(ctx, 123, 187, 5, 4, PAL.pot); R(ctx, 122, 183, 7, 4, PAL.leaf); P(ctx, 124, 182, PAL.leafLight);
  // Cuadro: los dos en la piscina de bolas
  R(ctx, 145, 189, 28, 19, PAL.walnut);
  R(ctx, 146, 190, 26, 17, PAL.walnutLight);
  R(ctx, 147, 191, 24, 15, '#eef4f8');
  for (let i = 0; i < 18; i++) P(ctx, 148 + ((i * 7) % 22), 192 + ((i * 5) % 13), i % 3 ? '#cfdbe6' : '#9fb6cc');
  // Helen: melena rizada
  R(ctx, 150, 194, 8, 8, '#3b2119'); R(ctx, 152, 196, 4, 4, '#f8dac4'); P(ctx, 153, 197, '#2a1d2b'); P(ctx, 155, 197, '#2a1d2b');
  R(ctx, 151, 202, 6, 3, '#9dbbe0');
  // Pablo: pelo corto y barba
  R(ctx, 161, 194, 7, 3, '#3d2b22'); R(ctx, 161, 197, 7, 4, '#f1c6a6'); R(ctx, 161, 200, 7, 1, '#8a6149');
  P(ctx, 163, 198, '#2c3341'); P(ctx, 166, 198, '#2c3341'); R(ctx, 160, 201, 9, 4, '#e8e8e8');
  P(ctx, 159, 193, '#e0475b');
  // Enchufe y termostato
  R(ctx, 87, 214, 3, 3, '#f8f4ec'); P(ctx, 88, 215, '#b9ad9c');
  R(ctx, 140, 205, 4, 5, '#f8f4ec'); P(ctx, 141, 207, '#7dbf8a');
}

function terraceDoorway(ctx) {
  // Hueco de la corredera de la terraza: el suelo de la terraza "entra" por él
  tileFloor(ctx, 180, 178, 28, 48, 16, PAL.terr1, PAL.terr2, PAL.terrGap, 31);
  // Marco (jambas) y hoja de vidrio recogida
  R(ctx, 178, 186, 2, 40, PAL.frame);
  R(ctx, 208, 186, 2, 40, PAL.frame);
  R(ctx, 180, 224, 28, 2, PAL.frameLight);
  R(ctx, 178, 178, 2, 8, PAL.wallTop);
  R(ctx, 208, 178, 2, 8, PAL.wallTop);
}

function kitchenWall(ctx) {
  // Estante de cocina sobre la encimera (cara del muro norte, x 210..230)
  R(ctx, 211, 208, 18, 2, PAL.oak);
  R(ctx, 211, 210, 18, 1, PAL.oakDark);
  // botes y tarros
  R(ctx, 212, 203, 3, 5, '#e8d7b0'); R(ctx, 212, 202, 3, 1, PAL.red);
  R(ctx, 216, 204, 3, 4, '#c9e0c9'); R(ctx, 216, 203, 3, 1, PAL.leafDark);
  R(ctx, 220, 202, 4, 6, '#f3efe6'); R(ctx, 220, 201, 4, 1, PAL.walnut);
  R(ctx, 225, 204, 3, 4, PAL.gold);
}

function bathroomWallDecor(ctx) {
  // Toallero y toalla, balda con cosas (cara norte del baño, y 410..447)
  R(ctx, 176, 424, 16, 1, PAL.metal);
  R(ctx, 178, 425, 12, 11, '#f2a3b3');
  R(ctx, 178, 425, 12, 2, '#f7c1cc');
  R(ctx, 189, 425, 1, 11, '#d98797');
  R(ctx, 198, 420, 14, 2, PAL.whiteWood);
  R(ctx, 199, 415, 3, 5, '#9fd3e6');
  R(ctx, 203, 416, 2, 4, PAL.gold);
  R(ctx, 206, 414, 4, 6, PAL.leaf);
  R(ctx, 206, 418, 4, 2, PAL.pot);
}

function hallClosets(ctx) {
  // Armarios bajos del distribuidor (vistos desde arriba)
  R(ctx, 171, 386, 59, 20, PAL.whiteWood);
  R(ctx, 171, 386, 59, 1, '#fffaf1');
  R(ctx, 171, 404, 59, 2, PAL.whiteWoodShade);
  R(ctx, 199, 386, 1, 18, PAL.whiteWoodShade);
  R(ctx, 171, 386, 1, 20, PAL.whiteWoodShade);
}

function landing(ctx) {
  // Rellano / zona común: cara norte con el ascensor y suelo de piedra
  R(ctx, 236, 284, 64, 6, PAL.wallTop);
  R(ctx, 236, 289, 64, 1, PAL.wallTopLight);
  R(ctx, 236, 290, 60, 40, '#e4e2dd');
  R(ctx, 236, 290, 60, 2, '#d3d0c9');
  R(ctx, 236, 326, 60, 4, '#bdb8af');
  // Ascensor
  R(ctx, 253, 294, 28, 36, PAL.metalDark);
  R(ctx, 255, 296, 24, 34, PAL.metalLight);
  R(ctx, 266, 296, 1, 34, PAL.metal);
  R(ctx, 255, 296, 24, 1, '#ffffff');
  R(ctx, 260, 291, 14, 4, PAL.black);
  // indicador de planta "3" en verde
  R(ctx, 265, 292, 1, 1, '#7dffa0'); R(ctx, 266, 292, 1, 1, '#7dffa0'); R(ctx, 266, 293, 1, 1, '#7dffa0');
  R(ctx, 265, 293, 1, 1, '#2d4a37');
  R(ctx, 283, 308, 4, 7, PAL.metal);
  R(ctx, 284, 310, 2, 2, '#ffd27a');
  tileFloor(ctx, 236, 330, 60, 64, 12, PAL.land1, PAL.land2, PAL.landGap, 9);
  R(ctx, 296, 284, 6, 116, PAL.wallTop);
  R(ctx, 236, 394, 66, 6, PAL.wallTop);
  R(ctx, 236, 394, 66, 1, PAL.wallTopLight);
}

// ---------------------------------------------------------------- horneado
export function bakeHouse() {
  const [c, ctx] = makeCanvas(WORLD.w, WORLD.h);

  // Masa del edificio (oscuro) y huecos de cielo transparentes
  R(ctx, 0, 0, WORLD.w, WORLD.h, PAL.void);
  ctx.clearRect(0, 0, WORLD.w, 45);
  ctx.clearRect(0, 0, 72, 186);
  ctx.clearRect(271, 0, WORLD.w - 271, 284);
  ctx.clearRect(0, 186, 24, 128);

  // --- Terraza ---
  tileFloor(ctx, 72, 59, 196, 119, 16, PAL.terr1, PAL.terr2, PAL.terrGap, 5, '#cbbba3');
  terraceRailingFace(ctx);
  R(ctx, 70, 45, 4, 141, PAL.metal);           // barandilla oeste (vista desde arriba)
  R(ctx, 71, 45, 1, 141, PAL.metalLight);
  R(ctx, 266, 45, 5, 141, PAL.metal);          // barandilla este
  R(ctx, 267, 45, 1, 141, PAL.metalLight);
  planter(ctx);

  // --- Muro norte (canto + cara) ---
  wallTopH(ctx, 20, 178, 251, 8);
  facade(ctx, 24, 186, 48, 40);                // cara del muro del balcón
  wallFace(ctx, 78, 186, 152, 40);             // cara interior del salón-cocina
  facade(ctx, 236, 186, 35, 40);               // fachada bajo la terraza (lado este)
  northWallDecor(ctx);
  terraceDoorway(ctx);
  kitchenWall(ctx);

  // --- Suelos interiores ---
  woodFloor(ctx, 78, 226, 152, 160, 11);       // salón + cocina + distribuidor
  woodFloor(ctx, 78, 408, 90, 114, 23);        // dormitorio
  tileFloor(ctx, 171, 447, 49, 75, 8, PAL.tile1, PAL.tile2, PAL.tileGap, 3); // baño

  // --- Balcón ---
  tileFloor(ctx, 24, 226, 48, 81, 9, '#e3b89a', '#d9aa8a', '#bf8f70', 13);
  R(ctx, 24, 186, 3, 128, PAL.metal);          // barandilla del balcón
  R(ctx, 25, 186, 1, 128, PAL.metalLight);
  wallTopH(ctx, 20, 307, 52, 7);               // muro sur del balcón
  facade(ctx, 20, 314, 52, 40);

  // --- Pared oeste (tira superior) ---
  wallTop(ctx, 72, 186, 6, 342);
  // umbral puerta balcón
  R(ctx, 72, 243, 6, 23, PAL.wood3);
  R(ctx, 72, 243, 6, 1, PAL.frame); R(ctx, 72, 265, 6, 1, PAL.frame);
  // ventanal junto al balcón y ventana del dormitorio (vidrio en la tira)
  for (const [y, h] of [[267, 34], [456, 44]]) {
    R(ctx, 72, y, 6, h, PAL.frame);
    R(ctx, 73, y + 1, 4, h - 2, PAL.glass);
    R(ctx, 74, y + 2, 1, h - 4, PAL.glassHi);
  }
  wallTop(ctx, 70, 302, 13, 21);                // pilar
  R(ctx, 70, 302, 13, 1, PAL.wallTopLight);

  // --- Pared este ---
  wallTop(ctx, 230, 186, 6, 342);
  R(ctx, 230, 345, 6, 26, PAL.wood3);           // umbral de la entrada
  R(ctx, 230, 345, 6, 1, PAL.frame); R(ctx, 230, 370, 6, 1, PAL.frame);

  // --- Tabique salón/dormitorio + cara ---
  wallTopH(ctx, 78, 368, 93, 4);
  wallFace(ctx, 78, 372, 90, 36);
  woodFloor(ctx, 136, 368, 28, 40, 23);         // hueco de paso al dormitorio
  R(ctx, 134, 372, 2, 36, PAL.walnut);          // marco
  R(ctx, 164, 372, 2, 36, PAL.walnut);
  R(ctx, 130, 368, 6, 4, PAL.wallTop);
  R(ctx, 164, 368, 7, 4, PAL.wallTop);

  // --- Distribuidor, baño y patinillo ---
  hallClosets(ctx);
  wallTopH(ctx, 171, 406, 59, 4);
  tiledFace(ctx, 171, 410, 49, 37);
  bathroomWallDecor(ctx);
  wallTop(ctx, 220, 410, 10, 118);
  R(ctx, 220, 410, 1, 112, PAL.wallTopLight);

  // --- Tabique dormitorio/baño (tira) ---
  wallTop(ctx, 168, 368, 3, 160);
  R(ctx, 168, 454, 3, 26, PAL.tile2);           // umbral corredera del baño
  R(ctx, 168, 454, 3, 1, PAL.walnut); R(ctx, 168, 479, 3, 1, PAL.walnut);

  // --- Muro sur ---
  wallTopH(ctx, 72, 522, 164, 6);
  R(ctx, 72, 528, 164, 1, '#3a2d3d');

  // --- Rellano ---
  landing(ctx);

  // Juntas de esquina para que los cantos se lean limpios
  R(ctx, 72, 178, 6, 8, PAL.wallTop);
  R(ctx, 230, 178, 6, 8, PAL.wallTop);
  line(ctx, 72, 186, 72, 527, '#3a2d3d');
  line(ctx, 235, 186, 235, 527, '#3a2d3d');

  return c;
}
