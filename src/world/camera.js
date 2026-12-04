// Cámara que sigue a un personaje con suavizado y paneos guionizados.
// Los límites cambian con el mapa (piso, urbanización, garaje o azotea).
import { WORLD } from './layout.js';
import { clamp, easeInOut } from '../core/util.js';

export class Camera {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.target = null;
    this.pan = null;
    this.offsetY = -14;   // centramos un poco por encima de los pies
    this.shake = 0;
    this.bounds = { w: WORLD.w, h: WORLD.h };
  }

  /** top < 0 deja ver un poco de cielo por encima del mapa (para que el HUD no tape nada). */
  setBounds(w, h, top = 0) { this.bounds = { w, h, top }; }

  follow(ch) { this.target = ch; this.pan = null; }

  /** Centro deseado → esquina superior izquierda limitada al mundo. */
  clampTo(cx, cy, view) {
    const B = this.bounds;
    let x = cx - view.w / 2;
    let y = cy - view.h / 2;
    if (view.w >= B.w) x = (B.w - view.w) / 2;
    else x = clamp(x, 0, B.w - view.w);
    const top = B.top || 0;
    if (view.h >= B.h - top) y = (B.h + top - view.h) / 2;
    else y = clamp(y, top, B.h - view.h);
    return { x, y };
  }

  snap(view) {
    if (!this.target) return;
    const p = this.clampTo(this.target.x, this.target.y + this.offsetY, view);
    this.x = p.x; this.y = p.y;
  }

  snapTo(cx, cy, view) {
    const p = this.clampTo(cx, cy, view);
    this.x = p.x; this.y = p.y;
    this.target = null;
  }

  panTo(cx, cy, dur, view) {
    return new Promise((resolve) => {
      if (this.pan && this.pan.resolve) this.pan.resolve();
      this.pan = { fromX: this.x, fromY: this.y, cx, cy, t: 0, dur: Math.max(0.01, dur), resolve, view };
      this.target = null;
    });
  }

  update(dt, view) {
    if (this.pan) {
      const p = this.pan;
      p.t += dt;
      const k = easeInOut(Math.min(1, p.t / p.dur));
      const to = this.clampTo(p.cx, p.cy, view);
      this.x = p.fromX + (to.x - p.fromX) * k;
      this.y = p.fromY + (to.y - p.fromY) * k;
      if (p.t >= p.dur) { this.pan = null; p.resolve(); }
    } else if (this.target) {
      const to = this.clampTo(this.target.x, this.target.y + this.offsetY, view);
      const a = 1 - Math.exp(-dt * 9);
      this.x += (to.x - this.x) * a;
      this.y += (to.y - this.y) * a;
      if (Math.abs(to.x - this.x) < 0.3) this.x = to.x;
      if (Math.abs(to.y - this.y) < 0.3) this.y = to.y;
    } else {
      const to = this.clampTo(this.x + view.w / 2, this.y + view.h / 2, view);
      this.x = to.x; this.y = to.y;
    }
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt);
  }

  /** Posición final redondeada (con temblor opcional). */
  view() {
    const s = this.shake > 0 ? Math.round((Math.random() - 0.5) * 3 * Math.min(1, this.shake * 4)) : 0;
    return { x: Math.round(this.x) + s, y: Math.round(this.y) };
  }
}
