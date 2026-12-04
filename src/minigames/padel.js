// Pádel (GDD 3.2): moverse por la pista y pulsar A justo cuando llega la pelota
// para devolverla y mantener el peloteo con Pablo. La bola va cada vez más rápida
// y más abierta; fallar solo reinicia el peloteo.
import { Minigame, drawSprite, R, P, Font, PAL, Audio } from './base.js';
import { getCharacterSprites } from '../art/characters.js';
import { rand, clamp } from '../core/util.js';

export class PadelGame extends Minigame {
  constructor(S) {
    super(S, { id: 'padel', title: 'Pádel con Pablo', subtitle: 'Peloteo: ¡que no caiga!', minutes: 60, length: 70 });
    this.maxW = 200; this.maxH = 260;
    this.layoutButtons([['mg_left', '◀'], ['mg_a', 'A'], ['mg_right', '▶']]);
  }

  help() {
    return this.touch
      ? ['Mueve a Helen con el joystick y toca A justo cuando la pelota llegue a la raqueta.', 'Cuanto más largo el peloteo, más rápido va. ¡Aquí no se pierde nunca!']
      : ['Muévete con ← → (o A/D) y pulsa Espacio / E justo cuando la pelota llegue a tu raqueta.', 'Cuanto más largo el peloteo, más rápido va. ¡Aquí no se pierde nunca!'];
  }

  start() {
    this.hx = 0.5;        // posición de Helen (0..1 en el ancho de la pista)
    this.px = 0.5;        // Pablo
    this.rally = 0;
    this.bestRally = 0;
    this.hits = 0;
    this.speed = 0.55 + this.level * 0.08;   // recorridos de pista por segundo
    this.ball = null;
    this.serveT = 0.8;
    this.swing = 0;
    this.pswing = 0;
  }

  serve() {
    // Pablo saca/devuelve: la bola va de arriba (0) a abajo (1)
    const spread = Math.min(0.42, 0.06 + this.rally * 0.035 + this.level * 0.05);
    const tx = clamp(0.5 + rand(-spread, spread), 0.12, 0.88);
    this.ball = { from: this.px, to: tx, k: 0, dir: 1, hit: false };
    this.pswing = 0.25;
    Audio.sfx('hit');
  }

  tick(dt) {
    const p1 = this.input.p1;
    // movimiento de Helen
    let mx = 0;
    if (p1.down('left') || this.held('mg_left')) mx -= 1;
    if (p1.down('right') || this.held('mg_right')) mx += 1;
    if (!mx && p1.axis.mag > 0) mx = p1.axis.x;
    this.hx = clamp(this.hx + mx * dt * 0.95, 0.08, 0.92);
    this.swing = Math.max(0, this.swing - dt);
    this.pswing = Math.max(0, this.pswing - dt);
    const pressed = this.pressA();
    if (pressed) this.swing = 0.22;

    if (!this.ball) {
      this.serveT -= dt;
      if (this.serveT <= 0 && this.pt < this.length) this.serve();
    } else {
      const b = this.ball;
      b.k += dt * this.speed * (b.dir > 0 ? 1 : 1.15);
      if (b.dir < 0) {
        // vuelve hacia Pablo, que se coloca y devuelve
        this.px += (b.to - this.px) * Math.min(1, dt * 4);
        if (b.k >= 1) {
          this.ball = null;
          this.serve();
        }
      } else {
        const x = b.from + (b.to - b.from) * b.k;
        // ventana de golpeo: el tramo final del recorrido
        if (pressed && b.k > 0.78 && b.k < 1.06) {
          const dx = Math.abs(x - this.hx);
          if (dx < 0.12) {
            const perfect = Math.abs(b.k - 0.93) < 0.06 && dx < 0.07;
            this.rally++;
            this.hits++;
            this.bestRally = Math.max(this.bestRally, this.rally);
            this.score += perfect ? 15 : 10;
            this.pop(perfect ? '¡Perfecto!' : '¡Bien!', perfect ? PAL.gold : '#fff3c8');
            Audio.sfx(perfect ? 'perfect' : 'hit');
            this.speed = Math.min(1.7, this.speed + 0.045);
            if (this.pt >= this.length) { this.ball = null; this.finish(); return; }
            this.ball = { from: x, to: clamp(this.px + rand(-0.25, 0.25), 0.15, 0.85), k: 0, dir: -1 };
            return;
          }
        }
        if (b.k > 1.12) {
          // fallo: no pasa nada, se reinicia el peloteo
          Audio.sfx('miss');
          this.pop(this.rally >= 5 ? `¡Peloteo de ${this.rally}!` : '¡Uy! Otra', '#f7a8c4');
          this.rally = 0;
          this.speed = Math.max(0.55 + this.level * 0.08, this.speed - 0.15);
          this.ball = null;
          this.serveT = 1.1;
          if (this.pt >= this.length) this.finish();
        }
      }
    }
    if (this.pt >= this.length && !this.ball) this.finish();
  }

  headerRight() { return `Peloteo ${this.rally} · ${Math.max(0, Math.ceil(this.length - this.pt))} s`; }

  computeStars() { return this.bestRally >= 14 ? 3 : this.bestRally >= 7 ? 2 : 1; }
  resultText() { return [`Mejor peloteo: ${this.bestRally}`, `Golpes: ${this.hits} · ${this.score} pts`]; }

  draw(ctx, st) {
    const t = this.t;
    // pista vista desde arriba
    const snowy = !!this.S.state.infinite;   // en Navidad, la pista está nevada
    R(ctx, st.x, st.y, st.w, st.h, snowy ? '#e9eff6' : '#5d8f6b');
    const cx = st.x + 10, cy = st.y + 8, cw = st.w - 20, ch = st.h - 16;
    R(ctx, cx, cy, cw, ch, snowy ? '#f6f9fc' : '#3f7fbf');
    if (snowy) {
      // huellas y montoncitos de nieve
      for (let k = 0; k < 40; k++) P(ctx, cx + ((k * 37) % cw), cy + ((k * 53) % ch), k % 2 ? '#dbe6f1' : '#cfdcea');
    }
    const wl = snowy ? '#8fb4d8' : '#f3f6fa';
    R(ctx, cx, cy, cw, 1, wl); R(ctx, cx, cy + ch - 1, cw, 1, wl);
    R(ctx, cx, cy, 1, ch, wl); R(ctx, cx + cw - 1, cy, 1, ch, wl);
    R(ctx, cx, cy + Math.round(ch * 0.2), cw, 1, wl); R(ctx, cx, cy + Math.round(ch * 0.8), cw, 1, wl);
    R(ctx, cx + Math.round(cw / 2), cy + Math.round(ch * 0.2), 1, Math.round(ch * 0.6), wl);
    // red
    const ny = cy + Math.round(ch / 2);
    R(ctx, cx - 4, ny - 1, cw + 8, 3, '#2c3341');
    for (let x = cx - 4; x < cx + cw + 4; x += 2) P(ctx, x, ny, '#f3f6fa');
    // cristales de fondo
    ctx.fillStyle = 'rgba(200,235,248,0.25)';
    ctx.fillRect(st.x, st.y, st.w, 6); ctx.fillRect(st.x, st.y + st.h - 6, st.w, 6);

    const hs = this.spr('helen'), ps = this.spr('pablo');
    const hxp = cx + this.hxOr(0.5) * cw, pxp = cx + (this.px ?? 0.5) * cw;
    // Pablo (arriba, de frente)
    drawSprite(ctx, this.pswing > 0 ? ps.celebrate : ps.stand.down, pxp - 11, cy - 10);
    racket(ctx, pxp + 8, cy + 10, this.pswing > 0);
    // pelota con sombra y altura
    if (this.ball) {
      const b = this.ball;
      const k = Math.min(1.15, b.k);
      const yTop = cy + 24, yBot = cy + ch - 12;
      const by = b.dir > 0 ? yTop + (yBot - yTop) * k : yBot - (yBot - yTop) * k;
      const bx = cx + (b.from + (b.to - b.from) * Math.min(1, k)) * cw;
      const hgt = Math.sin(Math.min(1, k) * Math.PI) * 18;
      ctx.fillStyle = 'rgba(20,20,30,0.3)';
      ctx.fillRect(Math.round(bx) - 2, Math.round(by), 4, 2);
      R(ctx, Math.round(bx) - 2, Math.round(by - hgt) - 3, 4, 4, '#2a1d2b');
      R(ctx, Math.round(bx) - 1, Math.round(by - hgt) - 2, 2, 2, '#e6f25a');
      // zona de golpeo (ayuda visual que se va reduciendo con el nivel)
      if (b.dir > 0 && this.level < 2) {
        const zy = yTop + (yBot - yTop) * 0.93;
        ctx.fillStyle = 'rgba(246,196,83,0.18)';
        ctx.fillRect(cx + 2, Math.round(zy) - 4, cw - 4, 8);
      }
    }
    // Helen (abajo, de espaldas)
    drawSprite(ctx, this.swing > 0 ? hs.interact.up : hs.stand.up, hxp - 11, cy + ch - 34);
    racket(ctx, hxp + 9, cy + ch - 18, this.swing > 0);
    if (snowy) {
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      for (let k = 0; k < 30; k++) ctx.fillRect(st.x + ((k * 47 + Math.floor(t * 10) * (k % 3 + 1)) % st.w), st.y + ((k * 31 + t * 26 * (1 + (k % 3) * 0.4)) % st.h), 1, 1);
    }
    if (this.phase === 'play' && this.rally >= 3) Font.draw(ctx, `x${this.rally}`, st.x + st.w - 6, st.y + st.h - 14, PAL.gold, { align: 'right', shadow: '#1f1828' });
    void t;
  }

  hxOr(d) { return this.hx ?? d; }
}

function racket(ctx, x, y, swing) {
  x = Math.round(x); y = Math.round(y);
  const dx = swing ? -4 : 0;
  R(ctx, x + dx, y, 5, 5, '#2a1d2b');
  R(ctx, x + dx + 1, y + 1, 3, 3, '#e8473b');
  R(ctx, x + dx + 2, y + 5, 1, 3, '#2a1d2b');
}
