// Herramientas de dibujo pixel art sobre canvas (todo en coordenadas enteras).

export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

/** Rectángulo relleno. */
export function R(ctx, x, y, w, h, color) {
  if (w <= 0 || h <= 0) return;
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
/** Un píxel. */
export function P(ctx, x, y, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
}
export const H = (ctx, x, y, w, c) => R(ctx, x, y, w, 1, c);
export const V = (ctx, x, y, h, c) => R(ctx, x, y, 1, h, c);

/** Rectángulo con borde de 1 px. */
export function box(ctx, x, y, w, h, fill, line) {
  R(ctx, x, y, w, h, line);
  R(ctx, x + 1, y + 1, w - 2, h - 2, fill);
}
/** Rectángulo con esquinas recortadas (aspecto redondeado). */
export function rbox(ctx, x, y, w, h, fill, line) {
  if (line) {
    R(ctx, x + 1, y, w - 2, h, line);
    R(ctx, x, y + 1, w, h - 2, line);
    R(ctx, x + 1, y + 1, w - 2, h - 2, fill);
  } else {
    R(ctx, x + 1, y, w - 2, h, fill);
    R(ctx, x, y + 1, w, h - 2, fill);
  }
}

/** Círculo relleno pixelado (centro en coordenadas de píxel). */
export function disc(ctx, cx, cy, r, color) {
  ctx.fillStyle = color;
  for (let y = -r; y <= r; y++) {
    const w = Math.floor(Math.sqrt(r * r - y * y) + 0.5);
    ctx.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2 + 1, 1);
  }
}
/** Elipse rellena pixelada. */
export function oval(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  const rx = w / 2, ry = h / 2;
  const cx = x + rx, cy = y + ry;
  for (let j = 0; j < h; j++) {
    const dy = (j + 0.5 - ry) / ry;
    const half = rx * Math.sqrt(Math.max(0, 1 - dy * dy));
    const x0 = Math.round(cx - half), x1 = Math.round(cx + half);
    if (x1 > x0) ctx.fillRect(x0, y + j, x1 - x0, 1);
  }
}
/** Anillo (circunferencia) pixelado. */
export function ring(ctx, cx, cy, r, color) {
  ctx.fillStyle = color;
  let x = r, y = 0, err = 1 - r;
  const plot = (a, b) => ctx.fillRect(Math.round(cx + a), Math.round(cy + b), 1, 1);
  while (x >= y) {
    plot(x, y); plot(y, x); plot(-y, x); plot(-x, y);
    plot(-x, -y); plot(-y, -x); plot(y, -x); plot(x, -y);
    y++;
    if (err < 0) err += 2 * y + 1;
    else { x--; err += 2 * (y - x) + 1; }
  }
}
/** Línea de Bresenham. */
export function line(ctx, x0, y0, x1, y1, color) {
  ctx.fillStyle = color;
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (;;) {
    ctx.fillRect(x0, y0, 1, 1);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}
/** Tramado (dither) en damero. */
export function dither(ctx, x, y, w, h, color, phase = 0) {
  ctx.fillStyle = color;
  for (let j = 0; j < h; j++) {
    for (let i = (j + phase) & 1; i < w; i += 2) ctx.fillRect(x + i, y + j, 1, 1);
  }
}

/** Dibuja filas de caracteres con un mapa de colores ('.' = transparente). */
export function paint(ctx, rows, colors, ox = 0, oy = 0) {
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y];
    for (let x = 0; x < row.length; x++) {
      const c = colors[row[x]];
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(ox + x, oy + y, 1, 1);
    }
  }
}
export function fromRows(rows, colors) {
  const w = Math.max(...rows.map((r) => r.length));
  const [c, ctx] = makeCanvas(w, rows.length);
  paint(ctx, rows, colors);
  return c;
}

/** Añade un contorno de 1 px alrededor de la silueta (in situ). */
export function autoOutline(canvas, color, diagonal = false) {
  const ctx = canvas.getContext('2d');
  const { width: w, height: h } = canvas;
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0;
  const add = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (solid(x, y)) continue;
      if (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1) ||
        (diagonal && (solid(x - 1, y - 1) || solid(x + 1, y - 1) || solid(x - 1, y + 1) || solid(x + 1, y + 1)))) {
        add.push(x, y);
      }
    }
  }
  ctx.fillStyle = color;
  for (let i = 0; i < add.length; i += 2) ctx.fillRect(add[i], add[i + 1], 1, 1);
  return canvas;
}

export function flipH(src) {
  const [c, ctx] = makeCanvas(src.width, src.height);
  ctx.translate(src.width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(src, 0, 0);
  return c;
}

/** Rota 90º: dir = -1 antihorario, 1 horario. */
export function rotate90(src, dir = -1) {
  const [c, ctx] = makeCanvas(src.height, src.width);
  if (dir < 0) { ctx.translate(0, src.width); ctx.rotate(-Math.PI / 2); } else { ctx.translate(src.height, 0); ctx.rotate(Math.PI / 2); }
  ctx.drawImage(src, 0, 0);
  return c;
}

/** Rota 180º (personajes tumbados con la cabeza hacia la cámara). */
export function rotate180(src) {
  const [c, ctx] = makeCanvas(src.width, src.height);
  ctx.translate(src.width, src.height);
  ctx.rotate(Math.PI);
  ctx.drawImage(src, 0, 0);
  return c;
}

/** Copia un canvas aplicando un tinte multiplicado (para variantes de color). */
export function tinted(src, color, alpha = 0.5) {
  const [c, ctx] = makeCanvas(src.width, src.height);
  ctx.drawImage(src, 0, 0);
  ctx.globalCompositeOperation = 'source-atop';
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, c.width, c.height);
  return c;
}
