// Controles táctiles (GDD 4.2): joystick y botón A siempre visibles en pantallas
// táctiles, en todas las escenas, y en el lado que elija cada jugador (Ajustes).
import { Font } from '../core/font.js';

export function drawTouchControls(ctx, input, time, opt = {}) {
  if (!input.touchMode) return;
  const st = input.stick;
  const dim = opt.dim ? 0.55 : 1;
  ctx.globalAlpha = dim;
  if (st.active) {
    ring(ctx, st.bx, st.by, st.radius, 'rgba(255,255,255,0.32)', 'rgba(31,24,40,0.28)');
    ring(ctx, st.kx, st.ky, 9, 'rgba(255,255,255,0.8)', 'rgba(246,196,83,0.55)');
  } else {
    ring(ctx, st.homeX, st.homeY, st.radius, 'rgba(255,255,255,0.22)', 'rgba(31,24,40,0.2)');
    ring(ctx, st.homeX, st.homeY, 8, 'rgba(255,255,255,0.35)', 'rgba(255,255,255,0.12)');
  }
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
