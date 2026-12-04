// Geometría del piso, medida sobre el plano real.
//
// Escala: 1 metro = 32 px de juego (1 baldosa de 16 px = 0,5 m).
// Orientación: la misma que la foto del plano (terraza arriba, balcón a la
// izquierda, cocina lineal en la pared derecha, dormitorio abajo-izquierda y
// baño abajo-derecha).
//
// Vista 3/4: las paredes horizontales muestran su cara sur, así que se añade
// una "banda" de altura de pared debajo de cada una (40 px el muro de fachada,
// 36 px los tabiques) para no comerse la profundidad real de las estancias.
//
//   Superficies del plano → juego:
//   · Terraza 22,48 m²  → 189 × 119 px  (5,9 × 3,7 m)
//   · Balcón 3,02 m²    →  45 ×  81 px  (1,4 × 2,5 m, bruto)
//   · Salón-cocina      → 152 × 142 px  + distribuidor
//   · Dormitorio 10,10  →  90 × 114 px  (2,8 × 3,6 m)
//   · Baño 3,75 m²      →  49 ×  75 px  (1,5 × 2,3 m)

export const WORLD = { w: 312, h: 548 };

// Cotas principales (px de mundo)
export const L = {
  // Exterior / terraza
  railTop: 45,          // barandilla norte de la terraza (cara de cristal 45..59)
  terraceY0: 59,
  terraceY1: 178,
  terraceX0: 78,
  terraceX1: 266,
  // Muro de fachada (salón ↔ terraza)
  northWallTop: 178,    // canto del muro 178..186
  northFaceY0: 186,     // cara interior 186..226
  floorY0: 226,         // empieza el suelo del salón
  // Fachada oeste y este
  westWallX0: 72, westWallX1: 78,
  eastWallX0: 230, eastWallX1: 236,
  // Tabique salón ↔ dormitorio
  partTop: 368,         // canto 368..372
  partFaceY0: 372,      // cara 372..408
  bedFloorY0: 408,
  southY: 522,          // muro sur 522..528
  // Tabique dormitorio ↔ distribuidor/baño
  bedEastX0: 168, bedEastX1: 171,
  // Baño
  hallClosetY0: 386,    // armarios del distribuidor 386..406
  bathTop: 406,         // canto 406..410
  bathFaceY0: 410,      // cara 410..447
  bathFloorY0: 447,
  bathX0: 171, bathX1: 220,  // + patinillo de instalaciones 220..230
  // Balcón
  balX0: 27, balX1: 72, balY0: 226, balY1: 307,
};

// Puertas y huecos (siempre son rectángulos transitables)
export const DOORS = {
  terraza:  { x: 180, y: 178, w: 28, h: 48 },   // salida a la terraza (muro norte)
  balcon:   { x: 72,  y: 243, w: 6,  h: 23 },   // puerta del balcón (pared oeste)
  entrada:  { x: 230, y: 345, w: 6,  h: 26 },   // puerta del piso (pared este)
  dormitorio: { x: 136, y: 368, w: 28, h: 40 }, // hueco en el tabique (corredera)
  bano:     { x: 168, y: 454, w: 3,  h: 26 },   // corredera dormitorio → baño
};

// Estancias (para disparadores, nombres y depuración)
export const ROOMS = [
  { id: 'terraza', name: 'Terraza', x: 78, y: 59, w: 188, h: 119 },
  { id: 'balcon', name: 'Balcón', x: 27, y: 226, w: 45, h: 81 },
  { id: 'cocina', name: 'Cocina', x: 140, y: 226, w: 90, h: 82 },
  { id: 'salon', name: 'Salón', x: 78, y: 226, w: 152, h: 142 },
  { id: 'entrada', name: 'Entrada', x: 168, y: 329, w: 62, h: 57 },
  { id: 'dormitorio', name: 'Dormitorio', x: 78, y: 408, w: 90, h: 114 },
  { id: 'bano', name: 'Baño', x: 171, y: 447, w: 49, h: 75 },
  { id: 'rellano', name: 'Rellano', x: 236, y: 330, w: 60, h: 64 },
];

export function roomAt(x, y) {
  for (const r of ROOMS) if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return r;
  return null;
}

// Colisiones estructurales (muros, barandillas, pilares, cocina fija…)
export const WALLS = [
  // Terraza: barandilla norte, jardinera oeste, barandilla este
  { x: 60, y: 30, w: 220, h: 29 },
  { x: 60, y: 45, w: 26, h: 141 },
  { x: 266, y: 45, w: 20, h: 141 },
  // Muro de fachada norte (con hueco de la puerta de la terraza x 180..208)
  { x: 20, y: 178, w: 160, h: 50 },
  { x: 208, y: 178, w: 78, h: 50 },
  // Balcón: barandilla oeste y muro sur
  { x: 10, y: 226, w: 17, h: 100 },
  { x: 10, y: 307, w: 62, h: 22 },
  // Pared oeste (hueco de la puerta del balcón y 243..266)
  { x: 72, y: 226, w: 6, h: 17 },
  { x: 72, y: 266, w: 6, h: 270 },
  { x: 70, y: 302, w: 13, h: 21 },          // pilar junto al sofá
  // Pared este (hueco de la entrada y 345..371)
  { x: 230, y: 226, w: 6, h: 119 },
  { x: 230, y: 371, w: 6, h: 165 },
  // Tabique salón/dormitorio + cara (hueco x 136..164)
  { x: 78, y: 368, w: 58, h: 40 },
  { x: 164, y: 368, w: 7, h: 40 },
  // Tabique dormitorio/baño (hueco de la corredera y 454..480)
  { x: 168, y: 368, w: 3, h: 86 },
  { x: 168, y: 480, w: 3, h: 56 },
  // Armarios del distribuidor + muro y cara del baño
  { x: 171, y: 386, w: 59, h: 61 },
  // Patinillo de instalaciones del baño
  { x: 220, y: 447, w: 10, h: 80 },
  // Muro sur
  { x: 60, y: 522, w: 180, h: 20 },
  // Cocina fija: encimera lineal, bloque de nevera/armario y pilar
  { x: 210, y: 226, w: 20, h: 82 },
  { x: 180, y: 308, w: 50, h: 21 },
  { x: 168, y: 305, w: 14, h: 18 },
  // Rellano (zona común)
  { x: 236, y: 280, w: 70, h: 50 },
  { x: 296, y: 320, w: 16, h: 90 },
  { x: 236, y: 394, w: 76, h: 20 },
];

// Puerta del piso cerrada (se añade a las colisiones cuando está cerrada)
export const ENTRANCE_DOOR_COLLIDER = { x: 230, y: 345, w: 6, h: 26 };

// Puntos de aparición útiles
export const SPOTS = {
  landingHelen: { x: 262, y: 362 },
  landingPablo: { x: 278, y: 372 },
  insideHelen: { x: 206, y: 360 },
  insidePablo: { x: 218, y: 368 },
  // Cama (cabecero al sur): centro de la cabeza sobre cada almohada
  bedHelen: { x: 112, y: 503 },      // almohada oeste (Helen)
  bedPablo: { x: 137, y: 503 },      // almohada este (Pablo)
  floorByBed: { x: 158, y: 494 },    // donde acaba Pablo tras caerse por el lado este
  wakeHelen: { x: 124, y: 452 },     // a los pies de la cama
  wakePablo: { x: 158, y: 478 },     // pasillo entre la cama y el baño
  bedCamera: { x: 124, y: 482 },
  kitchen: { x: 196, y: 262 },
  kitchenPablo: { x: 198, y: 292 },
  sofaHelen: { x: 102, y: 316 },
  sofaPablo: { x: 122, y: 316 },
  deskChair: { x: 107, y: 350 },
  balconyHelen: { x: 50, y: 285 },
  terraceHelen: { x: 160, y: 150 },
};
