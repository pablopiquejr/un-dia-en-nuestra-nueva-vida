// Carta Final de Navidad (GDD 5.1, texto definido).
import { Font } from '../core/font.js';
import { Audio } from '../core/audio.js';
import { Music } from '../core/music.js';
import { R, P, disc } from '../art/pixels.js';
import { PAL } from '../art/palette.js';
import { Snow } from '../systems/particles.js';
import { panel } from '../systems/dialogue.js';
import { getCharacterSprites } from '../art/characters.js';
import { placeNav } from '../ui/touch.js';

export const LETTER = {
  to: 'Para Helen ♥',
  body: 'Mi amor, este jueguito no deja de ser una pequeña muestra y simulación de todo lo bonito que será nuestra vida juntos en este nuevo piso. Da igual dónde nos lleve el camino: sé con total certeza que allá donde estemos, siempre que estemos juntos, seremos inmensamente felices. Te quiero muchísimo, cosita, y tengo unas ganas infinitas de pasar una vida entera a tu lado.',
  finale: '¡Feliz Navidad!',
  sign: 'Pablo',
};

const CPS = 30;

export class LetterScene {
  constructor(game) {
    this.game = game;
    this.screen = game.screen;
    this.input = game.input;
    this.snow = new Snow(90);
    this.t = 0;
  }

  enter(mode) {
    this.mode = mode || 'cama';
    // Kibu (el deseo de los dos) también sale en la carta si ya ha aparecido hoy
    const play = this.game.scenes.play;
    this.withKibu = !!(play && play.kibuBrain && play.kibuBrain.revealed);
    this.t = 0;
    this.stage = 'text';
    this.page = 0;
    this.shown = 0;
    this.sel = 0;
    this.finaleT = 0;
    this.rects = [];
    Music.play('carta', 0.8);
    this.game.setFade(1);
    this.game.fadeTo(0, 1.6);
  }

  exit() {}

  card() {
    const s = this.screen;
    const w = Math.min(s.w - 16, 300);
    const big = w >= 230 ? 2 : 1;
    const lines = Font.wrap(LETTER.body, w - 30);
    // alto ajustado al texto (y como mínimo lo que necesita el final)
    const needed = 18 + 11 * big + 6 + lines.length * Font.LINE + 24;
    const maxH = s.h - s.safe.top - s.safe.bottom - 20;
    const h = Math.min(maxH, Math.max(needed, 150));
    const x = Math.round((s.w - w) / 2);
    const y = Math.round(s.safe.top + (s.h - s.safe.top - s.safe.bottom - h) / 2);
    const textTop = y + 18 + 11 * big;
    const textBottom = y + h - 20;
    const perPage = Math.max(3, Math.floor((textBottom - textTop) / Font.LINE));
    const pages = [];
    for (let i = 0; i < lines.length; i += perPage) pages.push(lines.slice(i, i + perPage));
    return { x, y, w, h, big, textTop, pages };
  }

  update(dt) {
    this.t += dt;
    this.snow.update(dt);
    this.input.setUiButtons([]);
    this.input.controlsEnabled = false;
    const p1 = this.input.p1;
    const C = this.card();
    if (this.stage === 'text') {
      const page = C.pages[Math.min(this.page, C.pages.length - 1)];
      const total = page.reduce((n, l) => n + Font.visibleLength(l), 0);
      if (this.t > 1.2 && this.shown < total) {
        const before = Math.floor(this.shown);
        this.shown = Math.min(total, this.shown + dt * CPS);
        if (Math.floor(this.shown) !== before && Math.floor(this.shown) % 3 === 0) Audio.sfx('blip', { pitch: 760 });
      }
      if (p1.take('a') || this.input.takeTap()) {
        if (this.shown < total) this.shown = total;
        else if (this.page < C.pages.length - 1) { this.page++; this.shown = 0; Audio.sfx('tick'); }
        else { this.stage = 'finale'; this.finaleT = 0; Audio.sfx('sparkle'); }
      }
    } else if (this.stage === 'finale') {
      this.finaleT += dt;
      if (this.finaleT > 1.2 && (p1.take('a') || this.input.takeTap())) {
        if (['cena', 'azotea', 'cama'].includes(this.mode)) {
          // final del juego: a la cama (y Pablo, al suelo)
          this.stage = 'leaving';
          this.game.fadeTo(1, 1.2).then(() => this.game.go('play', 'finale', this.mode));
        } else { this.stage = 'menu'; this.sel = 0; }
      }
    } else if (this.stage === 'menu') {
      const n = 3;
      if (p1.take('up')) { this.sel = (this.sel + n - 1) % n; Audio.sfx('select'); }
      if (p1.take('down')) { this.sel = (this.sel + 1) % n; Audio.sfx('select'); }
      const tap = this.input.takeTap();
      if (tap) {
        const i = this.rects.findIndex((r) => tap.x >= r.x && tap.x < r.x + r.w && tap.y >= r.y && tap.y < r.y + r.h);
        if (i >= 0) { this.sel = i; this.choose(); return; }
      }
      if (p1.take('a')) this.choose();
    }
  }

  async choose() {
    Audio.sfx('confirm');
    if (this.sel === 1) { this.enter(this.mode); return; }
    await this.game.fadeTo(1, 0.6);
    if (this.sel === 0) this.game.go('play', 'manana');
    else this.game.go('title');
  }

  // ---------------------------------------------------------------- dibujo
  render(ctx) {
    const s = this.screen;
    const g = ctx.createLinearGradient(0, 0, 0, s.h);
    g.addColorStop(0, '#0c0b26');
    g.addColorStop(0.7, '#2a2560');
    g.addColorStop(1, '#4a3a78');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s.w, s.h);
    for (let i = 0; i < 60; i++) {
      const x = (i * 97) % s.w, y = (i * 53) % Math.round(s.h * 0.6);
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(this.t * 1.3 + i));
      ctx.fillStyle = `rgba(255,250,230,${tw})`;
      ctx.fillRect(x, y, 1, 1);
    }
    disc(ctx, s.w - 30, 26, 9, '#f6f1d8');
    disc(ctx, s.w - 26, 23, 8, '#1a1840');
    // tejados nevados
    for (let x = 0; x < s.w; x += 22) {
      const h = 14 + ((x * 7) % 19);
      R(ctx, x, s.h - h, 20, h, '#1b1838');
      R(ctx, x, s.h - h, 20, 2, '#e8eef7');
      if ((x / 22) % 2 === 0) R(ctx, x + 6, s.h - h + 5, 3, 3, '#ffd98a');
    }
    this.snow.render(ctx, s.w, s.h);

    const C = this.card();
    this.drawCard(ctx, C);
    if (this.stage === 'text') this.drawText(ctx, C);
    else this.drawFinale(ctx, C);
  }

  drawCard(ctx, C) {
    const { x, y, w, h } = C;
    R(ctx, x - 3, y - 3, w + 6, h + 6, '#7d1f2b');
    R(ctx, x - 2, y - 2, w + 4, h + 4, '#b83a3a');
    R(ctx, x - 1, y - 1, w + 2, h + 2, PAL.gold);
    R(ctx, x, y, w, h, '#fff8ea');
    for (let yy = y + 6; yy < y + h; yy += 11) R(ctx, x + 6, yy, w - 12, 1, '#f3e6cf');
    // acebo en las esquinas (dos hojas y tres bayas)
    for (const [cx, cy] of [[x + 3, y + 3], [x + w - 12, y + 3], [x + 3, y + h - 11], [x + w - 12, y + h - 11]]) {
      R(ctx, cx + 1, cy + 2, 4, 2, '#2f7a3d'); R(ctx, cx, cy + 3, 6, 1, '#2f7a3d'); R(ctx, cx + 2, cy + 1, 2, 1, '#4fa05e');
      R(ctx, cx + 4, cy + 4, 4, 2, '#2f7a3d'); R(ctx, cx + 3, cy + 5, 6, 1, '#2f7a3d'); R(ctx, cx + 5, cy + 6, 2, 1, '#4fa05e');
      P(ctx, cx + 5, cy + 2, '#d63a3a'); P(ctx, cx + 6, cy + 3, '#d63a3a'); P(ctx, cx + 4, cy + 3, '#ff6a6a');
    }
    // guirnalda de luces en el borde superior
    const cols = ['#ff5a5a', '#ffd84a', '#5ad1ff', '#7dff8a', '#ff8ad8'];
    for (let i = 0, bx = x + 10; bx < x + w - 10; bx += 12, i++) {
      const on = Math.floor(this.t * 2 + i) % 3 !== 0;
      R(ctx, bx, y - 4, 1, 2, '#2a1d2b');
      R(ctx, bx - 1, y - 2, 3, 3, on ? cols[i % cols.length] : '#5a4a5a');
      if (on) { ctx.fillStyle = 'rgba(255,240,200,0.25)'; ctx.fillRect(bx - 2, y - 3, 5, 5); }
    }
  }

  drawText(ctx, C) {
    const { x, y, w, big } = C;
    Font.draw(ctx, LETTER.to, x + w / 2, y + 8, '#b83a3a', { scale: big, align: 'center' });
    const page = C.pages[Math.min(this.page, C.pages.length - 1)];
    let left = Math.floor(this.shown);
    page.forEach((line, i) => {
      if (left <= 0) return;
      Font.draw(ctx, line, x + 15, C.textTop + i * Font.LINE, '#3a2a36', { limit: left });
      left -= Font.visibleLength(line);
    });
    const total = page.reduce((n, l) => n + Font.visibleLength(l), 0);
    if (this.shown >= total) {
      const bob = Math.floor(this.t * 3) % 2;
      Font.draw(ctx, '▼', x + w - 16, y + C.h - 15 + bob, '#b83a3a');
    }
    if (C.pages.length > 1) Font.draw(ctx, `${this.page + 1}/${C.pages.length}`, x + 12, y + C.h - 15, '#b9a58a');
  }

  drawFinale(ctx, C) {
    const { x, y, w, h } = C;
    const s = this.screen;
    const k = Math.min(1, this.finaleT / 0.8);
    const big = w >= 230 ? 3 : 2;
    const cy = y + Math.round(h * 0.3);
    ctx.globalAlpha = k;
    Font.draw(ctx, LETTER.finale, x + w / 2, cy, PAL.gold, { scale: big, align: 'center', shadow: '#b83a3a' });
    Font.draw(ctx, `Te quiero, cosita ♥`, x + w / 2, cy + 12 * big + 8, '#b83a3a', { align: 'center' });
    Font.draw(ctx, `— ${LETTER.sign}`, x + w / 2, cy + 12 * big + 22, '#3a2a36', { align: 'center' });
    // los dos, juntitos
    const hs = getCharacterSprites('helen'), ps = getCharacterSprites('pablo');
    // los dos (y Kibu) dentro de la tarjeta si caben; si no, justo debajo
    let fy = cy + 12 * big + 34;
    if (fy + 34 >= y + h - 8) fy = y + h + 10;
    if (fy + 34 < s.h - s.safe.bottom - (this.stage === 'menu' && fy > y + h ? 60 : 2)) {
      ctx.drawImage(hs.celebrate, Math.round(x + w / 2 - 22), fy);
      ctx.drawImage(ps.stand.down, Math.round(x + w / 2), fy);
      if (this.withKibu) {
        const ks = getCharacterSprites('kibu');
        const hop = Math.max(0, Math.round(Math.sin(this.t * 4) * 3));
        ctx.drawImage(ks.celebrate, Math.round(x + w / 2 + 20), fy + 14 - hop);
      }
      const hb = Math.round(Math.sin(this.t * 3) * 2);
      Font.draw(ctx, '♥', x + w / 2 + 1, fy - 8 + hb, '#e0475b', { align: 'center' });
    }
    ctx.globalAlpha = 1;
    // destellos
    for (let i = 0; i < 10; i++) {
      const a = this.t * 0.8 + i * 0.63;
      const r = 40 + (i % 3) * 18;
      const px = Math.round(x + w / 2 + Math.cos(a) * r * 1.6), py = Math.round(cy + 8 + Math.sin(a) * r * 0.5);
      if (Math.sin(this.t * 5 + i) > 0.2) { P(ctx, px, py, '#fff6c8'); P(ctx, px - 1, py, PAL.gold); P(ctx, px + 1, py, PAL.gold); P(ctx, px, py - 1, PAL.gold); P(ctx, px, py + 1, PAL.gold); }
    }
    if (this.stage === 'menu') {
      const items = ['Volver a vivir el día', 'Leer la carta otra vez', 'Ir a la pantalla de inicio'];
      const mw = Math.max(...items.map((i) => Font.measure(i))) + 26;
      const rowH = this.input.touchMode ? 20 : 14;
      const mh = items.length * rowH + 8;
      const mx = Math.round((s.w - mw) / 2);
      const my = Math.min(y + h - mh - 6, s.h - s.safe.bottom - mh - 6);
      panel(ctx, mx, my, mw, mh);
      placeNav(this.input, s, { x: mx, y: my, w: mw, h: mh });
      this.rects = [];
      items.forEach((it, i) => {
        const iy = my + 5 + i * rowH + Math.floor((rowH - 14) / 2);
        this.rects.push({ x: mx - 6, y: my + 3 + i * rowH, w: mw + 12, h: rowH });
        const sel = i === this.sel;
        if (sel) Font.draw(ctx, '▶', mx + 6, iy, PAL.gold);
        Font.draw(ctx, it, mx + 16, iy, sel ? '#fff3c8' : '#d9cbb6');
      });
    } else if (this.finaleT > 1.2) {
      const msg = this.input.touchMode ? 'Toca para continuar' : 'Pulsa A / Espacio';
      Font.draw(ctx, msg, s.w / 2, y + h - 14, '#b9a58a', { align: 'center' });
    }
  }
}
