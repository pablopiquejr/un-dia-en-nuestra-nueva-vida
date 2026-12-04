// Fuente pixel propia (proporcional, ~5x7) con tildes, ñ, ¿ y ¡.
// Caja de línea de 10 filas: fila 0 = tilde de mayúsculas, filas 1-7 = altura
// de mayúsculas, 3-7 = minúsculas, 8-9 = descendentes.
// Marcado: *texto* se dibuja resaltado (color hl).

const G = {
  A: [1, '.##.', '#..#', '#..#', '####', '#..#', '#..#', '#..#'],
  B: [1, '###.', '#..#', '#..#', '###.', '#..#', '#..#', '###.'],
  C: [1, '.##.', '#..#', '#...', '#...', '#...', '#..#', '.##.'],
  D: [1, '###.', '#..#', '#..#', '#..#', '#..#', '#..#', '###.'],
  E: [1, '####', '#...', '#...', '###.', '#...', '#...', '####'],
  F: [1, '####', '#...', '#...', '###.', '#...', '#...', '#...'],
  G: [1, '.##.', '#..#', '#...', '#.##', '#..#', '#..#', '.###'],
  H: [1, '#..#', '#..#', '#..#', '####', '#..#', '#..#', '#..#'],
  I: [1, '###', '.#.', '.#.', '.#.', '.#.', '.#.', '###'],
  J: [1, '..##', '...#', '...#', '...#', '#..#', '#..#', '.##.'],
  K: [1, '#..#', '#..#', '#.#.', '##..', '#.#.', '#..#', '#..#'],
  L: [1, '#...', '#...', '#...', '#...', '#...', '#...', '####'],
  M: [1, '#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  N: [1, '#..#', '##.#', '##.#', '#.##', '#.##', '#..#', '#..#'],
  O: [1, '.##.', '#..#', '#..#', '#..#', '#..#', '#..#', '.##.'],
  P: [1, '###.', '#..#', '#..#', '###.', '#...', '#...', '#...'],
  Q: [1, '.##..', '#..#.', '#..#.', '#..#.', '#.##.', '#..#.', '.##.#'],
  R: [1, '###.', '#..#', '#..#', '###.', '#.#.', '#..#', '#..#'],
  S: [1, '.###', '#...', '#...', '.##.', '...#', '...#', '###.'],
  T: [1, '#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: [1, '#..#', '#..#', '#..#', '#..#', '#..#', '#..#', '.##.'],
  V: [1, '#...#', '#...#', '#...#', '.#.#.', '.#.#.', '.#.#.', '..#..'],
  W: [1, '#...#', '#...#', '#...#', '#.#.#', '#.#.#', '##.##', '#...#'],
  X: [1, '#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  Y: [1, '#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  Z: [1, '####', '...#', '..#.', '.#..', '#...', '#...', '####'],

  a: [3, '.##.', '...#', '.###', '#..#', '.###'],
  b: [1, '#...', '#...', '###.', '#..#', '#..#', '#..#', '###.'],
  c: [3, '.##.', '#..#', '#...', '#..#', '.##.'],
  d: [1, '...#', '...#', '.###', '#..#', '#..#', '#..#', '.###'],
  e: [3, '.##.', '#..#', '####', '#...', '.###'],
  f: [1, '.##', '#..', '###', '#..', '#..', '#..', '#..'],
  g: [3, '.###', '#..#', '#..#', '#..#', '.###', '...#', '.##.'],
  h: [1, '#...', '#...', '###.', '#..#', '#..#', '#..#', '#..#'],
  i: [1, '#', '.', '#', '#', '#', '#', '#'],
  j: [1, '.#', '..', '.#', '.#', '.#', '.#', '.#', '.#', '#.'],
  k: [1, '#...', '#...', '#..#', '#.#.', '##..', '#.#.', '#..#'],
  l: [1, '#.', '#.', '#.', '#.', '#.', '#.', '.#'],
  m: [3, '####.', '#.#.#', '#.#.#', '#.#.#', '#.#.#'],
  n: [3, '###.', '#..#', '#..#', '#..#', '#..#'],
  o: [3, '.##.', '#..#', '#..#', '#..#', '.##.'],
  p: [3, '###.', '#..#', '#..#', '#..#', '###.', '#...', '#...'],
  q: [3, '.###', '#..#', '#..#', '#..#', '.###', '...#', '...#'],
  r: [3, '#.##', '##..', '#...', '#...', '#...'],
  s: [3, '.###', '#...', '.##.', '...#', '###.'],
  t: [2, '.#.', '###', '.#.', '.#.', '.#.', '..#'],
  u: [3, '#..#', '#..#', '#..#', '#..#', '.###'],
  v: [3, '#...#', '#...#', '.#.#.', '.#.#.', '..#..'],
  w: [3, '#...#', '#...#', '#.#.#', '#.#.#', '.#.#.'],
  x: [3, '#..#', '#..#', '.##.', '#..#', '#..#'],
  y: [3, '#..#', '#..#', '#..#', '#..#', '.###', '...#', '.##.'],
  z: [3, '####', '..#.', '.#..', '#...', '####'],

  0: [1, '.##.', '#..#', '#..#', '#..#', '#..#', '#..#', '.##.'],
  1: [1, '.#.', '##.', '.#.', '.#.', '.#.', '.#.', '###'],
  2: [1, '.##.', '#..#', '...#', '..#.', '.#..', '#...', '####'],
  3: [1, '###.', '...#', '...#', '.##.', '...#', '...#', '###.'],
  4: [1, '#..#', '#..#', '#..#', '####', '...#', '...#', '...#'],
  5: [1, '####', '#...', '###.', '...#', '...#', '#..#', '.##.'],
  6: [1, '.##.', '#...', '#...', '###.', '#..#', '#..#', '.##.'],
  7: [1, '####', '...#', '..#.', '..#.', '.#..', '.#..', '.#..'],
  8: [1, '.##.', '#..#', '#..#', '.##.', '#..#', '#..#', '.##.'],
  9: [1, '.##.', '#..#', '#..#', '.###', '...#', '...#', '.##.'],

  '.': [7, '#'],
  ',': [7, '#', '#'],
  ':': [4, '#', '.', '.', '#'],
  ';': [4, '.#', '..', '..', '.#', '#.'],
  '!': [1, '#', '#', '#', '#', '#', '.', '#'],
  '¡': [3, '#', '.', '#', '#', '#', '#', '#'],
  '?': [1, '.##.', '#..#', '...#', '..#.', '.#..', '....', '.#..'],
  '¿': [3, '..#.', '....', '..#.', '.#..', '#...', '#..#', '.##.'],
  "'": [1, '#', '#'],
  '"': [1, '#.#', '#.#'],
  '-': [5, '###'],
  '—': [5, '#####'],
  '–': [5, '####'],
  '«': [3, '.#.#', '#.#.', '.#.#'],
  '»': [3, '#.#.', '.#.#', '#.#.'],
  '“': [1, '#.#', '#.#'],
  '”': [1, '#.#', '#.#'],
  '‘': [1, '#', '#'],
  '’': [1, '#', '#'],
  '&': [1, '.##..', '#..#.', '#.#..', '.#...', '#.#.#', '#..#.', '.##.#'],
  '#': [2, '.#.#.', '#####', '.#.#.', '#####', '.#.#.'],
  '+': [4, '.#.', '###', '.#.'],
  '(': [1, '.#', '#.', '#.', '#.', '#.', '#.', '.#'],
  ')': [1, '#.', '.#', '.#', '.#', '.#', '.#', '#.'],
  '[': [1, '##', '#.', '#.', '#.', '#.', '#.', '##'],
  ']': [1, '##', '.#', '.#', '.#', '.#', '.#', '##'],
  '/': [1, '..#', '..#', '.#.', '.#.', '.#.', '#..', '#..'],
  '*': [2, '#.#', '.#.', '#.#'],
  '=': [4, '###', '...', '###'],
  '_': [8, '####'],
  '%': [1, '##..#', '##..#', '...#.', '..#..', '.#...', '#..##', '#..##'],
  '…': [7, '#.#.#'],
  '·': [4, '#'],
  'º': [1, '.#.', '#.#', '.#.', '...', '###'],
  'ª': [1, '.##', '#.#', '.##', '...', '###'],
  '<': [2, '..#', '.#.', '#..', '.#.', '..#'],
  '>': [2, '#..', '.#.', '..#', '.#.', '#..'],
  '♥': [2, '.#.#.', '#####', '#####', '.###.', '..#..'],
  '★': [1, '..#..', '..#..', '#####', '.###.', '.#.#.', '#...#'],
  '♪': [1, '.#..', '.##.', '.#.#', '.#..', '##..', '##..'],
  '▶': [2, '#..', '##.', '###', '##.', '#..'],
  '◀': [2, '..#', '.##', '###', '.##', '..#'],
  '▼': [4, '#####', '.###.', '..#..'],
  '▲': [4, '..#..', '.###.', '#####'],
  '→': [3, '...#.', '#####', '...#.'],
  '⋮': [1, '#', '.', '.', '#', '.', '.', '#'],
  '←': [3, '.#...', '#####', '.#...'],
  '↑': [1, '..#..', '.###.', '#.#.#', '..#..', '..#..', '..#..', '..#..'],
  '↓': [1, '..#..', '..#..', '..#..', '..#..', '#.#.#', '.###.', '..#..'],
};

// Tildes generadas a partir de la letra base.
const ACCENTED = {
  á: ['a', 'acute'], é: ['e', 'acute'], í: ['i', 'acutei'], ó: ['o', 'acute'], ú: ['u', 'acute'],
  ü: ['u', 'dier'], ñ: ['n', 'tilde'],
  Á: ['A', 'capacute'], É: ['E', 'capacute'], Í: ['I', 'capacute'], Ó: ['O', 'capacute'], Ú: ['U', 'capacute'],
  Ñ: ['N', 'captilde'], Ü: ['U', 'capdier'],
};

const glyphs = new Map(); // char -> {w, px: [[x,y],...]}

function build(char, def) {
  const top = def[0];
  const rows = def.slice(1);
  const w = rows[0].length;
  const px = [];
  rows.forEach((row, ry) => {
    if (row.length !== w) console.warn(`[font] glifo "${char}" fila ${ry} con ancho distinto`);
    for (let x = 0; x < row.length; x++) if (row[x] === '#') px.push([x, top + ry]);
  });
  return { w, px };
}

for (const ch of Object.keys(G)) glyphs.set(ch, build(ch, G[ch]));

for (const [ch, [base, kind]] of Object.entries(ACCENTED)) {
  const b = glyphs.get(base);
  let w = b.w;
  let px = b.px.map((p) => [...p]);
  switch (kind) {
    case 'acute': px.push([w - 1, 0], [w - 2, 1]); break;
    case 'acutei': w = 2; px = px.filter((p) => p[1] !== 1); px.push([1, 0], [0, 1]); break;
    case 'dier': px.push([0, 1], [w - 1, 1]); break;
    case 'tilde': px.push([1, 0], [3, 0], [0, 1], [2, 1]); break;
    case 'capacute': px.push([Math.floor(w / 2), 0]); break;
    case 'captilde': for (let x = 0; x < w; x++) px.push([x, 0]); break;
    case 'capdier': px.push([0, 0], [w - 1, 0]); break;
    default: break;
  }
  glyphs.set(ch, { w, px });
}

const SPACE = 2;
const HEIGHT = 10;
let atlasLayout = null; // char -> x en el atlas
let atlasWidth = 0;
const atlases = new Map(); // color -> canvas

function layoutAtlas() {
  atlasLayout = new Map();
  let x = 0;
  for (const [ch, g] of glyphs) { atlasLayout.set(ch, x); x += g.w + 1; }
  atlasWidth = x;
}

function atlasFor(color) {
  let c = atlases.get(color);
  if (c) return c;
  if (!atlasLayout) layoutAtlas();
  c = document.createElement('canvas');
  c.width = atlasWidth;
  c.height = HEIGHT;
  const ctx = c.getContext('2d');
  ctx.fillStyle = color;
  for (const [ch, g] of glyphs) {
    const ox = atlasLayout.get(ch);
    for (const [x, y] of g.px) ctx.fillRect(ox + x, y, 1, 1);
  }
  atlases.set(color, c);
  return c;
}

function keyOf(ch) {
  if (glyphs.has(ch)) return ch;
  const base = ch.normalize('NFD')[0];
  return glyphs.has(base) ? base : '?';
}
function glyphOf(ch) { return glyphs.get(keyOf(ch)); }

export const Font = {
  HEIGHT,
  LINE: 11,

  /** Ancho en píxeles de una línea (ignora el marcado *). */
  measure(text, scale = 1) {
    let w = 0;
    let n = 0;
    for (const ch of text) {
      if (ch === '*') continue;
      if (n++) w += 1;
      w += ch === ' ' ? SPACE - 1 : glyphOf(ch).w;
    }
    return w * scale;
  },

  /** Número de caracteres visibles (sin *). */
  visibleLength(text) {
    let n = 0;
    for (const ch of text) if (ch !== '*') n++;
    return n;
  },

  /**
   * Dibuja texto. y = parte superior de la caja de línea.
   * opts: scale, align ('left'|'center'|'right'), shadow (color), hl (color resaltado), limit (nº de caracteres)
   */
  draw(ctx, text, x, y, color, opts = {}) {
    const scale = opts.scale || 1;
    const hl = opts.hl || '#f6c453';
    const limit = opts.limit == null ? Infinity : opts.limit;
    let cx = Math.round(x);
    if (opts.align === 'center') cx = Math.round(x - this.measure(text, scale) / 2);
    else if (opts.align === 'right') cx = Math.round(x - this.measure(text, scale));
    const cy = Math.round(y);
    if (opts.shadow) {
      this.draw(ctx, text, cx, cy + 1, opts.shadow, { scale, limit, hl: opts.shadow });
      if (scale > 1) this.draw(ctx, text, cx + 1, cy + 1, opts.shadow, { scale, limit, hl: opts.shadow });
    }
    let on = false;
    let drawn = 0;
    let first = true;
    for (const ch of text) {
      if (ch === '*') { on = !on; continue; }
      if (drawn >= limit) break;
      if (!first) cx += scale;
      first = false;
      drawn++;
      if (ch === ' ') { cx += (SPACE - 1) * scale; continue; }
      const key = keyOf(ch);
      const g = glyphs.get(key);
      const atlas = atlasFor(on ? hl : color);
      ctx.drawImage(atlas, atlasLayout.get(key), 0, g.w, HEIGHT, cx, cy, g.w * scale, HEIGHT * scale);
      cx += g.w * scale;
    }
    return cx;
  },

  /** Parte el texto en líneas que caben en maxWidth (respeta \n). */
  wrap(text, maxWidth, scale = 1) {
    const out = [];
    for (const para of String(text).split('\n')) {
      const words = para.split(' ');
      let line = '';
      for (const word of words) {
        const test = line ? line + ' ' + word : word;
        if (this.measure(test, scale) <= maxWidth || !line) line = test;
        else { out.push(line); line = word; }
      }
      out.push(line);
    }
    // Si una palabra resaltada se parte entre líneas, reabrimos el * en la siguiente.
    let open = false;
    return out.map((l) => {
      const fixed = (open ? '*' : '') + l;
      const stars = (l.match(/\*/g) || []).length;
      if (stars % 2 === 1) open = !open;
      return open ? fixed + '*' : fixed;
    });
  },
};
