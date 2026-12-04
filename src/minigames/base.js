// Base de los minijuegos (GDD 1.2 y Fase 3): aprendizaje progresivo y SIN game over.
// Cada minijuego empieza fácil, va exigiendo más ritmo o precisión durante la
// partida y, además, arranca un poquito más difícil cada vez que se repite.
// Al terminar avanza el reloj de la jornada (GDD 2.2).
import { Font } from '../core/font.js';
import { Audio } from '../core/audio.js';
import { R, P } from '../art/pixels.js';
import { PAL } from '../art/palette.js';
import { panel } from '../systems/dialogue.js';
import { icon } from '../ui/icons.js';
import { getCharacterSprites } from '../art/characters.js';

export class Minigame {
  /**
   * @param {object} S  escena de juego (PlayScene)
   * @param {object} cfg { id, title, subtitle, minutes, music, length }
   */
  constructor(S, cfg) {
    this.S = S;
    this.screen = S.screen;
    this.input = S.input;
    this.id = cfg.id;
    this.title = cfg.title;
    this.subtitle = cfg.subtitle || '';
    this.music = cfg.music || 'minijuego';
    this.minutes = cfg.minutes ?? 45;
    this.length = cfg.length || 60;          // duración de la partida (s)
    this.stats = S.mgStats(this.id);
    this.level = Math.min(2, this.stats.plays); // 0 = primera vez
    this.phase = 'intro';
    this.t = 0;
    this.pt = 0;
    this.rt = 0;
    this.score = 0;
    this.stars = 0;
    this.closed = false;
    this.buttons = [];
    this.flash = null;
    this.done = new Promise((r) => { this.resolve = r; });
  }

  // ------------------------------------------------------------------ a sobrescribir
  help() { return []; }
  start() {}
  tick() {}
  draw() {}
  computeStars() { return 1; }
  resultText() { return `Puntos: ${this.score}`; }

  // ------------------------------------------------------------------ utilidades
  /** Sprites del personaje (en el modo Navidad, con gorro de Papá Noel / de elfo). */
  spr(id, variant = null) {
    const parts = [variant, this.S.state.infinite ? 'navidad' : null].filter(Boolean);
    return getCharacterSprites(id, parts.join('-') || null);
  }

  get touch() { return this.input.touchMode; }

  /** Rectángulo de juego centrado (deja sitio para la cabecera y los botones táctiles). */
  stageRect(maxW = 300, maxH = 200) {
    const s = this.screen;
    const top = s.safe.top + 24;
    // en táctil se deja sitio para el joystick y el botón A (siempre visibles)
    const portrait = s.h > s.w;
    const bottom = s.h - s.safe.bottom - (this.touch && portrait ? 72 : 8);
    const side = this.touch && !portrait ? 62 : 4;
    const w = Math.min(s.w - s.safe.left - s.safe.right - side * 2, maxW);
    const h = Math.max(80, Math.min(bottom - top, maxH));
    return { x: Math.round((s.w - w) / 2), y: Math.round(top + Math.max(0, (bottom - top - h) / 2)), w, h };
  }

  /** En táctil se juega con el joystick y el botón A fijos (siempre visibles); cada
   *  minijuego puede definir zonas de toque propias en uiButtons(). */
  layoutButtons() { this.buttons = []; }

  uiButtons() { return this.buttons; }
  held(id) { return this.input.uiDown(id); }
  tapped(id) { return this.input.takeUi(id); }

  /** A / Espacio / E / toque en pantalla (o el botón A táctil). */
  pressA() {
    const p1 = this.input.p1;
    let hit = p1.take('a') || this.tapped('mg_a');
    if (!hit && this.input.takeTap()) hit = true;
    return hit;
  }

  confirm() {
    const p1 = this.input.p1;
    return p1.take('a') || this.tapped('mg_a') || !!this.input.takeTap();
  }

  pop(text, color = '#fff3c8', x = null, y = null) {
    this.flash = { text, color, t: 0, x, y };
  }

  // ------------------------------------------------------------------ ciclo
  update(dt) {
    this.t += dt;
    if (this.flash) { this.flash.t += dt; if (this.flash.t > 0.8) this.flash = null; }
    if (this.phase === 'intro') {
      if (this.t > 0.5 && this.confirm()) {
        this.phase = 'play';
        this.pt = 0;
        Audio.sfx('confirm');
        this.start();
      }
    } else if (this.phase === 'play') {
      this.pt += dt;
      this.tick(dt);
    } else if (this.phase === 'result') {
      this.rt += dt;
      if (this.rt > 0.9 && this.confirm()) this.close();
    }
  }

  finish() {
    if (this.phase === 'result') return;
    this.phase = 'result';
    this.rt = 0;
    this.stars = Math.max(1, Math.min(3, this.computeStars()));
    this.newBest = this.score > (this.stats.best || 0);
    Audio.sfx(this.stars >= 2 ? 'win' : 'good');
  }

  /** Salida anticipada desde el menú de pausa (cuenta como partida terminada). */
  abort() {
    if (this.phase !== 'result') { this.stars = Math.max(1, Math.min(3, this.computeStars())); this.newBest = this.score > (this.stats.best || 0); }
    this.close();
  }

  close() {
    if (this.closed) return;
    this.closed = true;
    this.resolve({ score: this.score, stars: this.stars || 1, newBest: !!this.newBest, played: this.phase !== 'intro' });
  }

  // ------------------------------------------------------------------ dibujo
  render(ctx) {
    const s = this.screen;
    ctx.fillStyle = 'rgba(16,12,22,0.9)';
    ctx.fillRect(0, 0, s.w, s.h);
    const st = this.stageRect(this.maxW, this.maxH);
    this.draw(ctx, st);
    this.drawHeader(ctx, st);
    if (this.flash) {
      const f = this.flash;
      const a = Math.min(1, (0.8 - f.t) / 0.3);
      ctx.globalAlpha = Math.max(0, a);
      Font.draw(ctx, f.text, f.x ?? st.x + st.w / 2, (f.y ?? st.y + st.h * 0.35) - Math.round(f.t * 10), f.color, { align: 'center', shadow: '#1f1828' });
      ctx.globalAlpha = 1;
    }
    this.drawButtons(ctx);
    if (this.phase === 'intro') this.drawIntro(ctx);
    if (this.phase === 'result') this.drawResult(ctx);
  }

  drawHeader(ctx, st) {
    const y = this.screen.safe.top + 5;
    Font.draw(ctx, this.title, st.x, y, PAL.gold, { shadow: '#1f1828' });
    if (this.phase === 'play') {
      const left = Math.max(0, Math.ceil(this.length - this.pt));
      const txt = this.headerRight ? this.headerRight() : `${this.score} pts · ${left} s`;
      Font.draw(ctx, txt, st.x + st.w, y, '#fff3c8', { align: 'right', shadow: '#1f1828' });
    }
  }

  drawButtons(ctx) {
    for (const b of this.buttons) {
      const down = this.input.uiDown(b.id);
      panel(ctx, b.x, b.y, b.w, b.h, true);
      if (down) R(ctx, b.x + 2, b.y + 2, b.w - 4, b.h - 4, 'rgba(246,196,83,0.35)');
      Font.draw(ctx, b.label, b.x + b.w / 2, b.y + Math.round(b.h / 2) - 5, down ? '#fff3c8' : '#e3d5c2', { align: 'center' });
    }
  }

  drawIntro(ctx) {
    const s = this.screen;
    const lines = this.help().flatMap((l) => Font.wrap(l, Math.min(250, s.w - 40)));
    const w = Math.min(s.w - 16, 270);
    const extra = [this.level > 0 ? `Nivel ${this.level + 1} · ¡cada vez un poquito más difícil!` : 'Primera vez: empieza suave y va subiendo', this.stats.best ? `Tu récord: ${this.stats.best}` : null].filter(Boolean);
    const h = 34 + (this.subtitle ? 11 : 0) + lines.length * Font.LINE + extra.length * Font.LINE + 20;
    const x = Math.round((s.w - w) / 2), y = Math.max(s.safe.top + 4, Math.round((s.h - h) / 2));
    panel(ctx, x, y, w, h);
    Font.draw(ctx, this.title, x + w / 2, y + 6, PAL.gold, { scale: 1, align: 'center', shadow: '#1f1828' });
    let cy = y + 19;
    if (this.subtitle) { Font.draw(ctx, this.subtitle, x + w / 2, cy, '#f7a8c4', { align: 'center' }); cy += 11; }
    cy += 3;
    for (const l of lines) { Font.draw(ctx, l, x + 10, cy, '#fbf3e4'); cy += Font.LINE; }
    cy += 2;
    for (const l of extra) { Font.draw(ctx, l, x + 10, cy, '#a596b5'); cy += Font.LINE; }
    const blink = Math.floor(this.t * 2) % 2 === 0;
    if (this.t > 0.5 && blink) Font.draw(ctx, this.touch ? 'Toca para empezar' : 'Pulsa A / Espacio para empezar', x + w / 2, y + h - 14, PAL.gold, { align: 'center' });
  }

  drawResult(ctx) {
    const s = this.screen;
    const txt = [].concat(this.resultText());
    const w = Math.min(s.w - 16, 240);
    const h = 64 + txt.length * Font.LINE + (this.newBest ? 12 : 0);
    const x = Math.round((s.w - w) / 2), y = Math.max(s.safe.top + 4, Math.round((s.h - h) / 2));
    panel(ctx, x, y, w, h);
    const msg = ['¡Bien hecho!', '¡Muy bien!', '¡Increíble!'][this.stars - 1] || '¡Bien hecho!';
    Font.draw(ctx, msg, x + w / 2, y + 6, PAL.gold, { align: 'center', shadow: '#1f1828' });
    // estrellas
    const star = icon('star');
    for (let i = 0; i < 3; i++) {
      const sx = x + w / 2 - 22 + i * 16, sy = y + 22;
      const on = i < this.stars && this.rt > 0.15 + i * 0.18;
      if (on) ctx.drawImage(star, sx, sy, star.width * 2, star.height * 2);
      else { ctx.globalAlpha = 0.25; ctx.drawImage(star, sx, sy, star.width * 2, star.height * 2); ctx.globalAlpha = 1; }
    }
    let cy = y + 42;
    for (const l of txt) { Font.draw(ctx, l, x + w / 2, cy, '#fbf3e4', { align: 'center' }); cy += Font.LINE; }
    if (this.newBest) { Font.draw(ctx, '¡Nuevo récord!', x + w / 2, cy, '#f7a8c4', { align: 'center' }); cy += 12; }
    if (this.rt > 0.9 && Math.floor(this.rt * 2) % 2 === 0) Font.draw(ctx, this.touch ? 'Toca para continuar' : 'Pulsa A para continuar', x + w / 2, y + h - 13, '#a596b5', { align: 'center' });
  }
}

/** Dibuja un sprite de personaje con escala entera en coordenadas de pantalla. */
export function drawSprite(ctx, img, x, y, scale = 1, flip = false) {
  if (!img) return;
  if (flip) {
    ctx.save();
    ctx.translate(Math.round(x) + img.width * scale, Math.round(y));
    ctx.scale(-1, 1);
    ctx.drawImage(img, 0, 0, img.width * scale, img.height * scale);
    ctx.restore();
  } else ctx.drawImage(img, Math.round(x), Math.round(y), img.width * scale, img.height * scale);
}

/** Barra de progreso pixel art. */
export function bar(ctx, x, y, w, h, k, color, back = '#3b2d4a') {
  R(ctx, x, y, w, h, '#1f1828');
  R(ctx, x + 1, y + 1, w - 2, h - 2, back);
  R(ctx, x + 1, y + 1, Math.round((w - 2) * Math.max(0, Math.min(1, k))), h - 2, color);
}

export { R, P, Font, PAL, panel, Audio };
