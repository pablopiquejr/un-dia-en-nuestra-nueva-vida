// Controles táctiles (GDD 4.2):
//  · Mientras se juega: joystick dinámico + botón A (en el lado que elija cada uno).
//  · En menús y elecciones: botones ▲ ▼ OK colocados junto al panel, sin tapar texto.
//    (En los diálogos normales no se muestra nada: basta con tocar para avanzar.)
import { Font } from '../core/font.js';
import { panel } from '../systems/dialogue.js';
import { PAL } from '../art/palette.js';

export function drawTouchControls(ctx, input, time, opt = {}) {
  if (!input.touchMode) return;
  if (input.controlsEnabled) {
    const st = input.stick;
    if (st.active) {
      ring(ctx, st.bx, st.by, st.radius, 'rgba(255,255,255,0.3)', 'rgba(31,24,40,0.25)');
      ring(ctx, st.kx, st.ky, 9, 'rgba(255,255,255,0.8)', 'rgba(246,196,83,0.55)');
    } else {
      ring(ctx, st.homeX, st.homeY, st.radius, 'rgba(255,255,255,0.16)', 'rgba(31,24,40,0.12)');
      ring(ctx, st.homeX, st.homeY, 8, 'rgba(255,255,255,0.25)', 'rgba(255,255,255,0.08)');
    }
    const a = input.aButton;
    const pulse = opt.pulse ? 1 + Math.round((Math.sin(time * 6) + 1) * 1.2) : 0;
    if (pulse) ring(ctx, a.x, a.y, a.r + 1 + pulse, 'rgba(246,196,83,0.6)', null);
    ring(ctx, a.x, a.y, a.r, a.down ? 'rgba(246,196,83,0.95)' : 'rgba(255,255,255,0.7)', a.down ? 'rgba(246,196,83,0.55)' : 'rgba(31,24,40,0.45)');
    Font.draw(ctx, 'A', a.x - 1, a.y - 5, '#ffffff', { align: 'center' });
  }
  drawNav(ctx, input);
}

const BW = 26, BH = 22, GAP = 4;

/**
 * Coloca los botones ▲ ▼ OK fuera del rectángulo que hay que dejar visible
 * (a un lado si cabe; si no, debajo o encima).
 */
export function placeNav(input, screen, rect) {
  if (!input.touchMode) { input.setNavButtons([]); return; }
  const s = screen;
  const L = s.safe.left + 2, Rr = s.w - s.safe.right - 2, T = s.safe.top + 2, B = s.h - s.safe.bottom - 2;
  const colH = BH * 3 + GAP * 2, rowW = BW * 3 + GAP * 2;
  const ids = ['nav_up', 'nav_down', 'nav_ok'];
  let pts;
  const cy = Math.max(T, Math.min(B - colH, Math.round(rect.y + rect.h / 2 - colH / 2)));
  if (Rr - (rect.x + rect.w) >= BW + 6) {
    const x = Math.min(Rr - BW, rect.x + rect.w + 5);
    pts = ids.map((id, i) => ({ id, x, y: cy + i * (BH + GAP) }));
  } else if (rect.x - L >= BW + 6) {
    const x = Math.max(L, rect.x - BW - 5);
    pts = ids.map((id, i) => ({ id, x, y: cy + i * (BH + GAP) }));
  } else {
    const x0 = Math.max(L, Math.min(Rr - rowW, Math.round(rect.x + rect.w / 2 - rowW / 2)));
    let y;
    if (B - (rect.y + rect.h) >= BH + 6) y = rect.y + rect.h + 5;
    else if (rect.y - T >= BH + 6) y = rect.y - BH - 5;
    else y = B - BH;
    pts = ids.map((id, i) => ({ id, x: x0 + i * (BW + GAP), y }));
  }
  input.setNavButtons(pts.map((p) => ({ ...p, w: BW, h: BH })));
}

function drawNav(ctx, input) {
  for (const b of input.navButtons) {
    const down = input.uiDown(b.id);
    panel(ctx, b.x, b.y, b.w, b.h, true);
    if (down) { ctx.fillStyle = 'rgba(246,196,83,0.4)'; ctx.fillRect(b.x + 2, b.y + 2, b.w - 4, b.h - 4); }
    const label = b.id === 'nav_up' ? '▲' : b.id === 'nav_down' ? '▼' : 'OK';
    const ty = b.id === 'nav_ok' ? b.y + 6 : b.y + 8;
    Font.draw(ctx, label, b.x + b.w / 2, ty, b.id === 'nav_ok' ? PAL.gold : '#fff3c8', { align: 'center' });
  }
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
