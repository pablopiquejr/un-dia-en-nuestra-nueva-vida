// Kibu, el Shiba Inu (GDD 1.3): naranja y crema, cola enroscada y orejas que se
// mueven. Sprites procedurales con el mismo contrato que los de Helen y Pablo
// (stand/walk/sit/interact/celebrate/lie/portrait) para reutilizar Character.
//
// Coordenadas de dibujo: x 0..20, y -1..16 (la fila 16 son las almohadillas);
// el frame añade 1 px de margen a la izquierda y 2 por arriba para el contorno.
import { makeCanvas, R, P, autoOutline, flipH, oval } from './pixels.js';
import { PAL } from './palette.js';

export const KIBU_W = 22;
export const KIBU_H = 20;

const C = {
  o: '#d9822b',     // naranja
  d: '#b5651d',     // naranja sombra
  l: '#efa451',     // naranja claro
  c: '#f8ead2',     // crema (urajiro)
  s: '#e3cba5',     // crema sombra
  n: PAL.ink,       // nariz y ojos
  p: '#ea8a9a',     // lengua / interior de oreja
  r: '#d9534f',     // collar
  g: '#f2c14e',     // chapita
};

// ------------------------------------------------------------------ vista lateral (mirando a la izquierda)
function side(g, { phase = 0, tail = 0, sit = false, bark = false, ear = 0 } = {}) {
  if (!sit) {
    const sw = [[0, 0], [-1, 1], [0, 0], [1, -1]][phase];
    const lift = (k) => ((phase === 1 && k === 0) || (phase === 3 && k === 1) ? 1 : 0);
    // patas lejanas (más oscuras) y después las cercanas
    R(g, 9 - sw[0], 13, 2, 3 - lift(1), C.s); R(g, 9 - sw[0], 16 - lift(1), 2, 1, C.d);
    R(g, 16 - sw[1], 13, 2, 3 - lift(0), C.s); R(g, 16 - sw[1], 16 - lift(0), 2, 1, C.d);
    R(g, 6 + sw[0], 13, 2, 3 - lift(0), C.c); R(g, 6 + sw[0], 16 - lift(0), 2, 1, C.s);
    R(g, 14 + sw[1], 13, 2, 3 - lift(1), C.c); R(g, 14 + sw[1], 16 - lift(1), 2, 1, C.s);
    // cuerpo, tripa y pecho
    R(g, 6, 8, 12, 6, C.o);
    R(g, 7, 8, 10, 1, C.l);
    R(g, 8, 12, 8, 2, C.c);
    R(g, 16, 9, 2, 4, C.d);
    R(g, 4, 9, 4, 5, C.c);
  } else {
    // sentado: patas delanteras rectas y cuartos traseros recogidos
    R(g, 9, 12, 2, 4, C.s); R(g, 9, 16, 2, 1, C.d);
    oval(g, 10, 9, 9, 8, C.o);
    R(g, 12, 14, 6, 2, C.c);
    R(g, 7, 7, 6, 7, C.o);
    R(g, 4, 7, 4, 7, C.c);
    R(g, 6, 11, 2, 5, C.c); R(g, 6, 16, 2, 1, C.s);
  }
  // cabeza
  const hy = sit ? -1 : 0;
  R(g, 1, 2 + hy, 8, 6, C.o);
  R(g, 2, 1 + hy, 6, 1, C.o);
  R(g, 3, 1 + hy, 3, 1, C.l);
  // oreja triangular (se mueve un poquito)
  const ex = ear ? 1 : 0;
  P(g, 5 + ex, hy - 1, C.o);
  R(g, 4 + ex, hy, 3, 1, C.o);
  P(g, 5 + ex, hy, C.p);
  // hocico, mejillas crema, ojo y «ceja»
  if (bark) {
    R(g, 0, 4 + hy, 3, 2, C.c);
    R(g, 1, 7 + hy, 3, 2, C.c);
    R(g, 1, 6 + hy, 2, 1, C.p);
    P(g, 0, 4 + hy, C.n);
  } else {
    R(g, 0, 5 + hy, 3, 3, C.c);
    P(g, 0, 5 + hy, C.n);
    P(g, 1, 7 + hy, C.s);
  }
  R(g, 3, 6 + hy, 4, 2, C.c);
  P(g, 4, 3 + hy, C.c);
  P(g, 3, 4 + hy, C.n);
  // collar
  R(g, 7, 6 + hy, 2, 4, C.r); P(g, 7, 10 + hy, C.g);
  // cola enroscada sobre el lomo (se mueve)
  const tx = 14 + (tail ? 1 : 0), ty = (sit ? 4 : 2) + (tail ? 0 : 1);
  R(g, tx + 1, ty, 3, 1, C.o);
  R(g, tx, ty + 1, 5, 4, C.o);
  R(g, tx + 1, ty + 5, 3, 1, C.o);
  R(g, tx + 1, ty + 2, 3, 2, C.c);
  P(g, tx + 2, ty + 2, C.o);
}

// ------------------------------------------------------------------ vista frontal
function front(g, { phase = 0, tail = 0, sit = false, eyes = 'open', tongue = false, paws = false, ear = 0 } = {}) {
  // cola asomando por un lado
  const tx = tail ? 17 : 16;
  R(g, tx, 7, 3, 4, C.o); R(g, tx + 1, 8, 1, 2, C.c);
  // cuerpo
  if (sit) {
    oval(g, 4, 9, 14, 8, C.o);
    R(g, 7, 11, 8, 5, C.c);
  } else {
    R(g, 6, 9, 10, 5, C.o);
    R(g, 8, 10, 6, 5, C.c);
  }
  // patas delanteras (o levantadas, de contento)
  if (paws) {
    R(g, 5, 8, 2, 3, C.c); R(g, 15, 8, 2, 3, C.c);
  } else if (!sit) {
    const l0 = phase === 1 ? 1 : 0, l1 = phase === 3 ? 1 : 0;
    R(g, 7, 13, 2, 3 - l0, C.c); R(g, 7, 16 - l0, 2, 1, C.s);
    R(g, 13, 13, 2, 3 - l1, C.c); R(g, 13, 16 - l1, 2, 1, C.s);
  } else {
    R(g, 7, 13, 2, 3, C.c); R(g, 7, 16, 2, 1, C.s);
    R(g, 13, 13, 2, 3, C.c); R(g, 13, 16, 2, 1, C.s);
  }
  // cabeza
  R(g, 5, 2, 12, 7, C.o);
  R(g, 6, 1, 10, 1, C.o);
  R(g, 7, 1, 8, 1, C.l);
  // orejas (con el interior rosado); de vez en cuando una se ladea
  P(g, ear === 1 ? 5 : 6, -1, C.o); R(g, 5, 0, 3, 1, C.o); P(g, 6, 0, C.p);
  P(g, ear === 2 ? 16 : 15, -1, C.o); R(g, 14, 0, 3, 1, C.o); P(g, 15, 0, C.p);
  // máscara crema (urajiro)
  R(g, 8, 5, 6, 4, C.c);
  R(g, 5, 6, 3, 3, C.c); R(g, 14, 6, 3, 3, C.c);
  P(g, 8, 3, C.c); P(g, 13, 3, C.c);
  // ojos
  if (eyes === 'open') { R(g, 8, 4, 1, 2, C.n); R(g, 13, 4, 1, 2, C.n); }
  else if (eyes === 'closed') { R(g, 7, 5, 2, 1, C.n); R(g, 13, 5, 2, 1, C.n); }
  else { P(g, 7, 5, C.n); P(g, 8, 4, C.n); P(g, 9, 5, C.n); P(g, 12, 5, C.n); P(g, 13, 4, C.n); P(g, 14, 5, C.n); }
  // nariz, boca y lengua
  R(g, 10, 6, 2, 1, C.n);
  P(g, 10, 7, C.s); P(g, 11, 7, C.s);
  if (tongue) R(g, 10, 8, 2, 2, C.p);
  // collar y chapita
  R(g, 7, 9, 8, 1, C.r);
  P(g, 10, 10, C.g); P(g, 11, 10, C.g);
}

// ------------------------------------------------------------------ vista trasera
function back(g, { phase = 0, tail = 0, sit = false, ear = 0 } = {}) {
  if (sit) {
    oval(g, 4, 9, 14, 8, C.o);
  } else {
    const l0 = phase === 1 ? 1 : 0, l1 = phase === 3 ? 1 : 0;
    R(g, 7, 13, 2, 3 - l0, C.s); R(g, 7, 16 - l0, 2, 1, C.d);
    R(g, 13, 13, 2, 3 - l1, C.s); R(g, 13, 16 - l1, 2, 1, C.d);
    R(g, 6, 8, 10, 6, C.o);
    R(g, 7, 12, 8, 2, C.d);
  }
  R(g, 5, 2, 12, 7, C.o);
  R(g, 6, 1, 10, 1, C.o);
  R(g, 5, 7, 12, 1, C.d);
  P(g, ear === 1 ? 5 : 6, -1, C.o); R(g, 5, 0, 3, 1, C.o);
  P(g, ear === 2 ? 16 : 15, -1, C.o); R(g, 14, 0, 3, 1, C.o);
  R(g, 7, 9, 8, 1, C.r);
  // cola enroscada (lo más visible desde atrás): anillo con borde oscuro y centro crema
  const tx = 8 + (tail ? 1 : 0), ty = sit ? 8 : 6;
  R(g, tx + 1, ty, 4, 1, C.d);
  R(g, tx, ty + 1, 1, 4, C.d); R(g, tx + 5, ty + 1, 1, 4, C.d);
  R(g, tx + 1, ty + 5, 4, 1, C.d);
  R(g, tx + 1, ty + 1, 4, 4, C.l);
  R(g, tx + 2, ty + 2, 2, 2, C.c);
}

/** Kibu dormido hecho una rosquilla (visto desde arriba). */
function curled(g, awake = false) {
  oval(g, 2, 6, 18, 11, C.o);
  oval(g, 4, 7, 14, 8, C.l);
  R(g, 4, 14, 13, 2, C.c);
  R(g, 15, 11, 3, 4, C.c);
  R(g, 2, 8, 7, 6, C.o);
  R(g, 2, 11, 4, 3, C.c);
  P(g, 2, 11, C.n);
  R(g, 3, 6, 2, 2, C.o); R(g, 7, 6, 2, 2, C.o);
  if (awake) R(g, 4, 9, 1, 2, C.n); else R(g, 4, 10, 2, 1, C.n);
  R(g, 6, 13, 3, 1, C.r);
}

function frame(draw, opts) {
  const [c, g] = makeCanvas(KIBU_W, KIBU_H);
  g.translate(1, 2);
  draw(g, opts);
  g.setTransform(1, 0, 0, 1, 0, 0);
  autoOutline(c, PAL.ink);
  return c;
}

let cache = null;

/** Hoja de sprites de Kibu con el mismo formato que la de los humanos. */
export function getKibuSprites() {
  if (cache) return cache;
  const set = { stand: {}, walk: {}, sit: {}, interact: {}, blink: {}, idle: {} };
  // de frente
  set.walk.down = [0, 1, 2, 3].map((p) => frame(front, { phase: p, tail: p % 2 }));
  set.stand.down = frame(front, {});
  set.idle.down = [frame(front, {}), frame(front, { tail: 1 }), frame(front, { ear: 1 }), frame(front, { tail: 1, ear: 2 })];
  set.blink.down = frame(front, { eyes: 'closed' });
  set.sit.down = frame(front, { sit: true, tongue: true });
  set.interact.down = frame(front, { tongue: true, eyes: 'happy', tail: 1 });
  // de espaldas
  set.walk.up = [0, 1, 2, 3].map((p) => frame(back, { phase: p, tail: p % 2 }));
  set.stand.up = frame(back, {});
  set.idle.up = [frame(back, {}), frame(back, { tail: 1 }), frame(back, { ear: 2 }), frame(back, { tail: 1, ear: 1 })];
  set.sit.up = frame(back, { sit: true });
  set.interact.up = frame(back, { tail: 1 });
  // de lado
  set.walk.left = [0, 1, 2, 3].map((p) => frame(side, { phase: p, tail: p % 2 }));
  set.stand.left = frame(side, {});
  set.idle.left = [frame(side, {}), frame(side, { tail: 1 }), frame(side, { ear: 1 }), frame(side, { tail: 1 })];
  set.sit.left = frame(side, { sit: true });
  set.interact.left = frame(side, { bark: true, tail: 1 });
  set.walk.right = set.walk.left.map(flipH);
  set.stand.right = flipH(set.stand.left);
  set.idle.right = set.idle.left.map(flipH);
  set.sit.right = flipH(set.sit.left);
  set.interact.right = flipH(set.interact.left);
  // poses especiales
  set.celebrate = frame(front, { paws: true, tongue: true, eyes: 'happy', tail: 1 });
  set.sleepy = frame(curled, false);
  set.lie = set.sleepy;
  set.lieAwake = frame(curled, true);
  set.lieUsesAnchor = true;
  // retrato para los diálogos (la cabeza de frente)
  const [pc, pg] = makeCanvas(16, 14);
  pg.drawImage(set.interact.down, -3, 0);
  set.portrait = pc;
  set.def = { id: 'kibu', name: 'Kibu' };
  set.anchorX = 11;
  set.anchorY = 20;
  set.headTop = 19;
  set.sitDrop = 0;
  set.hitW = 8;
  set.hitH = 3;
  set.shadowW = 10;
  cache = set;
  return set;
}
