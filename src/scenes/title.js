// Pantalla de título: noche de diciembre en Madrid, nieve y los dos protagonistas.
import { Font } from '../core/font.js';
import { Audio } from '../core/audio.js';
import { Music } from '../core/music.js';
import { Save } from '../core/save.js';
import { R, P, disc } from '../art/pixels.js';
import { PAL } from '../art/palette.js';
import { Snow } from '../systems/particles.js';
import { panel } from '../systems/dialogue.js';
import { getCharacterSprites } from '../art/characters.js';
import { icon } from '../ui/icons.js';
import { Menu } from '../ui/menu.js';
import { placeNav } from '../ui/touch.js';
import { settingsPage, installApp } from '../ui/settings.js';
import { Install } from '../ui/install.js';

export class TitleScene {
  constructor(game) {
    this.game = game;
    this.screen = game.screen;
    this.input = game.input;
    this.snow = new Snow(80);
    this.t = 0;
    this.sel = 0;
    this.confirm = false;
    this.rects = [];
    this.menu = new Menu(this.screen, this.input);
  }

  enter() {
    this.t = 0;
    this.sel = 0;
    this.confirm = false;
    this.hasSave = Save.hasGame();
    this.items = this.hasSave ? ['Continuar', 'Nueva partida'] : ['Empezar'];
    // Ajustes (controles, sonido) e instalar la app, disponibles desde el principio
    if (this.game.settings.infinite) this.items.push('Modo infinito (Navidad)');
    this.items.push('Ajustes');
    if (!Install.standalone()) this.items.push('Instalar la app');
    this.menu.close();
    Music.play('titulo', 1.2);
    this.game.setFade(1);
    this.game.fadeTo(0, 0.9);
  }

  update(dt) {
    this.t += dt;
    this.snow.update(dt);
    this.input.controlsEnabled = false;   // aquí no hay joystick: ▲ ▼ OK
    const p1 = this.input.p1;
    const bx = this.screen.w - this.screen.safe.right - 20, by = this.screen.safe.top + 4;
    const buttons = [
      { id: 'settings', x: bx, y: by, w: 16, h: 16 },
      { id: 'sound', x: bx - 19, y: by, w: 16, h: 16 },
    ];
    this.buttons = buttons;
    this.input.setUiButtons(buttons);
    if (this.input.takeUi('sound')) this.game.toggleMute();
    if (this.input.takeUi('settings')) { if (this.menu.open) this.menu.close(); else { Audio.sfx('select'); settingsPage(this.game, this.menu); } }
    if (this.menu.open) { this.menu.update(dt); return; }
    const items = this.confirm ? ['Sí, empezar de cero', 'No'] : this.items;
    if (p1.take('up')) { this.sel = (this.sel + items.length - 1) % items.length; Audio.sfx('select'); }
    if (p1.take('down')) { this.sel = (this.sel + 1) % items.length; Audio.sfx('select'); }
    const tap = this.input.takeTap();
    if (tap) {
      const i = this.rects.findIndex((r) => tap.x >= r.x && tap.x < r.x + r.w && tap.y >= r.y && tap.y < r.y + r.h);
      if (i >= 0) { this.sel = i; this.pick(items[i]); return; }
    }
    if (p1.take('a')) this.pick(items[this.sel]);
    if (p1.take('debug')) this.game.go('play', 'prologo');
  }

  async pick(label) {
    Audio.sfx('confirm');
    if (label === 'Nueva partida') { this.confirm = true; this.sel = 1; return; }
    if (label === 'No') { this.confirm = false; this.sel = 0; return; }
    if (label === 'Ajustes') { settingsPage(this.game, this.menu); return; }
    if (label === 'Modo infinito (Navidad)') { await this.game.fadeTo(1, 0.6); this.game.go('play', 'infinito'); return; }
    if (label === 'Instalar la app') { installApp(this.menu); return; }
    await this.game.fadeTo(1, 0.6);
    if (label === 'Continuar') this.game.go('play', 'continuar', Save.load());
    else this.game.go('play', 'nueva');
  }

  render(ctx) {
    const s = this.screen;
    const t = this.t;
    const g = ctx.createLinearGradient(0, 0, 0, s.h);
    g.addColorStop(0, '#0d0b28');
    g.addColorStop(0.65, '#2b2766');
    g.addColorStop(1, '#5a4782');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s.w, s.h);
    for (let i = 0; i < 70; i++) {
      const x = (i * 131) % s.w, y = (i * 71) % Math.round(s.h * 0.55);
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.1 + i * 1.7));
      ctx.fillStyle = `rgba(255,250,230,${tw})`;
      ctx.fillRect(x, y, 1, 1);
    }
    disc(ctx, 34, 30, 10, '#f6f1d8');
    disc(ctx, 39, 27, 9, '#151338');

    // Título (posición calculada antes para colocar el menú y el edificio)
    const big = s.w >= 300 && s.h >= 240 ? 3 : 2;
    const top = s.safe.top + Math.max(12, Math.round(s.h * 0.07));
    const small = big - 1 || 1;
    const titleBottom = top + 11 * small + 8 + 11 * big + 12;

    // Edificio con nuestro piso (3ª planta) iluminado; más alto si hay sitio
    const bw = Math.min(150, Math.round(s.w * 0.6));
    const bx = Math.round((s.w - bw) / 2);
    const groundY = s.h - s.safe.bottom - 22;
    const fh = 18;
    const floors = Math.max(3, Math.min(12, Math.floor((groundY - titleBottom - 44) / fh)));
    const by = groundY - floors * fh;
    R(ctx, bx, by, bw, floors * fh, '#3a345e');
    R(ctx, bx, by - 3, bw, 3, '#e8eef7');
    for (let f = 0; f < floors; f++) {
      const wy = by + f * fh + 5;
      const ours = f === floors - 4;
      for (let wx = bx + 8; wx < bx + bw - 10; wx += 16) {
        const lit = ours || ((wx * 3 + f * 7) % 5 === 0);
        R(ctx, wx, wy, 9, 8, lit ? (ours ? '#ffd98a' : '#e9c77e') : '#25213f');
        if (ours) { R(ctx, wx, wy + 8, 9, 1, '#b07a3a'); }
      }
      if (ours) {
        R(ctx, bx - 6, wy + 9, bw + 12, 2, '#cfd6e6');
        for (let k = bx - 6; k < bx + bw + 6; k += 6) {
          const on = Math.floor(t * 2 + k) % 3 !== 0;
          P(ctx, k, wy + 12, on ? ['#ff5a5a', '#ffd84a', '#5ad1ff', '#7dff8a'][(k / 6) % 4 | 0] : '#5a4a5a');
        }
      }
    }
    R(ctx, 0, groundY, s.w, s.h - groundY, '#e8eef7');
    R(ctx, 0, groundY, s.w, 1, '#ffffff');

    // Helen y Pablo
    const hs = getCharacterSprites('helen'), ps = getCharacterSprites('pablo');
    const hop = (ph) => Math.max(0, Math.round(Math.sin(t * 3 + ph) * 3)) * (Math.sin(t * 0.7 + ph) > 0.6 ? 1 : 0);
    const cx = Math.round(s.w / 2);
    const blinkH = (t % 4) < 0.12, blinkP = ((t + 1.7) % 5) < 0.12;
    ctx.drawImage(blinkH ? hs.blink.down : hs.stand.down, cx - 22, groundY - 32 - hop(0));
    ctx.drawImage(blinkP ? ps.blink.down : ps.stand.down, cx - 2, groundY - 32 - hop(1.3));
    Font.draw(ctx, '♥', cx - 1, groundY - 44 + Math.round(Math.sin(t * 2.5) * 2), '#e0475b', { align: 'center' });

    this.snow.render(ctx, s.w, s.h);

    // Título
    Font.draw(ctx, 'Un Día en', s.w / 2, top, '#e9dcf0', { scale: small, align: 'center', shadow: '#1f1828' });
    Font.draw(ctx, 'Nuestra Nueva Vida', s.w / 2, top + 11 * small + 4, PAL.gold, { scale: big, align: 'center', shadow: '#7d1f2b' });
    Font.draw(ctx, 'Para Helen ♥ · Navidad 2026', s.w / 2, top + 11 * small + 8 + 11 * big, '#f7a8c4', { align: 'center' });

    // Menú (entre el título y el edificio)
    const items = this.confirm ? ['Sí, empezar de cero', 'No'] : this.items;
    const rowH = this.input.touchMode ? 20 : 14;   // con el dedo, filas más altas
    const mw = Math.max(...items.map((i) => Font.measure(i))) + 28;
    const mh = items.length * rowH + 8 + (this.confirm ? 13 : 0);
    const mx = Math.round((s.w - mw) / 2);
    const my = Math.max(titleBottom + 4, Math.min(by - mh - 10, titleBottom + 26));
    if (t > 0.4) {
      panel(ctx, mx, my, mw, mh);
      if (!this.menu.open) placeNav(this.input, s, { x: mx, y: my, w: mw, h: mh });
      let iy = my + 5;
      if (this.confirm) { Font.draw(ctx, '¿Borrar la partida?', mx + mw / 2, iy, '#f7a8c4', { align: 'center' }); iy += 13; }
      this.rects = [];
      items.forEach((it, i) => {
        this.rects.push({ x: mx - 6, y: iy - 2, w: mw + 12, h: rowH });
        const sel = i === this.sel;
        const ty = iy + Math.floor((rowH - 14) / 2);
        if (sel) Font.draw(ctx, '▶', mx + 7 + (Math.floor(t * 4) % 2), ty, PAL.gold);
        Font.draw(ctx, it, mx + 17, ty, sel ? '#fff3c8' : '#d9cbb6');
        iy += rowH;
      });
    }
    const hint = this.input.touchMode ? 'Toca una opción' : this.input.lastDevice === 'gamepad' ? 'Mando: stick + A · Menú: pausa' : 'Flechas/WASD + Espacio · Esc: pausa';
    Font.draw(ctx, hint, s.w / 2, s.h - s.safe.bottom - 13, '#8a7ea4', { align: 'center' });

    // botón de sonido
    for (const b of this.buttons || []) {
      panel(ctx, b.x, b.y, b.w, b.h, true);
      const ic = b.id === 'settings' ? icon('menu') : icon(Audio.muted ? 'soundOff' : 'soundOn');
      ctx.drawImage(ic, b.x + Math.floor((b.w - ic.width) / 2), b.y + Math.floor((b.h - ic.height) / 2));
    }
    this.menu.render(ctx);
  }
}
