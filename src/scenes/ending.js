// Pantalla de fin (tras «Cómo no.» y el fundido a negro): desbloquea el modo
// infinito navideño.
import { Font } from '../core/font.js';
import { Audio } from '../core/audio.js';
import { Music } from '../core/music.js';
import { PAL } from '../art/palette.js';
import { Snow } from '../systems/particles.js';
import { panel } from '../systems/dialogue.js';
import { getCharacterSprites } from '../art/characters.js';
import { placeNav } from '../ui/touch.js';

const ITEMS = ['Modo infinito navideño', 'Volver a vivir el día', 'Pantalla de inicio'];

export class EndingScene {
  constructor(game) {
    this.game = game;
    this.screen = game.screen;
    this.input = game.input;
    this.snow = new Snow(80);
    this.t = 0;
    this.sel = 0;
    this.rects = [];
  }

  enter() {
    this.t = 0;
    this.sel = 0;
    this.leaving = false;
    Music.play('carta', 1.5);
    this.game.setFade(1);
    this.game.fadeTo(0, 2.2);
  }

  update(dt) {
    this.t += dt;
    this.snow.update(dt);
    this.input.setUiButtons([]);
    this.input.controlsEnabled = false;
    if (this.t < 2.5 || this.leaving) return;
    const p1 = this.input.p1;
    if (p1.take('up')) { this.sel = (this.sel + ITEMS.length - 1) % ITEMS.length; Audio.sfx('select'); }
    if (p1.take('down')) { this.sel = (this.sel + 1) % ITEMS.length; Audio.sfx('select'); }
    const tap = this.input.takeTap();
    if (tap) {
      const i = this.rects.findIndex((r) => tap.x >= r.x && tap.x < r.x + r.w && tap.y >= r.y && tap.y < r.y + r.h);
      if (i >= 0) { this.sel = i; this.pick(); return; }
    }
    if (p1.take('a')) this.pick();
  }

  async pick() {
    Audio.sfx('confirm');
    this.leaving = true;
    await this.game.fadeTo(1, 0.8);
    if (this.sel === 0) this.game.go('play', 'infinito');
    else if (this.sel === 1) this.game.go('play', 'manana');
    else this.game.go('title');
  }

  render(ctx) {
    const s = this.screen;
    ctx.fillStyle = '#0c0a18';
    ctx.fillRect(0, 0, s.w, s.h);
    this.snow.render(ctx, s.w, s.h, Math.min(1, this.t / 2));
    const big = s.w >= 260 ? 3 : 2;
    const cy = s.safe.top + Math.round(s.h * 0.14);
    Font.draw(ctx, 'Fin', s.w / 2, cy, PAL.gold, { scale: big, align: 'center', shadow: '#7d1f2b' });
    Font.draw(ctx, 'Un Día en Nuestra Nueva Vida', s.w / 2, cy + 12 * big + 6, '#e9dcf0', { align: 'center' });
    Font.draw(ctx, 'Gracias por jugar, cosita ♥', s.w / 2, cy + 12 * big + 20, '#f7a8c4', { align: 'center' });
    // los tres
    const fy = cy + 12 * big + 36;
    const hs = getCharacterSprites('helen'), ps = getCharacterSprites('pablo'), ks = getCharacterSprites('kibu');
    ctx.drawImage(hs.stand.down, Math.round(s.w / 2 - 34), fy);
    ctx.drawImage(ps.stand.down, Math.round(s.w / 2 - 12), fy);
    ctx.drawImage(ks.sit.down, Math.round(s.w / 2 + 10), fy + 14);
    if (this.t < 2.5) return;
    const rowH = this.input.touchMode ? 20 : 14;
    const mw = Math.max(...ITEMS.map((i) => Font.measure(i))) + 28;
    const mh = ITEMS.length * rowH + 8;
    const mx = Math.round((s.w - mw) / 2), my = Math.min(fy + 44, s.h - s.safe.bottom - mh - 18);
    panel(ctx, mx, my, mw, mh);
    placeNav(this.input, s, { x: mx, y: my, w: mw, h: mh });
    this.rects = [];
    ITEMS.forEach((it, i) => {
      const iy = my + 5 + i * rowH;
      this.rects.push({ x: mx - 6, y: iy - 2, w: mw + 12, h: rowH });
      const sel = i === this.sel;
      const ty = iy + Math.floor((rowH - 14) / 2);
      if (sel) Font.draw(ctx, '▶', mx + 7, ty, PAL.gold);
      Font.draw(ctx, it, mx + 17, ty, sel ? '#fff3c8' : '#d9cbb6');
    });
    Font.draw(ctx, 'Modo infinito: Navidad, nieve y sin reloj', s.w / 2, my + mh + 4, '#8a7ea4', { align: 'center' });
  }
}
