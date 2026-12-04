// Colocación de muebles y objetos (huella en el suelo medida sobre el plano).
//   group: 'builtin'   → viene con el piso (cocina, armario, baño…)
//          'furniture' → aparece en la cinemática de montaje del prólogo
//          'boxes'     → cajas de mudanza (solo en el prólogo)
//   layer: 'floor' (alfombras), 'main' (ordenado por Y), 'wall', 'over' (por encima)
//   sortY: sobrescribe el orden de profundidad (muebles pegados a una pared)
//   col:   colisión propia (si no, la huella si solid=true)
//   light: luz nocturna { dx, dy, r, color }
import * as F from '../art/furniture.js';
import * as X from '../art/xmas.js';

export const OBJECT_DEFS = [
  // ------------------------------------------------------------ fijos
  { id: 'counter', group: 'builtin', art: F.kitchenCounter, x: 210, y: 226, w: 20, h: 82, sortY: 226 },
  { id: 'fridge', group: 'builtin', art: F.fridgeBlock, x: 180, y: 308, w: 50, h: 21 },
  { id: 'column', group: 'builtin', art: F.column, x: 168, y: 305, w: 14, h: 18 },
  { id: 'closet', group: 'builtin', art: F.closet, x: 78, y: 408, w: 52, h: 22, solid: true },
  { id: 'toilet', group: 'builtin', art: F.toilet, x: 206, y: 452, w: 14, h: 12, solid: true },
  { id: 'vanity', group: 'builtin', art: F.vanity, x: 207, y: 474, w: 13, h: 22, solid: true, sortY: 474 },
  { id: 'showerTray', group: 'builtin', layer: 'floor', art: F.showerTray, x: 171, y: 500, w: 49, h: 22 },
  { id: 'showerScreen', group: 'builtin', art: F.showerScreen, x: 171, y: 499, w: 26, h: 2, solid: true, col: { x: 171, y: 498, w: 26, h: 3 } },
  { id: 'landingMat', group: 'builtin', layer: 'floor', art: () => F.doormat('lines'), x: 238, y: 351, w: 18, h: 12 },
  { id: 'landingPlant', group: 'builtin', art: () => F.plantBig(1), x: 286, y: 384, w: 8, h: 6, solid: true },

  // ------------------------------------------------------------ Navidad (solo modo infinito)
  { id: 'xmasSnowTerr', group: 'navidad', layer: 'floor', art: X.snowField(188, 119, [], 3, 2), x: 78, y: 59, w: 188, h: 119 },
  { id: 'xmasSnowBalc', group: 'navidad', layer: 'floor', art: X.snowField(45, 81, [], 5, 0), x: 27, y: 226, w: 45, h: 81 },
  { id: 'xmasGarlandN', group: 'navidad', layer: 'wall', art: X.garland(148), draw: X.drawGarland(148), x: 80, y: 187, w: 148, h: 6 },
  { id: 'xmasGarlandP', group: 'navidad', layer: 'wall', art: X.garland(54), draw: X.drawGarland(54), x: 80, y: 374, w: 54, h: 6 },
  { id: 'xmasGarlandB', group: 'navidad', layer: 'wall', art: X.garland(44), draw: X.drawGarland(44), x: 174, y: 412, w: 44, h: 6 },
  { id: 'xmasGarlandL', group: 'navidad', layer: 'wall', art: X.garland(54), draw: X.drawGarland(54), x: 240, y: 284, w: 54, h: 6 },
  { id: 'xmasBigTree', group: 'navidad', art: X.bigTree, x: 220, y: 124, w: 14, h: 6, solid: true, light: { dx: 7, dy: -28, r: 50, color: '#ffd98a', i: 1 } },
  { id: 'xmasKibuSnow', group: 'navidad', art: X.kibuSnowman, x: 174, y: 150, w: 14, h: 5, solid: true },
  { id: 'xmasBelen', group: 'navidad', art: X.belen, x: 36, y: 240, w: 20, h: 4, solid: true, light: { dx: 13, dy: -12, r: 22, color: '#ffd98a', i: 0.8 } },

  // ------------------------------------------------------------ muebles (montaje)
  // Salón
  { id: 'rug', group: 'furniture', layer: 'floor', art: F.rug, x: 88, y: 250, w: 46, h: 46, room: 'salon' },
  { id: 'tvUnit', group: 'furniture', art: F.tvUnit, x: 88, y: 226, w: 52, h: 12, solid: true, room: 'salon' },
  { id: 'tv', group: 'furniture', art: F.tvFrame, x: 96, y: 228, w: 36, h: 2, sortY: 238.5, room: 'salon', light: { dx: 18, dy: -18, r: 34, color: '#9ec8ff', i: 0.7 } },
  { id: 'sofaSeat', group: 'furniture', art: F.sofaSeat, x: 84, y: 301, w: 56, h: 27, sortY: 301.5, room: 'salon' },
  { id: 'sofa', group: 'furniture', art: F.sofa, x: 84, y: 301, w: 56, h: 27, solid: true, room: 'salon' },
  { id: 'coffeeTable', group: 'furniture', art: F.coffeeTable, x: 96, y: 262, w: 26, h: 26, solid: true, col: { x: 97, y: 265, w: 24, h: 21 }, room: 'salon' },
  { id: 'laptop', group: 'furniture', art: F.laptop, x: 102, y: 274, w: 14, h: 2, sortY: 288.5, room: 'salon', light: { dx: 7, dy: -9, r: 16, color: '#ffe6e6', i: 0.5 } },
  { id: 'floorLamp', group: 'furniture', art: F.floorLamp, x: 80, y: 232, w: 6, h: 4, solid: true, room: 'salon', light: { dx: 3, dy: -32, r: 58, color: '#ffcf8a', i: 1 } },
  { id: 'plantSalon', group: 'furniture', art: () => F.plantBig(0), x: 80, y: 274, w: 8, h: 6, solid: true, room: 'salon' },
  { id: 'desk', group: 'furniture', art: F.desk, x: 85, y: 352, w: 46, h: 16, solid: true, room: 'salon', light: { dx: 23, dy: -12, r: 30, color: '#8fb4ff', i: 0.6 } },
  { id: 'deskChair', group: 'furniture', art: F.deskChair, x: 101, y: 344, w: 13, h: 8, solid: true, col: { x: 102, y: 346, w: 11, h: 5 }, room: 'salon' },
  // Cocina / comedor: media isla con banquetas (sustituye a la mesa del plano)
  { id: 'island', group: 'furniture', art: F.island, x: 152, y: 228, w: 16, h: 44, solid: true, room: 'cocina' },
  { id: 'stoolW1', group: 'furniture', art: F.stool, x: 142, y: 236, w: 8, h: 6, solid: true, room: 'cocina' },
  { id: 'stoolW2', group: 'furniture', art: F.stool, x: 142, y: 256, w: 8, h: 6, solid: true, room: 'cocina' },
  { id: 'stoolE1', group: 'furniture', art: F.stool, x: 170, y: 236, w: 8, h: 6, solid: true, room: 'cocina' },
  { id: 'stoolE2', group: 'furniture', art: F.stool, x: 170, y: 256, w: 8, h: 6, solid: true, room: 'cocina' },
  { id: 'riceCooker', group: 'furniture', art: F.riceCooker, x: 215, y: 263, w: 10, h: 2, sortY: 226.2, room: 'cocina' },
  { id: 'coffeeMachine', group: 'furniture', art: F.coffeeMachine, x: 220, y: 258, w: 7, h: 2, sortY: 226.3, spriteY: -10, room: 'cocina' },
  { id: 'doormat', group: 'furniture', layer: 'floor', art: () => F.doormat('heart'), x: 210, y: 350, w: 18, h: 12, room: 'cocina' },
  { id: 'clock', group: 'furniture', layer: 'wall', art: F.wallClockFace, x: 215, y: 188, w: 11, h: 11, room: 'cocina' },
  // Terraza
  { id: 'lounger1', group: 'furniture', art: F.lounger, x: 104, y: 92, w: 15, h: 40, solid: true, room: 'terraza' },
  { id: 'lounger2', group: 'furniture', art: F.lounger, x: 126, y: 92, w: 15, h: 40, solid: true, room: 'terraza' },
  { id: 'sideTable', group: 'furniture', art: F.sideTable, x: 146, y: 104, w: 10, h: 9, solid: true, room: 'terraza' },
  { id: 'bbq', group: 'furniture', art: F.bbq, x: 236, y: 70, w: 16, h: 12, solid: true, room: 'terraza' },
  { id: 'palm', group: 'furniture', art: F.palmPot, x: 248, y: 160, w: 12, h: 8, solid: true, room: 'terraza' },
  { id: 'plantTerr', group: 'furniture', art: () => F.plantBig(1), x: 92, y: 164, w: 8, h: 6, solid: true, room: 'terraza' },
  { id: 'lights', group: 'furniture', layer: 'over', art: F.stringLights, x: 82, y: 33, w: 184, h: 12, room: 'terraza' },
  // Balcón
  { id: 'bistroTable', group: 'furniture', art: F.bistroTable, x: 42, y: 286, w: 12, h: 8, solid: true, room: 'balcon' },
  { id: 'bistroChair1', group: 'furniture', art: () => F.bistroChair(false), x: 32, y: 287, w: 8, h: 6, solid: true, room: 'balcon' },
  { id: 'bistroChair2', group: 'furniture', art: () => F.bistroChair(true), x: 57, y: 287, w: 8, h: 6, solid: true, room: 'balcon' },
  { id: 'plantBalcon', group: 'furniture', art: F.plantSmall, x: 30, y: 232, w: 7, h: 5, solid: true, room: 'balcon' },
  // Dormitorio, como en el plano: cabecero contra la pared sur con una mesilla a cada
  // lado y los pies hacia el armario. Lado oeste = Helen · lado este = Pablo.
  { id: 'bedRug', group: 'furniture', layer: 'floor', art: F.bedroomRug, x: 104, y: 436, w: 42, h: 22, room: 'dormitorio' },
  { id: 'bed', group: 'furniture', art: F.bed, x: 100, y: 461, w: 49, h: 58, solid: true, col: { x: 100, y: 461, w: 49, h: 61 }, room: 'dormitorio' },
  { id: 'duvet', group: 'furniture', art: F.bedDuvet, x: 100, y: 461, w: 49, h: 58, sortY: 519.6, room: 'dormitorio' },
  { id: 'bedHead', group: 'furniture', art: F.bedHeadboard, x: 100, y: 519, w: 49, h: 3, sortY: 522.2, room: 'dormitorio' },
  { id: 'nightHelen', group: 'furniture', art: () => F.nightstand(true), x: 87, y: 510, w: 13, h: 12, solid: true, sortY: 522.4, room: 'dormitorio', light: { dx: 4, dy: -18, r: 26, color: '#ffcf8a', i: 0.8 } },
  { id: 'nightPablo', group: 'furniture', art: () => F.nightstand(false), x: 149, y: 510, w: 13, h: 12, solid: true, sortY: 522.4, room: 'dormitorio', light: { dx: 4, dy: -18, r: 26, color: '#ffcf8a', i: 0.8 } },
  // Baño
  { id: 'bathMat', group: 'furniture', layer: 'floor', art: F.bathMat, x: 178, y: 482, w: 16, h: 10, room: 'bano' },

  // ------------------------------------------------------------ cajas de mudanza (prólogo)
  { id: 'box1', group: 'boxes', art: () => F.box(2), x: 100, y: 280, w: 14, h: 10, solid: true, label: 'ROPA DE HELEN (caja 3 de 7)' },
  { id: 'box2', group: 'boxes', art: () => F.box(0), x: 118, y: 290, w: 14, h: 10, solid: true, label: 'ROPA DE HELEN (caja 6 de 7)' },
  { id: 'box3', group: 'boxes', art: () => F.box(1), x: 150, y: 300, w: 14, h: 10, solid: true, label: 'FRIKADAS DE PABLO · ¡FRÁGIL!' },
  { id: 'box4', group: 'boxes', art: () => F.box(0), x: 190, y: 252, w: 14, h: 10, solid: true, label: 'COCINA · ollas (para los frijoles)' },
  { id: 'box5', group: 'boxes', art: () => F.box(2), x: 96, y: 336, w: 14, h: 10, solid: true, label: 'LIBROS Y APUNTES DE COMPLIANCE' },
  { id: 'box6', group: 'boxes', art: () => F.box(0), x: 100, y: 470, w: 14, h: 10, solid: true, label: 'ROPA DE PABLO (caja 1 de 1)' },
  { id: 'box7', group: 'boxes', art: () => F.box(1), x: 120, y: 494, w: 14, h: 10, solid: true, label: 'PENDIENTES Y COLLARES (¿alguno con pareja?)' },
  { id: 'box8', group: 'boxes', art: () => F.box(0), x: 140, y: 120, w: 14, h: 10, solid: true, label: 'TERRAZA · cojines y una guirnalda de luces' },
];

// Orden del montaje en "avance rápido": la cámara recorre las estancias
export const MONTAGE = [
  { room: 'salon', cx: 118, cy: 290, items: ['rug', 'tvUnit', 'tv', 'sofaSeat', 'sofa', 'coffeeTable', 'laptop', 'floorLamp', 'plantSalon', 'desk', 'deskChair'], boxes: ['box1', 'box2', 'box3', 'box5'],
    helen: { x: 150, y: 286, dir: 'left' }, pablo: { x: 118, y: 340, dir: 'up' } },
  { room: 'cocina', cx: 186, cy: 270, items: ['island', 'stoolW1', 'stoolW2', 'stoolE1', 'stoolE2', 'riceCooker', 'coffeeMachine', 'clock', 'doormat'], boxes: ['box4'],
    helen: { x: 196, y: 262, dir: 'right' }, pablo: { x: 132, y: 248, dir: 'right' } },
  { room: 'terraza', cx: 170, cy: 120, items: ['lounger1', 'lounger2', 'sideTable', 'bbq', 'palm', 'plantTerr', 'lights'], boxes: ['box8'],
    helen: { x: 160, y: 140, dir: 'left' }, pablo: { x: 226, y: 96, dir: 'right' } },
  { room: 'balcon', cx: 70, cy: 270, items: ['bistroTable', 'bistroChair1', 'bistroChair2', 'plantBalcon'], boxes: [],
    helen: { x: 48, y: 272, dir: 'down' }, pablo: { x: 96, y: 256, dir: 'left' } },
  { room: 'dormitorio', cx: 124, cy: 478, items: ['bedRug', 'bed', 'duvet', 'bedHead', 'nightHelen', 'nightPablo', 'bathMat'], boxes: ['box6', 'box7'],
    helen: { x: 90, y: 470, dir: 'right' }, pablo: { x: 158, y: 470, dir: 'left' } },
];
