// Gestión del lienzo: resolución interna baja + escalado ENTERO pixel perfect.
// El juego se dibuja en un canvas pequeño (p. ej. 195×422 en iPhone vertical,
// 384×193 en un portátil) y se amplía con vecino más cercano al canvas visible.
import { CONFIG } from '../config.js';
import { clamp } from './util.js';

export class Screen {
  constructor(display) {
    this.display = display;
    this.dctx = display.getContext('2d', { alpha: false });
    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.w = 320;
    this.h = 180;
    this.scale = 1;
    this.ox = 0;
    this.oy = 0;
    this.safe = { top: 0, right: 0, bottom: 0, left: 0 };
    this.listeners = [];

    const onResize = () => this.resize();
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', () => setTimeout(onResize, 150));
    if (window.visualViewport) window.visualViewport.addEventListener('resize', onResize);
    this.resize();
  }

  onResize(fn) { this.listeners.push(fn); }

  resize() {
    const dpr = clamp(window.devicePixelRatio || 1, 1, 4);
    const cssW = Math.max(1, window.innerWidth);
    const cssH = Math.max(1, window.innerHeight);
    const devW = Math.round(cssW * dpr);
    const devH = Math.round(cssH * dpr);
    if (this.display.width !== devW || this.display.height !== devH) {
      this.display.width = devW;
      this.display.height = devH;
    }
    const scale = CONFIG.FORCE_SCALE
      ? clamp(Math.round(CONFIG.FORCE_SCALE), 1, CONFIG.MAX_SCALE)
      : clamp(Math.floor(Math.min(devW, devH) / CONFIG.MIN_SHORT_SIDE), 1, CONFIG.MAX_SCALE);
    const w = Math.floor(devW / scale);
    const h = Math.floor(devH / scale);
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    this.w = w;
    this.h = h;
    this.scale = scale;
    this.ox = Math.floor((devW - w * scale) / 2);
    this.oy = Math.floor((devH - h * scale) / 2);
    this.ctx.imageSmoothingEnabled = false;

    // Márgenes seguros (notch / indicador de inicio del iPhone) en píxeles de juego.
    const cs = getComputedStyle(document.documentElement);
    const k = dpr / scale;
    const read = (name) => Math.ceil((parseFloat(cs.getPropertyValue(name)) || 0) * k);
    this.safe = { top: read('--sat'), right: read('--sar'), bottom: read('--sab'), left: read('--sal') };

    for (const fn of this.listeners) fn(this);
  }

  /** Copia el canvas de juego al canvas visible con escalado entero. */
  present() {
    const d = this.dctx;
    d.imageSmoothingEnabled = false;
    d.webkitImageSmoothingEnabled = false;
    if (this.ox || this.oy) {
      d.fillStyle = '#16121c';
      d.fillRect(0, 0, this.display.width, this.display.height);
    }
    d.drawImage(this.canvas, 0, 0, this.w, this.h, this.ox, this.oy, this.w * this.scale, this.h * this.scale);
  }

  /** Convierte coordenadas de cliente (CSS) a píxeles de juego. */
  toGame(clientX, clientY) {
    const r = this.display.getBoundingClientRect();
    const dx = (clientX - r.left) * (this.display.width / r.width);
    const dy = (clientY - r.top) * (this.display.height / r.height);
    return { x: (dx - this.ox) / this.scale, y: (dy - this.oy) / this.scale };
  }
}
