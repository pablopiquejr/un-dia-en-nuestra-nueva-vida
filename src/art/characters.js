// Sprites de Helen y Pablo generados en código.
// Cabezas dibujadas a mano (pixel-arrays) + cuerpo procedural para poder
// producir todas las poses: quieto, andar (4 frames), sentado, tumbado y celebrar.
// Rasgos tomados de las fotos de referencia:
//  · Helen: más bajita, melena rizada castaño oscuro con mucho volumen, piel clara,
//    blusa de rayas azul claro y collar dorado.
//  · Pablo: pelo corto castaño oscuro, barba corta recortada, complexión ancha,
//    polo granate (y ojos gris azulados).
import { makeCanvas, paint, autoOutline, flipH, rotate180, R, P } from './pixels.js';
import { PAL } from './palette.js';
import { getKibuSprites } from './kibu.js';

export const FRAME_W = 22;
export const FRAME_H = 34;
export const ANCHOR_X = 11;   // los pies del personaje (coordenada de mundo) caen en (11, 34)
export const ANCHOR_Y = 34;

const O = PAL.ink;

// --------------------------------------------------------------------------
// Cabezas (o=contorno, H/h/L=pelo, s/d=piel, B=cejas, e=ojos, b=barba,
// m=boca, p=rubor)
// --------------------------------------------------------------------------
const PABLO_HEAD = {
  down: [
    '.....oooooo.....',
    '...ooHHHHHHoo...',
    '..oHHHLLLHHHHo..',
    '..oHHLLHHHHHHo..',
    '.oHHHHHHHHHHHHo.',
    '.oHHhHHHHHHhHHo.',
    '.oHhsssssssshHo.',
    '.ohsBBssssBBsho.',
    'odsssessssesssdo',
    'odsssessssesssdo',
    '.obssssddssssbo.',
    '.obbsbbbbbbsbbo.',
    '..obbbbmmbbbbo..',
    '...obbbbbbbbo...',
    '....oooooooo....',
  ],
  up: [
    '.....oooooo.....',
    '...ooHHHHHHoo...',
    '..oHHHHHHHHHHo..',
    '..oHHHLLHHHHHo..',
    '.oHHHHHHHHHHHHo.',
    '.oHHHHHHHHHHHHo.',
    '.oHHHHHHHHHHHHo.',
    '.oHhHHHHHHHHhHo.',
    'odhHHHHHHHHHHhdo',
    'odhhHHHHHHHHhhdo',
    '.ohhhhHHHHhhhho.',
    '..ohhhhhhhhhho..',
    '...osssssssso...',
    '................',
    '................',
  ],
  left: [
    '......oooooo....',
    '....ooHHHHHHoo..',
    '...oHHLLLHHHHHo.',
    '..oHLLHHHHHHHHo.',
    '..oHHHHHHHHHHHHo',
    '..oHHHHHHHHHHhHo',
    '..osssHHHHHHHhHo',
    '..oBBssHHHHHhHHo',
    '..osesssdsHHHhHo',
    '..osesssddHHhhHo',
    '.osssssbbbhhhho.',
    '..osbbbbbbhhho..',
    '..ombbbbbbbso...',
    '..obbbbbbbsso...',
    '...ooooooooo....',
  ],
  // Ojos cerrados (filas sustituidas en la vista frontal)
  closed: {
    8: 'odssssssssssssdo',
    9: 'odsseesssseessdo',
  },
};

const HELEN_HEAD = {
  down: [
    '.....oooooooo.....',
    '...ooHLHHLHHLHoo..',
    '..oHHhHLHHhHLHHo..',
    '.oHLHHHHhHHHHLHHo.',
    '.oHHhLHHHHHHhLHHo.',
    'oHLHHhHHhHHhHHLHHo',
    'oHHLHsssHsssshLHHo',
    'oHLHhBBssssBBhHLHo',
    'oHHLheesssseehLHHo',
    'oHLHhsesssseshHLHo',
    'oHHLhspsddspshLHHo',
    'oHLHhsssmmssshHLHo',
    'oHHLhossssssohLHHo',
    'oHLHHhoooooohHHLHo',
  ],
  closed: {
    8: 'oHHLhsssssssshLHHo',
    9: 'oHLHheesssseehHLHo',
  },
  // Melena que cae por detrás de los hombros (vista frontal). Coordenadas de
  // frame (22 de ancho) a partir de y = 20; se pinta ANTES que el cuerpo.
  backDown: [
    'oHHLHHh........hHHLHHo',
    'oHLHHo..........oHHLHo',
    'oHHLHo..........oHLHHo',
    'oHHHo............oHHHo',
    '.oHo..............oHo.',
    '..o................o..',
  ],
  backDownY: 20,
  up: [
    '.....oooooooo.....',
    '...ooHLHHLHHLHoo..',
    '..oHHhHLHHhHLHHo..',
    '.oHLHHHHhHHHHLHHo.',
    '.oHHhLHHHHHHhLHHo.',
    'oHLHHhHHLHHhHHLHHo',
    'oHHLHHhHHHLHHhLHHo',
    'oHLHhHHLHHHhHHLHHo',
    'oHHLHHhHHLHHhHLHHo',
    'oHLHHLHHhHHLHHhLHo',
    'oHHhHHLHHHhHHLHHHo',
    'oHLHHhHHLHHhHLHHHo',
    'oHHLHHhHHLHHhHLHHo',
    '.oHHLHHhHHLHHhHHo.',
    '.oHLHHLHHhHHLHHHo.',
    '..ohHHhHLHHhHHho..',
    '...ohhoohhoohho...',
    '....oo..oo..oo....',
  ],
  left: [
    '......oooooooo....',
    '....ooHLHHLHHLHo..',
    '...oHHhHLHHhHLHHo.',
    '..oHLHHHHhHHHLHHHo',
    '..oHHhLHHHHhHLHHHo',
    '.oHLHhHHLHHhHHLHHo',
    '.oHhsssHHLHHhHLHHo',
    '.oBBsssHHHhHHLHHHo',
    '.osessssdHHLHhHLHo',
    '.osesspssHLHHhHLHo',
    'osssssssHHLHHhHLHo',
    '.omssssHHLHHhHHLHo',
    '.osssssHhHHLHHhHLo',
    '..ooossoHHhHHLHHHo',
    '.........oHHhHLHHo',
    '.........oHLHHHLHo',
    '.........ohHHLHHo.',
    '..........ohHhHho.',
    '...........ohoho..',
  ],
};

// --------------------------------------------------------------------------
// Definiciones de personaje
// --------------------------------------------------------------------------
export const CHARACTER_DEFS = {
  pablo: {
    id: 'pablo',
    name: 'Pablo',
    head: PABLO_HEAD,
    headX: 3, headY: 2,
    colors: {
      o: O, H: '#3d2b22', h: '#291c17', L: '#5c4234', B: '#291c17',
      s: '#f1c6a6', d: '#d9a083', e: '#2c3341', b: '#8a6149', m: '#9b4f47', p: '#ef9f8f',
    },
    shirt: { base: '#9a2f42', shade: '#77222f', light: '#b6495a', collar: '#c25a6b' },
    pants: { base: '#33405e', shade: '#252f47' },
    shoes: { base: '#f3f1ec', shade: '#c6c1b8' },
    front: {
      torso: [5, 15, 12, 10], arms: [3, 17], aw: 2, ay: 16, sleeve: 3, alen: 9,
      legs: [6, 11], lw: 5, ly: 25, shoes: [5, 11], sw: 6,
    },
    side: { torso: [7, 15, 8, 10], ax: 10, aw: 2, ay: 16, sleeve: 3, alen: 9, lx: 8, lw: 4, ly: 25 },
    sitDrop: 4,
    // Variante «tras el partido de rugby» (GDD 1.3): moratones en la frente y en la mejilla.
    variants: {
      rugby: {
        down: [[8, 6, '#c9a0cf'], [9, 6, '#9a73a8'], [10, 6, '#b896c4'], [9, 5, '#d9b5c9'], [3, 10, '#b896c4'], [4, 10, '#9a73a8'], [4, 9, '#c9a0cf']],
        left: [[3, 6, '#c9a0cf'], [4, 6, '#9a73a8'], [5, 6, '#b896c4'], [5, 10, '#9a73a8'], [6, 10, '#b896c4'], [6, 9, '#c9a0cf']],
      },
    },
    detailsFront(ctx, d, bob) {
      // Cuello de polo + tapeta con botones
      const [x, y] = [d.front.torso[0], d.front.torso[1] + bob];
      R(ctx, x + 3, y, 2, 1, this.shirt.collar);
      R(ctx, x + 7, y, 2, 1, this.shirt.collar);
      R(ctx, x + 4, y + 1, 1, 1, this.shirt.collar);
      R(ctx, x + 7, y + 1, 1, 1, this.shirt.collar);
      R(ctx, x + 5, y + 1, 2, 1, this.colors.s);
      R(ctx, x + 5, y + 2, 2, 2, this.shirt.shade);
      R(ctx, x + 6, y + 3, 1, 1, '#f3e6d0');
    },
    detailsBack(ctx, d, bob) {
      const [x, y] = [d.front.torso[0], d.front.torso[1] + bob];
      R(ctx, x + 3, y, 6, 1, this.shirt.collar);
    },
  },

  helen: {
    id: 'helen',
    name: 'Helen',
    head: HELEN_HEAD,
    headX: 2, headY: 6,
    colors: {
      o: O, H: '#3b2119', h: '#25130e', L: '#5f3827', B: '#3b2119',
      s: '#f8dac4', d: '#e8b597', e: '#2a1d2b', m: '#d4636b', p: '#f4a6a6',
    },
    shirt: { base: '#eef4fb', shade: '#c7d6e8', light: '#ffffff', stripe: '#93b4dd' },
    pants: { base: '#5d7fb4', shade: '#46659a' },
    shoes: { base: '#f3f1ec', shade: '#c6c1b8' },
    front: {
      torso: [6, 19, 10, 8], arms: [4, 16], aw: 2, ay: 20, sleeve: 2, alen: 7,
      legs: [7, 11], lw: 4, ly: 27, shoes: [6, 11], sw: 5,
    },
    side: { torso: [8, 19, 6, 8], ax: 10, aw: 2, ay: 20, sleeve: 2, alen: 7, lx: 9, lw: 4, ly: 27 },
    sitDrop: 4,
    detailsFront(ctx, d, bob) {
      // Escote + collar dorado (foto de referencia)
      const [x, y] = [d.front.torso[0], d.front.torso[1] + bob];
      R(ctx, x + 4, y, 2, 1, this.colors.s);
      R(ctx, x + 3, y, 1, 1, PAL.gold);
      R(ctx, x + 6, y, 1, 1, PAL.gold);
      R(ctx, x + 4, y + 1, 2, 1, PAL.gold);
    },
    detailsBack() {},
  },
};

// --------------------------------------------------------------------------
// Cuerpo procedural
// --------------------------------------------------------------------------
function torsoFront(ctx, def, bob) {
  const [x, y0, w, h] = def.front.torso;
  const y = y0 + bob;
  const s = def.shirt;
  R(ctx, x + 1, y, w - 2, 1, s.base);
  R(ctx, x, y + 1, w, h - 1, s.base);
  if (s.stripe) for (let j = 1; j < h - 1; j += 2) R(ctx, x, y + j, w, 1, s.stripe);
  R(ctx, x + w - 2, y + 1, 2, h - 1, s.shade);
  if (s.stripe) for (let j = 1; j < h - 1; j += 2) R(ctx, x + w - 2, y + j, 2, 1, '#7d9cc6');
  R(ctx, x + 1, y + 1, 1, h - 3, s.light);
  R(ctx, x, y + h - 1, w, 1, s.shade);
}

function armsFront(ctx, def, bob, swing, shorten = 0) {
  const f = def.front;
  f.arms.forEach((ax, i) => {
    const sw = i === 0 ? swing : -swing;
    const top = f.ay + bob;
    const len = f.alen + sw - shorten;
    R(ctx, ax, top, f.aw, f.sleeve, def.shirt.base);
    if (def.shirt.stripe) R(ctx, ax, top + 1, f.aw, 1, def.shirt.stripe);
    R(ctx, ax, top + f.sleeve, f.aw, len - f.sleeve, def.colors.s);
    R(ctx, i === 0 ? ax : ax + f.aw - 1, top + f.sleeve, 1, len - f.sleeve - 1, def.colors.d);
  });
}

function armpitLines(ctx, def, bob, swing) {
  const f = def.front;
  const [x, y, w, h] = f.torso;
  const top = f.ay + bob + f.sleeve - 1;
  const bottom = y + bob + h - 1;
  R(ctx, x, top, 1, bottom - top, O);
  R(ctx, x + w - 1, top, 1, bottom - top, O);
  void swing;
}

/** Parte de arriba del bikini (una franja a la altura del pecho). */
function bikiniTop(ctx, def, view, bob) {
  const b = def.bikini;
  if (view === 'left') {
    const [x, y] = def.side.torso;
    R(ctx, x, y + bob + 2, def.side.torso[2], 2, b.base);
    R(ctx, x, y + bob + 3, def.side.torso[2], 1, b.shade);
  } else {
    const [x, y, w] = def.front.torso;
    R(ctx, x, y + bob + 2, w, 2, b.base);
    R(ctx, x, y + bob + 3, w, 1, b.shade);
    if (view === 'down') { R(ctx, x + Math.floor(w / 2), y + bob + 2, 1, 2, b.shade); R(ctx, x + 1, y + bob + 1, 1, 1, b.base); R(ctx, x + w - 2, y + bob + 1, 1, 1, b.base); }
  }
}

/** Pierna al aire (bañador): piel con un poco de sombra. */
function bareLeg(ctx, def, x, y, w, h, far = false) {
  if (h <= 0) return;
  R(ctx, x, y, w, h, far ? def.colors.d : def.colors.s);
  R(ctx, x + w - 1, y, 1, h, def.colors.d);
}

function legsFront(ctx, def, bob, phase) {
  const f = def.front;
  const ground = FRAME_H - 1;
  [0, 1].forEach((i) => {
    const lift = (phase === 1 && i === 0) || (phase === 3 && i === 1) ? 1 : 0;
    const lx = f.legs[i];
    const top = f.ly + bob;
    const foot = ground - lift;
    const shoeTop = foot - 1;
    R(ctx, lx, top, f.lw, shoeTop - top, def.pants.base);
    R(ctx, i === 0 ? lx + f.lw - 1 : lx, top + 2, 1, Math.max(0, shoeTop - top - 2), def.pants.shade);
    if (def.shortLegs != null) bareLeg(ctx, def, lx, top + def.shortLegs, f.lw, shoeTop - top - def.shortLegs);
    R(ctx, f.shoes[i], shoeTop, f.sw, 2, def.shoes.base);
    R(ctx, f.shoes[i], foot, f.sw, 1, def.shoes.shade);
  });
}

function legsSitFront(ctx, def, bob) {
  const f = def.front;
  const ground = FRAME_H - 1;
  const top = f.ly + bob;
  [0, 1].forEach((i) => {
    const lx = f.legs[i] - (i === 0 ? 1 : 0);
    R(ctx, lx, top, f.lw + 1, 3, def.pants.base);           // muslos hacia la cámara
    R(ctx, lx, top + 2, f.lw + 1, 1, def.pants.shade);
    R(ctx, f.legs[i], top + 3, f.lw, ground - 1 - (top + 3), def.pants.base);
    if (def.shortLegs != null) bareLeg(ctx, def, f.legs[i], top + 3, f.lw, ground - 1 - (top + 3));
    R(ctx, f.shoes[i], ground - 1, f.sw, 2, def.shoes.base);
    R(ctx, f.shoes[i], ground, f.sw, 1, def.shoes.shade);
  });
}

function torsoSide(ctx, def, bob) {
  const [x, y0, w, h] = def.side.torso;
  const y = y0 + bob;
  const s = def.shirt;
  R(ctx, x + 1, y, w - 2, 1, s.base);
  R(ctx, x, y + 1, w, h - 1, s.base);
  if (s.stripe) for (let j = 1; j < h - 1; j += 2) R(ctx, x, y + j, w, 1, s.stripe);
  R(ctx, x + w - 2, y + 1, 2, h - 1, s.shade);
  R(ctx, x, y + h - 1, w, 1, s.shade);
}

function armSide(ctx, def, bob, swing) {
  const sd = def.side;
  const top = sd.ay + bob;
  for (let j = 0; j < sd.alen; j++) {
    const k = j < sd.sleeve ? 0 : j < sd.alen - 2 ? swing : swing * 2;
    const x = sd.ax + k;
    if (j > 0) R(ctx, x - 1, top + j, sd.aw + 2, 1, O);
    const isSleeve = j < sd.sleeve;
    R(ctx, x, top + j, sd.aw, 1, isSleeve ? def.shirt.base : def.colors.s);
  }
  R(ctx, sd.ax + swing * 2 - 1, top + sd.alen, sd.aw + 2, 1, O);
}

/** Brazo estirado hacia delante (pose de interactuar, vista lateral). */
function armSideReach(ctx, def, bob) {
  const sd = def.side;
  const y = sd.ay + bob + 2;
  const x0 = sd.ax - 6;
  R(ctx, x0 - 1, y - 1, sd.aw + 8, 4, O);
  R(ctx, sd.ax - 1, y - 2, sd.aw + 2, 2, O);
  R(ctx, sd.ax, y - 1, sd.aw, 2, def.shirt.base);
  R(ctx, x0 + 2, y, 6, 2, def.colors.s);
  R(ctx, x0, y, 2, 2, def.colors.s);
  R(ctx, sd.ax, y, sd.aw, 2, def.shirt.base);
}

function legsSide(ctx, def, bob, phase) {
  const sd = def.side;
  const ground = FRAME_H - 1;
  const offs = [[0, 1], [-2, 2], [0, 1], [2, -2]][phase];
  // pierna lejana (más oscura) y después la cercana
  [[offs[1], true], [offs[0], false]].forEach(([dx, far]) => {
    const lx = sd.lx + dx;
    const lift = dx > 0 && phase !== 0 && phase !== 2 ? 1 : 0;
    const top = sd.ly + bob;
    const foot = ground - lift;
    R(ctx, lx, top, sd.lw, foot - 1 - top, far ? def.pants.shade : def.pants.base);
    if (def.shortLegs != null) bareLeg(ctx, def, lx, top + def.shortLegs, sd.lw, foot - 1 - top - def.shortLegs, far);
    R(ctx, lx - 1, foot - 1, sd.lw + 1, 2, far ? def.shoes.shade : def.shoes.base);
    if (!far) R(ctx, lx - 1, foot, sd.lw + 1, 1, def.shoes.shade);
  });
}

function legsSitSide(ctx, def, bob) {
  const sd = def.side;
  const ground = FRAME_H - 1;
  const top = sd.ly + bob;
  R(ctx, sd.lx - 4, top, sd.lw + 4, 3, def.pants.base);          // muslo horizontal
  R(ctx, sd.lx - 4, top + 2, sd.lw + 4, 1, def.pants.shade);
  R(ctx, sd.lx - 4, top + 3, 3, ground - 1 - (top + 3), def.pants.base); // espinilla
  if (def.shortLegs != null) bareLeg(ctx, def, sd.lx - 4, top + 3, 3, ground - 1 - (top + 3));
  R(ctx, sd.lx - 6, ground - 1, 5, 2, def.shoes.base);
  R(ctx, sd.lx - 6, ground, 5, 1, def.shoes.shade);
}

function paintHead(ctx, def, view, dy, closedEyes) {
  const rows = def.head[view].slice();
  if (closedEyes && view === 'down' && def.head.closed) {
    for (const [i, row] of Object.entries(def.head.closed)) rows[Number(i)] = row;
  }
  paint(ctx, rows, { ...def.colors, '.': null }, def.headX, def.headY + dy);
}

function paintHairBack(ctx, def, dy) {
  if (!def.head.backDown) return;
  paint(ctx, def.head.backDown, { ...def.colors, '.': null }, 0, def.head.backDownY + dy);
}

/** Detalles de una variante (p. ej. moratones tras el rugby), relativos a la cabeza. */
function paintVariant(ctx, def, variant, view, dy) {
  const v = variant && def.variants && def.variants[variant];
  const marks = v && v[view];
  if (!marks) return;
  for (const [x, y, c] of marks) R(ctx, def.headX + x, def.headY + dy + y, 1, 1, c);
}

/** Modo Navidad: gorro de Papá Noel (Pablo) o gorro y orejas de elfo (Helen). */
function xmasHat(ctx, def, view, dy) {
  const x0 = def.headX, y0 = def.headY + dy;
  const w = def.head.down[0].length;
  const ink = PAL.ink;
  if (def.id === 'pablo') {
    // gorro rojo con ribete blanco y pompón caído hacia un lado
    const top = y0 - 2;
    R(ctx, x0 + 2, top + 1, w - 4, 4, ink);
    R(ctx, x0 + 3, top + 1, w - 6, 3, '#d9343a');
    R(ctx, x0 + 5, top - 1, w - 8, 2, ink); R(ctx, x0 + 6, top, w - 10, 1, '#d9343a');
    R(ctx, x0 + 1, top + 4, w - 2, 3, ink); R(ctx, x0 + 2, top + 5, w - 4, 1, '#ffffff'); R(ctx, x0 + 2, top + 4, w - 4, 1, '#f1ece2');
    const px = view === 'left' ? x0 + w - 2 : x0 + w - 3;
    R(ctx, px - 1, top + 1, 4, 4, ink); R(ctx, px, top + 2, 2, 2, '#ffffff');
    return;
  }
  // Helen: gorro de elfo verde con ribete rojo y cascabel, y orejas puntiagudas
  const top = y0 - 4;
  R(ctx, x0 + 3, top + 3, w - 6, 5, ink); R(ctx, x0 + 4, top + 4, w - 8, 3, '#3d9b4e');
  R(ctx, x0 + 6, top, w - 11, 4, ink); R(ctx, x0 + 7, top + 1, w - 13, 3, '#3d9b4e');
  R(ctx, x0 + 2, top + 7, w - 4, 3, ink); R(ctx, x0 + 3, top + 8, w - 6, 1, '#d9343a');
  const bx = view === 'left' ? x0 + w - 4 : x0 + w - 6;
  R(ctx, bx, top - 1, 3, 3, ink); P(ctx, bx + 1, top, '#f2c14e');
  const skin = def.colors.s, shade = def.colors.d;
  const ear = (x, dir) => {
    // oreja puntiaguda que asoma entre los rizos
    R(ctx, x - (dir < 0 ? 1 : 0), y0 + 7, 2, 3, ink);
    P(ctx, x + dir, y0 + 6, ink); P(ctx, x + dir * 2, y0 + 5, ink);
    P(ctx, x, y0 + 8, skin); P(ctx, x + dir, y0 + 7, skin); P(ctx, x + dir, y0 + 8, shade);
  };
  if (view === 'left') ear(x0 + 11, 1);
  else { ear(x0, -1); ear(x0 + w - 1, 1); }
}

/**
 * Compone un frame.
 * view: 'down' | 'up' | 'left'
 * pose: 'stand' | 'sit' | 'celebrate' | 'interact'
 * phase: 0..3 (ciclo de andar)
 */
function composeFrame(def, view, pose, phase = 0, opts = {}) {
  const [canvas, ctx] = makeCanvas(FRAME_W, FRAME_H);
  const [body, bctx] = makeCanvas(FRAME_W, FRAME_H);
  const walkBob = (phase === 1 || phase === 3) ? -1 : 0;
  const sit = pose === 'sit';
  const bob = sit ? def.sitDrop : walkBob;
  const swing = phase === 1 ? 1 : phase === 3 ? -1 : 0;
  const reach = pose === 'interact';

  if (view === 'left') {
    if (sit) legsSitSide(bctx, def, bob); else legsSide(bctx, def, bob, phase);
    torsoSide(bctx, def, bob);
    autoOutline(body, O);
    ctx.drawImage(body, 0, 0);
    if (def.bikini) bikiniTop(ctx, def, view, bob);
    if (reach) armSideReach(ctx, def, bob);
    else armSide(ctx, def, bob, sit ? -1 : swing);
  } else {
    if (sit) { if (view === 'down') legsSitFront(bctx, def, bob); }
    else legsFront(bctx, def, bob, phase);
    torsoFront(bctx, def, bob);
    if (pose === 'celebrate') {
      const f = def.front;
      const top = f.ay - 9;
      [1, FRAME_W - 3].forEach((ax) => {
        R(bctx, ax, top, 2, 2, def.colors.s);
        R(bctx, ax, top + 2, 2, 5, def.colors.s);
        R(bctx, ax, top + 7, 2, 3, def.shirt.base);
      });
    } else {
      // al interactuar, los brazos se acortan: se estiran hacia delante (escorzo)
      armsFront(bctx, def, bob, view === 'up' ? -swing : swing, reach ? 3 : 0);
    }
    autoOutline(body, O);
    if (pose !== 'celebrate') armpitLines(bctx, def, bob, swing);
    if (view === 'down') paintHairBack(ctx, def, sit ? def.sitDrop : walkBob);
    ctx.drawImage(body, 0, 0);
    if (def.bikini) bikiniTop(ctx, def, view, bob);
    if (view === 'down') def.detailsFront(ctx, def, bob);
    else def.detailsBack(ctx, def, bob);
    if (reach && view === 'down') {
      // manos juntas por delante del cuerpo
      const [tx, ty, tw] = def.front.torso;
      const hy = ty + bob + def.front.alen - 4;
      R(ctx, tx + Math.floor(tw / 2) - 3, hy - 1, 6, 4, O);
      R(ctx, tx + Math.floor(tw / 2) - 2, hy, 4, 2, def.colors.s);
    }
  }
  paintHead(ctx, def, view, sit ? def.sitDrop : walkBob, opts.closedEyes);
  paintVariant(ctx, def, opts.variant, view, sit ? def.sitDrop : walkBob);
  if (opts.xmas) xmasHat(ctx, def, view, sit ? def.sitDrop : walkBob);
  return canvas;
}

// --------------------------------------------------------------------------
// Hoja de sprites
// --------------------------------------------------------------------------
const cache = new Map();

/**
 * Devuelve el set de frames de un personaje (y variante opcional, p. ej. 'rugby'):
 *  stand[dir], walk[dir][0..3], sit[dir], interact[dir], celebrate, lie, portrait
 * dir ∈ down | up | left | right
 */
/** Versión en bañador de un personaje (piscina y tumbonas). */
/** Tono de piel tras tomar el sol: «moreno» (Pablo) o «roja» (Helen, quemada). */
const TONES = {
  moreno: { s: '#dca27c', d: '#bf8560' },
  roja: { s: '#f6ad9d', d: '#e2867a', p: '#f07a7a' },
};
function toneDef(base, tone) {
  const d = Object.create(base);
  d.colors = { ...base.colors, ...TONES[tone] };
  return d;
}

function swimDef(base) {
  const d = Object.create(base);
  const skin = { base: base.colors.s, shade: base.colors.d, light: base.colors.s };
  d.front = { ...base.front, sleeve: 0 };
  d.side = { ...base.side, sleeve: 0 };
  d.shoes = { base: base.colors.s, shade: base.colors.d };
  if (base.id === 'helen') {
    // bikini azul (con su collar dorado de siempre)
    d.shirt = { ...skin, light: base.colors.s };
    d.bikini = { base: '#2f6fd0', shade: '#1f4f9a' };
    d.pants = { base: '#2f6fd0', shade: '#1f4f9a' };
    d.shortLegs = 2;
  } else {
    // pecho al aire y bañador amarillo fosforito
    d.shirt = { ...skin, light: '#f8d6bd' };
    d.pants = { base: '#e4f21c', shade: '#b9c510' };
    d.shortLegs = 4;
    d.detailsFront = () => {};
    d.detailsBack = () => {};
  }
  return d;
}

export function getCharacterSprites(id, variant = null) {
  if (id === 'kibu') return getKibuSprites();
  const key = variant ? `${id}:${variant}` : id;
  if (cache.has(key)) return cache.get(key);
  const parts = variant ? variant.split('-') : [];
  let def = CHARACTER_DEFS[id];
  const tone = parts.find((p) => TONES[p]);
  if (tone) def = toneDef(def, tone);
  if (parts.includes('banador')) def = swimDef(def);
  const o = { variant: parts.find((p) => p !== 'banador' && p !== 'navidad' && !TONES[p]) || null, xmas: parts.includes('navidad') };
  const set = { stand: {}, walk: {}, sit: {}, interact: {}, blink: {} };
  for (const view of ['down', 'up', 'left']) {
    set.stand[view] = composeFrame(def, view, 'stand', 0, o);
    set.walk[view] = [0, 1, 2, 3].map((p) => composeFrame(def, view, 'stand', p, o));
    set.sit[view] = composeFrame(def, view, 'sit', 0, o);
    set.interact[view] = composeFrame(def, view, 'interact', 0, o);
  }
  set.blink.down = composeFrame(def, 'down', 'stand', 0, { ...o, closedEyes: true });
  set.stand.right = flipH(set.stand.left);
  set.walk.right = set.walk.left.map(flipH);
  set.sit.right = flipH(set.sit.left);
  set.interact.right = flipH(set.interact.left);
  set.celebrate = composeFrame(def, 'down', 'celebrate', 0, o);
  set.sleepy = composeFrame(def, 'down', 'stand', 0, { ...o, closedEyes: true });
  // Tumbado en la cama: el cabecero está al sur (abajo), así que la cabeza queda
  // abajo y el cuerpo hacia arriba, bajo el edredón (vista desde el cabecero).
  set.lie = rotate180(set.sleepy);
  set.lieAwake = rotate180(set.stand.down);
  set.lieHeadY = FRAME_H - 1 - (def.headY + 7); // centro de la cabeza en el sprite rotado
  // Retrato para los diálogos
  const [pc, pctx] = makeCanvas(def.head.down[0].length, def.head.down.length);
  paint(pctx, def.head.down, { ...def.colors, '.': null }, 0, 0);
  const marks = o.variant && def.variants && def.variants[o.variant] && def.variants[o.variant].down;
  if (marks) for (const [x, y, c] of marks) R(pctx, x, y, 1, 1, c);
  set.portrait = pc;
  set.def = CHARACTER_DEFS[id];
  cache.set(key, set);
  return set;
}
