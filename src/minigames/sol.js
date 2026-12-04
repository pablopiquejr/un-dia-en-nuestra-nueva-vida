// Tomar el sol en la terraza (tipo «rompeladrillos», pero sin rebotes): el sol
// lanza rayos que rompen las nubes y caen; mueve la toalla de Pablo para
// atraparlos y que coja color. Los que se escapan caen sobre Helen... que,
// haga lo que haga, acaba roja como una gamba (y luego no coge nada de moreno).
import { Minigame, bar, R, P, Font, PAL, Audio } from './base.js';
import { getCharacterSprites } from '../art/characters.js';
import { rand, clamp } from '../core/util.js';
import { disc } from '../art/pixels.js';

export class SolGame extends Minigame {
  constructor(S) {
    super(S, { id: 'sol', title: 'Tomar el sol en la terraza', subtitle: 'Atrapa los rayos para Pablo', minutes: 60, length: 45 });
    this.maxW = 240; this.maxH = 240;
  }

  help() {
    return [this.touch ? 'Mueve la toalla de Pablo con el joystick y atrapa los rayos de sol que atraviesan las nubes.' : 'Mueve la toalla de Pablo con ← → (o A/D) y atrapa los rayos de sol que atraviesan las nubes.',
      'Cada rayo rompe la nube que toca. Los que se escapan... van para Helen.'];
  }

  start() {
    this.px = 0.5;                          // toalla de Pablo (0..1)
    this.width = 0.26 - this.level * 0.03;   // ancho de la toalla
    this.rays = [];
    this.spawnT = 0.8;
    this.caught = 0;
    this.missed = 0;
    this.tan = 0;
    this.red = 0;
    this.clouds = [];
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 7; i++) if ((i + row) % 3 !== 1 || row === 0) this.clouds.push({ x: (i + 0.5) / 7, y: 0.22 + row * 0.07, hp: row === 0 ? 2 : 1, puff: 0 });
    }
  }

  tick(dt) {
    const p1 = this.input.p1;
    let mx = 0;
    if (p1.down('left')) mx -= 1;
    if (p1.down('right')) mx += 1;
    if (!mx && p1.axis.mag > 0) mx = p1.axis.x;
    this.px = clamp(this.px + mx * dt * 0.9, this.width / 2, 1 - this.width / 2);
    // el sol dispara rayos, cada vez más rápidos y más inclinados
    this.spawnT -= dt;
    if (this.spawnT <= 0 && this.pt < this.length - 1) {
      this.spawnT = Math.max(0.35, 0.95 - this.pt * 0.012 - this.level * 0.08);
      const ang = rand(-0.5, 0.5) * (0.4 + Math.min(1, this.pt / 30));
      this.rays.push({ x: 0.5, y: 0.1, vx: Math.sin(ang) * 0.35, vy: 0.42 + this.pt * 0.006 + this.level * 0.05 });
    }
    for (const r of this.rays) {
      r.x += r.vx * dt; r.y += r.vy * dt;
      if (r.x < 0.03 || r.x > 0.97) { r.vx = -r.vx; r.x = clamp(r.x, 0.03, 0.97); }
      // atraviesa (y rompe) las nubes
      for (const c of this.clouds) {
        if (c.hp > 0 && Math.abs(r.x - c.x) < 0.07 && Math.abs(r.y - c.y) < 0.03 && !r.hitCloud) {
          r.hitCloud = c;
          c.hp--; c.puff = 0.3;
          if (c.hp <= 0) Audio.sfx('poof');
        }
      }
      if (r.hitCloud && Math.abs(r.y - r.hitCloud.y) >= 0.03) r.hitCloud = null;
      // la toalla de Pablo (abajo)
      if (!r.done && r.y >= 0.86 && r.y <= 0.93 && Math.abs(r.x - this.px) < this.width / 2) {
        r.done = true;
        this.caught++;
        this.tan = Math.min(1, this.tan + 0.045);
        const center = Math.abs(r.x - this.px) < this.width / 6;
        this.score += center ? 12 : 8;
        Audio.sfx(center ? 'perfect' : 'good');
        if (this.caught % 6 === 0) this.pop('¡Pablo se pone moreno!', PAL.gold);
      }
      if (!r.done && r.y > 0.98) {
        r.done = true;
        this.missed++;
        this.red = Math.min(1, this.red + 0.07);
        Audio.sfx('tick');
        if (this.missed % 5 === 1) this.pop('¡Helen, ponte crema!', '#f7a8c4');
      }
    }
    for (const c of this.clouds) c.puff = Math.max(0, c.puff - dt);
    this.rays = this.rays.filter((r) => !r.done && r.y < 1.05);
    if (this.pt >= this.length && !this.rays.length) this.finish();
  }

  headerRight() { return `Rayos ${this.caught || 0} · ${Math.max(0, Math.ceil(this.length - this.pt))} s`; }
  computeStars() { return this.caught >= 40 ? 3 : this.caught >= 22 ? 2 : 1; }
  resultText() { return [`${this.caught} rayos para Pablo: ¡moreno de playa!`, 'Helen: roja como una gamba (y mañana, igual de blanca).']; }

  draw(ctx, st) {
    const t = this.t;
    const g = ctx.createLinearGradient(0, st.y, 0, st.y + st.h);
    g.addColorStop(0, '#4aa9ef'); g.addColorStop(1, '#c4eafc');
    ctx.fillStyle = g; ctx.fillRect(st.x, st.y, st.w, st.h);
    const X = (k) => Math.round(st.x + k * st.w), Y = (k) => Math.round(st.y + k * st.h);
    // el sol con cara
    const sx = X(0.5), sy = Y(0.09);
    disc(ctx, sx, sy, 13, 'rgba(255,240,150,0.35)');
    disc(ctx, sx, sy, 9, '#ffd84a');
    P(ctx, sx - 3, sy - 2, PAL.ink); P(ctx, sx + 3, sy - 2, PAL.ink); R(ctx, sx - 2, sy + 3, 5, 1, PAL.ink);
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + t; R(ctx, Math.round(sx + Math.cos(a) * 14), Math.round(sy + Math.sin(a) * 14), 2, 2, '#ffd84a'); }
    // nubes (los «ladrillos»)
    for (const c of this.clouds || []) {
      if (c.hp <= 0 && c.puff <= 0) continue;
      const cx = X(c.x), cy = Y(c.y);
      ctx.globalAlpha = c.hp > 0 ? 1 : c.puff / 0.3;
      R(ctx, cx - 14, cy - 3, 28, 8, '#2a1d2b');
      R(ctx, cx - 13, cy - 2, 26, 6, c.hp > 1 ? '#dfe6ee' : '#ffffff');
      R(ctx, cx - 8, cy - 5, 12, 4, '#2a1d2b'); R(ctx, cx - 7, cy - 4, 10, 3, c.hp > 1 ? '#dfe6ee' : '#ffffff');
      ctx.globalAlpha = 1;
    }
    // rayos de sol
    for (const r of this.rays || []) {
      const x = X(r.x), y = Y(r.y);
      R(ctx, x - 1, y - 5, 3, 8, '#ffb300');
      R(ctx, x, y - 4, 1, 6, '#fff3a0');
    }
    // terraza
    R(ctx, st.x, Y(0.92), st.w, st.h - Math.round(st.h * 0.92), '#ddd0bc');
    // toalla de Pablo (la «pala»), con él tumbado encima
    const tw = Math.round(this.width * st.w), tx = X(this.px) - Math.round(tw / 2), ty = Y(0.88);
    R(ctx, tx - 1, ty - 1, tw + 2, 9, PAL.ink);
    R(ctx, tx, ty, tw, 7, '#e4f21c');
    for (let k = tx + 2; k < tx + tw - 2; k += 6) R(ctx, k, ty, 2, 7, '#c9d60f');
    const ps = getCharacterSprites('pablo', this.tan > 0.5 ? 'moreno' : null);
    ctx.drawImage(ps.portrait, tx + 2, ty - 12);
    // Helen en su tumbona, cada vez más roja
    const hs = getCharacterSprites('helen', this.red > 0.35 ? 'roja' : null);
    const hx = st.x + st.w - 22, hy = Y(0.92) - 30;
    ctx.drawImage(hs.portrait, hx, hy);
    bar(ctx, st.x + 6, st.y + st.h - 9, 60, 5, this.tan || 0, '#c8865a');
    bar(ctx, st.x + st.w - 66, st.y + st.h - 9, 60, 5, this.red || 0, '#e0475b');
    Font.draw(ctx, 'moreno', st.x + 6, st.y + st.h - 19, '#5a4870');
    Font.draw(ctx, 'rojez', st.x + st.w - 6, st.y + st.h - 19, '#a63a3a', { align: 'right' });
  }
}
