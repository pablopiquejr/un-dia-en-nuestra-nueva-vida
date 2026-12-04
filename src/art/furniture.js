// Muebles y objetos del piso dibujados en código (vista 3/4).
// Cada función devuelve { c: canvas, ox, oy }: el desplazamiento del sprite
// respecto a la esquina superior izquierda de su "huella" en el suelo.
// Convención: la cara superior ocupa la profundidad de la huella y se desplaza
// hacia arriba la altura del objeto; debajo se ve la cara sur (frontal).
import { makeCanvas, R, P, oval, ring, line, autoOutline } from './pixels.js';
import { PAL } from './palette.js';

function spr(w, h, ox, oy, draw, outline = true) {
  const [c, g] = makeCanvas(w + 2, h + 2);
  g.translate(1, 1);
  draw(g, w, h);
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (outline) autoOutline(c, PAL.ink);
  return { c, ox: ox - 1, oy: oy - 1 };
}

function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

// ------------------------------------------------------------------ cocina
export function kitchenCounter() {
  // huella 20×82, altura 10. Fregadero + vitro de 3 fuegos + horno.
  return spr(20, 92, 0, -10, (g) => {
    R(g, 0, 0, 20, 82, '#ece7df');
    R(g, 0, 0, 20, 1, '#f8f4ee');
    R(g, 0, 0, 2, 82, '#d3cbbf');
    R(g, 2, 0, 1, 82, '#e2dcd2');
    // fregadero + grifo
    R(g, 4, 9, 13, 12, PAL.metalDark);
    R(g, 5, 10, 11, 10, '#bcc3cc');
    R(g, 6, 11, 9, 8, '#a6adb7');
    P(g, 10, 15, PAL.metalDark);
    R(g, 16, 12, 3, 2, PAL.metalLight);
    R(g, 15, 13, 1, 3, PAL.metal);
    // tabla de cortar
    R(g, 3, 24, 7, 7, PAL.oakLight);
    R(g, 3, 30, 7, 1, PAL.oak);
    // microondas (al fondo, contra la pared)
    R(g, 11, 22, 8, 9, '#3b3742');
    R(g, 11, 22, 8, 1, '#5d5866');
    R(g, 11, 23, 2, 7, '#8fa3b8');
    R(g, 12, 24, 1, 5, '#c4d3e2');
    P(g, 17, 29, '#7dff8a');
    // vitrocerámica: dos fuegos pequeños y uno grande (como en el plano)
    R(g, 3, 43, 15, 20, '#24222a');
    R(g, 3, 43, 15, 1, '#3d3b45');
    ring(g, 7, 48, 2, '#5d5966');
    ring(g, 14, 48, 2, '#5d5966');
    ring(g, 10, 56, 3, '#5d5966');
    P(g, 16, 61, '#e05050');
    // horno bajo la placa (asoma por el canto)
    R(g, 0, 45, 2, 16, PAL.black);
    // frente sur del mueble
    R(g, 0, 82, 20, 10, PAL.whiteWood);
    R(g, 0, 82, 20, 1, '#fffaf2');
    R(g, 0, 90, 20, 2, PAL.whiteWoodShade);
  });
}

export function fridgeBlock() {
  // huella 50×21, altura 30: nevera (mira a la cocina) + armario de entrada
  return spr(50, 51, 0, -30, (g) => {
    R(g, 0, 0, 50, 21, '#e7e2da');
    R(g, 0, 0, 50, 1, '#f5f1ea');
    R(g, 24, 0, 1, 21, '#d6cfc4');
    // Nevera
    R(g, 0, 21, 24, 30, PAL.steel);
    R(g, 0, 21, 24, 1, PAL.steelLight);
    R(g, 0, 39, 24, 1, PAL.steelDark);
    R(g, 19, 24, 2, 12, PAL.metalDark);
    R(g, 19, 42, 2, 6, PAL.metalDark);
    R(g, 22, 21, 2, 30, PAL.steelDark);
    // Imanes y fotos
    R(g, 2, 24, 6, 7, '#ffffff'); R(g, 3, 25, 4, 4, '#7fb3d5'); R(g, 3, 28, 4, 1, '#e8c07a');
    R(g, 9, 23, 5, 6, '#ffffff'); R(g, 10, 24, 3, 3, '#f2a3b3');
    R(g, 4, 33, 7, 4, '#fff3b0');
    P(g, 15, 29, PAL.red); P(g, 13, 34, PAL.leaf); P(g, 16, 26, PAL.gold);
    // Armario de entrada
    R(g, 24, 21, 26, 30, PAL.oak);
    R(g, 24, 21, 26, 1, PAL.oakLight);
    R(g, 36, 21, 1, 28, PAL.oakDark);
    R(g, 34, 32, 1, 5, PAL.walnutDark);
    R(g, 38, 32, 1, 5, PAL.walnutDark);
    R(g, 24, 49, 26, 2, PAL.oakDark);
  });
}

export function column() {
  return spr(14, 54, 0, -36, (g) => {
    R(g, 0, 0, 14, 18, PAL.wallTop);
    R(g, 0, 17, 14, 1, PAL.wallTopLight);
    R(g, 0, 18, 14, 36, PAL.wallFace);
    R(g, 0, 18, 14, 2, PAL.wallFaceShade);
    R(g, 11, 20, 3, 30, PAL.wallFaceShade);
    R(g, 0, 50, 14, 4, PAL.baseboard);
  });
}

export function riceCooker() {
  // Olla en el fuego grande (arroz con frijoles, cómo no)
  return spr(10, 9, 0, 0, (g) => {
    R(g, 1, 2, 8, 6, PAL.red);
    R(g, 1, 2, 8, 1, '#ec7a76');
    R(g, 0, 3, 1, 2, PAL.black); R(g, 9, 3, 1, 2, PAL.black);
    R(g, 2, 0, 6, 2, PAL.metalLight);
    R(g, 4, 0, 2, 1, PAL.black);
    R(g, 1, 7, 8, 1, PAL.redDark);
  });
}

export function coffeeMachine() {
  return spr(7, 10, 0, 0, (g) => {
    R(g, 0, 0, 7, 10, PAL.black);
    R(g, 1, 1, 5, 2, PAL.blackLight);
    R(g, 2, 5, 3, 3, '#f6f2ea');
    R(g, 2, 5, 3, 1, '#7a4a2a');
  });
}

// ------------------------------------------------------------------ salón
export function tvUnit() {
  return spr(52, 20, 0, -8, (g) => {
    R(g, 0, 0, 52, 12, PAL.walnut);
    R(g, 0, 0, 52, 1, PAL.walnutLight);
    for (let x = 3; x < 52; x += 9) R(g, x, 2, 5, 1, '#7e5236');
    R(g, 0, 12, 52, 8, PAL.walnutDark);
    R(g, 1, 13, 16, 6, PAL.walnut);
    R(g, 18, 13, 16, 6, '#3a2e33');
    R(g, 35, 13, 16, 6, PAL.walnut);
    R(g, 8, 15, 2, 1, PAL.walnutDark); R(g, 42, 15, 2, 1, PAL.walnutDark);
    // consola y libros en el hueco
    R(g, 20, 15, 7, 3, '#f1eee8'); R(g, 20, 17, 7, 1, '#cfcac0');
    R(g, 28, 14, 1, 4, PAL.red); R(g, 29, 14, 1, 4, PAL.gold); R(g, 30, 15, 1, 3, '#5d86c4'); R(g, 31, 14, 1, 4, PAL.leaf);
    // vela y planta pequeña encima
    R(g, 3, 6, 3, 4, '#f2e6c8'); P(g, 4, 5, '#ffcf6b');
    R(g, 45, 7, 4, 3, PAL.pot); R(g, 44, 4, 6, 3, PAL.leaf); P(g, 46, 3, PAL.leafLight);
  });
}

/** Marco del televisor (la pantalla se anima aparte). */
export function tvFrame() {
  return spr(38, 25, -1, -27, (g) => {
    R(g, 0, 0, 38, 21, '#1f1c24');
    R(g, 1, 1, 36, 19, '#111018');
    R(g, 0, 0, 38, 1, '#3a3642');
    R(g, 16, 21, 6, 2, '#2b2830');
    R(g, 12, 23, 14, 2, '#2b2830');
  });
}
export const TV_SCREEN = { x: 1, y: 1, w: 36, h: 19 }; // relativo al marco (sin margen)

/** Asiento del sofá: va por DETRÁS de quien se sienta. */
export function sofaSeat() {
  return spr(56, 38, 0, -11, (g) => {
    const S = PAL.sofa, D = PAL.sofaDark, Lt = PAL.sofaLight;
    R(g, 6, 4, 44, 19, S);
    R(g, 6, 4, 44, 1, Lt);
    R(g, 27, 4, 1, 10, D);
    R(g, 9, 6, 9, 6, PAL.rugD); R(g, 9, 6, 9, 1, '#f3c19e');      // cojines
    R(g, 38, 6, 8, 6, PAL.rugC); R(g, 38, 6, 8, 1, '#9db8a7');
  });
}

/** Respaldo y brazos del sofá: van por DELANTE (lo vemos de espaldas, mira a la tele). */
export function sofa() {
  return spr(56, 38, 0, -11, (g) => {
    const S = PAL.sofa, D = PAL.sofaDark, Lt = PAL.sofaLight;
    R(g, 6, 14, 44, 8, Lt);
    R(g, 6, 14, 44, 1, '#bccbdb');
    R(g, 6, 22, 44, 16, S);
    R(g, 6, 22, 44, 1, D);
    R(g, 27, 23, 1, 13, D);
    R(g, 6, 36, 44, 2, D);
    // brazos
    for (const x of [0, 50]) {
      R(g, x, 0, 6, 27, Lt);
      R(g, x, 0, 6, 1, '#bccbdb');
      R(g, x, 27, 6, 11, S);
      R(g, x, 36, 6, 2, D);
    }
    R(g, 1, 37, 2, 1, PAL.walnutDark); R(g, 53, 37, 2, 1, PAL.walnutDark);
  });
}

export function coffeeTable() {
  return spr(26, 32, 0, -6, (g) => {
    R(g, 0, 0, 26, 26, PAL.oak);
    R(g, 0, 0, 26, 1, PAL.oakLight);
    for (let y = 4; y < 26; y += 5) R(g, 1, y, 24, 1, '#bb8a5b');
    R(g, 0, 26, 26, 2, PAL.oakDark);
    R(g, 1, 28, 2, 4, PAL.walnutDark);
    R(g, 23, 28, 2, 4, PAL.walnutDark);
    // taza de café
    R(g, 19, 3, 4, 4, '#f7f2ea'); R(g, 20, 4, 2, 1, '#6b3f22'); P(g, 23, 4, '#f7f2ea');
  });
}

/** Portátil de Helen (la pantalla se anima aparte). */
export function laptop() {
  return spr(14, 13, 0, -13, (g) => {
    R(g, 1, 0, 12, 8, '#b9bec6');       // tapa (vemos la pantalla: mira al sofá)
    R(g, 2, 1, 10, 6, '#16151c');
    R(g, 0, 8, 14, 4, '#d5d9df');       // base con teclado
    R(g, 1, 9, 12, 2, '#aeb3bb');
    R(g, 0, 12, 14, 1, '#9aa0a8');
  });
}
export const LAPTOP_SCREEN = { x: 2, y: 1, w: 10, h: 6 };

export function rug() {
  return spr(46, 46, 0, 0, (g) => {
    R(g, 0, 0, 46, 46, PAL.rugA);
    R(g, 2, 2, 42, 42, PAL.rugB);
    R(g, 4, 4, 38, 38, PAL.rugB);
    for (let i = 0; i < 46; i += 3) { P(g, i, 0, PAL.rugB); P(g, i + 1, 45, PAL.rugB); }
    // rombos
    for (let y = 8; y < 40; y += 10) {
      for (let x = 8; x < 40; x += 10) {
        R(g, x + 2, y, 1, 1, PAL.rugC); R(g, x + 1, y + 1, 3, 1, PAL.rugC);
        R(g, x, y + 2, 5, 1, PAL.rugA); R(g, x + 1, y + 3, 3, 1, PAL.rugC); R(g, x + 2, y + 4, 1, 1, PAL.rugC);
      }
    }
    R(g, 4, 4, 38, 1, PAL.rugD); R(g, 4, 41, 38, 1, PAL.rugD);
  }, false);
}

export function desk() {
  // Escritorio de Pablo pegado al tabique del dormitorio: volante + pedales.
  return spr(46, 34, 0, -18, (g) => {
    // volante (en el canto norte, frente a la silla) — aro gris para que se distinga
    R(g, 17, 1, 12, 1, '#8d8996');
    R(g, 16, 2, 1, 4, '#8d8996'); R(g, 29, 2, 1, 4, '#8d8996');
    R(g, 17, 6, 12, 1, '#6c6875');
    R(g, 18, 2, 10, 1, '#b5b1bd');
    R(g, 21, 3, 4, 3, '#4a4652'); R(g, 17, 4, 4, 1, '#6c6875'); R(g, 25, 4, 4, 1, '#6c6875');
    R(g, 22, 1, 2, 1, PAL.red);
    // tablero
    R(g, 0, 8, 46, 16, PAL.whiteWood);
    R(g, 0, 8, 46, 1, '#fffaf1');
    // monitor (lo vemos por detrás) con su soporte
    R(g, 12, 8, 22, 10, '#3a3640');
    R(g, 12, 8, 22, 1, '#57525f');
    R(g, 22, 12, 2, 2, '#57525f');
    R(g, 21, 18, 4, 3, '#2f2c35');
    R(g, 18, 21, 10, 1, '#2f2c35');
    R(g, 38, 13, 3, 2, '#e9e9ee');              // ratón
    R(g, 3, 13, 6, 5, PAL.walnut); R(g, 4, 14, 4, 1, PAL.gold); // caja de juegos
    // frente: canto, patas y hueco con la torre y los pedales
    R(g, 0, 24, 46, 2, PAL.whiteWoodShade);
    R(g, 0, 26, 2, 8, PAL.whiteWoodShade);
    R(g, 44, 26, 2, 8, PAL.whiteWoodShade);
    R(g, 2, 26, 42, 8, '#4b404e');
    R(g, 35, 25, 8, 9, PAL.black);
    R(g, 36, 26, 1, 7, '#9b7bff'); R(g, 41, 27, 1, 2, '#62e0ff');
    R(g, 16, 33, 13, 1, PAL.black);
    R(g, 17, 30, 3, 3, PAL.metal); R(g, 21, 29, 3, 4, PAL.metal); R(g, 25, 30, 3, 3, PAL.metal);
  });
}

export function deskChair() {
  return spr(13, 30, 0, -22, (g) => {
    R(g, 1, 0, 11, 20, PAL.black);
    R(g, 3, 0, 7, 2, PAL.blackLight);
    R(g, 3, 3, 2, 13, PAL.red); R(g, 8, 3, 2, 13, PAL.red);
    R(g, 0, 14, 13, 8, '#3a3540');
    R(g, 0, 14, 13, 1, '#57505f');
    R(g, 0, 22, 13, 3, PAL.black);
    R(g, 5, 25, 3, 3, PAL.metalDark);
    R(g, 1, 28, 11, 1, PAL.black);
    P(g, 1, 29, PAL.blackLight); P(g, 11, 29, PAL.blackLight); P(g, 6, 29, PAL.blackLight);
  });
}

export function island() {
  // Media isla que sale perpendicular del muro, con frutero
  return spr(16, 56, 0, -12, (g) => {
    R(g, 0, 0, 16, 44, PAL.oakLight);
    for (let x = 3; x < 16; x += 4) R(g, x, 1, 1, 42, '#d7ab78');
    R(g, 0, 0, 16, 1, '#f0cfa2');
    R(g, 0, 0, 1, 44, PAL.oak); R(g, 15, 0, 1, 44, PAL.oak);
    // frutero
    oval(g, 3, 18, 10, 7, '#f7f3ec');
    P(g, 5, 19, '#f29b38'); P(g, 6, 20, '#f29b38'); P(g, 8, 19, PAL.red); P(g, 9, 20, PAL.red);
    P(g, 10, 19, '#7cc35b'); R(g, 6, 21, 4, 1, '#f5d64e');
    // mantelitos
    R(g, 2, 4, 5, 6, '#e9d3b5'); R(g, 9, 32, 5, 6, '#e9d3b5');
    // frente (canto de la encimera + mueble blanco)
    R(g, 0, 44, 16, 2, PAL.oak);
    R(g, 0, 46, 16, 10, PAL.whiteWood);
    R(g, 0, 54, 16, 2, PAL.whiteWoodShade);
  });
}

export function stool() {
  return spr(8, 19, 0, -13, (g) => {
    R(g, 1, 6, 1, 13, PAL.black);
    R(g, 6, 6, 1, 13, PAL.black);
    R(g, 1, 13, 6, 1, PAL.black);
    oval(g, 0, 0, 8, 7, PAL.oak);
    R(g, 1, 1, 6, 1, PAL.oakLight);
  });
}

export function floorLamp() {
  return spr(12, 40, -3, -36, (g) => {
    R(g, 1, 0, 10, 8, '#f6e7c8');
    R(g, 2, 0, 8, 1, '#fffaf0');
    R(g, 0, 7, 12, 2, '#e3cda0');
    R(g, 5, 9, 2, 28, PAL.walnutDark);
    R(g, 2, 37, 8, 3, PAL.walnut);
  });
}

export function plantBig(variant = 0) {
  return spr(16, 26, -4, -20, (g) => {
    R(g, 4, 18, 9, 8, PAL.pot);
    R(g, 4, 18, 9, 1, '#e08d63');
    R(g, 11, 19, 2, 7, PAL.potDark);
    const L1 = variant ? '#6aa86a' : PAL.leaf;
    oval(g, 1, 7, 8, 7, L1);
    oval(g, 7, 4, 8, 8, PAL.leafDark);
    oval(g, 3, 0, 9, 8, L1);
    oval(g, 9, 10, 7, 6, L1);
    oval(g, 0, 12, 7, 6, PAL.leafDark);
    line(g, 8, 17, 6, 6, PAL.leafDark);
    P(g, 6, 2, PAL.leafLight); P(g, 11, 6, PAL.leafLight); P(g, 3, 9, PAL.leafLight); P(g, 12, 12, PAL.leafLight);
  });
}

export function plantSmall() {
  return spr(8, 10, -1, -6, (g) => {
    R(g, 2, 6, 5, 4, PAL.pot);
    R(g, 2, 6, 5, 1, '#e08d63');
    oval(g, 0, 0, 8, 7, PAL.leaf);
    P(g, 3, 1, PAL.leafLight); P(g, 5, 3, PAL.leafDark);
  });
}

export function palmPot() {
  // Palmera en maceta: un guiño a Cuba y a Miami
  return spr(22, 36, -5, -28, (g) => {
    R(g, 7, 27, 9, 9, PAL.pot);
    R(g, 7, 27, 9, 1, '#e08d63');
    R(g, 14, 28, 2, 8, PAL.potDark);
    for (let y = 10; y < 28; y += 2) { R(g, 10, y, 3, 2, y % 4 ? '#9b7050' : '#7f5a3f'); }
    const fr = (x0, y0, x1, y1) => { line(g, x0, y0, x1, y1, PAL.leafDark); line(g, x0, y0 + 1, x1, y1 + 1, PAL.leaf); };
    fr(11, 9, 1, 13); fr(11, 9, 21, 13); fr(11, 9, 3, 3); fr(11, 9, 19, 2); fr(11, 9, 11, 0); fr(11, 9, 6, 16); fr(11, 9, 17, 16);
    P(g, 10, 9, '#7a5638'); P(g, 12, 10, '#7a5638');
  });
}

// ------------------------------------------------------------------ dormitorio
export function closet() {
  return spr(52, 58, 0, -36, (g) => {
    R(g, 0, 0, 52, 22, '#ddd3c4');
    R(g, 0, 0, 52, 1, '#ebe3d6');
    R(g, 0, 21, 52, 1, '#c4b8a6');
    // Dos puertas correderas de madera (sin cristal ni espejo)
    R(g, 0, 22, 52, 36, PAL.whiteWood);
    R(g, 1, 23, 24, 33, PAL.oakLight);
    R(g, 26, 23, 25, 33, PAL.oakLight);
    for (let y = 26; y < 55; y += 4) { R(g, 2, y, 22, 1, PAL.oak); R(g, 27, y, 23, 1, PAL.oak); }
    R(g, 1, 23, 24, 1, '#ecc79a'); R(g, 26, 23, 25, 1, '#ecc79a');
    R(g, 25, 22, 1, 36, PAL.oakDark);
    R(g, 22, 36, 1, 7, PAL.walnutDark);
    R(g, 28, 36, 1, 7, PAL.walnutDark);
    R(g, 0, 56, 52, 2, PAL.whiteWoodShade);
  });
}

function pillow(g, x, y, w, h, crooked) {
  R(g, x + 1, y, w - 2, h, PAL.pillow);
  R(g, x, y + 1, w, h - 2, PAL.pillow);
  R(g, x + 1, y + h - 2, w - 2, 1, PAL.pillowShade);
  R(g, x + w - 2, y + 1, 1, h - 2, PAL.pillowShade);
  if (crooked) {
    P(g, x + 3, y + 3, PAL.pillowShade);
    P(g, x + Math.floor(w / 2), y + 2, PAL.pillowShade);
    P(g, x + w - 6, y + h - 4, PAL.pillowShade);
  }
}

// Cama de matrimonio orientada COMO EN EL PLANO: cabecero contra la pared de abajo
// (sur) con una mesilla a cada lado, y los pies hacia el armario.
// Mitad oeste = lado de Helen · mitad este = lado de Pablo.
// Se dibuja en tres piezas para que los personajes tumbados queden entre ellas:
// colchón y almohadas → personajes → edredón → cabecero (lo más cerca de la cámara).

/** Colchón con las almohadas (huella 49×58, altura 8). */
export function bed() {
  return spr(49, 66, 0, -8, (g) => {
    R(g, 0, 0, 49, 58, PAL.sheet);
    R(g, 0, 0, 49, 1, '#ffffff');
    R(g, 24, 1, 1, 44, '#efe8dc');
    R(g, 0, 58, 49, 6, '#e6dfd2');
    R(g, 0, 64, 49, 2, PAL.walnut);
    pillow(g, 3, 45, 19, 11, true);    // Helen (oeste), algo torcida
    pillow(g, 27, 45, 19, 11, false);  // Pablo (este), perfecta
  });
}

/** Trasera del cabecero: es lo que queda más cerca de la cámara (huella 49×3, altura 10). */
export function bedHeadboard() {
  return spr(49, 13, 0, -10, (g) => {
    R(g, 0, 0, 49, 3, PAL.walnutLight);
    R(g, 0, 0, 49, 1, '#c99a72');
    R(g, 0, 3, 49, 10, PAL.walnut);
    R(g, 0, 3, 49, 1, PAL.walnutDark);
    for (let x = 6; x < 46; x += 9) R(g, x, 5, 1, 6, PAL.walnutDark);
    R(g, 0, 11, 49, 2, PAL.walnutDark);
  });
}

/** Edredón: el lado de Helen revuelto y medio destapado; el de Pablo, impecable. */
export function bedDuvet() {
  const r = rng(42);
  return spr(49, 45, 0, -8, (g) => {
    // Pablo (este): liso, con pespuntes y el embozo recto
    R(g, 24, 0, 25, 45, PAL.duvetLight);
    for (let y = 6; y < 36; y += 8) { P(g, 31, y, PAL.duvet); P(g, 41, y + 4, PAL.duvet); }
    R(g, 24, 38, 25, 5, PAL.sheet);
    R(g, 24, 38, 25, 1, PAL.duvet);
    R(g, 24, 43, 25, 2, '#e9e2d6');
    // Helen (oeste): arrugado, con un calcetín y el pijama a medio doblar
    R(g, 0, 0, 25, 45, PAL.duvet);
    R(g, 0, 0, 25, 1, PAL.duvetLight);
    for (let k = 0; k < 14; k++) {
      const x = Math.floor(r() * 20), y = 2 + Math.floor(r() * 30);
      line(g, x, y, x + 2 + Math.floor(r() * 4), y + (r() < 0.5 ? 1 : -1), PAL.duvetDark);
    }
    oval(g, 2, 7, 14, 10, PAL.duvetLight);
    R(g, 14, 21, 5, 3, PAL.pink); R(g, 17, 24, 2, 2, PAL.pink);    // calcetín
    R(g, 3, 26, 9, 5, '#a9c6e8'); R(g, 3, 26, 9, 1, '#c9dcf2');    // pijama
    // embozo torcido (la diagonal que dibuja el plano)
    for (let x = 0; x < 25; x++) {
      const y = 33 + Math.floor((24 - x) / 4);
      R(g, x, y, 1, 43 - y, PAL.sheet);
      P(g, x, y, PAL.duvetDark);
    }
    R(g, 0, 43, 25, 2, '#e9e2d6');
  });
}

export function nightstand(messy) {
  return spr(13, 34, 0, -22, (g) => {
    // lámpara
    R(g, 3, 8, 1, 6, PAL.metalDark);
    R(g, 1, 2, 6, 6, '#f6e7c8');
    R(g, 1, 2, 6, 1, '#fffaf0');
    R(g, 0, 7, 8, 1, '#e3cda0');
    R(g, 1, 13, 5, 2, PAL.metalDark);
    // mueble
    R(g, 0, 15, 13, 9, PAL.oak);
    R(g, 0, 15, 13, 1, PAL.oakLight);
    R(g, 0, 24, 13, 10, PAL.oakDark);
    R(g, 1, 25, 11, 4, PAL.oak);
    R(g, 1, 30, 11, 3, PAL.oak);
    P(g, 6, 27, PAL.walnutDark); P(g, 6, 31, PAL.walnutDark);
    if (messy) {
      // mesilla de Helen: pendientes desparejados, collar, vaso y móvil
      R(g, 9, 13, 3, 4, '#cfe8f3'); R(g, 9, 13, 3, 1, '#ffffff');
      P(g, 8, 18, PAL.gold); P(g, 11, 20, PAL.gold); P(g, 2, 21, '#ffffff');
      line(g, 6, 22, 10, 21, PAL.gold);
      R(g, 2, 17, 4, 3, PAL.black); P(g, 3, 18, '#5d86c4');
      line(g, 4, 20, 0, 23, '#e9e9ee');
    } else {
      // mesilla de Pablo: libro y gafas, todo en su sitio
      R(g, 7, 16, 5, 6, '#4f7cb3'); R(g, 7, 16, 5, 1, '#7aa2d6'); R(g, 11, 16, 1, 6, '#f3efe6');
      R(g, 7, 22, 5, 1, '#3a5f8f');
      R(g, 2, 19, 2, 1, PAL.black); R(g, 5, 19, 2, 1, PAL.black); P(g, 4, 19, PAL.black);
    }
  });
}

/** Alfombra a los pies de la cama (entre la cama y el armario). */
export function bedroomRug() {
  return spr(42, 22, 0, 0, (g) => {
    R(g, 0, 0, 42, 22, '#cfd9e6');
    R(g, 2, 2, 38, 18, '#e3eaf2');
    for (let x = 5; x < 38; x += 6) R(g, x, 4, 1, 14, '#b8c8dc');
  }, false);
}

// ------------------------------------------------------------------ baño
export function toilet() {
  return spr(14, 22, 0, -10, (g) => {
    R(g, 10, 0, 4, 22, '#eef1f1');           // cisterna contra el patinillo
    R(g, 10, 0, 4, 1, '#ffffff');
    R(g, 11, 4, 2, 2, '#c6d0d2');
    oval(g, 0, 4, 11, 9, '#f6f8f8');
    oval(g, 2, 6, 7, 5, '#d9e3e5');
    R(g, 2, 13, 9, 7, '#e6eced');
    R(g, 2, 19, 9, 1, '#c8d3d6');
  });
}

export function vanity() {
  return spr(13, 34, 0, -12, (g) => {
    R(g, 0, 0, 13, 22, '#f3f1ec');
    R(g, 0, 0, 13, 1, '#ffffff');
    oval(g, 2, 5, 8, 11, '#d6e2e6');
    oval(g, 3, 6, 6, 9, '#c4d3d8');
    R(g, 10, 9, 2, 2, PAL.metal);
    R(g, 0, 22, 13, 12, PAL.oak);
    R(g, 0, 22, 13, 1, PAL.oakLight);
    R(g, 1, 27, 11, 1, PAL.oakDark);
    // perfumes de Pablo (el mueble está "repleto")
    R(g, 1, 1, 2, 3, '#9fd3e6'); R(g, 4, 1, 2, 3, PAL.gold); R(g, 7, 1, 2, 3, '#e98aa0'); R(g, 10, 1, 2, 3, '#a7e3a1');
    R(g, 1, 17, 2, 4, '#3b3b48'); R(g, 4, 18, 2, 3, '#f3c46b'); R(g, 7, 17, 2, 4, '#c79bff');
  });
}

export function showerTray() {
  return spr(49, 22, 0, 0, (g) => {
    R(g, 0, 0, 49, 22, '#f7f9f9');
    R(g, 1, 1, 47, 20, '#e8eff1');
    for (let x = 3; x < 47; x += 4) R(g, x, 2, 1, 18, '#dbe5e8');
    R(g, 23, 10, 3, 2, PAL.metal);
  }, false);
}

export function showerScreen() {
  return spr(26, 30, 0, -28, (g) => {
    g.fillStyle = 'rgba(200,235,248,0.45)';
    g.fillRect(0, 0, 26, 30);
    R(g, 0, 0, 26, 1, PAL.metal);
    R(g, 0, 0, 1, 30, PAL.metal);
    R(g, 25, 0, 1, 30, PAL.metal);
    g.fillStyle = 'rgba(255,255,255,0.6)';
    for (let s = 0; s < 22; s++) g.fillRect(4 + Math.floor(s / 2), 26 - s, 1, 1);
  }, false);
}

export function bathMat() {
  return spr(16, 10, 0, 0, (g) => {
    R(g, 0, 0, 16, 10, '#9fc6c2');
    R(g, 1, 1, 14, 8, '#b5d6d2');
    for (let x = 2; x < 15; x += 3) R(g, x, 2, 1, 6, '#9fc6c2');
  }, false);
}

// ------------------------------------------------------------------ exterior
export function bistroTable() {
  return spr(12, 21, 0, -13, (g) => {
    R(g, 5, 7, 2, 12, PAL.black);
    R(g, 2, 19, 8, 2, PAL.black);
    oval(g, 0, 0, 12, 8, '#f1ece2');
    R(g, 2, 1, 8, 1, '#ffffff');
    R(g, 2, 2, 3, 3, '#f7f2ea'); P(g, 3, 3, '#6b3f22');
    R(g, 7, 3, 3, 3, '#f7f2ea'); P(g, 8, 4, '#6b3f22');
  });
}

export function bistroChair(flip) {
  return spr(8, 20, 0, -14, (g) => {
    const bx = flip ? 6 : 0;
    R(g, bx, 0, 2, 14, PAL.black);
    R(g, 0, 9, 8, 4, '#3a3540');
    R(g, 0, 9, 8, 1, '#57505f');
    R(g, 0, 13, 1, 7, PAL.black); R(g, 7, 13, 1, 7, PAL.black);
  });
}

export function lounger() {
  return spr(15, 52, 0, -12, (g) => {
    R(g, 0, 0, 15, 16, PAL.oak);
    R(g, 1, 1, 13, 14, '#f4f1ea');
    for (let y = 3; y < 15; y += 4) R(g, 1, y, 13, 1, '#8ccbc4');
    R(g, 0, 16, 15, 30, PAL.oak);
    R(g, 1, 16, 13, 29, '#f4f1ea');
    for (let y = 19; y < 45; y += 5) R(g, 1, y, 13, 1, '#8ccbc4');
    R(g, 0, 46, 15, 3, PAL.oakDark);
    R(g, 0, 49, 2, 3, PAL.walnutDark);
    R(g, 13, 49, 2, 3, PAL.walnutDark);
  });
}

export function sideTable() {
  return spr(10, 17, 0, -8, (g) => {
    R(g, 4, 7, 2, 8, PAL.oakDark);
    R(g, 2, 15, 6, 2, PAL.oakDark);
    oval(g, 0, 0, 10, 8, PAL.oak);
    R(g, 2, 1, 6, 1, PAL.oakLight);
    R(g, 3, 1, 3, 4, '#fff3a6'); R(g, 3, 1, 3, 1, '#ffffff'); P(g, 5, 0, '#7cc35b');
  });
}

export function bbq() {
  return spr(18, 30, -1, -17, (g) => {
    R(g, 3, 18, 1, 11, PAL.black); R(g, 14, 18, 1, 11, PAL.black); R(g, 8, 19, 1, 10, PAL.black);
    R(g, 2, 26, 14, 1, PAL.black);
    oval(g, 1, 10, 16, 10, '#2a2730');
    oval(g, 1, 2, 16, 14, '#34313b');
    R(g, 4, 4, 5, 1, '#5b5766');
    R(g, 7, 0, 4, 2, '#8a8f99');
    R(g, 0, 12, 18, 1, '#1d1b22');
    R(g, 15, 9, 3, 2, PAL.oak);
  });
}

export function stringLights() {
  // Guirnalda sobre la barandilla de la terraza (capa superior)
  return spr(184, 12, 0, 0, (g) => {
    const pts = [];
    for (let x = 0; x <= 184; x++) {
      const seg = 46;
      const t = (x % seg) / seg;
      const y = 2 + Math.round(Math.sin(t * Math.PI) * 5);
      pts.push([x, y]);
    }
    for (const [x, y] of pts) P(g, x, y, '#3a3540');
    for (let x = 6; x < 184; x += 9) {
      const y = pts[x][1];
      R(g, x, y + 1, 2, 3, '#fff1c1');
      P(g, x, y + 1, '#ffffff');
    }
  }, false);
}
export const STRING_BULBS = (() => {
  const out = [];
  for (let x = 6; x < 184; x += 9) {
    const t = (x % 46) / 46;
    out.push({ x: x + 1, y: 4 + Math.round(Math.sin(t * Math.PI) * 5) });
  }
  return out;
})();

export function doormat(text) {
  return spr(18, 12, 0, 0, (g) => {
    R(g, 0, 0, 18, 12, '#8a6a4a');
    R(g, 1, 1, 16, 10, '#a98560');
    if (text === 'heart') {
      R(g, 6, 4, 2, 1, PAL.red); R(g, 10, 4, 2, 1, PAL.red);
      R(g, 5, 5, 8, 2, PAL.red); R(g, 6, 7, 6, 1, PAL.red); R(g, 7, 8, 4, 1, PAL.red); R(g, 8, 9, 2, 1, PAL.red);
    } else {
      for (let x = 2; x < 16; x += 2) R(g, x, 2, 1, 8, '#8a6a4a');
    }
  }, false);
}

export function box(variant = 0) {
  const tall = variant === 2;
  const h = tall ? 20 : 10;
  return spr(14, 10 + h, 0, -h, (g) => {
    const top = PAL.cardboardLight, front = PAL.cardboard;
    R(g, 0, 0, 14, 10, top);
    R(g, 6, 0, 2, 10, PAL.tape);
    R(g, 0, 10, 14, h, front);
    R(g, 0, 10, 14, 1, PAL.cardboardDark);
    R(g, 2, 13, 7, 4, '#fbf6ea');
    R(g, 3, 14, 5, 1, '#6a6a7a'); R(g, 3, 16, 3, 1, '#6a6a7a');
    if (tall) { R(g, 0, 19, 14, 1, PAL.cardboardDark); R(g, 6, 10, 2, 9, PAL.tape); }
    if (variant === 1) P(g, 11, 14, PAL.red);
  });
}

export function entranceDoor(open) {
  if (open) {
    // hoja abierta hacia dentro (vista cenital, pegada al canto de la entrada)
    return spr(26, 3, -25, 24, (g) => {
      R(g, 0, 0, 26, 3, PAL.walnut);
      R(g, 0, 0, 26, 1, PAL.walnutLight);
      P(g, 3, 1, PAL.gold);
    });
  }
  return spr(6, 26, 0, 0, (g) => {
    R(g, 0, 0, 6, 26, PAL.walnut);
    R(g, 1, 0, 1, 26, PAL.walnutLight);
    R(g, 4, 2, 1, 22, PAL.walnutDark);
    P(g, 1, 4, PAL.gold);
  }, false);
}

export function wallClockFace() {
  return spr(11, 11, 0, 0, (g) => {
    oval(g, 0, 0, 11, 11, '#fbf7ef');
    P(g, 5, 1, PAL.ink); P(g, 9, 5, PAL.ink); P(g, 5, 9, PAL.ink); P(g, 1, 5, PAL.ink);
  });
}
