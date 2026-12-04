// Controles táctiles (GDD 4.2): cruceta de 8 direcciones y botón A siempre visibles en pantallas
// táctiles, en todas las escenas, y en el lado que elija cada jugador (Ajustes).
import { Font } from '../core/font.js';

export function drawTouchControls(ctx, input, time, opt = {}) {
  if (!input.touchMode) return;
  // cruceta de 8 direcciones (las diagonales encienden dos brazos)
  const st = input.stick;
  const pad = input.padDirs ? input.padDirs() : null;
  const on = new Set(pad ? pad.dirs : []);
  drawDpad(ctx, st.homeX, st.homeY, st.radius, on);
  const a = input.aButton;
  const pulse = opt.pulse ? 1 + Math.round((Math.sin(time * 6) + 1) * 1.2) : 0;
  if (pulse) ring(ctx, a.x, a.y, a.r + 1 + pulse, 'rgba(246,196,83,0.6)', null);
  ring(ctx, a.x, a.y, a.r, a.down ? 'rgba(246,196,83,0.95)' : 'rgba(255,255,255,0.7)', a.down ? 'rgba(246,196,83,0.55)' : 'rgba(31,24,40,0.45)');
  Font.draw(ctx, 'A', a.x - 1, a.y - 5, '#ffffff', { align: 'center' });
  ctx.globalAlpha = 1;
}

export function ring(ctx, cx, cy, r, stroke, fill) {
  cx = Math.round(cx); cy = Math.round(cy);
  if (fill) {
    ctx.fillStyle = fill;
    for (let y = -r; y <= r; y++) {
      const w = Math.floor(Math.sqrt(r * r - y * y));
      ctx.fillRect(cx - w, cy + y, w * 2 + 1, 1);
    }
  }
  if (stroke) {
    ctx.fillStyle = stroke;
    let x = r, y = 0, err = 1 - r;
    const p = (a, b) => ctx.fillRect(cx + a, cy + b, 1, 1);
    while (x >= y) {
      p(x, y); p(y, x); p(-y, x); p(-x, y); p(-x, -y); p(-y, -x); p(y, -x); p(x, -y);
      y++;
      if (err < 0) err += 2 * y + 1; else { x--; err += 2 * (y - x) + 1; }
    }
  }
}

/** Cruceta pixel art centrada en (cx, cy). */
function drawDpad(ctx, cx, cy, r, on) {
  cx = Math.round(cx); cy = Math.round(cy);
  const t = 7;                    // medio ancho del brazo
  const edge = 'rgba(31,24,40,0.55)', base = 'rgba(255,255,255,0.22)', lit = 'rgba(246,196,83,0.75)';
  // sombra y contorno
  ctx.fillStyle = edge;
  ctx.fillRect(cx - t - 1, cy - r - 1, t * 2 + 2, r * 2 + 2);
  ctx.fillRect(cx - r - 1, cy - t - 1, r * 2 + 2, t * 2 + 2);
  ctx.fillStyle = base;
  ctx.fillRect(cx - t, cy - r, t * 2, r * 2);
  ctx.fillRect(cx - r, cy - t, r * 2, t * 2);
  // brazos pulsados
  ctx.fillStyle = lit;
  if (on.has('up')) ctx.fillRect(cx - t, cy - r, t * 2, r - t);
  if (on.has('down')) ctx.fillRect(cx - t, cy + t, t * 2, r - t);
  if (on.has('left')) ctx.fillRect(cx - r, cy - t, r - t, t * 2);
  if (on.has('right')) ctx.fillRect(cx + t, cy - t, r - t, t * 2);
  // flechitas
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  // flechas que apuntan hacia fuera: punta en (x, y), se ensanchan hacia el centro
  for (let i = 0; i < 3; i++) {
    const w = i * 2 + 1;
    ctx.fillRect(cx - i, cy - r + 3 + i, w, 1);          // arriba
    ctx.fillRect(cx - i, cy + r - 4 - i, w, 1);          // abajo
    ctx.fillRect(cx - r + 3 + i, cy - i, 1, w);          // izquierda
    ctx.fillRect(cx + r - 4 - i, cy - i, 1, w);          // derecha
  }
  // centro
  ctx.fillStyle = 'rgba(31,24,40,0.35)';
  ctx.fillRect(cx - 3, cy - 3, 6, 6);
}
