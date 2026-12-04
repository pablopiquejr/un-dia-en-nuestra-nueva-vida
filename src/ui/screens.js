// Pantallas a pantalla completa: la tele (La que se avecina), el portátil de
// Helen (vídeos de cubanos en Miami y de cómo salieron de Cuba) y el PC de Pablo
// en pleno hiperfoco con el volante (el minijuego jugable está en minigames/arcade.js).
import { Font } from '../core/font.js';
import { R, P, disc, oval } from '../art/pixels.js';
import { PAL } from '../art/palette.js';
import { panel } from '../systems/dialogue.js';
import { getCharacterSprites } from '../art/characters.js';

class Overlay {
  constructor(screen, input) {
    this.screen = screen;
    this.input = input;
    this.t = 0;
    this.closed = false;
    this.allowClose = false;
    this.done = new Promise((r) => { this.resolve = r; });
  }
  /** El guion decide cuándo se puede cerrar (después de los comentarios). */
  waitClose() { this.allowClose = true; return this.done; }
  close() { if (!this.closed) { this.closed = true; this.resolve(); } }
  update(dt) {
    this.t += dt;
    if (this.allowClose && this.t > 0.3) {
      const p1 = this.input.p1;
      if (p1.take('a') || p1.take('b') || this.input.takeTap()) this.close();
    }
  }
  frame() {
    const s = this.screen;
    const w = Math.min(s.w - 16, 300);
    const h = Math.min(Math.round(w * 0.62), s.h - s.safe.top - s.safe.bottom - 70);
    const x = Math.round((s.w - w) / 2);
    const y = Math.max(s.safe.top + 26, Math.round((s.h - h) / 2) - 26);
    return { x, y, w, h };
  }
  render(ctx) {
    const s = this.screen;
    ctx.fillStyle = 'rgba(12,9,18,0.82)';
    ctx.fillRect(0, 0, s.w, s.h);
    const f = this.frame();
    this.draw(ctx, f);
    if (this.allowClose) {
      const msg = this.input.touchMode ? 'Toca para volver' : 'Pulsa A / Espacio para volver';
      Font.draw(ctx, msg, s.w / 2, f.y + f.h + 12, '#a596b5', { align: 'center' });
    }
  }
}

// ------------------------------------------------------------------ TELE
const TV_LINES = [
  '¡Mariscos Recio, el mar al mejor precio!',
  '¡A la junta de vecinos, que hay derrama!',
  '¡Pero qué está pasando en esta comunidad!',
  '¡Esto lo arreglo yo en la próxima junta!',
];

export class TvOverlay extends Overlay {
  draw(ctx, f) {
    const { x, y, w, h } = f;
    R(ctx, x - 6, y - 6, w + 12, h + 12, '#16141b');
    R(ctx, x - 5, y - 5, w + 10, 1, '#3a3642');
    R(ctx, x + w / 2 - 14, y + h + 6, 28, 4, '#16141b');
    const t = this.t;
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    // cielo y urbanización
    R(ctx, x, y, w, h, '#8fd0f5');
    R(ctx, x, y + h - 14, w, 14, '#7fbf6a');
    const bx = x + Math.round(w * 0.12), bw = Math.round(w * 0.76), by = y + 10, bh = h - 24;
    R(ctx, bx, by, bw, bh, '#f0dcc0');
    R(ctx, bx, by, bw, 4, '#d9b98f');
    const cols = 7, rows = 4;
    const cw = Math.floor(bw / cols), rh = Math.floor((bh - 8) / rows);
    const activeIdx = (Math.floor(t / 2.8) * 11 + 9) % (cols * rows);
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const wx = bx + i * cw + 3, wy = by + 8 + j * rh;
        const idx = j * cols + i;
        const isActive = idx === activeIdx;
        R(ctx, wx, wy, cw - 6, rh - 6, isActive ? '#fff1c1' : '#6f9fc4');
        R(ctx, wx, wy + rh - 7, cw - 6, 1, '#c79a6a');
        if (isActive) {
          const hx = wx + Math.floor((cw - 6) / 2) - 3, hy = wy + rh - 14;
          R(ctx, hx, hy, 6, 6, '#f1c6a6'); R(ctx, hx, hy, 6, 2, '#3d2b22');
          P(ctx, hx + 1, hy + 3, '#222'); P(ctx, hx + 4, hy + 3, '#222');
          R(ctx, hx - 1, hy + 6, 8, 3, idx % 2 ? '#d5533a' : '#3a7bd5');
          // bocadillo
          const line = TV_LINES[Math.floor(t / 2.8) % TV_LINES.length];
          const lines = Font.wrap(line, Math.min(150, w - 20));
          const tw = Math.max(...lines.map((l) => Font.measure(l))) + 8;
          const th = lines.length * Font.LINE + 4;
          let tx = Math.min(Math.max(x + 4, hx - tw / 2), x + w - tw - 4);
          let ty = Math.max(y + 3, hy - th - 6);
          R(ctx, tx, ty, tw, th, '#ffffff');
          R(ctx, tx, ty + th, tw, 1, '#bbb');
          R(ctx, hx + 2, ty + th, 2, 3, '#ffffff');
          lines.forEach((l, k) => Font.draw(ctx, l, tx + 4, ty + 2 + k * Font.LINE, '#2a1d2b'));
        }
      }
    }
    R(ctx, bx + bw / 2 - 8, by + bh - 12, 16, 12, '#a0603c');
    // rótulo inferior
    R(ctx, x, y + h - 13, w, 13, 'rgba(20,20,30,0.75)');
    Font.draw(ctx, 'LA QUE SE AVECINA · reposición nº 1.274', x + 4 - ((t * 18) % 40), y + h - 11, '#ffffff');
    // mosca de FDF
    R(ctx, x + w - 24, y + 4, 20, 11, '#f26b21');
    Font.draw(ctx, 'fdf', x + w - 21, y + 4, '#ffffff');
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    for (let j = y; j < y + h; j += 2) ctx.fillRect(x, j, w, 1);
    ctx.restore();
  }
}

// ------------------------------------------------------------------ PORTÁTIL
const SUBS = [
  'Asere, hoy os enseño mi compra en el Sedano\'s de Hialeah',
  'Así salimos de Cuba: la historia completa, parte 1',
  'Cuando salí de Camagüey no tenía ni para el cafecito...',
  'El primer día en Miami no conocía a nadie. Hoy tengo mi casita.',
  '¡Mira qué precio tiene el aguacate, caballero!',
  'Mi mamá todavía guarda la maleta con la que llegamos',
  'Dale like y suscríbete, mi gente ♥',
];

export class LaptopOverlay extends Overlay {
  draw(ctx, f) {
    const { x, y, w, h } = f;
    const t = this.t;
    R(ctx, x - 6, y - 6, w + 12, h + 12, '#b9bec6');
    R(ctx, x - 5, y - 5, w + 10, h + 10, '#16151c');
    R(ctx, x - 14, y + h + 6, w + 28, 6, '#d5d9df');
    R(ctx, x - 14, y + h + 11, w + 28, 2, '#9aa0a8');
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    R(ctx, x, y, w, h, '#f7f7f7');
    // barra superior del "Videotubo"
    R(ctx, x, y, w, 14, '#ffffff');
    R(ctx, x + 4, y + 3, 12, 8, '#e8473b');
    R(ctx, x + 8, y + 5, 1, 4, '#fff'); R(ctx, x + 9, y + 6, 1, 2, '#fff'); R(ctx, x + 10, y + 7, 1, 1, '#fff');
    Font.draw(ctx, 'Videotubo', x + 19, y + 2, '#2a1d2b');
    const sw = Math.min(110, w - 100);
    if (sw > 40) {
      R(ctx, x + w - sw - 6, y + 2, sw, 10, '#ececec');
      Font.draw(ctx, 'cubanos en miami', x + w - sw - 3, y + 2, '#777');
    }
    R(ctx, x, y + 14, w, 1, '#e0e0e0');
    // reproductor
    const vx = x + 6, vy = y + 18, vw = w - 12, vh = Math.max(40, h - 56);
    ctx.save();
    ctx.beginPath(); ctx.rect(vx, vy, vw, vh); ctx.clip();
    R(ctx, vx, vy, vw, vh, '#7fd3e8');
    R(ctx, vx, vy, vw, Math.round(vh * 0.35), '#5ec2e6');
    disc(ctx, vx + vw - 20, vy + 12, 7, '#ffe36b');
    R(ctx, vx, vy + vh - 22, vw, 8, '#3fb0c9');                   // mar
    R(ctx, vx, vy + vh - 14, vw, 14, '#f2d29b');                  // arena / acera
    const cols = ['#f7b2c4', '#a8e0d1', '#fde3a7', '#c5b3f0'];
    for (let i = 0; i < 5; i++) {
      const bxx = vx + 8 + i * Math.floor(vw / 5), bww = Math.floor(vw / 5) - 10;
      const bhh = 18 + ((i * 7) % 12);
      R(ctx, bxx, vy + vh - 22 - bhh, bww, bhh, cols[i % 4]);
      for (let k = 0; k < bww - 4; k += 5) R(ctx, bxx + 2 + k, vy + vh - 18 - bhh + 4, 2, 3, '#ffffff');
    }
    for (let i = 0; i < 3; i++) {
      const px = vx + 20 + i * Math.floor(vw / 3) + Math.round(Math.sin(t * 2 + i) * 1);
      R(ctx, px, vy + vh - 40, 2, 26, '#7a5638');
      oval(ctx, px - 7, vy + vh - 46, 16, 7, PAL.leaf);
    }
    const carX = vx + ((t * 40) % (vw + 40)) - 30;
    R(ctx, carX, vy + vh - 12, 22, 6, '#e8473b'); R(ctx, carX + 4, vy + vh - 16, 12, 4, '#f7f7f7');
    disc(ctx, carX + 5, vy + vh - 6, 2, '#222'); disc(ctx, carX + 17, vy + vh - 6, 2, '#222');
    // presentadora
    const hx = vx + Math.round(vw * 0.62), hy = vy + vh - 44;
    R(ctx, hx, hy, 10, 10, '#c98b62'); R(ctx, hx - 1, hy - 2, 12, 4, '#2b1a12');
    P(ctx, hx + 2, hy + 4, '#222'); P(ctx, hx + 7, hy + 4, '#222');
    R(ctx, hx + 3, hy + 7, 4, 1 + (Math.floor(t * 8) % 2), '#7a2a2a');
    R(ctx, hx - 2, hy + 10, 14, 14, '#f6c453');
    // subtítulos
    const sub = SUBS[Math.floor(t / 3) % SUBS.length];
    const lines = Font.wrap(sub, vw - 12);
    lines.forEach((l, k) => {
      const lw = Font.measure(l) + 6;
      const ly = vy + vh - 6 - (lines.length - k) * 11;
      R(ctx, vx + Math.round((vw - lw) / 2), ly, lw, 11, 'rgba(0,0,0,0.6)');
      Font.draw(ctx, l, vx + vw / 2, ly + 1, '#ffffff', { align: 'center' });
    });
    ctx.restore();
    // barra de progreso + título
    const prog = ((t * 0.04) % 1) * vw;
    R(ctx, vx, vy + vh, vw, 2, '#d0d0d0');
    R(ctx, vx, vy + vh, prog, 2, '#e8473b');
    Font.draw(ctx, 'Mi vida en Miami: de Camagüey a Hialeah (parte 47)', vx, vy + vh + 5, '#2a1d2b', { limit: Math.floor((vw - 4) / 4.6) });
    Font.draw(ctx, 'CubanaEnMiami · 1,2 M visualizaciones', vx, vy + vh + 17, '#8a8a8a');
    ctx.restore();
  }
}

// ------------------------------------------------------------------ PC DE PABLO
export class PcOverlay extends Overlay {
  draw(ctx, f) {
    const { x, y, w, h } = f;
    const t = this.t;
    R(ctx, x - 6, y - 6, w + 12, h + 12, '#24212b');
    R(ctx, x - 5, y - 5, w + 10, 1, '#4a4652');
    R(ctx, x + w / 2 - 6, y + h + 6, 12, 8, '#24212b');
    R(ctx, x + w / 2 - 20, y + h + 13, 40, 3, '#24212b');
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    const hz = y + Math.round(h * 0.42);
    // cielo de atardecer + montañas
    const g = ctx.createLinearGradient(0, y, 0, hz);
    g.addColorStop(0, '#3b2f74'); g.addColorStop(1, '#ff9a6b');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, hz - y);
    for (let i = 0; i < w; i += 1) {
      const mh = 8 + Math.round(Math.abs(Math.sin((i + t * 6) * 0.05)) * 10 + Math.abs(Math.sin(i * 0.13)) * 5);
      R(ctx, x + i, hz - mh, 1, mh, '#4a3a6b');
    }
    // carretera con perspectiva
    R(ctx, x, hz, w, y + h - hz, '#3f8a4b');
    const cx = x + w / 2 + Math.round(Math.sin(t * 0.7) * w * 0.08);
    for (let yy = hz; yy < y + h; yy++) {
      const k = (yy - hz) / (y + h - hz);
      const rw = Math.round(w * 0.06 + k * w * 0.9);
      const cxx = Math.round(cx + (x + w / 2 - cx) * k);
      const stripe = Math.floor((1 / (k + 0.05)) * 6 + t * 14) % 2 === 0;
      R(ctx, cxx - rw / 2, yy, rw, 1, '#55525e');
      R(ctx, cxx - rw / 2 - Math.max(1, rw / 14), yy, Math.max(1, rw / 14), 1, stripe ? '#e8473b' : '#ffffff');
      R(ctx, cxx + rw / 2, yy, Math.max(1, rw / 14), 1, stripe ? '#e8473b' : '#ffffff');
      if (stripe && k > 0.05) R(ctx, cxx - 1, yy, Math.max(1, Math.round(rw / 40)), 1, '#f6e7a8');
    }
    // coche (Focus ST-Line azul oscuro, cómo no)
    const carW = Math.round(w * 0.22), carH = Math.round(carW * 0.42);
    const carX = Math.round(x + w / 2 - carW / 2 + Math.sin(t * 1.4) * 3), carY = y + h - carH - 8;
    R(ctx, carX, carY + carH * 0.35, carW, carH * 0.65, '#1f3566');
    R(ctx, carX + carW * 0.18, carY, carW * 0.64, carH * 0.45, '#24407a');
    R(ctx, carX + carW * 0.24, carY + 2, carW * 0.52, carH * 0.3, '#8fb4e8');
    R(ctx, carX + 2, carY + carH * 0.55, 5, 3, '#ff5a5a'); R(ctx, carX + carW - 7, carY + carH * 0.55, 5, 3, '#ff5a5a');
    R(ctx, carX + 3, carY + carH - 2, 8, 3, '#111'); R(ctx, carX + carW - 11, carY + carH - 2, 8, 3, '#111');
    // HUD de carreras
    const speed = 180 + Math.round(Math.sin(t * 0.9) * 30 + t * 2) % 60;
    panel(ctx, x + 4, y + 4, 62, 26, true);
    Font.draw(ctx, `${speed} km/h`, x + 9, y + 7, '#fff3c8');
    Font.draw(ctx, 'VUELTA 3/3', x + 9, y + 17, '#cdb9d9');
    panel(ctx, x + w - 34, y + 4, 30, 15, true);
    Font.draw(ctx, '1º', x + w - 24, y + 7, PAL.gold);
    ctx.restore();
  }
}

// ------------------------------------------------------------------ ESCAPADA AL SÚPER
/** Transición de la compra: entran en La Gavia y vuelven cargando bolsas en el Focus. */
export class SuperTripOverlay extends Overlay {
  constructor(screen, input) {
    super(screen, input);
    this.length = 9;
  }
  update(dt) {
    this.t += dt;
    const p1 = this.input.p1;
    if (this.t > 1.2 && (p1.take('a') || this.input.takeTap())) this.close();
    if (this.t >= this.length) this.close();
  }
  frame() {
    const s = this.screen;
    const w = Math.min(s.w - 12, 320);
    const h = Math.min(Math.round(w * 0.6), s.h - s.safe.top - s.safe.bottom - 40);
    return { x: Math.round((s.w - w) / 2), y: Math.max(s.safe.top + 8, Math.round((s.h - h) / 2) - 8), w, h };
  }
  render(ctx) {
    const s = this.screen;
    ctx.fillStyle = '#16121c';
    ctx.fillRect(0, 0, s.w, s.h);
    const f = this.frame();
    const t = this.t;
    ctx.save();
    ctx.beginPath(); ctx.rect(f.x, f.y, f.w, f.h); ctx.clip();
    const half = 4.4;
    if (t < half) this.mall(ctx, f, t); else this.parking(ctx, f, t - half);
    if (this.xmas) {
      // en Navidad: suelo nevado y copos cayendo
      R(ctx, f.x, f.y + f.h - 10, f.w, 10, 'rgba(246,249,252,0.85)');
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      for (let k = 0; k < 50; k++) ctx.fillRect(f.x + ((k * 53 + Math.floor(t * 9) * (k % 3 + 1)) % f.w), f.y + ((k * 29 + t * 24 * (1 + (k % 3) * 0.4)) % f.h), k % 5 ? 1 : 2, k % 5 ? 1 : 2);
    }
    // fundido entre las dos escenas
    const k = Math.max(0, 1 - Math.abs(t - half) / 0.35);
    if (k > 0) { ctx.fillStyle = `rgba(16,12,22,${k})`; ctx.fillRect(f.x, f.y, f.w, f.h); }
    ctx.restore();
    R(ctx, f.x - 2, f.y - 2, f.w + 4, 2, '#4b3b5e'); R(ctx, f.x - 2, f.y + f.h, f.w + 4, 2, '#4b3b5e');
    const cap = t < half ? 'De compras en La Gavia...' : '...y de vuelta, con el maletero del Focus lleno.';
    Font.draw(ctx, cap, s.w / 2, f.y + f.h + 8, '#fff3c8', { align: 'center' });
    if (t > 1.2) Font.draw(ctx, this.input.touchMode ? 'Toca para saltar' : 'A para saltar', s.w / 2, f.y + f.h + 20, '#8f80a3', { align: 'center' });
  }

  walkers(ctx, x, ground, t, dir, bags) {
    const v = this.xmas ? 'navidad' : null;
    const hs = getCharacterSprites('helen', v), ps = getCharacterSprites('pablo', v);
    const fr = Math.floor(t * 8) % 4;
    ctx.drawImage(ps.walk[dir][fr], Math.round(x), ground - 34);
    ctx.drawImage(hs.walk[dir][(fr + 2) % 4], Math.round(x + (dir === 'right' ? -16 : 16)), ground - 34);
    if (bags) {
      const sway = fr % 2;
      const list = [[x + 6, '#f3f1ec'], [x + 16, '#f6c453'], [x + (dir === 'right' ? -8 : 24), '#e8473b']];
      for (const [bx, c] of list.slice(3 - Math.min(3, bags === true ? 3 : bags))) {
        R(ctx, Math.round(bx) - 1, ground - 18 + sway, 8, 9, PAL.ink);
        R(ctx, Math.round(bx), ground - 17 + sway, 6, 7, c);
        R(ctx, Math.round(bx) + 1, ground - 20 + sway, 4, 2, PAL.ink);
        R(ctx, Math.round(bx) + 1, ground - 16 + sway, 2, 2, '#88c47f');
      }
    }
  }

  mall(ctx, f, t) {
    const { x, y, w, h } = f;
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#73c2f0'); g.addColorStop(1, '#d8f2fd');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    const ground = y + h - 16;
    R(ctx, x, ground, w, 16, '#cfc8bc');
    for (let k = x; k < x + w; k += 16) R(ctx, k, ground, 1, 16, '#b9b2a6');
    // centro comercial
    const bx = x + 20, bw = w - 40, by = y + 24;
    R(ctx, bx, by, bw, ground - by, '#e8e2d6');
    R(ctx, bx, by, bw, 6, '#c9c1b2');
    R(ctx, bx, by + 6, bw, 26, '#3b5a8a');
    Font.draw(ctx, 'LA GAVIA', x + w / 2, by + 9, '#ffffff', { align: 'center', scale: w >= 240 ? 2 : 1, shadow: '#1f2f4f' });
    const dx = x + Math.round(w / 2) - 22;
    R(ctx, dx - 2, ground - 40, 48, 40, '#5b5560');
    R(ctx, dx, ground - 38, 44, 38, 'rgba(190,225,245,0.95)');
    R(ctx, dx + 22, ground - 38, 1, 38, '#5b5560');
    // escaparates simétricos a los dos lados de la puerta
    const cxm = dx + 22;
    for (let off = 52; off + 18 < bw / 2; off += 26) {
      for (const wx of [cxm - off - 16, cxm + off]) { R(ctx, wx, ground - 34, 16, 20, '#bfe3f2'); R(ctx, wx, ground - 34, 16, 1, '#ffffff'); }
    }
    // un árbol de Navidad junto a la entrada (en el hueco entre puerta y escaparates)
    const tx = cxm + 37;
    for (let i = 0; i < 4; i++) R(ctx, tx - 2 - i * 2, ground - 30 + i * 6, 4 + i * 4, 6, '#2f7a3d');
    R(ctx, tx - 1, ground - 6, 2, 6, '#7a5638');
    P(ctx, tx, ground - 33, PAL.gold); P(ctx, tx - 3, ground - 20, '#e0475b'); P(ctx, tx + 3, ground - 14, PAL.gold);
    // los dos entran andando
    const k = Math.min(1, t / 3.4);
    const px = x + 18 + (dx + 14 - (x + 18)) * k;
    if (t < 3.8) this.walkers(ctx, px, ground, t, 'right', false);
  }

  parking(ctx, f, t) {
    const { x, y, w, h } = f;
    R(ctx, x, y, w, h, '#8fd0f5');
    const ground = y + h - 10;
    R(ctx, x, y + Math.round(h * 0.45), w, h, '#6b6b74');
    for (let k = x + 10; k < x + w; k += 46) R(ctx, k, y + Math.round(h * 0.45) + 6, 2, ground - y - Math.round(h * 0.45) - 6, '#e8e8ec');
    const cx = x + Math.round(w * 0.22), cy = ground - 24;
    const colors = ['#f3f1ec', '#f6c453', '#e8473b'];
    // las bolsas entran una a una por el maletero (se dibujan antes que el coche:
    // al llegar a la carrocería «desaparecen» dentro)
    const arrive = 2.2;
    const k = Math.min(1, t / arrive);
    const px = x + w - 30 + (cx + 92 - (x + w - 30)) * k;
    let carried = 3;
    for (let i = 0; i < 3; i++) {
      const t0 = arrive + 0.15 + i * 0.5, q = (t - t0) / 0.45;
      if (q < 0) continue;
      carried--;
      if (q >= 1) continue;
      const sx = px + 6 + i * 6, sy = ground - 18;
      const ex = cx + 70, ey = cy + 8;
      const bx = Math.round(sx + (ex - sx) * q), by = Math.round(sy + (ey - sy) * q - Math.sin(q * Math.PI) * 14);
      R(ctx, bx - 1, by - 1, 8, 9, PAL.ink); R(ctx, bx, by, 6, 7, colors[i]);
    }
    // el Focus ST-Line azul oscuro, de lado
    R(ctx, cx - 1, cy + 5, 82, 15, PAL.ink);
    R(ctx, cx, cy + 6, 80, 13, '#203a6b');
    R(ctx, cx + 16, cy - 6, 44, 13, PAL.ink);
    R(ctx, cx + 17, cy - 5, 42, 12, '#203a6b');
    R(ctx, cx + 20, cy - 3, 17, 8, '#8fb4e8'); R(ctx, cx + 39, cy - 3, 17, 8, '#8fb4e8');
    R(ctx, cx, cy + 12, 80, 1, '#36579a');
    R(ctx, cx + 75, cy + 8, 4, 3, '#ff5a5a');
    for (const wx of [cx + 14, cx + 62]) { R(ctx, wx - 7, cy + 15, 14, 9, PAL.ink); R(ctx, wx - 4, cy + 17, 8, 5, '#9aa0ab'); }
    const done = t > arrive + 1.8;
    if (!done) {
      // portón del maletero abierto, con el hueco oscuro del maletero
      R(ctx, cx + 62, cy + 4, 16, 4, '#1a2a4a');
      R(ctx, cx + 70, cy - 14, 4, 20, PAL.ink); R(ctx, cx + 71, cy - 13, 2, 18, '#203a6b');
    } else {
      R(ctx, cx + 60, cy - 6, 18, 12, PAL.ink); R(ctx, cx + 61, cy - 5, 16, 11, '#203a6b');   // portón cerrado
    }
    this.walkers(ctx, px, ground, k < 1 ? t : 0, 'left', carried);
    if (done) Font.draw(ctx, '♥', cx + 70, cy - 22 + Math.round(Math.sin(t * 4) * 2), '#e0475b', { align: 'center' });
  }
}
