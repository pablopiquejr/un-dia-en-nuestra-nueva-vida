// HUD: reloj y franja, objetivo, pendientes encontrados, sonido, menú,
// avisos ("+30 min") y rótulos de capítulo. También dibuja los controles táctiles.
import { Font } from '../core/font.js';
import { R } from '../art/pixels.js';
import { PAL } from '../art/palette.js';
import { panel } from '../systems/dialogue.js';
import { icon } from './icons.js';

const SLOT_ICON = { manana: 'sun', mediodia: 'sun', tarde: 'sun', atardecer: 'sunset', noche: 'moon' };

export class Hud {
  constructor(screen, input) {
    this.screen = screen;
    this.input = input;
    this.toasts = [];
    this.title = null;
    this.time = 0;
  }

  toast(text, opt = {}) {
    this.toasts.push({ text, t: 0, dur: opt.dur || 2.6, icon: opt.icon || null });
    if (this.toasts.length > 3) this.toasts.shift();
  }

  showTitle(title, sub, dur = 2.8) {
    return new Promise((resolve) => { this.title = { title, sub, t: 0, dur, resolve }; });
  }

  clear() {
    this.toasts = [];
    if (this.title) { this.title.resolve(); this.title = null; }
  }

  update(dt) {
    this.time += dt;
    for (const t of this.toasts) t.t += dt;
    this.toasts = this.toasts.filter((t) => t.t < t.dur);
    if (this.title) {
      this.title.t += dt;
      if (this.title.t >= this.title.dur) { const r = this.title.resolve; this.title = null; r(); }
    }
  }

  /** Botones táctiles/clic de la barra superior (se registran en la entrada).
   *  El panel del reloj también abre el menú (GDD 4.2: "botón de reloj/engranaje"). */
  buttons(showButtons) {
    const s = this.screen;
    if (!showButtons) return [];
    const y = s.safe.top + 4;
    const xMenu = s.w - s.safe.right - 4 - 16;
    const xSound = xMenu - 19;
    const list = [
      { id: 'menu', x: xMenu, y, w: 16, h: 16 },
      { id: 'sound', x: xSound, y, w: 16, h: 16 },
    ];
    if (this.clockRect) list.push({ id: 'clock', ...this.clockRect });
    return list;
  }

  render(ctx, info) {
    const s = this.screen;
    const left = s.safe.left + 4;
    const top = s.safe.top + 4;

    this.clockRect = null;
    if (info.showHud) {
      // semitransparente para que se vea lo que hay detrás (p. ej. las puertas de la urbanización)
      ctx.globalAlpha = 0.68;
      // Reloj
      let x = left;
      if (info.prologue) {
        const label = 'Día de la mudanza';
        const w = Font.measure(label) + 21;
        panel(ctx, x, top, w, 16);
        ctx.drawImage(icon('key'), x + 4, top + 4);
        Font.draw(ctx, label, x + 16, top + 3, '#fbf3e4');
        this.clockRect = { x, y: top, w, h: 16 };
        x += w + 3;
      } else {
        const t = info.clock;
        const slotName = info.slot.name;
        const w = Font.measure(t) + Font.measure(slotName) + 30;
        this.clockRect = { x, y: top, w, h: 16 };
        panel(ctx, x, top, w, 16);
        ctx.drawImage(icon(SLOT_ICON[info.slot.id] || 'sun'), x + 4, top + 4);
        Font.draw(ctx, t, x + 16, top + 3, '#fff3c8');
        Font.draw(ctx, slotName, x + 20 + Font.measure(t), top + 3, '#cdb9d9');
        x += w + 3;
      }
      // Pendientes encontrados
      if (info.found != null && !info.prologue) {
        const txt = `${info.found}/${info.total}`;
        const w = Font.measure(txt) + 17;
        if (x + w < s.w - s.safe.right - 44) {
          panel(ctx, x, top, w, 16);
          ctx.drawImage(icon('earring'), x + 4, top + 4);
          Font.draw(ctx, txt, x + 12, top + 3, '#fbf3e4');
          x += w + 3;
        }
      }
      // Lugar (fuera del piso)
      if (info.place) {
        const w = Font.measure(info.place) + 10;
        if (x + w < s.w - s.safe.right - 44) {
          panel(ctx, x, top, w, 16, true);
          Font.draw(ctx, info.place, x + 5, top + 3, '#cdb9d9');
        }
      }
      ctx.globalAlpha = 1;
      // Modo sofá (turno o Kibu controlado por el 2º jugador)
      if (info.badge) {
        const w = Font.measure(info.badge) + 10;
        const bx = s.w - s.safe.right - 4 - w;
        panel(ctx, bx, top + 19, w, 14, true);
        Font.draw(ctx, info.badge, bx + 5, top + 21, '#8fc3ff');
      }
      // Objetivo
      if (info.objective) {
        const maxW = Math.min(170, s.w - left - s.safe.right - 8);
        const lines = Font.wrap(info.objective, maxW - 18);
        const w = Math.max(...lines.map((l) => Font.measure(l))) + 20;
        const h = lines.length * Font.LINE + 6;
        const y = top + 19;
        panel(ctx, left, y, w, h, true);
        ctx.drawImage(icon('star'), left + 4, y + 4);
        lines.forEach((l, i) => Font.draw(ctx, l, left + 14, y + 3 + i * Font.LINE, '#fbf3e4'));
      }
    }

    // Botones superiores (el del reloj es solo zona táctil: ya se ha dibujado el reloj)
    for (const b of info.buttons) {
      if (b.id === 'clock') continue;
      panel(ctx, b.x, b.y, b.w, b.h, true);
      const ic = b.id === 'menu' ? icon('menu') : icon(info.muted ? 'soundOff' : 'soundOn');
      ctx.drawImage(ic, b.x + Math.floor((b.w - ic.width) / 2), b.y + Math.floor((b.h - ic.height) / 2));
    }

    // Avisos
    let ty = top + (info.objective && info.showHud ? 46 : 22);
    for (const t of this.toasts) {
      const a = Math.min(1, t.t / 0.2, (t.dur - t.t) / 0.4);
      const w = Font.measure(t.text) + (t.icon ? 22 : 12);
      const x = Math.round((s.w - w) / 2);
      ctx.globalAlpha = Math.max(0, a);
      panel(ctx, x, ty, w, 15, true);
      let tx = x + 6;
      if (t.icon) { ctx.drawImage(icon(t.icon), x + 5, ty + 4); tx += 10; }
      Font.draw(ctx, t.text, tx, ty + 3, '#fff3c8');
      ctx.globalAlpha = 1;
      ty += 18;
    }
  }

  /** Rótulo de capítulo (se dibuja también por encima de los fundidos a negro). */
  renderTitle(ctx) {
    const s = this.screen;
    if (this.title) {
      const T = this.title;
      const a = Math.min(1, T.t / 0.5, (T.dur - T.t) / 0.6);
      ctx.globalAlpha = Math.max(0, a);
      const big = s.w >= 260 ? 2 : 1;
      const tw = Font.measure(T.title, big);
      const sw = T.sub ? Font.measure(T.sub) : 0;
      const w = Math.max(tw, sw) + 24;
      const h = (T.sub ? 14 : 0) + 12 * big + 12;
      const x = Math.round((s.w - w) / 2);
      const y = Math.round(s.h * 0.3 - h / 2);
      panel(ctx, x, y, w, h);
      Font.draw(ctx, T.title, s.w / 2, y + 6, PAL.gold, { scale: big, align: 'center', shadow: '#1f1828' });
      if (T.sub) Font.draw(ctx, T.sub, s.w / 2, y + 8 + 11 * big, '#e9dcf0', { align: 'center' });
      ctx.globalAlpha = 1;
    }
  }

  /** Joystick dinámico + botón A (solo en pantallas táctiles). */
  renderTouch(ctx, opt) {
    const inp = this.input;
    if (!inp.touchMode) return;
    const s = this.screen;
    const st = inp.stick;
    if (opt.showStick) {
      if (st.active) {
        ring(ctx, st.bx, st.by, st.radius, 'rgba(255,255,255,0.28)', 'rgba(31,24,40,0.25)');
        ring(ctx, st.kx, st.ky, 9, 'rgba(255,255,255,0.75)', 'rgba(246,196,83,0.55)');
      } else {
        const x = s.safe.left + 34, y = s.h - s.safe.bottom - 34;
        ring(ctx, x, y, st.radius, 'rgba(255,255,255,0.14)', 'rgba(31,24,40,0.12)');
        ring(ctx, x, y, 8, 'rgba(255,255,255,0.22)', 'rgba(255,255,255,0.08)');
      }
    }
    if (opt.showA) {
      const a = inp.aButton;
      const pulse = opt.pulse ? 1 + Math.round((Math.sin(this.time * 6) + 1) * 1.2) : 0;
      if (pulse) ring(ctx, a.x, a.y, a.r + 1 + pulse, 'rgba(246,196,83,0.6)', null);
      ring(ctx, a.x, a.y, a.r, a.down ? 'rgba(246,196,83,0.95)' : 'rgba(255,255,255,0.7)', a.down ? 'rgba(246,196,83,0.55)' : 'rgba(31,24,40,0.45)');
      Font.draw(ctx, 'A', a.x - 1, a.y - 5, '#ffffff', { align: 'center' });
    }
  }
}

function ring(ctx, cx, cy, r, stroke, fill) {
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

/** Indicador de interacción rebotando sobre un punto (coordenadas de pantalla). */
export function drawPrompt(ctx, x, y, label, time, touch, pad = false) {
  const bob = Math.round(Math.sin(time * 6) * 1.5);
  x = Math.round(x); y = Math.round(y) + bob;
  // flecha
  R(ctx, x - 3, y - 4, 7, 1, PAL.ink);
  R(ctx, x - 3, y - 3, 7, 1, PAL.gold); R(ctx, x - 4, y - 3, 1, 1, PAL.ink); R(ctx, x + 4, y - 3, 1, 1, PAL.ink);
  R(ctx, x - 2, y - 2, 5, 1, PAL.gold); R(ctx, x - 3, y - 2, 1, 1, PAL.ink); R(ctx, x + 3, y - 2, 1, 1, PAL.ink);
  R(ctx, x - 1, y - 1, 3, 1, PAL.gold); R(ctx, x - 2, y - 1, 1, 1, PAL.ink); R(ctx, x + 2, y - 1, 1, 1, PAL.ink);
  R(ctx, x, y, 1, 1, PAL.gold); R(ctx, x - 1, y, 1, 1, PAL.ink); R(ctx, x + 1, y, 1, 1, PAL.ink);
  R(ctx, x, y + 1, 1, 1, PAL.ink);
  if (label) {
    const key = touch ? '' : pad ? 'A · ' : 'E · ';
    const text = key + label;
    const w = Font.measure(text) + 8;
    const bx = x - Math.round(w / 2), by = y - 18;
    panel(ctx, bx, by, w, 13, true);
    Font.draw(ctx, text, bx + 4, by + 2, '#fff3c8');
  }
}
