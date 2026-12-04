// Piscina (GDD 3.2): Helen no sabe nadar del todo, así que todo pasa en la parte
// que no cubre, en bañador y con su flotador:
//  · «Vóley acuático»: Pablo le pasa la pelota y Helen la devuelve pulsando A
//    cuando la aguja del medidor está en la zona verde (la misma mecánica de ritmo).
//  · «Flotar»: Helen flota boca arriba (Pablo la sujeta) mientras suben burbujas
//    con recuerdos compartidos.
import { Minigame, drawSprite, bar, R, P, Font, PAL, Audio, panel } from './base.js';
import { getCharacterSprites } from '../art/characters.js';
import { rand } from '../core/util.js';
import { disc, oval } from '../art/pixels.js';

// Recuerdos (y deseos) de la pareja para las burbujas de pensamiento.
export const MEMORIES = [
  'Aquella piscina de bolas... y nuestra foto más bonita.',
  'El día que nos dieron las llaves de este piso.',
  'Florida, Camagüey: palmas, calor y la infancia de Helen.',
  'Las Palmas de Gran Canaria, tus padres y la playa a diez minutos.',
  'Nuestro primer arroz con frijoles en la cocina nueva.',
  'Pablo lleno de moratones después del rugby... y sonriendo igual.',
  'Maratones de La que se avecina en el sofá.',
  'Algún día: un Shiba Inu que se llamará Kibu.',
  'Ir juntos a Miami a ver en persona lo de los vídeos.',
  'Montar los muebles juntos (y que sobraran tornillos).',
  '«Estás hablando con alguien considerado como mínimo un experto.»',
  'Nuestra primera Navidad en el piso nuevo.',
];

export class PiscinaGame extends Minigame {
  constructor(S, mode = 'voley', opts = {}) {
    const voley = mode !== 'flotar';
    const snow = !!(opts && opts.snow);
    super(S, {
      id: voley ? 'voley' : 'flotar',
      title: snow ? (voley ? 'Vóley en la nieve' : 'Tumbados en la nieve') : (voley ? 'Piscina · Vóley acuático' : 'Piscina · Flotar'),
      subtitle: snow ? (voley ? 'La piscina está cerrada: ¡al césped nevado!' : 'Helen tumbada en el césped mirando caer los copos') : (voley ? 'En la parte que no cubre (y con flotador)' : 'Pablo te sujeta: relájate y atrapa recuerdos'),
      minutes: voley ? 45 : 40,
      length: voley ? 50 : 40,
    });
    this.mode = voley ? 'voley' : 'flotar';
    this.snowy = snow;
    this.maxW = 300; this.maxH = 190;
    // al flotar se tocan las burbujas directamente: sin joystick ni botón A
    if (!voley) this.noStick = true;
  }

  help() {
    if (this.mode === 'voley') {
      return [this.touch ? 'Cuando la pelota llegue a Helen, toca A con la aguja en la zona verde para devolverla.' : 'Cuando la pelota llegue a Helen, pulsa Espacio / E con la aguja en la zona verde para devolverla.',
        'En el centro es un golpe perfecto. ¡A ver cuánto dura el peloteo con Pablo!'];
    }
    return [this.touch ? 'Flota tranquila mientras Pablo te sujeta. Toca las burbujas para leer los recuerdos.' : 'Flota tranquila mientras Pablo te sujeta. Pulsa Espacio / E cuando una burbuja pase junto a Helen.',
      'No hay prisa: es un momento para recordar.'];
  }

  start() {
    if (this.mode === 'voley') {
      this.needle = 0; this.nDir = 1;
      this.nSpeed = 0.75 + this.level * 0.12;
      this.zone = 0.44 - this.level * 0.05;        // zona verde ancha (más fácil)
      this.rally = 0; this.best = 0; this.hits = 0; this.perfects = 0;
      this.ball = { k: 0, dir: 1, wait: 0 };          // k: 0 = Pablo, 1 = Helen
      this.serveT = 1;
      this.splash = 0;
      this.helenHit = 0; this.pabloHit = 0;
    } else {
      this.bubbles = [];
      this.spawnT = 0.6;
      this.reading = null;
      this.caught = 0;
      this.order = MEMORIES.slice().sort(() => Math.random() - 0.5);
      this.drift = 0;
    }
  }

  tick(dt) {
    if (this.mode === 'voley') this.tickVoley(dt); else this.tickFloat(dt);
  }

  // ------------------------------------------------------------------ vóley
  tickVoley(dt) {
    this.needle += this.nDir * this.nSpeed * dt;
    if (this.needle > 1) { this.needle = 1; this.nDir = -1; }
    if (this.needle < 0) { this.needle = 0; this.nDir = 1; }
    this.splash = Math.max(0, this.splash - dt);
    this.helenHit = Math.max(0, this.helenHit - dt);
    this.pabloHit = Math.max(0, this.pabloHit - dt);
    const b = this.ball;
    const press = this.pressA();
    if (this.serveT > 0) {
      this.serveT -= dt;
      if (this.serveT <= 0) { b.k = 0; b.dir = 1; b.wait = 0; this.pabloHit = 0.25; Audio.sfx('bounce'); }
      return;
    }
    if (b.dir > 0) {
      b.k = Math.min(1, b.k + dt * (0.8 + this.rally * 0.03));
      if (b.k >= 1) {
        // la pelota espera sobre Helen (cae despacio): hay que golpear con la aguja en verde
        b.wait += dt;
        if (press) {
          const off = Math.abs(this.needle - 0.5);
          if (off < this.zone / 2) {
            const perfect = off < this.zone / 6;
            this.rally++; this.hits++; if (perfect) this.perfects++;
            this.best = Math.max(this.best, this.rally);
            this.score += perfect ? 15 : 10;
            this.helenHit = 0.25;
            b.dir = -1;
            Audio.sfx(perfect ? 'perfect' : 'good');
            this.pop(perfect ? '¡Remate perfecto!' : '¡Toque!', perfect ? PAL.gold : '#fff3c8');
            this.nSpeed = Math.min(2, this.nSpeed + 0.03);
          } else this.miss('¡Uy, fuera de tiempo!');
        } else if (b.wait > 1.9) this.miss('¡Al agua!');
      }
    } else {
      b.k = Math.max(0, b.k - dt * 1.1);
      if (b.k <= 0) { b.dir = 1; b.wait = 0; this.pabloHit = 0.25; Audio.sfx('bounce'); }
    }
    if (this.pt >= this.length && b.dir < 0 && b.k < 0.1) this.finish();
  }

  miss(text) {
    Audio.sfx('splash');
    this.splash = 0.5;
    this.pop(this.rally >= 4 ? `¡Peloteo de ${this.rally}!` : text, '#f7a8c4');
    this.rally = 0;
    this.ball = { k: 1, dir: 1, wait: 0 };
    this.serveT = 1.2;
    if (this.pt >= this.length) this.finish();
  }

  // ------------------------------------------------------------------ flotar
  tickFloat(dt) {
    this.drift += dt;
    if (this.reading) {
      this.reading.t += dt;
      if (this.reading.t > 3.2 || (this.reading.t > 0.8 && this.pressA())) this.reading = null;
      return;
    }
    this.spawnT -= dt;
    if (this.spawnT <= 0 && this.pt < this.length - 3) {
      this.spawnT = Math.max(1.2, 2.6 - this.pt * 0.03 - this.level * 0.3);
      this.bubbles.push({ x: rand(0.12, 0.88), y: 1.1, v: 0.16 + rand(0, 0.06) + this.pt * 0.003 + this.level * 0.03, r: rand(6, 9), wob: rand(0, 6) });
    }
    for (const b of this.bubbles) { b.y -= b.v * dt; b.wob += dt; }
    // toque directo sobre una burbuja (en cualquier parte de la pantalla)
    const st = this.stageRect(this.maxW, this.maxH);
    const tap = this.input.takeTap();
    let picked = null, quality = 0.1;
    if (tap) {
      for (const b of this.bubbles) {
        const bx = st.x + 8 + (st.w - 16) * b.x + Math.sin(b.wob * 2) * 3, by = st.y + st.h * b.y;
        if (Math.hypot(tap.x - bx, tap.y - by) < b.r + 10) { picked = b; quality = Math.abs(b.y - 0.5); break; }
      }
    } else if (this.input.p1.take('a')) {
      let bd = 1;
      for (const b of this.bubbles) { const d = Math.abs(b.y - 0.5); if (d < 0.16 && d < bd) { picked = b; bd = d; } }
      quality = bd;
      if (!picked) Audio.sfx('bounce');
    }
    if (picked) {
      this.bubbles = this.bubbles.filter((b) => b !== picked);
      const text = this.order[this.caught % this.order.length];
      this.caught++;
      this.score += quality < 0.06 ? 15 : 10;
      this.reading = { text, t: 0 };
      Audio.sfx('sparkle');
    }
    this.bubbles = this.bubbles.filter((b) => b.y > -0.15);
    if (this.pt >= this.length && !this.reading) this.finish();
  }

  headerRight() {
    if (this.mode === 'voley') return `Peloteo ${this.rally || 0} · ${Math.max(0, Math.ceil(this.length - this.pt))} s`;
    return `Recuerdos ${this.caught || 0} · ${Math.max(0, Math.ceil(this.length - this.pt))} s`;
  }

  computeStars() {
    if (this.mode === 'voley') return this.best >= 10 ? 3 : this.best >= 5 ? 2 : 1;
    return this.caught >= 8 ? 3 : this.caught >= 4 ? 2 : 1;
  }

  resultText() {
    if (this.mode === 'voley') return [`Mejor peloteo: ${this.best}`, `${this.hits} toques (${this.perfects} perfectos)`];
    return [`${this.caught} recuerdos bonitos`, 'Qué bien se flota cuando te sujetan...'];
  }

  // ------------------------------------------------------------------ dibujo
  draw(ctx, st) {
    const t = this.t;
    if (this.snowy) { this.drawSnowy(ctx, st); return; }
    R(ctx, st.x, st.y, st.w, st.h, '#e9e4da');
    R(ctx, st.x + 4, st.y + 4, st.w - 8, st.h - 8, '#55b8e6');     // parte que no cubre: más clara
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (let k = 0; k < 18; k++) {
      const px = st.x + 6 + ((k * 41 + Math.floor(t * 10) * (k % 3 + 1)) % (st.w - 16));
      const py = st.y + 8 + ((k * 29) % (st.h - 16));
      ctx.fillRect(px, py, 3 + (k % 3), 1);
    }
    if (this.mode === 'voley') this.drawVoley(ctx, st); else this.drawFloat(ctx, st);
  }

  /** Personaje metido en el agua hasta la cintura (en bañador), con flotador opcional. */
  bather(ctx, id, img, x, wl, floatie, sc = 2) {
    const keep = img.height - (id === 'helen' ? 10 : 15);   // Helen asoma más (va con flotador)
    const bob = Math.round(Math.sin(this.t * 2.4 + (id === 'pablo' ? 1 : 0)) * sc);
    ctx.drawImage(img, 0, 0, img.width, keep, Math.round(x - 11 * sc), wl - keep * sc + bob, img.width * sc, keep * sc);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillRect(Math.round(x) - 9 * sc, wl + bob, 18 * sc, sc);
    ctx.fillRect(Math.round(x) - 12 * sc, wl + bob + 3 * sc, 5 * sc, 1);
    ctx.fillRect(Math.round(x) + 7 * sc, wl + bob + 3 * sc, 5 * sc, 1);
    if (floatie) {
      ctx.save();
      ctx.translate(Math.round(x), wl - 2 * sc + bob);
      ctx.scale(sc, sc);
      floatRing(ctx, 0, 0);
      ctx.restore();
    }
  }

  drawVoley(ctx, st) {
    const hs = getCharacterSprites('helen', 'banador'), ps = getCharacterSprites('pablo', 'banador');
    // red sobre el agua
    const nx = st.x + Math.round(st.w / 2);
    R(ctx, nx - 1, st.y + 22, 2, st.h - 60, '#2c3341');
    for (let y = st.y + 22; y < st.y + st.h - 38; y += 3) R(ctx, nx - 3, y, 6, 1, '#f3f6fa');
    // corchera al fondo: «a partir de aquí cubre»
    for (let x = st.x + 6; x < st.x + st.w - 6; x += 4) R(ctx, x, st.y + 10, 2, 2, (x / 4) % 4 < 2 ? '#e0475b' : '#ffffff');
    Font.draw(ctx, 'aquí ya cubre', st.x + st.w - 8, st.y + 14, '#dff3ff', { align: 'right' });
    const wl = st.y + Math.round(st.h * 0.66);
    const hx = st.x + Math.round(st.w * 0.22), px = st.x + Math.round(st.w * 0.78);
    this.bather(ctx, 'pablo', this.pabloHit > 0 ? ps.celebrate : ps.stand.left, px, wl, false);
    this.bather(ctx, 'helen', this.helenHit > 0 ? hs.celebrate : hs.stand.right, hx, wl, true);
    // pelota en parábola
    const b = this.ball || { k: 1, dir: 1, wait: 0 };
    if (!this.serveT || this.serveT <= 0 || this.phase !== 'play') {
      const k = b.k;
      const bx = px + (hx - px) * k;
      const drop = b.dir > 0 && k >= 1 ? Math.min(14, b.wait * 7) : 0;
      const by = wl - 46 - Math.sin(k * Math.PI) * 30 + drop;
      R(ctx, Math.round(bx) - 3, Math.round(by) - 3, 7, 7, PAL.ink);
      R(ctx, Math.round(bx) - 2, Math.round(by) - 2, 5, 5, '#ffffff');
      R(ctx, Math.round(bx) - 2, Math.round(by), 5, 1, '#f2c14e');
      P(ctx, Math.round(bx), Math.round(by) - 2, '#5ec2e6');
    }
    if (this.splash > 0) { ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(hx - 8, wl - 4, 16, 3); }
    // medidor
    const mx = st.x + 20, my = st.y + st.h - 26, mw = st.w - 40;
    R(ctx, mx - 2, my - 2, mw + 4, 14, '#1f1828');
    R(ctx, mx, my, mw, 10, '#3b2d4a');
    const z = this.zone || 0.44;
    R(ctx, mx + Math.round(mw * (0.5 - z / 2)), my, Math.round(mw * z), 10, '#4fa05e');
    R(ctx, mx + Math.round(mw * (0.5 - z / 6)), my, Math.round(mw * z / 3), 10, '#88c47f');
    const ndl = mx + Math.round(mw * (this.needle ?? 0.5));
    R(ctx, ndl - 1, my - 3, 3, 16, PAL.gold);
    R(ctx, ndl, my - 2, 1, 14, '#fff3c8');
    const waiting = b.dir > 0 && b.k >= 1 && (!this.serveT || this.serveT <= 0);
    if (waiting && Math.floor(this.t * 6) % 2 === 0) Font.draw(ctx, '¡Ahora!', hx, wl - 74, PAL.gold, { align: 'center', shadow: '#1f1828' });
  }

  drawFloat(ctx, st) {
    const t = this.t;
    const hs = getCharacterSprites('helen', 'banador'), ps = getCharacterSprites('pablo', 'banador');
    const cx = st.x + Math.round(st.w / 2), cy = st.y + Math.round(st.h / 2);
    const bob = Math.round(Math.sin(t * 1.5) * 1);
    // Helen flotando tranquila con su flotador (ojos cerrados) y Pablo a su lado sujetándola
    const wl = cy + 16;
    this.bather(ctx, 'helen', hs.sleepy, cx - 14, wl + bob, true);
    this.bather(ctx, 'pablo', ps.stand.left, cx + 26, wl, false);
    R(ctx, cx + 2, wl - 10, 14, 4, PAL.ink);                 // brazo de Pablo sujetando el flotador
    R(ctx, cx + 3, wl - 9, 12, 2, '#f1c6a6');
    if (this.level < 2) {
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      ctx.fillRect(st.x + 4, Math.round(st.y + st.h * 0.5 - st.h * 0.16), st.w - 8, Math.round(st.h * 0.32));
    }
    for (const b of this.bubbles || []) {
      const x = Math.round(st.x + 8 + (st.w - 16) * b.x + Math.sin(b.wob * 2) * 3);
      const y = Math.round(st.y + st.h * b.y);
      if (y < st.y - 10 || y > st.y + st.h + 10) continue;
      disc(ctx, x, y, b.r, 'rgba(255,255,255,0.35)');
      disc(ctx, x, y, b.r - 1, 'rgba(200,240,255,0.25)');
      P(ctx, x - Math.round(b.r / 2), y - Math.round(b.r / 2), '#ffffff');
      Font.draw(ctx, '♥', x, y - 4, '#f7a8c4', { align: 'center' });
    }
    if (this.reading) {
      const lines = Font.wrap(this.reading.text, Math.min(220, st.w - 30));
      const w = Math.max(...lines.map((l) => Font.measure(l))) + 16;
      const h = lines.length * Font.LINE + 10;
      const x = Math.round(st.x + (st.w - w) / 2), y = st.y + 8;
      ctx.globalAlpha = Math.min(1, this.reading.t / 0.25);
      panel(ctx, x, y, w, h);
      lines.forEach((l, i) => Font.draw(ctx, l, x + 8, y + 5 + i * Font.LINE, '#fbf3e4'));
      ctx.globalAlpha = 1;
    }
  }
}

/** Fondo de césped nevado con copos cayendo (modo infinito navideño). */
PiscinaGame.prototype.drawSnowy = function drawSnowy(ctx, st) {
  const t = this.t;
  R(ctx, st.x, st.y, st.w, st.h, '#eef3f8');
  for (let k = 0; k < 60; k++) { const px = st.x + ((k * 53) % st.w), py = st.y + ((k * 37) % st.h); P(ctx, px, py, k % 3 ? '#cfe0c8' : '#9cc490'); }
  const hs = getCharacterSprites('helen'), ps = getCharacterSprites('pablo');
  if (this.mode === 'voley') {
    const nx = st.x + Math.round(st.w / 2), gy = st.y + Math.round(st.h * 0.72);
    R(ctx, nx - 1, st.y + 30, 2, gy - st.y - 30, '#2c3341');
    for (let y = st.y + 30; y < gy - 20; y += 3) R(ctx, nx - 3, y, 6, 1, '#f3f6fa');
    const hx = st.x + Math.round(st.w * 0.22), px = st.x + Math.round(st.w * 0.78);
    drawSprite(ctx, this.pabloHit > 0 ? ps.celebrate : ps.stand.left, px - 22, gy - 68, 2);
    drawSprite(ctx, this.helenHit > 0 ? hs.celebrate : hs.stand.right, hx - 22, gy - 68, 2);
    // gorros de Navidad
    // gorros de Papá Noel encima de cada cabeza
    for (const [x, top] of [[hx, gy - 68 + 10], [px, gy - 68 + 2]]) {
      R(ctx, x - 8, top - 4, 16, 4, '#e0475b'); R(ctx, x - 4, top - 9, 9, 5, '#e0475b'); R(ctx, x + 4, top - 11, 3, 3, '#ffffff'); R(ctx, x - 9, top - 1, 18, 2, '#ffffff');
    }
    const b = this.ball || { k: 1, dir: 1, wait: 0 };
    if (!this.serveT || this.serveT <= 0 || this.phase !== 'play') {
      const bx = px + (hx - px) * b.k;
      const drop = b.dir > 0 && b.k >= 1 ? Math.min(14, b.wait * 7) : 0;
      const by = gy - 84 - Math.sin(b.k * Math.PI) * 30 + drop;
      R(ctx, Math.round(bx) - 3, Math.round(by) - 3, 7, 7, PAL.ink); R(ctx, Math.round(bx) - 2, Math.round(by) - 2, 5, 5, '#ffffff');
    }
    const mx = st.x + 20, my = st.y + st.h - 26, mw = st.w - 40;
    R(ctx, mx - 2, my - 2, mw + 4, 14, '#1f1828'); R(ctx, mx, my, mw, 10, '#3b2d4a');
    const z = this.zone || 0.44;
    R(ctx, mx + Math.round(mw * (0.5 - z / 2)), my, Math.round(mw * z), 10, '#4fa05e');
    R(ctx, mx + Math.round(mw * (0.5 - z / 6)), my, Math.round(mw * z / 3), 10, '#88c47f');
    const ndl = mx + Math.round(mw * (this.needle ?? 0.5));
    R(ctx, ndl - 1, my - 3, 3, 16, PAL.gold);
    const waiting = b.dir > 0 && b.k >= 1 && (!this.serveT || this.serveT <= 0);
    if (waiting && Math.floor(t * 6) % 2 === 0) Font.draw(ctx, '¡Ahora!', hx, gy - 100, PAL.gold, { align: 'center', shadow: '#1f1828' });
  } else {
    // Helen tumbada en el césped nevado (boca arriba) y Pablo sentado a su lado
    const cx = st.x + Math.round(st.w / 2), cy = st.y + Math.round(st.h / 2);
    // tumbada de lado a lado (cabeza a la izquierda), mirando al cielo
    ctx.save(); ctx.translate(cx - 8, cy + 6); ctx.rotate(-Math.PI / 2); ctx.scale(2, 2); ctx.drawImage(hs.stand.down, -11, -17); ctx.restore();
    drawSprite(ctx, ps.sit.left, cx + 34, cy - 44, 2);
    for (const b of this.bubbles || []) {
      const x = Math.round(st.x + 8 + (st.w - 16) * b.x + Math.sin(b.wob * 2) * 3), y = Math.round(st.y + st.h * b.y);
      if (y < st.y - 10 || y > st.y + st.h + 10) continue;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x - b.r, y, b.r * 2 + 1, 1); ctx.fillRect(x, y - b.r, 1, b.r * 2 + 1);
      ctx.fillRect(x - 3, y - 3, 7, 7);
      Font.draw(ctx, '♥', x, y - 4, '#e0475b', { align: 'center' });
    }
    if (this.reading) {
      const lines = Font.wrap(this.reading.text, Math.min(220, st.w - 30));
      const w = Math.max(...lines.map((l) => Font.measure(l))) + 16, h = lines.length * Font.LINE + 10;
      const x = Math.round(st.x + (st.w - w) / 2), y = st.y + 8;
      panel(ctx, x, y, w, h);
      lines.forEach((l, i) => Font.draw(ctx, l, x + 8, y + 5 + i * Font.LINE, '#fbf3e4'));
    }
  }
  // copos cayendo
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let k = 0; k < 40; k++) {
    const px = st.x + ((k * 47 + Math.floor(t * 12) * (k % 3 + 1)) % st.w), py = st.y + ((k * 31 + t * 30 * (1 + (k % 3) * 0.4)) % st.h);
    ctx.fillRect(Math.round(px), Math.round(py), k % 4 === 0 ? 2 : 1, k % 4 === 0 ? 2 : 1);
  }
};

/** Flotador rosa y blanco centrado en (cx, y). */
function floatRing(ctx, cx, y) {
  ctx.fillStyle = PAL.ink;
  ctx.fillRect(cx - 11, y - 1, 22, 6);
  ctx.fillRect(cx - 12, y, 24, 4);
  for (let i = -11; i < 11; i++) {
    ctx.fillStyle = (Math.floor((i + 11) / 4) % 2) ? '#ffffff' : '#f2789a';
    ctx.fillRect(cx + i, y, 1, 4);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.fillRect(cx - 8, y, 5, 1);
}
