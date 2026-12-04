// Mapas del juego: el piso (escena 1) y las zonas comunes (escena 2) conectadas
// por el ascensor con fundidos de 300 ms (GDD 3).
import { WORLD, WALLS, ENTRANCE_DOOR_COLLIDER, ROOMS } from './layout.js';
import { OBJECT_DEFS } from './objects.js';
import { bakeHouse } from '../art/house.js';
import { entranceDoor, STRING_BULBS, lounger, stringLights, bistroChair } from '../art/furniture.js';
import * as A from '../art/areas.js';
import * as X from '../art/xmas.js';
import { makeCanvas } from '../art/pixels.js';
import { PAL } from '../art/palette.js';

const empty = () => { const [c] = makeCanvas(1, 1); return { c, ox: -1, oy: -1 }; };

// ---------------------------------------------------------------- el piso
export const PISO = {
  id: 'piso', name: 'Casa', w: WORLD.w, h: WORLD.h, sky: true,
  bake: bakeHouse, walls: WALLS, objects: OBJECT_DEFS, rooms: ROOMS,
  door: { x: 230, y: 345, collider: ENTRANCE_DOOR_COLLIDER, art: entranceDoor, cx: 233, cy: 358 },
  spawn: { elevator: { x: 266, y: 346, dir: 'down' }, kitchen: { x: 200, y: 262, dir: 'right' } },
  lights(world, out) {
    const lights = world.objects.get('lights');
    if (lights && lights.visible) {
      for (const b of STRING_BULBS) {
        if ((b.x / 9) % 2 < 1) out.push({ x: lights.def.x + b.x, y: lights.def.y + b.y + 4, r: 14, color: '#ffe3a1', i: 0.55 });
      }
      out.push({ x: 174, y: 70, r: 70, color: '#ffd89a', i: 0.35 });
    }
    out.push({ x: 266, y: 330, r: 50, color: '#fff2d6', i: 0.7 });
  },
  outside() { /* alrededor del piso, todo cielo */ },
};

/** Rellena los márgenes laterales con bandas horizontales (para que el mapa «continúe»). */
function sideBands(ctx, cx, cy, view, W, bands) {
  for (const [y0, y1, color] of bands) {
    const a = Math.max(0, y0 - cy), b = Math.min(view.h, y1 - cy);
    if (b <= a) continue;
    ctx.fillStyle = color;
    if (cx < 0) ctx.fillRect(0, a, -cx, b - a);
    if (cx + view.w > W) ctx.fillRect(W - cx, a, cx + view.w - W, b - a);
  }
}

// ---------------------------------------------------------------- urbanización (planta baja)
const lamp = (id, x, y) => ({ id, group: 'builtin', art: A.lampPost, x, y, w: 6, h: 4, solid: true, light: { dx: 3, dy: -28, r: 46, color: '#ffe3a8', i: 0.9 } });
export const URBANIZACION = {
  id: 'urbanizacion', name: 'Zonas comunes', w: 384, h: 320, sky: true,
  camTop: -44,   // la cámara sube un poco más para que el HUD no tape las puertas
  bake: A.bakeUrbanizacion,
  walls: [
    { x: 0, y: 0, w: 384, h: 66 },
    { x: 24, y: 118, w: 138, h: 98 },
    { x: 236, y: 88, w: 140, h: 16 },
    { x: 236, y: 104, w: 8, h: 92 },
    { x: 236, y: 216, w: 8, h: 92 },
    { x: 368, y: 88, w: 16, h: 232 },
    { x: 236, y: 304, w: 148, h: 16 },
    { x: 0, y: 316, w: 384, h: 4 },
    { x: 0, y: 0, w: 4, h: 320 },
  ],
  objects: [
    { id: 'poolWater', group: 'builtin', layer: 'floor', art: empty, x: 26, y: 120, w: 134, h: 94, draw: (ctx, x, y, t) => A.poolWaterDraw(ctx, x, y, t) },
    { id: 'xmasPoolCover', group: 'navidad', layer: 'floor', art: X.poolCover(140, 100), x: 23, y: 117, w: 140, h: 100 },
    { id: 'xmasSnowU1', group: 'navidad', layer: 'floor', art: X.snowPatch(226, 46, 11, 2), x: 4, y: 270, w: 226, h: 46 },
    { id: 'xmasSnowU2', group: 'navidad', layer: 'floor', art: X.snowPatch(60, 150, 12, 1), x: 176, y: 96, w: 60, h: 150 },
    { id: 'xmasSnowU3', group: 'navidad', layer: 'floor', art: X.snowPatch(150, 22, 13, 0), x: 226, y: 62, w: 150, h: 22 },
    { id: 'xmasSnowman1', group: 'navidad', art: X.snowman, x: 224, y: 288, w: 8, h: 4, solid: true },
    { id: 'xmasSnowman2', group: 'navidad', art: X.snowman, x: 8, y: 240, w: 8, h: 4, solid: true },
    { id: 'net', group: 'builtin', art: A.padelNet, x: 246, y: 204, w: 120, h: 3, solid: true, col: { x: 246, y: 203, w: 120, h: 4 } },
    { id: 'lounger1', group: 'builtin', art: lounger, x: 30, y: 222, w: 15, h: 40, solid: true },
    { id: 'lounger2', group: 'builtin', art: lounger, x: 52, y: 222, w: 15, h: 40, solid: true },
    { id: 'lounger3', group: 'builtin', art: lounger, x: 74, y: 222, w: 15, h: 40, solid: true },
    { id: 'parasol', group: 'builtin', art: A.parasol, x: 104, y: 238, w: 6, h: 4, solid: true },
    { id: 'tree1', group: 'builtin', art: () => A.tree(2), x: 178, y: 270, w: 8, h: 4, solid: true },
    { id: 'tree2', group: 'builtin', art: () => A.tree(0), x: 118, y: 292, w: 8, h: 4, solid: true },
    { id: 'tree3', group: 'builtin', art: () => A.tree(1), x: 44, y: 298, w: 8, h: 4, solid: true },
    { id: 'tree4', group: 'builtin', art: () => A.tree(0), x: 176, y: 126, w: 8, h: 4, solid: true },
    { id: 'tree5', group: 'builtin', art: () => A.tree(1), x: 226, y: 96, w: 8, h: 4, solid: true },
    { id: 'bench1', group: 'builtin', art: () => A.bench('down'), x: 128, y: 74, w: 24, h: 8, solid: true },
    { id: 'bench2', group: 'builtin', art: () => A.bench('down'), x: 250, y: 74, w: 24, h: 8, solid: true },
    { id: 'flowers1', group: 'builtin', art: A.flowerBed, x: 296, y: 72, w: 30, h: 8, solid: true },
    { id: 'flowers2', group: 'builtin', art: A.flowerBed, x: 140, y: 290, w: 30, h: 8, solid: true },
    lamp('lamp1', 186, 92), lamp('lamp2', 228, 240), lamp('lamp3', 14, 96), lamp('lamp4', 352, 72),
    { id: 'xmasUrb', group: 'navidad', art: A.xmasTree, x: 100, y: 94, w: 10, h: 4, light: { dx: 5, dy: -16, r: 34, color: '#ffd98a', i: 0.9 } },
  ],
  rooms: [
    { id: 'piscina', name: 'Piscina', x: 10, y: 104, w: 166, h: 166 },
    { id: 'padel', name: 'Pista de pádel', x: 236, y: 88, w: 140, h: 220 },
    { id: 'jardin', name: 'Jardín', x: 0, y: 66, w: 384, h: 254 },
  ],
  spawn: { elevator: { x: 208, y: 76, dir: 'down' } },
  outside(ctx, cx, cy, view) {
    sideBands(ctx, cx, cy, view, 384, [[16, 22, PAL.wallTop], [22, 56, '#ebe0cf'], [56, 62, '#b9a993'], [62, 84, '#ddd6c8'], [84, 9999, '#7fbf6a']]);
    if (cy + view.h > 320) { ctx.fillStyle = '#7fbf6a'; ctx.fillRect(0, 320 - cy, view.w, cy + view.h - 320); }
  },
};

// ---------------------------------------------------------------- garaje (sótano -2)
const tube = (x) => ({ x, y: 60, r: 62, color: '#e8f4ff', i: 0.85 });
export const GARAJE = {
  id: 'garaje', name: 'Garaje · sótano -2', w: 320, h: 224, sky: false, look: 'garaje',
  bake: A.bakeGaraje,
  walls: [
    { x: 0, y: 0, w: 320, h: 58 },
    { x: 0, y: 216, w: 320, h: 8 },
    { x: 0, y: 0, w: 8, h: 224 },
    { x: 312, y: 0, w: 8, h: 224 },
  ],
  objects: [
    { id: 'carRed', group: 'builtin', art: () => A.car('#c9463d', '#962f29', '#e46a5f'), x: 48, y: 62, w: 26, h: 44, solid: true },
    { id: 'focus', group: 'builtin', art: () => A.car('#203a6b', '#162a4f', '#36579a', true), x: 198, y: 62, w: 26, h: 44, solid: true },
    { id: 'carWhite', group: 'builtin', art: () => A.car('#e9e9ec', '#bfc0c6', '#ffffff'), x: 258, y: 62, w: 26, h: 44, solid: true },
    { id: 'carSilver', group: 'builtin', art: () => A.car('#a9adb5', '#7f838c', '#c9ccd2'), x: 78, y: 170, w: 26, h: 44, solid: true },
  ],
  rooms: [{ id: 'garaje', name: 'Garaje', x: 0, y: 0, w: 320, h: 224 }],
  spawn: { elevator: { x: 160, y: 66, dir: 'down' } },
  lights(world, out) { for (const x of [72, 132, 222, 282]) out.push(tube(x)); out.push({ x: 160, y: 56, r: 40, color: '#fff2d6', i: 0.8 }); },
};

// ---------------------------------------------------------------- azotea con cocina acristalada
export const AZOTEA = {
  id: 'azotea', name: 'Azotea', w: 320, h: 240, sky: true,
  camTop: -56,   // la cámara puede subir para que el HUD no tape el mirador
  bake: A.bakeAzotea,
  walls: [
    { x: 0, y: 20, w: 320, h: 28 },
    { x: 0, y: 20, w: 6, h: 220 },
    { x: 314, y: 20, w: 6, h: 220 },
    { x: 0, y: 236, w: 320, h: 4 },
    // cocina acristalada (x 108..308, y 100..208) con la puerta en el frente (x 196..224)
    { x: 108, y: 100, w: 200, h: 10 },
    { x: 108, y: 100, w: 6, h: 108 },
    { x: 302, y: 100, w: 6, h: 108 },
    { x: 108, y: 202, w: 88, h: 6 },
    { x: 224, y: 202, w: 84, h: 6 },
    { x: 198, y: 110, w: 84, h: 10 },
  ],
  objects: [
    { id: 'pavBack', group: 'builtin', art: A.pavilionBack, x: 112, y: 110, w: 192, h: 2, sortY: 110 },
    { id: 'pavFront', group: 'builtin', art: A.pavilionFront, x: 112, y: 206, w: 192, h: 2, sortY: 208 },
    { id: 'pavRoof', group: 'builtin', layer: 'over', art: A.pavilionRoof, x: 112, y: 110, w: 192, h: 96 },
    { id: 'xmasSnowR1', group: 'navidad', layer: 'floor', art: X.snowPatch(100, 56, 21, 1), x: 8, y: 50, w: 100, h: 56 },
    { id: 'xmasSnowR2', group: 'navidad', layer: 'floor', art: X.snowPatch(104, 120, 22, 1), x: 6, y: 112, w: 104, h: 120 },
    { id: 'xmasSnowR3', group: 'navidad', layer: 'floor', art: X.snowPatch(190, 26, 23, 0), x: 120, y: 210, w: 190, h: 26 },
    { id: 'xmasSnowmanR', group: 'navidad', art: X.snowman, x: 92, y: 196, w: 8, h: 4, solid: true },
    { id: 'roofTable', group: 'builtin', art: A.roundTable, x: 250, y: 156, w: 20, h: 10, solid: true },
    { id: 'roofChair1', group: 'builtin', art: () => bistroChair(false), x: 240, y: 158, w: 8, h: 6, solid: true },
    { id: 'roofChair2', group: 'builtin', art: () => bistroChair(true), x: 272, y: 158, w: 8, h: 6, solid: true },
    { id: 'benchA', group: 'builtin', art: () => A.bench('up'), x: 40, y: 66, w: 24, h: 8, solid: true },
    { id: 'benchB', group: 'builtin', art: () => A.bench('up'), x: 104, y: 66, w: 24, h: 8, solid: true },
    { id: 'olive1', group: 'builtin', art: A.olivePot, x: 60, y: 212, w: 12, h: 6, solid: true },
    { id: 'olive2', group: 'builtin', art: A.olivePot, x: 290, y: 216, w: 12, h: 6, solid: true },
    { id: 'olive3', group: 'builtin', art: A.olivePot, x: 166, y: 70, w: 12, h: 6, solid: true },
    { id: 'xmasRoof', group: 'navidad', art: A.xmasTree, x: 64, y: 112, w: 10, h: 4, light: { dx: 5, dy: -16, r: 34, color: '#ffd98a', i: 0.9 } },
    { id: 'roofLights', group: 'builtin', layer: 'over', art: stringLights, x: 40, y: 8, w: 184, h: 12 },
  ],
  rooms: [
    { id: 'cocinaCristal', name: 'Cocina acristalada', x: 112, y: 110, w: 192, h: 96 },
    { id: 'azotea', name: 'Azotea', x: 0, y: 30, w: 320, h: 210 },
  ],
  spawn: { elevator: { x: 143, y: 128, dir: 'down' } },
  // alrededor de la azotea solo hay cielo; por debajo, la fachada del edificio
  outside(ctx, cx, cy, view) {
    if (cy + view.h > 240) { ctx.fillStyle = '#3a3442'; ctx.fillRect(0, 240 - cy, view.w, cy + view.h - 240); }
  },
  lights(world, out) {
    const o = world.objects.get('roofLights');
    for (const b of STRING_BULBS) if ((b.x / 9) % 2 < 1) out.push({ x: o.def.x + b.x, y: o.def.y + b.y + 4, r: 16, color: '#ffe3a1', i: 0.6 });
    out.push({ x: 208, y: 156, r: 96, color: '#ffe8c0', i: 0.75 });
    out.push({ x: 143, y: 112, r: 34, color: '#fff2d6', i: 0.7 });
  },
};

export const MAPS = { piso: PISO, urbanizacion: URBANIZACION, garaje: GARAJE, azotea: AZOTEA };
