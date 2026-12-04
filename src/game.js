// Orquestador: escenas, fundidos a negro, ajustes y guardado.
import { Save } from './core/save.js';
import { Audio } from './core/audio.js';
import { Music } from './core/music.js';
import { drawTouchControls } from './ui/touch.js';

export class Game {
  constructor(screen, input) {
    this.screen = screen;
    this.input = input;
    this.settings = Save.loadSettings();
    Audio.setMuted(this.settings.muted);
    Audio.setVolume(this.settings.volume);
    Music.setEnabled(this.settings.music !== false);
    input.setCoop(this.settings.coop || 'off');
    input.setSides(this.settings.stickSide || 'left', this.settings.aSide || 'right');
    this.scene = null;
    this.scenes = {};
    this.fade = { a: 1, from: 1, to: 0, t: 0, dur: 0.01, resolve: null };
    this.time = 0;
  }

  register(name, scene) { this.scenes[name] = scene; }

  go(name, ...args) {
    const next = this.scenes[name];
    if (this.scene && this.scene !== next && this.scene.exit) this.scene.exit();
    this.scene = next;
    if (next.enter) next.enter(...args);
  }

  fadeTo(a, dur = 0.5) {
    return new Promise((resolve) => {
      if (this.fade.resolve) this.fade.resolve();
      this.fade = { a: this.fade.a, from: this.fade.a, to: a, t: 0, dur: Math.max(0.01, dur), resolve };
    });
  }
  setFade(a) {
    if (this.fade.resolve) this.fade.resolve();
    this.fade = { a, from: a, to: a, t: 1, dur: 1, resolve: null };
  }

  toggleMute() {
    this.settings.muted = Audio.toggleMute();
    Save.writeSettings(this.settings);
    return this.settings.muted;
  }
  toggleMusic() {
    this.settings.music = this.settings.music === false;
    Music.setEnabled(this.settings.music);
    Save.writeSettings(this.settings);
    return this.settings.music;
  }

  /** Modo sofá (GDD 1.4): 'off' · 'turnos' (decisiones por turnos) · 'kibu' (2º jugador lleva a Kibu). */
  cycleCoop() {
    const modes = ['off', 'turnos', 'kibu'];
    const next = modes[(modes.indexOf(this.settings.coop || 'off') + 1) % modes.length];
    this.settings.coop = next;
    this.input.setCoop(next);
    Save.writeSettings(this.settings);
    Audio.sfx('select');
    return next;
  }

  /** Ajuste discreto de volumen (GDD 4.3): 25 % → 50 % → 75 % → 100 %. */
  cycleVolume() {
    const levels = [0.25, 0.5, 0.75, 1];
    const i = levels.findIndex((v) => v >= (this.settings.volume || 0.8) - 0.01);
    const next = levels[(i + 1) % levels.length];
    this.settings.volume = next;
    Audio.setVolume(next);
    if (Audio.muted) this.settings.muted = Audio.toggleMute();
    Save.writeSettings(this.settings);
    Audio.sfx('select');
    return next;
  }

  /** Cambia de lado el joystick ('stick') o el botón A ('a'). */
  toggleSide(which) {
    const key = which === 'stick' ? 'stickSide' : 'aSide';
    const def = which === 'stick' ? 'left' : 'right';
    this.settings[key] = (this.settings[key] || def) === 'left' ? 'right' : 'left';
    this.input.setSides(this.settings.stickSide || 'left', this.settings.aSide || 'right');
    Save.writeSettings(this.settings);
    Audio.sfx('select');
  }

  /** Al terminar el juego se desbloquea el modo infinito navideño. */
  unlockInfinite() {
    this.settings.infinite = true;
    Save.writeSettings(this.settings);
  }

  setHitboxes(v) {
    this.settings.showHitboxes = v;
    Save.writeSettings(this.settings);
  }

  update(dt) {
    this.time += dt;
    this.input.update();
    const f = this.fade;
    if (f.t < f.dur) {
      f.t += dt;
      const k = Math.min(1, f.t / f.dur);
      f.a = f.from + (f.to - f.from) * k;
      if (k >= 1 && f.resolve) { const r = f.resolve; f.resolve = null; r(); }
    }
    if (this.scene) this.scene.update(dt);
    Music.update();
  }

  render() {
    const ctx = this.screen.ctx;
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#16121c';
    ctx.fillRect(0, 0, this.screen.w, this.screen.h);
    this.input.setNavButtons([]);   // los menús visibles los vuelven a colocar al dibujarse
    if (this.scene) this.scene.render(ctx);
    if (this.fade.a > 0.001) {
      ctx.fillStyle = `rgba(16,12,22,${this.fade.a})`;
      ctx.fillRect(0, 0, this.screen.w, this.screen.h);
      if (this.scene && this.scene.renderAboveFade) this.scene.renderAboveFade(ctx);
    }
    // táctil: joystick + A mientras se juega; ▲ ▼ OK en menús y elecciones
    const sc = this.scene;
    drawTouchControls(ctx, this.input, this.time, { pulse: !!(sc && sc.hotspot && sc.canControl && sc.canControl()) });
    this.screen.present();
  }
}
