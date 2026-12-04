// Gimnasio (GDD 3.2): minijuego rítmico de destreza. Las flechas bajan por cuatro
// carriles y hay que pulsarlas (teclas o botones táctiles) al llegar a la línea.
// Cada ejercicio sube un poco el tempo y la densidad de notas.
import { Minigame, drawSprite, bar, R, P, Font, PAL, Audio } from './base.js';
import { getCharacterSprites } from '../art/characters.js';
import { rand } from '../core/util.js';

const LANES = ['left', 'down', 'up', 'right'];
const LANE_COL = ['#f7a8c4', '#8fc3ff', '#88c47f', '#f6c453'];
const EXERCISES = [
  { name: 'Calentamiento', lanes: [1, 2], div: 1 },
  { name: 'Pesas', lanes: [0, 3], div: 1 },
  { name: 'Sentadillas', lanes: [1, 2, 0], div: 2 },
  { name: 'Comba', lanes: [0, 1, 2, 3], div: 2 },
  { name: 'Abdominales', lanes: [0, 1, 2, 3], div: 2, doubles: true },
];

export class GimnasioGame extends Minigame {
  constructor(S) {
    super(S, { id: 'gimnasio', title: 'Gimnasio', subtitle: 'Entrenamiento al ritmo de la música', minutes: 60, length: 52 });
    this.maxW = 260; this.maxH = 230;
    this.layoutButtons([['mg_l', '◀'], ['mg_d', '▼'], ['mg_u', '▲'], ['mg_r', '▶']]);
  }

  /** En táctil, cada carril es una zona de toque (además del joystick). */
  uiButtons() {
    if (!this.touch || this.phase !== 'play') return [];
    const st = this.stageRect(this.maxW, this.maxH);
    const laneW = Math.min(28, Math.floor((st.w - 100) / 4));
    const lx = st.x + st.w - laneW * 4 - 12;
    return ['mg_l', 'mg_d', 'mg_u', 'mg_r'].map((id, i) => ({ id, x: lx + i * laneW, y: st.y, w: laneW, h: st.h }));
  }

  help() {
    return [this.touch ? 'Toca el carril de cada flecha (o mueve el joystick) justo cuando llegue a la línea dorada.' : 'Pulsa la flecha (o W/A/S/D) justo cuando llegue a la línea dorada.',
      'Empieza suave y cada ejercicio acelera un poquito. Pablo te anima.'];
  }

  start() {
    this.bpm = 92 + this.level * 8;
    this.notes = [];
    this.beatT = 0;
    this.beat = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.hitsP = 0; this.hitsG = 0; this.misses = 0;
    this.travel = 1.6 - this.level * 0.15;   // segundos que tarda una nota en bajar
    this.exIndex = 0;
    this.cheer = 0;
    this.pose = 0;
    this.laneFlash = [0, 0, 0, 0];
    this.schedule(1.2);
  }

  /** Genera notas para los próximos segundos según el ejercicio actual. */
  schedule(until) {
    const spb = 60 / this.bpm;
    while (this.beatT < until) {
      const ex = EXERCISES[Math.min(EXERCISES.length - 1, this.exIndex)];
      const steps = ex.div;
      for (let k = 0; k < steps; k++) {
        const t = this.beatT + (k * spb) / steps;
        if (k > 0 && Math.random() < 0.45) continue;
        const lane = ex.lanes[Math.floor(Math.random() * ex.lanes.length)];
        this.notes.push({ lane, t, hit: false, miss: false });
        if (ex.doubles && Math.random() < 0.25) {
          const other = ex.lanes.filter((l) => l !== lane);
          this.notes.push({ lane: other[Math.floor(Math.random() * other.length)], t, hit: false, miss: false });
        }
      }
      this.beatT += spb;
      this.beat++;
      // cada 8 compases (32 pulsos) cambia el ejercicio y sube el tempo
      if (this.beat % 24 === 0) {
        this.exIndex++;
        this.bpm = Math.min(150, this.bpm + 8);
        this.travel = Math.max(0.95, this.travel - 0.1);
      }
    }
  }

  tick(dt) {
    const now = this.pt;
    if (now < this.length - 2) this.schedule(now + 3);
    this.cheer = Math.max(0, this.cheer - dt);
    for (let i = 0; i < 4; i++) this.laneFlash[i] = Math.max(0, this.laneFlash[i] - dt);
    // pulsaciones
    const p1 = this.input.p1;
    const press = [
      p1.take('left') || this.tapped('mg_l'),
      p1.take('down') || this.tapped('mg_d'),
      p1.take('up') || this.tapped('mg_u'),
      p1.take('right') || this.tapped('mg_r'),
    ];
    press.forEach((pr, lane) => {
      if (!pr) return;
      this.laneFlash[lane] = 0.12;
      let best = null, bd = 1;
      for (const n of this.notes) {
        if (n.lane !== lane || n.hit || n.miss) continue;
        const d = Math.abs(n.t - now);
        if (d < bd) { bd = d; best = n; }
      }
      if (best && bd < 0.2) {
        best.hit = true;
        const perfect = bd < 0.075;
        this.combo++;
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        this.score += (perfect ? 3 : 2) * (1 + Math.floor(this.combo / 10));
        if (perfect) this.hitsP++; else this.hitsG++;
        Audio.sfx(perfect ? 'perfect' : 'good');
        this.pose = (this.pose + 1) % 2;
        if (this.combo % 10 === 0) { this.cheer = 1.6; this.pop(`¡Combo ${this.combo}!`, PAL.gold); }
      } else {
        Audio.sfx('tick');
      }
    });
    // notas que se escapan
    for (const n of this.notes) {
      if (!n.hit && !n.miss && now - n.t > 0.2) {
        n.miss = true;
        this.misses++;
        if (this.combo >= 5) this.pop('¡Uy! Respira y sigue', '#f7a8c4');
        this.combo = 0;
      }
    }
    this.notes = this.notes.filter((n) => now - n.t < 0.6);
    if (now >= this.length && !this.notes.some((n) => !n.hit && !n.miss)) this.finish();
  }

  headerRight() { return `Combo ${this.combo || 0} · ${Math.max(0, Math.ceil(this.length - this.pt))} s`; }

  computeStars() {
    const total = this.hitsP + this.hitsG + this.misses;
    const acc = total ? (this.hitsP + this.hitsG) / total : 0;
    return acc > 0.85 ? 3 : acc > 0.6 ? 2 : 1;
  }

  resultText() {
    const total = this.hitsP + this.hitsG + this.misses;
    const acc = total ? Math.round(((this.hitsP + this.hitsG) / total) * 100) : 0;
    return [`Precisión: ${acc} %`, `Combo máximo: ${this.maxCombo} · ${this.score} pts`];
  }

  draw(ctx, st) {
    R(ctx, st.x, st.y, st.w, st.h, '#3a3442');
    // suelo de goma y espejo de fondo
    R(ctx, st.x, st.y + st.h - 40, st.w, 40, '#2b2730');
    for (let x = st.x; x < st.x + st.w; x += 8) R(ctx, x, st.y + st.h - 40, 1, 40, '#34303b');
    ctx.fillStyle = 'rgba(200,235,248,0.12)';
    ctx.fillRect(st.x + 4, st.y + 4, st.w - 8, st.h - 50);
    // carriles
    const laneW = Math.min(28, Math.floor((st.w - 100) / 4));
    const lx = st.x + st.w - laneW * 4 - 12;
    const top = st.y + 8, lineY = st.y + st.h - 54;
    for (let i = 0; i < 4; i++) {
      const x = lx + i * laneW;
      R(ctx, x + 1, top, laneW - 2, lineY - top + 14, this.laneFlash && this.laneFlash[i] > 0 ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.22)');
      arrow(ctx, x + laneW / 2, lineY + 3, i, '#5a4870');
    }
    R(ctx, lx, lineY - 1, laneW * 4, 2, PAL.gold);
    const now = this.pt;
    for (const n of this.notes || []) {
      if (n.hit) continue;
      const k = 1 - (n.t - now) / this.travel;
      if (k < 0) continue;
      const y = top + (lineY - top) * k;
      arrow(ctx, lx + n.lane * laneW + laneW / 2, y + 3, n.lane, n.miss ? '#6a5a7a' : LANE_COL[n.lane]);
    }
    // Helen haciendo el ejercicio y Pablo animando
    const hs = getCharacterSprites('helen'), ps = getCharacterSprites('pablo');
    const gx = st.x + 14, gy = st.y + st.h - 40 - 34 + 6;
    const ex = EXERCISES[Math.min(EXERCISES.length - 1, this.exIndex || 0)];
    let img = hs.stand.down;
    if (this.phase === 'play') {
      if (ex.name === 'Pesas' || ex.name === 'Comba') img = this.pose ? hs.celebrate : hs.stand.down;
      else if (ex.name === 'Sentadillas' || ex.name === 'Abdominales') img = this.pose ? hs.sit.down : hs.stand.down;
      else img = this.pose ? hs.interact.down : hs.stand.down;
    }
    drawSprite(ctx, img, gx, gy - (ex.name === 'Comba' && this.pose ? 3 : 0));
    if (ex.name === 'Pesas' && this.phase === 'play') { R(ctx, gx - 2, gy + (this.pose ? 9 : 20), 26, 2, '#2b2730'); R(ctx, gx - 4, gy + (this.pose ? 7 : 18), 3, 6, '#45404d'); R(ctx, gx + 23, gy + (this.pose ? 7 : 18), 3, 6, '#45404d'); }
    drawSprite(ctx, this.cheer > 0 ? ps.celebrate : ps.stand.right, gx + 28, gy);
    if (this.cheer > 0) Font.draw(ctx, '¡Vamos, cosita!', gx + 30, gy - 12, '#8fc3ff', { shadow: '#1f1828' });
    if (this.phase === 'play') Font.draw(ctx, ex.name, gx, st.y + 8, '#fff3c8', { shadow: '#1f1828' });
    bar(ctx, gx, st.y + 20, 60, 5, Math.min(1, (this.combo || 0) / 30), '#e0475b');
  }
}

/** Flecha pixel art (lane: 0 ←, 1 ↓, 2 ↑, 3 →) centrada en (x, y). */
function arrow(ctx, x, y, lane, color) {
  x = Math.round(x); y = Math.round(y);
  const rows = ['...#...', '..###..', '.#####.', '#######', '..###..', '..###..'];
  ctx.fillStyle = color;
  for (let j = 0; j < rows.length; j++) {
    for (let i = 0; i < 7; i++) {
      if (rows[j][i] !== '#') continue;
      let px = i - 3, py = j - 3;
      // girar según el carril
      if (lane === 1) py = -py;                       // abajo
      else if (lane === 0) { const t = px; px = py; py = t; }   // izquierda
      else if (lane === 3) { const t = px; px = -py; py = t; } // derecha
      ctx.fillRect(x + px, y + py, 1, 1);
    }
  }
}
