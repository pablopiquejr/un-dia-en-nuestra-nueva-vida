// Cuadro de diálogo con retrato, efecto máquina de escribir y opciones múltiples.
// API basada en promesas:  await dlg.say('pablo', 'Hola')   ·   const i = await dlg.choose('helen', '¿…?', [...])
import { Font } from '../core/font.js';
import { Audio } from '../core/audio.js';
import { getCharacterSprites } from '../art/characters.js';
import { PAL } from '../art/palette.js';
import { R } from '../art/pixels.js';
import { placeNav } from '../ui/touch.js';

export const SPEAKERS = {
  helen: { name: 'Helen', color: '#f7a8c4', pitch: 700 },
  pablo: { name: 'Pablo', color: '#8fc3ff', pitch: 430 },
  kibu: { name: 'Kibu', color: '#f6b26b', pitch: 950 },
  narrador: { name: null, color: '#f3e6d0', pitch: 560 },
};

const CPS = 52;      // caracteres por segundo
const LINES = 3;

export class Dialogue {
  constructor(screen, input) {
    this.screen = screen;
    this.input = input;
    this.cur = null;
    this.time = 0;
    this.optionRects = [];
  }

  get active() { return !!this.cur; }

  say(who, text) {
    return new Promise((resolve) => this.open({ type: 'say', who, text, resolve }));
  }

  /** opts.turn = 1 | 2 → en el modo sofá por turnos, solo ese jugador puede elegir. */
  choose(who, text, options, opts = {}) {
    return new Promise((resolve) => this.open({ type: 'choice', who, text: text || '', options, sel: 0, resolve, turn: opts.turn || null }));
  }

  open(c) {
    if (this.cur && this.cur.resolve) this.cur.resolve(this.cur.type === 'choice' ? 0 : undefined);
    c.page = 0;
    c.shown = 0;
    c.pages = null;
    c.layoutW = 0;
    // Si la acción está en la parte baja de la pantalla, la caja se coloca arriba.
    c.top = this.topWhen ? !!this.topWhen() : false;
    this.cur = c;
  }

  cancel() { this.cur = null; }

  layout() {
    const s = this.screen;
    const w = Math.min(s.w - 8 - s.safe.left - s.safe.right, 300);
    const h = 8 + LINES * Font.LINE + 5;
    const x = Math.round((s.w - w) / 2);
    const y = this.cur && this.cur.top ? s.safe.top + 15 : s.h - s.safe.bottom - h - 5;
    const sp = SPEAKERS[this.cur.who] || SPEAKERS.narrador;
    const hasPortrait = !!sp.name && (this.cur.who === 'helen' || this.cur.who === 'pablo' || this.cur.who === 'kibu');
    const pScale = w >= 240 ? 2 : 1;
    const portraitW = hasPortrait ? (pScale === 2 ? 36 : 18) : 0;
    const textX = x + 7 + (hasPortrait ? portraitW + 5 : 0);
    const textW = x + w - 7 - textX;
    return { x, y, w, h, textX, textW, hasPortrait, pScale, sp };
  }

  paginate(L) {
    const c = this.cur;
    const lines = Font.wrap(c.text, L.textW);
    c.pages = [];
    for (let i = 0; i < lines.length; i += LINES) c.pages.push(lines.slice(i, i + LINES));
    if (!c.pages.length) c.pages.push(['']);
    c.layoutW = L.textW;
  }

  pageLength(page) { return page.reduce((n, l) => n + Font.visibleLength(l), 0); }

  update(dt) {
    this.time += dt;
    const c = this.cur;
    if (!c) return;
    const L = this.layout();
    if (!c.pages || c.layoutW !== L.textW) this.paginate(L);
    const page = c.pages[c.page];
    const total = this.pageLength(page);
    const before = Math.floor(c.shown);
    if (c.shown < total) {
      c.shown = Math.min(total, c.shown + dt * CPS);
      const now = Math.floor(c.shown);
      if (now !== before && now % 2 === 0) Audio.sfx('blip', { pitch: L.sp.pitch + (now % 3) * 30 });
    }
    const typed = c.shown >= total;
    const last = c.page >= c.pages.length - 1;
    const p1 = this.input.p1;
    const p2 = this.input.coop === 'turnos' ? this.input.p2 : null;

    if (c.type === 'choice' && typed && last) {
      // Modo sofá por turnos: elige el jugador al que le toca (los toques valen para los dos)
      const ctrl = c.turn === 2 && p2 ? p2 : p1;
      if (ctrl.take('up')) { c.sel = (c.sel + c.options.length - 1) % c.options.length; Audio.sfx('select'); }
      if (ctrl.take('down')) { c.sel = (c.sel + 1) % c.options.length; Audio.sfx('select'); }
      // toque directo sobre una opción
      const tap = this.input.takeTap();
      if (tap) {
        const hit = this.optionRects.findIndex((r) => tap.x >= r.x && tap.x < r.x + r.w && tap.y >= r.y && tap.y < r.y + r.h);
        if (hit >= 0) { c.sel = hit; this.finish(); return; }
      }
      if (ctrl.take('a')) this.finish();
      return;
    }

    const adv = p1.take('a') || (p2 && p2.take('a')) || !!this.input.takeTap();
    if (!adv) return;
    if (!typed) { c.shown = total; return; }
    if (!last) { c.page++; c.shown = 0; Audio.sfx('tick'); return; }
    this.finish();
  }

  finish() {
    const c = this.cur;
    this.cur = null;
    if (c.type === 'choice') { Audio.sfx('confirm'); c.resolve(c.sel); } else c.resolve();
  }

  render(ctx) {
    const c = this.cur;
    if (!c || !c.pages) return;
    const L = this.layout();
    const { x, y, w, h } = L;

    // caja
    panel(ctx, x, y, w, h);

    // nombre
    if (L.sp.name) {
      const nw = Font.measure(L.sp.name) + 8;
      panel(ctx, x + 5, y - 11, nw, 13, true);
      Font.draw(ctx, L.sp.name, x + 9, y - 9, L.sp.color);
    }
    // retrato
    if (L.hasPortrait) {
      const img = getCharacterSprites(c.who).portrait;
      const pw = img.width * L.pScale, ph = img.height * L.pScale;
      const px = x + 6, py = y + Math.round((h - ph) / 2);
      R(ctx, px - 1, py - 1, pw + 2, ph + 2, '#3a2f45');
      ctx.drawImage(img, px, py, pw, ph);
    }
    // texto
    const page = c.pages[c.page];
    let left = Math.floor(c.shown);
    page.forEach((line, i) => {
      if (left <= 0) return;
      Font.draw(ctx, line, L.textX, y + 6 + i * Font.LINE, '#fbf3e4', { limit: left, hl: PAL.gold });
      left -= Font.visibleLength(line);
    });
    // indicador de continuar
    const typed = c.shown >= this.pageLength(page);
    if (typed && !(c.type === 'choice' && c.page >= c.pages.length - 1)) {
      const bob = Math.floor(this.time * 3) % 2;
      Font.draw(ctx, '▼', x + w - 12, y + h - 10 + bob, PAL.gold);
    }

    // opciones
    this.optionRects = [];
    if (c.type === 'choice' && typed && c.page >= c.pages.length - 1) {
      const maxW = Math.min(w, 260);
      const optLines = c.options.map((o) => Font.wrap(o, maxW - 20));
      const ow = Math.min(maxW, Math.max(...optLines.map((ls) => Math.max(...ls.map((l) => Font.measure(l))))) + 20);
      const pad = this.input.touchMode ? 7 : 0;   // opciones más altas para el dedo
      const oh = optLines.reduce((n, ls) => n + ls.length * Font.LINE + 3 + pad, 0) + 6;
      const ox = x + w - ow;
      const oy = c.top ? y + h + 4 : y - oh - 4;
      if (c.turn) {
        const keys = this.input.touchMode ? '' : c.turn === 1 ? ' (W/S + E)' : ' (I/K + O)';
        const label = `Elige: Jugador ${c.turn}${keys}`;
        const lw = Font.measure(label) + 10;
        const ly = c.top ? oy + oh + 2 : oy - 15;
        panel(ctx, ox + ow - lw, ly, lw, 13, true);
        Font.draw(ctx, label, ox + ow - lw + 5, ly + 2, c.turn === 1 ? '#f7a8c4' : '#8fc3ff');
      }
      panel(ctx, ox, oy, ow, oh);
      // ▲ ▼ OK en táctil, sin tapar ni las opciones ni la caja de diálogo
      const top = Math.min(oy - 16, y - 12), bot = Math.max(oy + oh, y + h);
      const left = Math.min(ox, x), right = Math.max(ox + ow, x + w);
      placeNav(this.input, this.screen, { x: left, y: top, w: right - left, h: bot - top });
      let cy = oy + 4;
      optLines.forEach((ls, i) => {
        const sel = i === c.sel;
        const rh = ls.length * Font.LINE + 3 + pad;
        this.optionRects.push({ x: ox, y: cy - 2, w: ow, h: rh });
        if (sel) R(ctx, ox + 3, cy - 2, ow - 6, rh, 'rgba(246,196,83,0.18)');
        const ty = cy + Math.floor(pad / 2);
        if (sel) Font.draw(ctx, '▶', ox + 5 + (Math.floor(this.time * 4) % 2), ty, PAL.gold);
        ls.forEach((l, j) => Font.draw(ctx, l, ox + 14, ty + j * Font.LINE, sel ? '#fff3c8' : '#d9cbb6'));
        cy += rh;
      });
    }
  }
}

/** Marco de panel pixel art reutilizable. */
export function panel(ctx, x, y, w, h, small = false) {
  R(ctx, x + 1, y, w - 2, h, '#1f1828');
  R(ctx, x, y + 1, w, h - 2, '#1f1828');
  R(ctx, x + 1, y + 1, w - 2, h - 2, small ? '#3b2d4a' : '#2d2338');
  R(ctx, x + 2, y + 2, w - 4, h - 4, small ? '#3b2d4a' : '#2d2338');
  R(ctx, x + 2, y + 1, w - 4, 1, small ? '#5a4870' : '#4b3b5e');
  R(ctx, x + 1, y + 2, 1, h - 4, '#4b3b5e');
  R(ctx, x + 2, y + h - 2, w - 4, 1, '#221a2c');
}
