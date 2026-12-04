// Sonido sintetizado con Web Audio (sin archivos): efectos retro de 16 bits.
// La música vive en core/music.js. En iPhone el audio solo arranca tras un toque.

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.volume = 0.8;
    this.noise = null;
    this.lastBlip = 0;
    const unlock = () => this.unlock();
    for (const ev of ['pointerup', 'touchend', 'keydown', 'mousedown', 'click']) {
      window.addEventListener(ev, unlock, { capture: true, passive: true });
    }
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) this.ctx.suspend().catch(() => {});
      else this.ctx.resume().catch(() => {});
    });
  }

  unlock() {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.connect(this.ctx.destination);
        this.applyVolume();
        const len = this.ctx.sampleRate;
        this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = this.noise.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      }
      if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
    } catch (_) { /* sin audio */ }
  }

  get ready() { return !!this.ctx && this.ctx.state === 'running'; }

  setMuted(m) { this.muted = !!m; this.applyVolume(); }
  toggleMute() { this.setMuted(!this.muted); return this.muted; }
  setVolume(v) { this.volume = v; this.applyVolume(); }
  applyVolume() {
    if (this.master) this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume * 0.5, this.ctx.currentTime, 0.02);
  }

  // --- Bloques básicos ---
  tone({ type = 'square', f = 440, f2 = null, t = 0.08, vol = 0.2, attack = 0.005, at = 0 }) {
    if (!this.ready) return;
    const c = this.ctx;
    const t0 = c.currentTime + at;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t0 + t);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + t);
    o.connect(g).connect(this.master);
    o.start(t0);
    o.stop(t0 + t + 0.02);
  }

  noiseBurst({ t = 0.15, vol = 0.2, freq = 1200, q = 0.8, type = 'bandpass', f2 = null, at = 0 }) {
    if (!this.ready) return;
    const c = this.ctx;
    const t0 = c.currentTime + at;
    const src = c.createBufferSource();
    src.buffer = this.noise;
    const filt = c.createBiquadFilter();
    filt.type = type;
    filt.frequency.setValueAtTime(freq, t0);
    if (f2) filt.frequency.exponentialRampToValueAtTime(f2, t0 + t);
    filt.Q.value = q;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + t);
    src.connect(filt).connect(g).connect(this.master);
    src.start(t0, Math.random() * 0.5);
    src.stop(t0 + t + 0.02);
  }

  notes(list, type = 'square', vol = 0.08, len = 0.1) {
    list.forEach(([f, at], i) => this.tone({ type, f, t: len, vol, at: at != null ? at : i * len }));
  }

  // --- Catálogo de efectos ---
  sfx(name, opt = {}) {
    if (!this.ready || this.muted) return;
    switch (name) {
      case 'blip': {
        const now = this.ctx.currentTime;
        if (now - this.lastBlip < 0.045) return;
        this.lastBlip = now;
        this.tone({ type: 'square', f: opt.pitch || 520, t: 0.035, vol: 0.05 });
        break;
      }
      case 'select': this.tone({ type: 'triangle', f: 700, t: 0.05, vol: 0.12 }); break;
      case 'confirm':
        this.tone({ type: 'square', f: 660, t: 0.06, vol: 0.08 });
        this.tone({ type: 'square', f: 990, t: 0.09, vol: 0.08, at: 0.05 });
        break;
      case 'cancel': this.tone({ type: 'square', f: 440, f2: 260, t: 0.1, vol: 0.07 }); break;
      case 'pop': {
        const p = opt.pitch || 1;
        this.tone({ type: 'sine', f: 320 * p, f2: 900 * p, t: 0.09, vol: 0.18 });
        break;
      }
      case 'poof': this.noiseBurst({ t: 0.18, vol: 0.12, freq: 900, f2: 300 }); break;
      case 'door':
        this.noiseBurst({ t: 0.08, vol: 0.18, freq: 2500, q: 2 });
        this.tone({ type: 'sine', f: 140, f2: 90, t: 0.12, vol: 0.25, at: 0.02 });
        break;
      case 'unlock':
        this.tone({ type: 'square', f: 1800, t: 0.03, vol: 0.06 });
        this.tone({ type: 'square', f: 1300, t: 0.04, vol: 0.06, at: 0.07 });
        break;
      case 'chime':
        this.tone({ type: 'sine', f: 1319, t: 0.6, vol: 0.12 });
        this.tone({ type: 'sine', f: 988, t: 0.8, vol: 0.12, at: 0.16 });
        break;
      case 'ding':   // ascensor
        this.tone({ type: 'sine', f: 1568, t: 0.9, vol: 0.12 });
        this.tone({ type: 'sine', f: 1175, t: 1.1, vol: 0.1, at: 0.22 });
        break;
      case 'thud':
        this.tone({ type: 'sine', f: 150, f2: 45, t: 0.25, vol: 0.4 });
        this.noiseBurst({ t: 0.12, vol: 0.2, freq: 400, type: 'lowpass' });
        break;
      case 'ring':
        for (let i = 0; i < 8; i++) this.tone({ type: 'square', f: i % 2 ? 1250 : 1050, t: 0.07, vol: 0.06, at: i * 0.08 });
        break;
      case 'woosh': this.noiseBurst({ t: opt.t || 0.6, vol: 0.1, freq: 300, f2: 3000, q: 1.2 }); break;
      case 'sparkle':
        [1047, 1319, 1568, 2093].forEach((f, i) => this.tone({ type: 'sine', f, t: 0.18, vol: 0.09, at: i * 0.06 }));
        break;
      case 'heart':
        this.tone({ type: 'triangle', f: 784, t: 0.12, vol: 0.1 });
        this.tone({ type: 'triangle', f: 1047, t: 0.2, vol: 0.1, at: 0.1 });
        break;
      case 'jingle':   // ¡Kibu!
        this.notes([[1047, 0], [1319, 0.1], [1568, 0.2], [2093, 0.3], [1568, 0.45], [2093, 0.55]], 'square', 0.07, 0.11);
        break;
      case 'tick': this.tone({ type: 'square', f: 2200, t: 0.015, vol: 0.03 }); break;
      case 'step':
        this.noiseBurst({ t: 0.035, vol: 0.035, freq: opt.alt ? 900 : 700, q: 1.5, type: 'lowpass' });
        break;
      case 'snore': this.noiseBurst({ t: 0.5, vol: 0.06, freq: 220, f2: 140, q: 3 }); break;
      case 'bark':
        this.tone({ type: 'sawtooth', f: 520, f2: 320, t: 0.09, vol: 0.12 });
        this.tone({ type: 'sawtooth', f: 560, f2: 340, t: 0.09, vol: 0.1, at: 0.14 });
        break;
      case 'yip': this.tone({ type: 'sawtooth', f: 760, f2: 520, t: 0.07, vol: 0.1 }); break;
      case 'hit':    // raqueta
        this.noiseBurst({ t: 0.05, vol: 0.2, freq: 3000, q: 2 });
        this.tone({ type: 'square', f: 880, f2: 660, t: 0.06, vol: 0.06 });
        break;
      case 'bounce': this.tone({ type: 'sine', f: 300, f2: 180, t: 0.06, vol: 0.12 }); break;
      case 'splash': this.noiseBurst({ t: 0.25, vol: 0.14, freq: 1400, f2: 500, q: 0.7 }); break;
      case 'good': this.notes([[784, 0], [1175, 0.06]], 'square', 0.07, 0.08); break;
      case 'perfect': this.notes([[1047, 0], [1319, 0.05], [1568, 0.1]], 'square', 0.07, 0.07); break;
      case 'miss': this.tone({ type: 'triangle', f: 300, f2: 200, t: 0.16, vol: 0.1 }); break;
      case 'win':
        this.notes([[784, 0], [988, 0.12], [1175, 0.24], [1568, 0.36], [1175, 0.52], [1568, 0.62]], 'square', 0.07, 0.13);
        break;
      case 'type': this.tone({ type: 'square', f: 1800 + Math.random() * 400, t: 0.012, vol: 0.025 }); break;
      case 'engine': this.tone({ type: 'sawtooth', f: 80, f2: 120, t: 0.4, vol: 0.06 }); break;
      case 'sizzle': this.noiseBurst({ t: 0.5, vol: 0.06, freq: 5000, q: 0.5, type: 'highpass' }); break;
      default: break;
    }
  }
}

export const Audio = new AudioEngine();
