// Partículas sencillas: polvo al montar muebles, destellos, corazones y nieve.
import { rand, choice } from '../core/util.js';
import { R, P } from '../art/pixels.js';

export class Particles {
  constructor() { this.list = []; }

  clear() { this.list.length = 0; }

  puff(x, y, n = 10, spread = 10) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2);
      this.list.push({
        kind: 'dust', x: x + rand(-spread, spread), y: y + rand(-3, 2),
        vx: Math.cos(a) * rand(8, 26), vy: Math.sin(a) * rand(4, 12) - 10,
        life: rand(0.45, 0.8), t: 0, s: choice([2, 3, 3, 4]), fx: false,
      });
    }
  }

  sparkle(x, y, n = 8) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2);
      const v = rand(14, 34);
      this.list.push({ kind: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 8, life: rand(0.5, 0.9), t: 0, fx: true });
    }
  }

  hearts(x, y, n = 3) {
    for (let i = 0; i < n; i++) {
      this.list.push({ kind: 'heart', x: x + rand(-6, 6), y, vx: rand(-4, 4), vy: rand(-22, -14), life: rand(1, 1.5), t: rand(-0.25 * i, 0), fx: true });
    }
  }

  update(dt) {
    for (const p of this.list) {
      p.t += dt;
      if (p.t < 0) continue;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'dust') { p.vx *= 0.92; p.vy *= 0.92; }
      if (p.kind === 'spark') { p.vy += 40 * dt; }
      if (p.kind === 'heart') { p.vx = Math.sin(p.t * 6) * 6; }
    }
    this.list = this.list.filter((p) => p.t < p.life);
  }

  render(ctx, camX, camY, fxLayer) {
    for (const p of this.list) {
      if (p.t < 0 || p.fx !== fxLayer) continue;
      const k = p.t / p.life;
      const x = Math.round(p.x - camX), y = Math.round(p.y - camY);
      if (p.kind === 'dust') {
        ctx.globalAlpha = 1 - k;
        R(ctx, x, y, p.s, p.s, '#f4ecdf');
        ctx.globalAlpha = 1;
      } else if (p.kind === 'spark') {
        const c = k < 0.5 ? '#fff6c8' : '#f2c14e';
        P(ctx, x, y, c);
        if (k < 0.6) { P(ctx, x - 1, y, c); P(ctx, x + 1, y, c); P(ctx, x, y - 1, c); P(ctx, x, y + 1, c); }
      } else if (p.kind === 'heart') {
        ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
        R(ctx, x, y, 2, 1, '#e0475b'); R(ctx, x + 3, y, 2, 1, '#e0475b');
        R(ctx, x - 1, y + 1, 7, 2, '#e0475b');
        R(ctx, x, y + 3, 5, 1, '#e0475b'); R(ctx, x + 1, y + 4, 3, 1, '#e0475b'); P(ctx, x + 2, y + 5, '#e0475b');
        P(ctx, x, y + 1, '#ff9aa8');
        ctx.globalAlpha = 1;
      }
    }
  }
}

/** Nieve para pantallas de Navidad (coordenadas de pantalla). */
export class Snow {
  constructor(n = 70) {
    this.flakes = Array.from({ length: n }, () => this.spawn(true));
  }
  spawn(anyY) {
    return { x: Math.random(), y: anyY ? Math.random() : -0.02, v: rand(0.04, 0.12), s: Math.random() < 0.25 ? 2 : 1, p: rand(0, 6) };
  }
  update(dt) {
    for (let i = 0; i < this.flakes.length; i++) {
      const f = this.flakes[i];
      f.y += f.v * dt;
      f.p += dt;
      if (f.y > 1.02) this.flakes[i] = this.spawn(false);
    }
  }
  render(ctx, w, h, alpha = 1) {
    ctx.fillStyle = `rgba(255,255,255,${0.85 * alpha})`;
    for (const f of this.flakes) {
      const x = Math.round(f.x * w + Math.sin(f.p * 1.3) * 4);
      const y = Math.round(f.y * h);
      ctx.fillRect(x, y, f.s, f.s);
    }
  }
}
