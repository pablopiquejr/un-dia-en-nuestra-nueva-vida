// Arte de las zonas comunes (GDD 3.2): urbanización (piscina, pádel, gimnasio,
// coworking, cine y portal), garaje subterráneo y azotea con cocina acristalada.
import { makeCanvas, R, P, disc, oval, line, autoOutline } from './pixels.js';
import { PAL } from './palette.js';
import { tileFloor, glassPane } from './house.js';

function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
export function spr(w, h, ox, oy, draw, outline = true) {
  const [c, g] = makeCanvas(w + 2, h + 2);
  g.translate(1, 1);
  draw(g, w, h);
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (outline) autoOutline(c, PAL.ink);
  return { c, ox: ox - 1, oy: oy - 1 };
}

function grass(ctx, x, y, w, h, seed) {
  R(ctx, x, y, w, h, '#7fbf6a');
  const r = rng(seed);
  const n = Math.floor((w * h) / 30);
  for (let i = 0; i < n; i++) {
    const gx = x + Math.floor(r() * w), gy = y + Math.floor(r() * h);
    P(ctx, gx, gy, r() < 0.5 ? '#72b05e' : '#8fcc78');
    if (r() < 0.04) P(ctx, gx, gy, ['#f7e07a', '#ffffff', '#f2a3b3'][Math.floor(r() * 3)]);
  }
}
const stone = (ctx, x, y, w, h, seed = 4) => tileFloor(ctx, x, y, w, h, 8, '#ddd6c8', '#d2cabb', '#b9af9e', seed);

function sign(ctx, x, y, w, text, bg, fg) {
  R(ctx, x, y, w, 7, bg);
  R(ctx, x, y + 6, w, 1, 'rgba(0,0,0,0.25)');
  // letras mini (3×5) para carteles
  const F = {
    A: ['111', '101', '111', '101', '101'], B: ['110', '101', '110', '101', '110'], C: ['111', '100', '100', '100', '111'],
    D: ['110', '101', '101', '101', '110'], E: ['111', '100', '110', '100', '111'], G: ['111', '100', '101', '101', '111'],
    I: ['111', '010', '010', '010', '111'], K: ['101', '101', '110', '101', '101'], L: ['100', '100', '100', '100', '111'],
    M: ['101', '111', '111', '101', '101'], N: ['110', '101', '101', '101', '101'], O: ['111', '101', '101', '101', '111'],
    P: ['111', '101', '111', '100', '100'], R: ['110', '101', '110', '101', '101'], S: ['111', '100', '111', '001', '111'],
    T: ['111', '010', '010', '010', '010'], U: ['101', '101', '101', '101', '111'], W: ['101', '101', '111', '111', '101'],
    Y: ['101', '101', '010', '010', '010'], 1: ['010', '110', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'],
    3: ['111', '001', '111', '001', '111'], 0: ['111', '101', '101', '101', '111'], 7: ['111', '001', '010', '010', '010'],
    4: ['101', '101', '111', '001', '001'], 5: ['111', '100', '111', '001', '111'], 6: ['111', '100', '111', '101', '111'],
    8: ['111', '101', '111', '101', '111'], 9: ['111', '101', '111', '001', '111'],
    '-': ['000', '000', '111', '000', '000'], ' ': ['000', '000', '000', '000', '000'],
  };
  const tw = text.length * 4 - 1;
  let cx = x + Math.floor((w - tw) / 2);
  for (const ch of text) {
    const g = F[ch] || F[' '];
    g.forEach((row, j) => [...row].forEach((b, i) => { if (b === '1') P(ctx, cx + i, y + 1 + j, fg); }));
    cx += 4;
  }
}

// ===================================================================== URBANIZACIÓN
export function bakeUrbanizacion() {
  const [c, ctx] = makeCanvas(384, 320);
  grass(ctx, 0, 60, 384, 260, 3);
  // Fachada de la planta baja (portal + gimnasio + coworking + cine)
  R(ctx, 0, 16, 384, 6, PAL.wallTop);
  R(ctx, 0, 21, 384, 1, PAL.wallTopLight);
  R(ctx, 0, 22, 384, 40, '#ebe0cf');
  for (let y = 27; y < 56; y += 6) R(ctx, 0, y, 384, 1, '#e0d3c0');
  R(ctx, 0, 56, 384, 6, '#b9a993');
  R(ctx, 0, 56, 384, 1, '#cfc0aa');
  const door = (x, w, label, col) => {
    R(ctx, x - 2, 30, w + 4, 32, '#5b5560');
    R(ctx, x, 32, w, 30, 'rgba(180,220,240,0.95)');
    R(ctx, x + Math.floor(w / 2), 32, 1, 30, '#5b5560');
    R(ctx, x + 2, 34, 2, 26, '#e8f6fb');
    sign(ctx, x - 4, 23, w + 8, label, col, '#ffffff');
  };
  door(40, 22, 'GYM', '#e0475b');
  door(96, 22, 'COWORK', '#4f7cc9');
  door(150, 22, 'CINE', '#9b59d0');
  door(192, 32, 'PORTAL 1', '#3d8b5f');
  for (let x = 244; x < 380; x += 24) {
    R(ctx, x, 30, 16, 18, '#5b5560');
    glassPane(ctx, x + 1, 31, 14, 16);
    R(ctx, x - 1, 48, 18, 2, '#d8cbb6');
  }
  // Caminos
  stone(ctx, 0, 62, 384, 22);
  stone(ctx, 196, 84, 24, 236, 6);
  stone(ctx, 176, 236, 20, 16, 7);
  stone(ctx, 220, 196, 16, 20, 8);
  // Piscina
  tileFloor(ctx, 10, 104, 166, 166, 12, '#e9e4da', '#e0dace', '#c8c0b2', 11);
  R(ctx, 23, 117, 140, 100, '#f5f2ec');
  R(ctx, 26, 120, 134, 94, '#3fa9de');
  for (let x = 26; x < 160; x += 6) R(ctx, x, 120, 3, 2, '#2f93c9');
  R(ctx, 26, 166, 134, 1, '#2f93c9');
  for (let x = 28; x < 160; x += 6) P(ctx, x, 166, x % 12 ? '#ffffff' : '#e0475b');
  R(ctx, 148, 118, 1, 10, PAL.metalLight); R(ctx, 154, 118, 1, 10, PAL.metalLight);
  for (let y = 120; y < 128; y += 3) R(ctx, 148, y, 7, 1, PAL.metal);
  // Pista de pádel
  R(ctx, 236, 100, 140, 208, '#5d8f6b');
  R(ctx, 246, 112, 120, 188, '#3f7fbf');
  const wl = '#f3f6fa';
  R(ctx, 246, 112, 120, 1, wl); R(ctx, 246, 299, 120, 1, wl);
  R(ctx, 246, 112, 1, 188, wl); R(ctx, 365, 112, 1, 188, wl);
  R(ctx, 246, 150, 120, 1, wl); R(ctx, 246, 262, 120, 1, wl);
  R(ctx, 306, 150, 1, 112, wl);
  // paredes de cristal (norte) y malla
  R(ctx, 236, 88, 140, 14, 'rgba(200,235,248,0.55)');
  R(ctx, 236, 88, 140, 2, PAL.metalDark);
  for (let x = 236; x < 377; x += 20) R(ctx, x, 88, 2, 14, PAL.metalDark);
  return c;
}

export function poolWaterDraw(ctx, x, y, t) {
  // brillos del agua (animados)
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  for (let k = 0; k < 14; k++) {
    const px = x + ((k * 37 + Math.floor(t * 8) * (k % 3 + 1)) % 128);
    const py = y + ((k * 23) % 90);
    ctx.fillRect(px, py, 3 + (k % 3), 1);
  }
}

export function tree(variant = 0) {
  return spr(26, 34, -9, -30, (g) => {
    R(g, 11, 20, 4, 14, '#8a5a3c'); R(g, 11, 20, 1, 14, '#a77452');
    const c1 = variant ? '#4f9a5a' : '#5ba35e', c2 = '#3d7a46', c3 = '#86c27f';
    oval(g, 2, 6, 22, 18, c2);
    oval(g, 1, 3, 20, 16, c1);
    oval(g, 6, 0, 18, 15, c1);
    P(g, 8, 4, c3); P(g, 15, 3, c3); P(g, 6, 9, c3); P(g, 18, 8, c3); P(g, 12, 6, c3);
    if (variant === 2) { P(g, 7, 6, '#f29b38'); P(g, 16, 10, '#f29b38'); P(g, 11, 12, '#f29b38'); }
  });
}

export function bench(facing = 'down') {
  return spr(24, 16, 0, -8, (g) => {
    R(g, 0, 0, 24, 3, PAL.oak); R(g, 0, 3, 24, 1, PAL.oakDark);
    R(g, 0, 5, 24, 5, PAL.oakLight); R(g, 0, 9, 24, 1, PAL.oak);
    if (facing === 'up') { R(g, 0, 0, 24, 6, PAL.oak); R(g, 0, 2, 24, 1, PAL.oakDark); }
    R(g, 1, 10, 2, 6, PAL.black); R(g, 21, 10, 2, 6, PAL.black);
  });
}

export function lampPost() {
  return spr(8, 34, -1, -32, (g) => {
    R(g, 3, 6, 2, 26, PAL.black);
    R(g, 1, 0, 6, 6, '#3b3742'); R(g, 2, 2, 4, 3, '#fff3c4');
    R(g, 1, 32, 6, 2, PAL.black);
  });
}

export function parasol() {
  return spr(28, 36, -10, -32, (g) => {
    R(g, 13, 10, 2, 26, PAL.walnut);
    oval(g, 0, 0, 28, 14, '#f4f1ea');
    for (let x = 2; x < 26; x += 6) R(g, x, 3, 3, 9, '#e0475b');
    R(g, 0, 11, 28, 2, '#d9d3c7');
  });
}

export function padelNet() {
  return spr(120, 8, 0, -7, (g) => {
    R(g, 0, 0, 120, 2, '#f3f6fa');
    for (let x = 0; x < 120; x += 2) R(g, x, 2, 1, 5, '#2c3341');
    R(g, 0, 4, 120, 1, '#2c3341');
    R(g, 0, 0, 2, 8, PAL.metal); R(g, 118, 0, 2, 8, PAL.metal);
  }, false);
}

export function flowerBed() {
  return spr(30, 12, 0, -4, (g) => {
    R(g, 0, 4, 30, 8, '#a98563'); R(g, 1, 4, 28, 3, PAL.soil);
    const r = rng(5);
    for (let i = 0; i < 14; i++) {
      const x = 1 + Math.floor(r() * 27);
      R(g, x, 1 + Math.floor(r() * 3), 2, 3, PAL.leaf);
      P(g, x, Math.floor(r() * 3), ['#f2a3b3', '#f7e07a', '#ffffff', '#e0475b'][i % 4]);
    }
  });
}

// ===================================================================== GARAJE
export function bakeGaraje() {
  const [c, ctx] = makeCanvas(320, 224);
  R(ctx, 0, 0, 320, 224, '#16121c');
  // suelo de hormigón
  R(ctx, 0, 52, 320, 166, '#55555e');
  const r = rng(21);
  for (let i = 0; i < 700; i++) P(ctx, Math.floor(r() * 320), 52 + Math.floor(r() * 166), r() < 0.5 ? '#5d5d66' : '#4d4d56');
  for (let i = 0; i < 6; i++) oval(ctx, 20 + Math.floor(r() * 280), 70 + Math.floor(r() * 140), 10 + Math.floor(r() * 8), 4, 'rgba(30,30,36,0.35)');
  // muro del fondo
  R(ctx, 0, 0, 320, 10, PAL.wallTop);
  R(ctx, 0, 9, 320, 1, PAL.wallTopLight);
  R(ctx, 0, 10, 320, 42, '#8e8f96');
  for (let y = 18; y < 48; y += 8) R(ctx, 0, y, 320, 1, '#83848b');
  for (let x = 0; x < 320; x += 8) { R(ctx, x, 48, 4, 4, '#f2c14e'); R(ctx, x + 4, 48, 4, 4, '#2b2730'); }
  // ascensor (sótano -2)
  R(ctx, 142, 14, 36, 34, PAL.metalDark);
  R(ctx, 144, 18, 32, 30, PAL.metalLight);
  R(ctx, 160, 18, 1, 30, PAL.metal);
  sign(ctx, 150, 10, 20, '-2', '#2b2730', '#7dff8a');
  R(ctx, 180, 28, 4, 7, PAL.metal); P(ctx, 181, 30, '#ffd27a');
  // trastero 017
  R(ctx, 26, 18, 30, 30, '#3d6b54');
  R(ctx, 28, 20, 26, 28, '#4f8a6c');
  R(ctx, 50, 32, 2, 4, '#d9d3c7');
  sign(ctx, 28, 21, 26, '017', '#2b2730', '#ffffff');
  // tubos fluorescentes
  for (const x of [60, 120, 210, 270]) { R(ctx, x, 12, 24, 3, '#f4fbff'); R(ctx, x, 15, 24, 1, '#bcc6cf'); }
  // plazas (líneas) y números
  const ln = '#e8e8ec';
  for (let x = 16; x <= 316; x += 30) { if (x > 106 && x < 196) continue; R(ctx, x, 58, 2, 50, ln); }
  for (let x = 16; x <= 316; x += 30) R(ctx, x, 168, 2, 50, ln);
  const num = (x, y, t, col) => sign(ctx, x, y, 22, t, 'rgba(0,0,0,0)', col);
  // números en el pasillo, delante de cada plaza (los coches tapan el fondo)
  num(19, 110, '128', ln); num(49, 110, '129', ln); num(79, 110, '130', ln);
  num(199, 110, '131', '#f2c14e'); num(229, 110, '132', ln); num(259, 110, '133', ln); num(289, 110, '134', ln);
  sign(ctx, 199, 117, 22, 'ST-2', 'rgba(0,0,0,0)', '#f2c14e');
  for (let i = 0; i < 10; i++) num(19 + i * 30, 172, String(135 + i), ln);
  // flechas de circulación
  for (const x of [60, 160, 260]) { R(ctx, x, 140, 14, 2, '#e8e8ec'); line(ctx, x + 14, 141, x + 10, 137, '#e8e8ec'); line(ctx, x + 14, 141, x + 10, 145, '#e8e8ec'); }
  R(ctx, 0, 218, 320, 6, PAL.wallTop);
  return c;
}

/** Coche visto desde atrás y arriba (aparcado de morro). */
export function car(body, dark, light, st = false) {
  return spr(26, 58, 0, -12, (g) => {
    R(g, 0, 8, 2, 8, '#1d1b22'); R(g, 24, 8, 2, 8, '#1d1b22');
    R(g, 0, 32, 2, 8, '#1d1b22'); R(g, 24, 32, 2, 8, '#1d1b22');
    R(g, 2, 0, 22, 46, body);
    R(g, 3, 1, 20, 10, light);
    R(g, 4, 11, 18, 6, '#22324d'); R(g, 5, 12, 6, 2, '#5a7bb0');
    R(g, 3, 17, 20, 15, body); R(g, 4, 18, 18, 1, light);
    R(g, 4, 32, 18, 6, '#22324d'); R(g, 14, 33, 6, 2, '#5a7bb0');
    R(g, 3, 38, 20, 8, body);
    // trasera (de cara a la cámara)
    R(g, 2, 46, 22, 10, dark);
    R(g, 3, 47, 5, 3, '#e8473b'); R(g, 18, 47, 5, 3, '#e8473b');
    R(g, 9, 49, 8, 3, '#f3f1ec'); R(g, 10, 50, 6, 1, '#4a4a55');
    R(g, 2, 55, 22, 3, '#1d1b22');
    if (st) {
      R(g, 6, 56, 2, 2, PAL.metalLight); R(g, 18, 56, 2, 2, PAL.metalLight);  // doble escape
      P(g, 12, 47, PAL.metalLight); P(g, 13, 47, '#e8473b');                    // logo ST-Line
      R(g, 2, 45, 22, 1, '#3b5a9a');
    }
  });
}

// ===================================================================== AZOTEA
export function bakeAzotea() {
  const [c, ctx] = makeCanvas(320, 240);
  // tarima de madera
  R(ctx, 0, 44, 320, 196, '#b7895c');
  const r = rng(33);
  for (let y = 44; y < 240; y += 7) {
    R(ctx, 0, y + 6, 320, 1, '#94693f');
    let x = -Math.floor(r() * 30);
    while (x < 320) {
      const len = 40 + Math.floor(r() * 30);
      R(ctx, x, y, len, 6, r() < 0.5 ? '#bd9063' : '#b28356');
      R(ctx, x + len, y, 1, 6, '#94693f');
      x += len + 1;
    }
  }
  // barandilla de vidrio con vistas
  ctx.clearRect(0, 30, 320, 14);
  ctx.fillStyle = 'rgba(200,235,248,0.28)';
  ctx.fillRect(0, 32, 320, 11);
  R(ctx, 0, 30, 320, 2, PAL.metalLight);
  R(ctx, 0, 42, 320, 2, PAL.metalDark);
  for (let x = 4; x < 320; x += 32) R(ctx, x, 32, 2, 10, PAL.metal);
  R(ctx, 0, 30, 4, 210, PAL.metal); R(ctx, 316, 30, 4, 210, PAL.metal);
  // suelo de la cocina acristalada
  tileFloor(ctx, PAV.x, PAV.y, PAV.w, PAV.d, 8, '#eef2f2', '#e3e9ea', '#c4d1d4', 17);
  return c;
}

/** Cocina acristalada de la azotea: el ascensor del edificio sale dentro de ella. */
export const PAV = { x: 112, y: 110, w: 192, d: 96, door: [84, 112] };

/** Pared trasera: cristal con vistas, la puerta del ascensor y la encimera. */
export function pavilionBack() {
  const W = PAV.w;
  return spr(W, 34, 0, -34, (g) => {
    g.fillStyle = 'rgba(200,235,248,0.35)';
    g.fillRect(0, 0, W, 34);
    R(g, 0, 0, W, 2, PAL.frame);
    for (let x = 0; x < W; x += 32) R(g, x, 0, 2, 34, PAL.frame);
    R(g, W - 2, 0, 2, 34, PAL.frame);
    // núcleo del ascensor (opaco)
    R(g, 10, 0, 42, 34, '#d8cdbd'); R(g, 10, 0, 42, 2, '#e8dccb');
    R(g, 14, 8, 34, 26, PAL.metalDark); R(g, 16, 10, 30, 24, PAL.metalLight); R(g, 31, 10, 1, 24, PAL.metal);
    sign(g, 21, 1, 20, 'ASC', '#3d8b5f', '#ffffff');
    R(g, 48, 18, 3, 5, PAL.metal); P(g, 49, 20, '#ffd27a');
    // encimera, fogones y fregadero contra el cristal
    R(g, 86, 22, 84, 12, '#ece7df'); R(g, 86, 22, 84, 1, '#ffffff');
    R(g, 104, 24, 16, 6, '#24222a'); P(g, 108, 26, '#e0475b'); P(g, 115, 26, '#e0475b');
    R(g, 140, 24, 14, 6, PAL.metalLight); R(g, 146, 20, 2, 4, PAL.metal);
  }, false);
}
/** Frente acristalado con la puerta (va por delante de quien esté dentro). */
export function pavilionFront() {
  const W = PAV.w, [d0, d1] = PAV.door;
  return spr(W, 34, 0, -31, (g) => {
    g.fillStyle = 'rgba(200,235,248,0.22)';
    g.fillRect(0, 0, d0, 34); g.fillRect(d1, 0, W - d1, 34);
    R(g, 0, 0, W, 2, PAL.frame);
    for (let x = 0; x <= d0; x += 28) R(g, Math.min(x, d0 - 2), 0, 2, 34, PAL.frame);
    for (let x = d1; x < W; x += 28) R(g, x, 0, 2, 34, PAL.frame);
    R(g, W - 2, 0, 2, 34, PAL.frame);
    R(g, 0, 32, d0, 2, PAL.frame); R(g, d1, 32, W - d1, 2, PAL.frame);
    g.fillStyle = 'rgba(255,255,255,0.4)';
    for (let k = 0; k < 20; k++) { g.fillRect(6 + Math.floor(k / 2), 30 - k, 1, 1); g.fillRect(d1 + 8 + Math.floor(k / 2), 30 - k, 1, 1); }
  }, false);
}
/** Techo de cristal (capa superior, semitransparente). */
export function pavilionRoof() {
  const W = PAV.w, D = PAV.d;
  return spr(W, D, 0, -34, (g) => {
    g.fillStyle = 'rgba(210,238,250,0.14)';
    g.fillRect(0, 0, W, D);
    R(g, 0, 0, W, 2, PAL.frame); R(g, 0, D - 2, W, 2, PAL.frame);
    R(g, 0, 0, 2, D, PAL.frame); R(g, W - 2, 0, 2, D, PAL.frame);
    for (let x = 32; x < W; x += 32) R(g, x, 0, 1, D, 'rgba(70,67,79,0.55)');
    R(g, 0, Math.floor(D / 2), W, 1, 'rgba(70,67,79,0.55)');
  }, false);
}

export function roundTable() {
  return spr(20, 20, 0, -10, (g) => {
    R(g, 9, 8, 2, 10, PAL.black); R(g, 5, 18, 10, 2, PAL.black);
    oval(g, 0, 0, 20, 10, '#f1ece2'); R(g, 3, 1, 14, 1, '#ffffff');
    R(g, 4, 3, 4, 3, PAL.rice); P(g, 5, 4, PAL.beans); P(g, 6, 3, PAL.beans);
    R(g, 12, 3, 3, 4, '#c9e0f0');
  });
}

export function stairHut() {
  return spr(46, 62, 0, -34, (g) => {
    R(g, 0, 0, 46, 28, '#cfc4b4'); R(g, 0, 0, 46, 2, '#e0d7ca'); R(g, 0, 26, 46, 2, '#b8ad9c');
    R(g, 0, 28, 46, 34, '#e8dccb'); R(g, 0, 28, 46, 2, '#d8cbb6');
    R(g, 14, 32, 18, 30, PAL.metalDark); R(g, 16, 34, 14, 28, PAL.metalLight); R(g, 22, 34, 1, 28, PAL.metal);
    R(g, 34, 42, 3, 5, PAL.metal); P(g, 35, 44, '#ffd27a');
    sign(g, 13, 52 - 24, 20, 'ASC', '#3d8b5f', '#ffffff');
  });
}

/** Árbol de Navidad con bolas y estrella (decoración del modo infinito). */
export function xmasTree() {
  return spr(22, 36, -6, -32, (g) => {
    R(g, 9, 30, 4, 6, '#7a5638');
    const greens = ['#2f7a3d', '#3d8b4a', '#2f7a3d', '#3d8b4a'];
    for (let i = 0; i < 4; i++) { const w = 6 + i * 4; R(g, 11 - w / 2, 4 + i * 7, w, 8, greens[i]); }
    const balls = [[9, 9, '#e0475b'], [13, 14, '#f2c14e'], [7, 18, '#5ad1ff'], [14, 22, '#e0475b'], [6, 26, '#f2c14e'], [11, 27, '#ffffff'], [16, 28, '#5ad1ff']];
    for (const [x, y, c] of balls) P(g, x, y, c);
    R(g, 10, 0, 3, 3, '#f2c14e'); P(g, 11, 0, '#fff6c8');
  });
}

export function olivePot() {
  return spr(20, 30, -4, -24, (g) => {
    R(g, 5, 22, 10, 8, '#e8dccb'); R(g, 5, 22, 10, 1, '#ffffff'); R(g, 13, 23, 2, 7, '#cfc4b4');
    R(g, 9, 12, 2, 10, '#7a5638');
    oval(g, 1, 2, 18, 12, '#8fa57a'); oval(g, 3, 0, 14, 10, '#a3b98c');
    P(g, 6, 4, '#5a6b4a'); P(g, 12, 6, '#5a6b4a'); P(g, 9, 3, '#5a6b4a');
  });
}
