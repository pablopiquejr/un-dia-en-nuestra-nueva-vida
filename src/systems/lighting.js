// Iluminación ambiental por franja horaria (GDD 2.2) + cielo dinámico de Madrid
// + luces nocturnas (lámparas, tele, guirnalda) que "recortan" la oscuridad.
import { makeCanvas, R, P, disc } from '../art/pixels.js';
import { hexToRgb, mixRgb, rgbToCss } from '../core/util.js';

// Overlay EXACTO del GDD (color + opacidad) y colores de cielo por franja.
export const LOOKS = {
  manana:    { tint: '#FFFFFF', a: 0.00, top: '#73c2f0', bot: '#d8f2fd', lights: 0, stars: 0 },
  mediodia:  { tint: '#FFFBEB', a: 0.10, top: '#4aa9ef', bot: '#c4eafc', lights: 0, stars: 0 },
  tarde:     { tint: '#FEF3C7', a: 0.15, top: '#5f9fd8', bot: '#f6deae', lights: 0, stars: 0 },
  atardecer: { tint: '#FED7AA', a: 0.25, top: '#5a5ea8', bot: '#ffa868', lights: 0.6, stars: 0.15 },
  noche:     { tint: '#1E1B4B', a: 0.40, top: '#0b0a22', bot: '#2b2768', lights: 1, stars: 1 },
};

// Interiores sin cielo con luz propia (el garaje del sótano -2: fluorescentes siempre encendidos).
export const INDOOR_LOOKS = {
  garaje: { tint: '#141226', a: 0.42, top: '#0b0a22', bot: '#2b2768', lights: 1, stars: 0 },
};

function lookState(id) {
  const L = typeof id === 'string' ? LOOKS[id] : id;
  return { tint: hexToRgb(L.tint), a: L.a, top: hexToRgb(L.top), bot: hexToRgb(L.bot), lights: L.lights, stars: L.stars };
}

function lerpState(cur, to, k) {
  cur.tint = mixRgb(cur.tint, to.tint, k);
  cur.a += (to.a - cur.a) * k;
  cur.top = mixRgb(cur.top, to.top, k);
  cur.bot = mixRgb(cur.bot, to.bot, k);
  cur.lights += (to.lights - cur.lights) * k;
  cur.stars += (to.stars - cur.stars) * k;
}

function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

/** Skyline de Madrid (con las Cuatro Torres al fondo). Versión de día y de noche. */
function buildSkyline(night) {
  const W = 480, H = 44;
  const [c, g] = makeCanvas(W, H);
  const r = rng(2024);
  const far = night ? '#2a2c55' : '#9fb3cf';
  const near = night ? '#1b1c3a' : '#7f93b3';
  // capa lejana
  for (let x = 0; x < W;) {
    const w = 8 + Math.floor(r() * 18), h = 8 + Math.floor(r() * 12);
    R(g, x, H - h, w, h, far);
    x += w + Math.floor(r() * 3);
  }
  // Cuatro Torres (siluetas altas)
  const towers = [[338, 40, 6], [350, 37, 6], [362, 39, 7], [375, 34, 6]];
  for (const [x, h, w] of towers) {
    R(g, x, H - h, w, h, far);
    R(g, x + 1, H - h - 2, w - 2, 2, far);
    if (night) for (let y = H - h + 3; y < H - 2; y += 3) if (r() < 0.6) P(g, x + 1 + Math.floor(r() * (w - 2)), y, '#ffd98a');
  }
  // capa cercana
  for (let x = 0; x < W;) {
    const w = 10 + Math.floor(r() * 22), h = 4 + Math.floor(r() * 10);
    R(g, x, H - h, w, h, near);
    if (night) {
      for (let yy = H - h + 2; yy < H - 1; yy += 3) for (let xx = x + 2; xx < x + w - 1; xx += 3) {
        if (r() < 0.35) P(g, xx, yy, r() < 0.8 ? '#ffd98a' : '#a8d8ff');
      }
    } else {
      for (let yy = H - h + 2; yy < H - 1; yy += 3) for (let xx = x + 2; xx < x + w - 1; xx += 3) {
        if (r() < 0.25) P(g, xx, yy, '#b8cbe4');
      }
    }
    x += w + Math.floor(r() * 4);
  }
  return c;
}

export class Lighting {
  constructor() {
    this.cur = lookState('manana');
    this.target = lookState('manana');
    this.override = null;          // estado manual (cinemática de avance rápido)
    this.fixed = null;             // luz fija de un interior (garaje)
    this.skyDay = buildSkyline(false);
    this.skyNight = buildSkyline(true);
    const r = rng(7);
    this.stars = Array.from({ length: 70 }, () => ({ x: -84 + r() * 480, y: -40 + r() * 76, p: r() * 6, b: r() < 0.2 }));
    this.lightCanvas = null;
    this.minutes = 540;
  }

  setTime(minutes, slotId, instant = false) {
    this.minutes = minutes;
    this.target = lookState(slotId);
    if (instant) this.cur = lookState(slotId);
  }

  update(dt) {
    if (this.override) return;
    lerpState(this.cur, this.target, 1 - Math.exp(-dt * 2.2));
  }

  /** Mezcla dos franjas (para el día/noche acelerado del montaje). */
  setOverrideMix(idA, idB, k) {
    const a = lookState(idA), b = lookState(idB);
    lerpState(a, b, k);
    this.override = a;
  }
  clearOverride() { if (this.override) { this.cur = this.override; this.override = null; } }

  /** Luz fija para un interior sin cielo (null = la de la hora del día). */
  setFixed(look) { this.fixed = look ? lookState(look) : null; }

  get state() { return this.override || this.fixed || this.cur; }
  get lightsOn() { return this.state.lights; }

  // ------------------------------------------------------------ cielo
  renderSky(ctx, cam, view, time) {
    const s = this.state;
    const g = ctx.createLinearGradient(0, -24 - cam.y, 0, 50 - cam.y);
    g.addColorStop(0, rgbToCss(s.top));
    g.addColorStop(1, rgbToCss(s.bot));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, view.w, view.h);
    // bruma bajo el horizonte (lo que se ve "hacia abajo" desde el balcón)
    const haze = mixRgb(s.bot, s.top, 0.35);
    const g2 = ctx.createLinearGradient(0, 60 - cam.y, 0, 320 - cam.y);
    g2.addColorStop(0, rgbToCss(s.bot, 0));
    g2.addColorStop(1, rgbToCss(haze, 0.9));
    ctx.fillStyle = g2;
    ctx.fillRect(0, Math.max(0, 60 - cam.y), view.w, view.h);

    // estrellas
    if (s.stars > 0.02) {
      for (const st of this.stars) {
        const tw = 0.5 + 0.5 * Math.sin(time * 1.7 + st.p);
        ctx.fillStyle = `rgba(255,250,230,${(0.35 + 0.65 * tw) * s.stars})`;
        const x = Math.round(st.x - cam.x), y = Math.round(st.y - cam.y);
        ctx.fillRect(x, y, 1, 1);
        if (st.b && tw > 0.7) { ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3); }
      }
    }

    // sol / luna
    const m = this.minutes;
    if (s.stars < 0.6) {
      const k = Math.max(0, Math.min(1, (m - 9 * 60) / (12 * 60)));   // 09:00 → 21:00
      const sx = 300 - k * 270;
      const sy = 44 - Math.sin(k * Math.PI) * 34;
      const sunset = Math.max(0, (m - 18 * 60) / 180);
      const col = sunset > 0.3 ? '#ffb15e' : '#fff3c4';
      ctx.fillStyle = sunset > 0.3 ? 'rgba(255,150,80,0.25)' : 'rgba(255,245,200,0.25)';
      disc(ctx, Math.round(sx - cam.x), Math.round(sy - cam.y), 9, ctx.fillStyle);
      disc(ctx, Math.round(sx - cam.x), Math.round(sy - cam.y), 5, col);
    } else {
      const mx = Math.round(236 - cam.x), my = Math.round(12 - cam.y);
      disc(ctx, mx, my, 5, '#f6f1d8');
      disc(ctx, mx + 2, my - 1, 4, rgbToCss(s.top));
    }

    // skyline (de día y de noche, mezclados)
    const sx = Math.round(-84 - cam.x), sy = Math.round(10 - cam.y);
    const night = Math.min(1, s.stars * 1.2);
    if (night < 1) { ctx.globalAlpha = 1; ctx.drawImage(this.skyDay, sx, sy); }
    if (night > 0) { ctx.globalAlpha = night; ctx.drawImage(this.skyNight, sx, sy); ctx.globalAlpha = 1; }
  }

  // ------------------------------------------------------------ overlay de luz
  renderOverlay(ctx, cam, view, lights) {
    const s = this.state;
    if (s.a <= 0.003) return;
    if (!this.lightCanvas || this.lightCanvas.width !== view.w || this.lightCanvas.height !== view.h) {
      [this.lightCanvas, this.lightCtx] = makeCanvas(view.w, view.h);
    }
    const lc = this.lightCtx;
    lc.globalCompositeOperation = 'source-over';
    lc.clearRect(0, 0, view.w, view.h);
    lc.fillStyle = rgbToCss(s.tint, s.a);
    lc.fillRect(0, 0, view.w, view.h);
    const on = s.lights;
    if (on > 0.02 && lights) {
      lc.globalCompositeOperation = 'destination-out';
      for (const L of lights) {
        const x = L.x - cam.x, y = L.y - cam.y;
        if (x < -L.r || y < -L.r || x > view.w + L.r || y > view.h + L.r) continue;
        const g = lc.createRadialGradient(x, y, 0, x, y, L.r);
        g.addColorStop(0, `rgba(0,0,0,${Math.min(1, L.i * on)})`);
        g.addColorStop(0.55, `rgba(0,0,0,${Math.min(1, L.i * on * 0.5)})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        lc.fillStyle = g;
        lc.fillRect(x - L.r, y - L.r, L.r * 2, L.r * 2);
      }
      lc.globalCompositeOperation = 'source-over';
    }
    ctx.drawImage(this.lightCanvas, 0, 0);

    if (on > 0.02 && lights) {
      ctx.globalCompositeOperation = 'lighter';
      for (const L of lights) {
        const x = L.x - cam.x, y = L.y - cam.y;
        if (x < -L.r || y < -L.r || x > view.w + L.r || y > view.h + L.r) continue;
        const [r, gg, b] = hexToRgb(L.color);
        const g = ctx.createRadialGradient(x, y, 0, x, y, L.r * 0.8);
        g.addColorStop(0, `rgba(${r},${gg},${b},${0.22 * on * L.i})`);
        g.addColorStop(1, `rgba(${r},${gg},${b},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(x - L.r, y - L.r, L.r * 2, L.r * 2);
      }
      ctx.globalCompositeOperation = 'source-over';
    }
  }
}
