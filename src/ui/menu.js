// Menú de pausa con páginas (incluye el submenú discreto de atajos de escena).
import { Font } from '../core/font.js';
import { Audio } from '../core/audio.js';
import { PAL } from '../art/palette.js';
import { R } from '../art/pixels.js';
import { panel } from '../systems/dialogue.js';
import { placeNav } from './touch.js';

export class Menu {
  constructor(screen, input) {
    this.screen = screen;
    this.input = input;
    this.stack = [];
    this.rects = [];
    this.time = 0;
  }

  get open() { return this.stack.length > 0; }

  push(page) {
    const first = page.items.findIndex((i) => !i.separator);
    this.stack.push({ ...page, sel: Math.max(0, first) });
  }
  close() { this.stack = []; }
  back() { this.stack.pop(); Audio.sfx('cancel'); }

  label(item) { return typeof item.label === 'function' ? item.label() : item.label; }

  activate(item) {
    if (!item || item.separator) return;
    if (item.back) { this.back(); return; }
    Audio.sfx('confirm');
    if (!item.keep) this.close();
    item.action && item.action();
  }

  move(page, d) {
    const n = page.items.length;
    let i = page.sel;
    for (let k = 0; k < n; k++) {
      i = (i + d + n) % n;
      if (!page.items[i].separator) break;
    }
    page.sel = i;
    Audio.sfx('select');
  }

  update(dt) {
    this.time += dt;
    const page = this.stack[this.stack.length - 1];
    if (!page) return;
    const p1 = this.input.p1;
    if (p1.take('up')) this.move(page, -1);
    if (p1.take('down')) this.move(page, 1);
    if (p1.take('a')) { this.activate(page.items[page.sel]); return; }
    if (p1.take('b') || p1.take('start')) { this.back(); return; }
    const tap = this.input.takeTap();
    if (tap) {
      const i = this.rects.findIndex((r) => tap.x >= r.x && tap.x < r.x + r.w && tap.y >= r.y && tap.y < r.y + r.h);
      if (i >= 0) { page.sel = i; this.activate(page.items[i]); } else if (this.stack.length) this.back();
    }
  }

  render(ctx) {
    const page = this.stack[this.stack.length - 1];
    if (!page) return;
    const s = this.screen;
    ctx.fillStyle = 'rgba(16,12,22,0.62)';
    ctx.fillRect(0, 0, s.w, s.h);
    const rowH = this.input.touchMode ? 20 : 13;   // con el dedo, filas más altas
    const sizeOf = (it) => (it.separator ? 5 : rowH);
    const itemW = Math.max(...page.items.map((i) => (i.separator ? 0 : Font.measure(this.label(i)))));
    const w = Math.min(s.w - 12, Math.max(itemW + 30, Font.measure(page.title) + 24, 140));
    const full = page.items.reduce((n, i) => n + sizeOf(i), 0);
    const chrome = 26 + (page.footer ? 13 : 0) + 4;
    const avail = s.h - s.safe.top - s.safe.bottom - 8;
    const listH = Math.min(full, avail - chrome);
    const h = chrome + listH;
    const x = Math.round((s.w - w) / 2);
    const y = Math.max(s.safe.top + 4, Math.round((s.h - h) / 2));
    // desplazamiento para que el elemento seleccionado siempre se vea
    let selTop = 0;
    for (let i = 0; i < page.sel; i++) selTop += sizeOf(page.items[i]);
    page.scroll = page.scroll || 0;
    if (selTop < page.scroll) page.scroll = selTop;
    if (selTop + rowH > page.scroll + listH) page.scroll = selTop + rowH - listH;
    page.scroll = Math.max(0, Math.min(page.scroll, full - listH));

    panel(ctx, x, y, w, h);
    placeNav(this.input, s, { x, y, w, h });
    Font.draw(ctx, page.title, x + w / 2, y + 6, PAL.gold, { align: 'center' });
    R(ctx, x + 8, y + 18, w - 16, 1, '#4b3b5e');
    this.rects = [];
    const listY = y + 23;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, listY - 2, w, listH);
    ctx.clip();
    let cy = listY - page.scroll;
    page.items.forEach((it, i) => {
      if (it.separator) { this.rects.push({ x: 0, y: 0, w: 0, h: 0 }); cy += 5; return; }
      const sel = i === page.sel;
      const visible = cy - 2 >= listY - 2 && cy + rowH - 2 <= listY - 2 + listH;
      this.rects.push(visible ? { x: x + 4, y: cy - 2, w: w - 8, h: rowH } : { x: 0, y: 0, w: 0, h: 0 });
      if (sel) R(ctx, x + 4, cy - 2, w - 8, rowH, 'rgba(246,196,83,0.16)');
      const ty = cy + Math.floor((rowH - 13) / 2);
      if (sel) Font.draw(ctx, '▶', x + 8 + (Math.floor(this.time * 4) % 2), ty, PAL.gold);
      Font.draw(ctx, this.label(it), x + 18, ty, sel ? '#fff3c8' : (it.dim ? '#a596b5' : '#e3d5c2'));
      cy += rowH;
    });
    ctx.restore();
    if (page.scroll > 0) Font.draw(ctx, '▲', x + w - 12, listY - 1, '#8f80a3');
    if (page.scroll < full - listH) Font.draw(ctx, '▼', x + w - 12, listY + listH - 9, '#8f80a3');
    if (page.footer) Font.draw(ctx, page.footer, x + w / 2, listY + listH + 1, '#8f80a3', { align: 'center' });
  }
}
