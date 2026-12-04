// PC de Pablo (GDD 3.1): minijuego retro-arcade de carreras con volante y pedales.
// El Focus ST-Line esquiva el tráfico de la M-30 y recoge latas de frijoles.
// Chocar solo frena un poco: nunca se pierde. La velocidad va subiendo.
import { Minigame, R, P, Font, PAL, Audio, bar } from './base.js';
import { rand } from '../core/util.js';

const CAR_COLORS = ['#c9463d', '#e9e9ec', '#a9adb5', '#f2c14e', '#5b9b5e', '#7d93ab'];

export class ArcadeGame extends Minigame {
  constructor(S) {
    super(S, { id: 'arcade', title: 'Focus Rally M-30', subtitle: 'Volante, pedales y latas de frijoles', minutes: 40, length: 50 });
    this.maxW = 200; this.maxH = 250;
    this.layoutButtons([['mg_left', '◀'], ['mg_right', '▶']]);
  }

  help() {
    return [this.touch ? 'Cambia de carril con el joystick (o tocando a cada lado). Esquiva el tráfico y recoge latas de frijoles.' : 'Cambia de carril con ← → (o A/D). Esquiva el tráfico y recoge latas de frijoles.',
      'Cada vez va más rápido. Si chocas solo frenas: ¡aquí no hay game over!'];
  }

  start() {
    this.lane = 1;
    this.carX = 1;
    this.speed = 1 + this.level * 0.2;
    this.dist = 0;
    this.things = [];
    this.spawnT = 1;
    this.cans = 0;
    this.crashes = 0;
    this.crashT = 0;
    this.scroll = 0;
  }

  tick(dt) {
    const p1 = this.input.p1;
    if (p1.take('left') || this.tapped('mg_left')) { this.lane = Math.max(0, this.lane - 1); Audio.sfx('tick'); }
    if (p1.take('right') || this.tapped('mg_right')) { this.lane = Math.min(2, this.lane + 1); Audio.sfx('tick'); }
    // los toques en la mitad izquierda/derecha también giran
    const tap = this.input.takeTap();
    if (tap) { if (tap.x < this.screen.w / 2) this.lane = Math.max(0, this.lane - 1); else this.lane = Math.min(2, this.lane + 1); }
    this.carX += (this.lane - this.carX) * Math.min(1, dt * 12);
    this.crashT = Math.max(0, this.crashT - dt);
    const v = this.speed * (this.crashT > 0 ? 0.45 : 1);
    this.speed = Math.min(3.2, this.speed + dt * 0.035);
    this.dist += v * dt;
    this.scroll += v * dt * 140;
    this.score = Math.round(this.dist * 10) + this.cans * 15;

    this.spawnT -= dt * v;
    if (this.spawnT <= 0 && this.pt < this.length - 1.5) {
      this.spawnT = Math.max(0.42, 1.1 - this.pt * 0.008 - this.level * 0.1);
      const lane = Math.floor(Math.random() * 3);
      const kind = Math.random() < 0.3 ? 'can' : 'car';
      this.things.push({ lane, y: -0.15, kind, color: CAR_COLORS[Math.floor(Math.random() * CAR_COLORS.length)] });
      // a veces dos coches a la vez (dejando siempre un hueco)
      if (kind === 'car' && Math.random() < 0.15 + this.pt * 0.004) {
        const other = [0, 1, 2].filter((l) => l !== lane)[Math.floor(Math.random() * 2)];
        this.things.push({ lane: other, y: -0.15, kind: 'car', color: CAR_COLORS[Math.floor(Math.random() * CAR_COLORS.length)] });
      }
    }
    for (const th of this.things) {
      th.y += dt * v * (th.kind === 'car' ? 0.55 : 0.75);
      if (!th.done && th.y > 0.78 && th.y < 0.92 && Math.abs(th.lane - this.carX) < 0.5) {
        th.done = true;
        if (th.kind === 'can') { this.cans++; Audio.sfx('sparkle'); this.pop('+ lata de frijoles', PAL.gold); }
        else { this.crashes++; this.crashT = 1; Audio.sfx('thud'); this.pop('¡Atasco en la M-30!', '#f7a8c4'); }
      }
    }
    this.things = this.things.filter((th) => th.y < 1.2 && !(th.done && th.kind === 'can'));
    if (this.pt >= this.length) this.finish();
  }

  headerRight() { return `${this.cans || 0} latas · ${Math.max(0, Math.ceil(this.length - this.pt))} s`; }
  computeStars() { return this.score >= 520 ? 3 : this.score >= 320 ? 2 : 1; }
  resultText() { return [`${(this.dist * 0.9).toFixed(1)} km · ${this.cans} latas de frijoles`, `Choques: ${this.crashes} · ${this.score} pts`]; }

  draw(ctx, st) {
    // monitor del PC
    R(ctx, st.x - 4, st.y - 4, st.w + 8, st.h + 8, '#24212b');
    ctx.save();
    ctx.beginPath(); ctx.rect(st.x, st.y, st.w, st.h); ctx.clip();
    R(ctx, st.x, st.y, st.w, st.h, '#3f8a4b');
    const rw = Math.min(st.w - 30, 150), rx = st.x + Math.round((st.w - rw) / 2);
    R(ctx, rx, st.y, rw, st.h, '#55525e');
    const lw = rw / 3;
    const off = Math.floor((this.scroll || 0) % 24);
    for (let i = 1; i < 3; i++) for (let y = st.y - 24 + off; y < st.y + st.h; y += 24) R(ctx, Math.round(rx + i * lw) - 1, y, 2, 12, '#f3f1ec');
    for (let y = st.y - 16 + off; y < st.y + st.h; y += 16) { R(ctx, rx - 4, y, 4, 8, '#e8473b'); R(ctx, rx - 4, y + 8, 4, 8, '#ffffff'); R(ctx, rx + rw, y, 4, 8, '#e8473b'); R(ctx, rx + rw, y + 8, 4, 8, '#ffffff'); }
    // árboles del arcén
    for (let k = 0; k < 6; k++) {
      const y = st.y + ((k * 47 + Math.floor((this.scroll || 0) * 0.9)) % (st.h + 20)) - 10;
      R(ctx, st.x + 4, y, 10, 10, '#2f6b3a'); R(ctx, st.x + st.w - 14, y + 20, 10, 10, '#2f6b3a');
    }
    for (const th of this.things || []) {
      const x = Math.round(rx + th.lane * lw + lw / 2), y = Math.round(st.y + st.h * th.y);
      if (th.kind === 'can') {
        R(ctx, x - 4, y - 6, 8, 11, '#2a1d2b');
        R(ctx, x - 3, y - 5, 6, 9, '#c9ccd2');
        R(ctx, x - 3, y - 3, 6, 4, '#7a2a2a');
        P(ctx, x - 1, y - 2, '#3b2326'); P(ctx, x + 1, y - 1, '#3b2326');
      } else carSprite(ctx, x, y, th.color, false);
    }
    // el Focus ST-Line azul oscuro de Pablo
    const cx = Math.round(rx + (this.carX ?? 1) * lw + lw / 2), cy = Math.round(st.y + st.h * 0.86);
    carSprite(ctx, cx, cy, '#203a6b', true, this.crashT > 0 && Math.floor(this.t * 12) % 2);
    // HUD de carreras
    const kmh = Math.round(90 + (this.speed || 1) * 45 * ((this.crashT || 0) > 0 ? 0.45 : 1));
    R(ctx, st.x + 2, st.y + st.h - 16, 52, 14, 'rgba(20,20,30,0.7)');
    Font.draw(ctx, `${kmh} km/h`, st.x + 6, st.y + st.h - 14, '#fff3c8');
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    for (let j = st.y; j < st.y + st.h; j += 2) ctx.fillRect(st.x, j, st.w, 1);
    ctx.restore();
    bar(ctx, st.x, st.y + st.h + 6, st.w, 4, (this.pt || 0) / this.length, PAL.gold);
  }
}

function carSprite(ctx, x, y, color, mine, blink) {
  if (blink) return;
  R(ctx, x - 7, y - 11, 14, 22, PAL.ink);
  R(ctx, x - 6, y - 10, 12, 20, color);
  R(ctx, x - 5, y - 7, 10, 4, mine ? '#8fb4e8' : '#22324d');
  R(ctx, x - 5, y + 3, 10, 3, '#22324d');
  R(ctx, x - 8, y - 8, 2, 5, PAL.ink); R(ctx, x + 6, y - 8, 2, 5, PAL.ink);
  R(ctx, x - 8, y + 4, 2, 5, PAL.ink); R(ctx, x + 6, y + 4, 2, 5, PAL.ink);
  if (mine) { R(ctx, x - 5, y + 8, 3, 2, '#ff5a5a'); R(ctx, x + 2, y + 8, 3, 2, '#ff5a5a'); R(ctx, x - 1, y - 2, 2, 4, '#36579a'); }
  else { R(ctx, x - 5, y - 10, 3, 2, '#fff3c4'); R(ctx, x + 2, y - 10, 3, 2, '#fff3c4'); }
}
