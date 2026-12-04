// Motor de música chiptune "chill" (16 bits) sintetizada con Web Audio.
// Pistas en src/data/tracks.js. Cambia de pista con fundido según el momento del juego.
import { Audio } from './audio.js';
import { TRACKS } from '../data/tracks.js';

const NOTE_INDEX = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
const CHORDS = {
  '': [0, 4, 7], m: [0, 3, 7], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], 7: [0, 4, 7, 10], 6: [0, 4, 7, 9],
  m9: [0, 3, 7, 10, 14], maj9: [0, 4, 7, 11, 14], add9: [0, 4, 7, 14], sus4: [0, 5, 7], sus2: [0, 2, 7],
  '7sus4': [0, 5, 7, 10], dim: [0, 3, 6], 9: [0, 4, 7, 10, 14],
};

export function midiOf(name) {
  const m = /^([A-G](?:#|b)?)(-?\d)$/.exec(name);
  if (!m) return null;
  return (Number(m[2]) + 1) * 12 + NOTE_INDEX[m[1]];
}
const hz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

function parseChord(name) {
  const m = /^([A-G](?:#|b)?)(.*)$/.exec(name);
  return { root: NOTE_INDEX[m[1]], tones: CHORDS[m[2]] || CHORDS[''] };
}

/** Precalcula los eventos de una pista. */
function compile(def) {
  const beats = def.beats || 4;
  const spb = beats * 4;                 // semicorcheas por compás
  const bars = Math.max(def.lead ? def.lead.bars.length : 0, def.chords.length);
  const total = bars * spb;
  const lead = [];
  if (def.lead) {
    const tokens = def.lead.bars.join(' ').trim().split(/\s+/);
    for (let i = 0; i < tokens.length; i++) {
      const midi = midiOf(tokens[i]);
      if (midi == null) continue;
      let len = 1;
      while (tokens[i + len] === '-') len++;
      lead.push({ step: i * 2, midi: midi + (def.lead.transpose || 0), len: len * 2 });
    }
  }
  const pat = (p) => (p ? p.split('') : null);
  const durations = (p) => {
    if (!p) return null;
    return p.map((c, i) => {
      if (c === '.') return 0;
      let j = i + 1;
      while (j < p.length && p[j] === '.') j++;
      return j - i;
    });
  };
  const bass = def.bass && pat(def.bass.pattern);
  return {
    def, beats, spb, total,
    chords: def.chords.map(parseChord),
    lead,
    bass, bassLen: durations(bass),
    arp: def.arp && pat(def.arp.pattern),
    kick: def.drums && pat(def.drums.kick),
    snare: def.drums && pat(def.drums.snare),
    hat: def.drums && pat(def.drums.hat),
  };
}

class Player {
  constructor(engine, name, fadeIn) {
    this.engine = engine;
    this.name = name;
    this.song = compile(TRACKS[name]);
    const ctx = engine.ctx;
    this.bus = ctx.createGain();
    this.bus.gain.setValueAtTime(0.0001, ctx.currentTime);
    this.bus.gain.exponentialRampToValueAtTime(1, ctx.currentTime + fadeIn);
    this.bus.connect(engine.input);
    this.step = 0;
    this.next = ctx.currentTime + 0.08;
    this.stopAt = Infinity;
  }

  fadeOut(sec) {
    const ctx = this.engine.ctx;
    this.bus.gain.cancelScheduledValues(ctx.currentTime);
    this.bus.gain.setValueAtTime(Math.max(0.0001, this.bus.gain.value), ctx.currentTime);
    this.bus.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + sec);
    this.stopAt = ctx.currentTime + sec;
  }

  get finished() { return this.engine.ctx.currentTime > this.stopAt + 1; }

  schedule(until) {
    const s = this.song;
    const sixteenth = 60 / s.def.bpm / 4;
    while (this.next < until && this.next < this.stopAt) {
      let t = this.next;
      if (this.step % 2 === 1 && s.def.swing) t += s.def.swing * sixteenth;
      this.playStep(this.step, t, sixteenth);
      this.next += sixteenth;
      this.step = (this.step + 1) % s.total;
    }
  }

  playStep(step, t, six) {
    const s = this.song, d = s.def, E = this.engine, bus = this.bus;
    const bar = Math.floor(step / s.spb);
    const inBar = step % s.spb;
    const chord = s.chords[bar % s.chords.length];
    const tone = (i, oct) => {
      const n = chord.tones.length;
      return 12 * (oct + 1) + chord.root + chord.tones[i % n] + 12 * Math.floor(i / n);
    };
    if (inBar === 0 && d.pad) {
      for (let i = 0; i < Math.min(4, chord.tones.length); i++) {
        E.pad(bus, hz(tone(i, 3)), t, six * s.spb, d.pad.vol, d.pad.cutoff || 1300);
      }
    }
    if (s.bass) {
      const c = s.bass[inBar % s.bass.length];
      if (c !== '.') {
        const base = 12 * ((d.bass.oct || 2) + 1) + chord.root;
        const midi = c === 'o' ? base + 7 : c === 'h' ? base + 12 : base;
        E.bass(bus, hz(midi), t, six * s.bassLen[inBar % s.bass.length] * 0.9, d.bass.vol);
      }
    }
    if (s.arp) {
      const c = s.arp[inBar % s.arp.length];
      if (c >= '0' && c <= '9') E.voice(bus, d.arp.wave || 'pulse12', hz(tone(Number(c), d.arp.oct || 4)), t, six * 1.6, d.arp.vol);
    }
    for (const ev of s.lead) {
      if (ev.step === step) E.voice(bus, d.lead.wave || 'pulse25', hz(ev.midi), t, six * ev.len * 0.92, d.lead.vol, true);
    }
    const dv = d.drums ? d.drums.vol || 0.4 : 0;
    if (s.kick && s.kick[inBar % s.kick.length] === 'x') E.kick(bus, t, dv);
    if (s.snare && s.snare[inBar % s.snare.length] === 'x') E.snare(bus, t, dv);
    if (s.hat && s.hat[inBar % s.hat.length] === 'x') E.hat(bus, t, dv);
  }
}

class MusicEngine {
  constructor() {
    this.ctx = null;
    this.players = [];
    this.wanted = null;
    this.current = null;
    this.enabled = true;
    this.volume = 0.6;
  }

  ensure() {
    if (this.ctx || !Audio.ctx) return !!this.ctx;
    const ctx = (this.ctx = Audio.ctx);
    this.input = ctx.createGain();
    this.out = ctx.createGain();
    this.out.gain.value = this.enabled ? this.volume : 0;
    const warm = ctx.createBiquadFilter();
    warm.type = 'lowpass';
    warm.frequency.value = 4600;
    this.input.connect(warm).connect(this.out).connect(Audio.master);
    // eco suave para el ambiente "chill"
    const send = ctx.createGain(); send.gain.value = 0.22;
    const delay = ctx.createDelay(1); delay.delayTime.value = 0.33;
    const fb = ctx.createGain(); fb.gain.value = 0.3;
    const dlp = ctx.createBiquadFilter(); dlp.type = 'lowpass'; dlp.frequency.value = 2200;
    this.input.connect(send).connect(delay).connect(dlp).connect(this.out);
    dlp.connect(fb).connect(delay);
    // formas de onda de pulso (sonido de consola de 16 bits)
    this.waves = { pulse12: pulse(ctx, 0.125), pulse25: pulse(ctx, 0.25) };
    return true;
  }

  setEnabled(on) {
    this.enabled = !!on;
    if (this.out) this.out.gain.setTargetAtTime(this.enabled ? this.volume : 0, this.ctx.currentTime, 0.2);
  }

  /** Pide una pista; si ya suena no hace nada. */
  play(name, fade = 1.8) {
    this.wanted = name;
    if (!this.ensure() || name === this.current) return;
    for (const p of this.players) if (!p.stopping) { p.stopping = true; p.fadeOut(fade); }
    this.current = name;
    if (!name || !TRACKS[name]) return;
    this.players.push(new Player(this, name, Math.max(0.05, fade * 0.8)));
  }

  stop(fade = 1.2) { this.play(null, fade); }

  /** Se llama en cada paso del bucle: programa notas con margen. */
  update() {
    if (!this.ctx) { if (this.wanted && this.ensure()) { const w = this.wanted; this.wanted = null; this.play(w); } return; }
    if (this.ctx.state !== 'running') return;
    const until = this.ctx.currentTime + 0.25;
    for (const p of this.players) p.schedule(until);
    if (this.players.some((p) => p.finished)) {
      for (const p of this.players.filter((q) => q.finished)) { try { p.bus.disconnect(); } catch (_) { /* noop */ } }
      this.players = this.players.filter((p) => !p.finished);
    }
  }

  // ---------------------------------------------------------- instrumentos
  env(g, t, dur, vol, attack = 0.008, release = 0.12) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + attack);
    g.gain.setTargetAtTime(vol * 0.55, t + attack, 0.12);
    g.gain.setTargetAtTime(0.0001, t + dur, release / 3);
  }

  voice(bus, wave, f, t, dur, vol, vibrato = false) {
    const c = this.ctx;
    if (wave === 'bell') return this.bell(bus, f, t, dur, vol);
    const o = c.createOscillator();
    if (this.waves[wave]) o.setPeriodicWave(this.waves[wave]); else o.type = wave;
    o.frequency.setValueAtTime(f, t);
    if (vibrato && dur > 0.25) {
      // vibrato suave que entra poco a poco en las notas largas
      const l = c.createOscillator(); l.frequency.value = 5.2;
      const lg = c.createGain();
      lg.gain.setValueAtTime(0, t);
      lg.gain.linearRampToValueAtTime(7, t + 0.3);
      l.connect(lg).connect(o.detune);
      l.start(t); l.stop(t + dur + 0.4);
    }
    const g = c.createGain();
    this.env(g, t, dur, vol);
    o.connect(g).connect(bus);
    o.start(t); o.stop(t + dur + 0.4);
  }

  bell(bus, f, t, dur, vol) {
    const c = this.ctx;
    for (const [mult, v] of [[1, 1], [2, 0.35], [3.01, 0.12]]) {
      const o = c.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(f * mult, t);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol * v, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(2.2, 0.5 + dur));
      o.connect(g).connect(bus);
      o.start(t); o.stop(t + Math.min(2.3, 0.6 + dur));
    }
  }

  pad(bus, f, t, dur, vol, cutoff) {
    const c = this.ctx;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cutoff;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.5, dur * 0.3));
    g.gain.setTargetAtTime(0.0001, t + dur * 0.92, 0.25);
    lp.connect(g).connect(bus);
    for (const [type, det] of [['triangle', -7], ['sawtooth', 6]]) {
      const o = c.createOscillator(); o.type = type;
      o.frequency.setValueAtTime(f, t); o.detune.value = det;
      const og = c.createGain(); og.gain.value = type === 'sawtooth' ? 0.35 : 1;
      o.connect(og).connect(lp);
      o.start(t); o.stop(t + dur + 1.2);
    }
  }

  bass(bus, f, t, dur, vol) {
    const c = this.ctx;
    const o = c.createOscillator(); o.type = 'triangle';
    o.frequency.setValueAtTime(f, t);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.setTargetAtTime(vol * 0.7, t + 0.02, 0.1);
    g.gain.setTargetAtTime(0.0001, t + Math.max(0.05, dur), 0.04);
    o.connect(g).connect(bus);
    o.start(t); o.stop(t + dur + 0.3);
  }

  kick(bus, t, vol) {
    const c = this.ctx;
    const o = c.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(46, t + 0.13);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.5 * vol, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    o.connect(g).connect(bus);
    o.start(t); o.stop(t + 0.25);
  }

  noise(bus, t, vol, type, freq, dur) {
    const c = this.ctx;
    const src = c.createBufferSource(); src.buffer = Audio.noise;
    const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(bus);
    src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.02);
  }
  snare(bus, t, vol) { this.noise(bus, t, 0.16 * vol, 'bandpass', 1900, 0.13); }
  hat(bus, t, vol) { this.noise(bus, t, 0.06 * vol, 'highpass', 7600, 0.04); }
}

function pulse(ctx, duty) {
  const n = 48;
  const real = new Float32Array(n), imag = new Float32Array(n);
  for (let k = 1; k < n; k++) real[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * duty);
  return ctx.createPeriodicWave(real, imag);
}

export const Music = new MusicEngine();
