// Decoración del modo infinito navideño: guirnaldas de luces, árbol grande con
// estrella, muñecos de nieve (uno con forma de Kibu), el belén del padre de Pablo,
// nieve en el suelo con ángeles dibujados y la lona que tapa la piscina en invierno.
import { makeCanvas, R, P, oval, disc } from './pixels.js';
import { PAL } from './palette.js';
import { spr } from './areas.js';

function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

const BULBS = ['#ff5a5a', '#ffd84a', '#5ad1ff', '#7dff8a', '#ff8ad8'];

/** Guirnalda de luces (el cable; las bombillas parpadean en drawGarland). */
export function garland(w) {
  return () => spr(w, 6, 0, 0, (g) => {
    for (let x = 0; x < w; x++) P(g, x, 1 + Math.round(Math.sin((x / w) * Math.PI * 6) * 1.5 + 1.5), '#2f5a36');
  }, false);
}
export function drawGarland(w) {
  return (ctx, x, y, t) => {
    let i = 0;
    for (let k = 3; k < w - 2; k += 7, i++) {
      const yy = y + 1 + Math.round(Math.sin((k / w) * Math.PI * 6) * 1.5 + 1.5);
      const on = Math.floor(t * 2 + i) % 3 !== 0;
      const c = BULBS[i % BULBS.length];
      R(ctx, x + k - 1, yy + 1, 3, 3, on ? c : '#5a4a5a');
      if (on) { ctx.fillStyle = 'rgba(255,240,200,0.35)'; ctx.fillRect(x + k - 2, yy, 5, 5); }
    }
  };
}

/** Árbol de Navidad grande con luces, bolas y estrella. */
export function bigTree() {
  return spr(36, 58, -12, -54, (g) => {
    R(g, 16, 50, 5, 8, '#7a5638');
    R(g, 11, 54, 15, 4, '#c9463d'); R(g, 11, 54, 15, 1, '#e46a5f');
    const greens = ['#2f7a3d', '#3d8b4a'];
    for (let i = 0; i < 6; i++) {
      const w = 8 + i * 5;
      R(g, 18 - w / 2, 6 + i * 8, w, 10, greens[i % 2]);
      R(g, 18 - w / 2, 14 + i * 8, w, 2, '#25633a');
    }
    const r = rng(9);
    for (let i = 0; i < 18; i++) {
      const y = 10 + Math.floor(r() * 40), half = 3 + (y - 6) * 0.55;
      P(g, Math.round(18 + (r() * 2 - 1) * half), y, BULBS[i % BULBS.length]);
    }
    // estrella
    R(g, 16, 0, 5, 5, '#f2c14e'); R(g, 14, 2, 9, 1, '#f2c14e'); P(g, 18, 1, '#fff6c8');
  });
}

/** Muñeco de nieve clásico (con bufanda y zanahoria). */
export function snowman() {
  return spr(18, 28, -4, -24, (g) => {
    disc(g, 9, 19, 8, '#f6f9fc'); disc(g, 9, 8, 6, '#ffffff');
    R(g, 4, 12, 11, 2, '#e0475b'); R(g, 11, 14, 2, 4, '#e0475b');
    P(g, 7, 7, PAL.ink); P(g, 11, 7, PAL.ink); R(g, 9, 9, 3, 1, '#f29b38');
    P(g, 9, 17, PAL.ink); P(g, 9, 20, PAL.ink);
    R(g, 4, 0, 10, 2, PAL.black); R(g, 6, -4, 6, 4, PAL.black);
  });
}

/** Muñeco de nieve con forma de Kibu (orejas, cola enroscada y bufanda). */
export function kibuSnowman() {
  return spr(24, 22, -7, -19, (g) => {
    oval(g, 2, 8, 20, 13, '#f6f9fc');                    // cuerpo tumbado
    disc(g, 7, 7, 6, '#ffffff');                         // cabeza
    R(g, 2, 0, 3, 3, '#ffffff'); P(g, 3, 1, '#f2a3b3');  // orejas
    R(g, 9, 0, 3, 3, '#ffffff'); P(g, 10, 1, '#f2a3b3');
    P(g, 5, 6, PAL.ink); P(g, 9, 6, PAL.ink); R(g, 6, 8, 2, 1, PAL.ink);
    R(g, 3, 11, 9, 2, '#d9534f');                        // collar-bufanda
    disc(g, 19, 6, 4, '#ffffff'); disc(g, 19, 6, 2, '#e6eef6');   // cola enroscada
    R(g, 6, 19, 2, 2, '#e6eef6'); R(g, 15, 19, 2, 2, '#e6eef6');
  });
}

/** Belén hecho a mano por el padre de Pablo. */
export function belen() {
  return spr(26, 22, 0, -16, (g) => {
    R(g, 0, 16, 26, 6, '#8a5a3c');                       // base de corcho
    for (let x = 1; x < 25; x += 3) P(g, x, 17, '#a77452');
    R(g, 5, 4, 16, 12, '#6b432c');                       // portal de madera
    R(g, 3, 2, 20, 3, '#a87749'); R(g, 7, 7, 12, 9, '#3a2a20');
    R(g, 12, 0, 2, 2, '#f2c14e'); P(g, 13, -1, '#fff6c8');         // estrella
    // María (azul), José (marrón), el Niño y un buey
    R(g, 8, 10, 3, 6, '#3a6fd0'); P(g, 9, 9, '#f1c6a6');
    R(g, 15, 9, 3, 7, '#8a5a3c'); P(g, 16, 8, '#f1c6a6');
    R(g, 11, 14, 4, 2, '#e8dccb'); P(g, 12, 13, '#f1c6a6');
    // ovejitas
    R(g, 1, 13, 3, 2, '#ffffff'); P(g, 0, 13, PAL.ink);
    R(g, 22, 13, 3, 2, '#ffffff'); P(g, 25, 13, PAL.ink);
    R(g, 20, 18, 4, 2, '#5b9b5e');                       // musgo
  });
}

/** Lona que tapa la piscina en invierno (con un poco de nieve encima). */
export function poolCover(w, h) {
  return () => spr(w, h, 0, 0, (g) => {
    R(g, 0, 0, w, h, '#2f5d6b');
    for (let y = 6; y < h; y += 12) R(g, 0, y, w, 1, '#264d59');
    for (let x = 10; x < w; x += 22) { R(g, x, 0, 2, h, '#3d7282'); }
    const r = rng(77);
    for (let i = 0; i < 26; i++) oval(g, Math.floor(r() * (w - 18)), Math.floor(r() * (h - 8)), 10 + Math.floor(r() * 18), 4 + Math.floor(r() * 6), 'rgba(246,249,252,0.85)');
  }, false);
}

/** Nieve en el suelo (manchas, no todo cubierto) con ángeles dibujados. */
export function snowPatch(w, h, seed, angels = 1) {
  return () => {
    const [c, g] = makeCanvas(w, h);
    const r = rng(seed);
    for (let i = 0; i < Math.floor((w * h) / 260); i++) {
      const ew = 14 + Math.floor(r() * 34), eh = 6 + Math.floor(r() * 12);
      const x = Math.floor(r() * (w - ew)), y = Math.floor(r() * (h - eh));
      oval(g, x, y + 1, ew, eh, 'rgba(190,210,230,0.55)');
      oval(g, x, y, ew, eh, 'rgba(248,251,254,0.92)');
    }
    for (let a = 0; a < angels; a++) {
      const ax = 10 + Math.floor(r() * (w - 30)), ay = 6 + Math.floor(r() * (h - 26));
      oval(g, ax - 2, ay, 26, 22, 'rgba(250,252,255,0.97)');
      // ángel de nieve: cabeza, alas abiertas y falda
      const s = '#b9cde2';
      oval(g, ax + 9, ay + 2, 6, 6, s);
      oval(g, ax + 1, ay + 7, 9, 5, s); oval(g, ax + 14, ay + 7, 9, 5, s);
      oval(g, ax + 7, ay + 9, 10, 10, s);
    }
    return { c, ox: 0, oy: 0 };
  };
}

/**
 * Suelo totalmente nevado salvo los huecos indicados (caminos, piscina tapada...).
 * holes: [[x, y, w, h], ...] relativos al rectángulo; angels: ángeles dibujados.
 */
export function snowField(w, h, holes = [], seed = 1, angels = 2) {
  return () => {
    const [c, g] = makeCanvas(w, h);
    const r = rng(seed);
    R(g, 0, 0, w, h, '#f3f7fb');
    for (let i = 0; i < Math.floor((w * h) / 90); i++) {
      P(g, Math.floor(r() * w), Math.floor(r() * h), r() < 0.5 ? '#e4ecf4' : '#ffffff');
    }
    for (let i = 0; i < Math.floor((w * h) / 900); i++) {
      oval(g, Math.floor(r() * w), Math.floor(r() * h), 10 + Math.floor(r() * 20), 3 + Math.floor(r() * 4), 'rgba(205,220,236,0.6)');
    }
    for (let a = 0; a < angels; a++) {
      const ax = 10 + Math.floor(r() * (w - 36)), ay = 6 + Math.floor(r() * (h - 30));
      if (holes.some(([hx, hy, hw, hh]) => ax + 26 > hx && ax < hx + hw && ay + 22 > hy && ay < hy + hh)) continue;
      const s = '#b9cde2';
      oval(g, ax + 9, ay + 2, 6, 6, s);
      oval(g, ax + 1, ay + 7, 9, 5, s); oval(g, ax + 14, ay + 7, 9, 5, s);
      oval(g, ax + 7, ay + 9, 10, 10, s);
    }
    // huecos: el camino queda despejado con un borde de nieve apilada
    for (const [hx, hy, hw, hh] of holes) {
      R(g, hx - 1, hy - 1, hw + 2, hh + 2, '#d6e2ee');
      g.clearRect(hx, hy, hw, hh);
    }
    return { c, ox: 0, oy: 0 };
  };
}
