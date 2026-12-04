// Piscina (GDD 3.2): «Nadar largos» sincronizando brazadas con un medidor de ritmo
// o «Flotar» relajadamente mientras suben burbujas con recuerdos compartidos.
import { Minigame, drawSprite, bar, R, P, Font, PAL, Audio, panel } from './base.js';
import { getCharacterSprites } from '../art/characters.js';
import { rand, choice } from '../core/util.js';
import { disc } from '../art/pixels.js';

// Recuerdos (y deseos) de la pareja para las burbujas de pensamiento.
export const MEMORIES = [
  'Aquella piscina de bolas... y nuestra foto más bonita.',
  'El día que nos dieron las llaves de este piso.',
  'Florida, Camagüey: palmas, calor y la infancia de Helen.',
  'Las Palmas de Gran Canaria, tus padres y la playa a diez minutos.',
  'Nuestro primer arroz con frijoles en la cocina nueva.',
  'Pablo lleno de tiritas después del rugby... y sonriendo igual.',
  'Maratones de La que se avecina en el sofá.',
  'Algún día: un Shiba Inu que se llamará Kibu.',
  'Ir juntos a Miami a ver en persona lo de los vídeos.',
  'Montar los muebles juntos (y que sobraran tornillos).',
  '«Estás hablando con alguien considerado como mínimo un experto.»',
  'Nuestra primera Navidad en el piso nuevo.',
];

export class PiscinaGame extends Minigame {
  constructor(S, mode = 'nadar') {
    const swim = mode === 'nadar';
    super(S, {
      id: swim ? 'piscina' : 'flotar',
      title: swim ? 'Piscina · Nadar largos' : 'Piscina · Flotar',
      subtitle: swim ? 'Brazadas al ritmo del medidor' : 'Relájate y atrapa los recuerdos',
      minutes: swim ? 45 : 40,
      length: swim ? 45 : 40,
    });
    this.mode = mode;
    this.maxW = 300; this.maxH = 190;
    this.layoutButtons([['mg_a', 'A']]);
  }

  help() {
    if (this.mode === 'nadar') {
      return [this.touch ? 'Toca A cuando la aguja pase por la zona verde: ¡brazada!' : 'Pulsa Espacio / E cuando la aguja pase por la zona verde: ¡brazada!',
        'En el centro exacto, la brazada es perfecta. Pablo nada en la calle de al lado.'];
    }
    return [this.touch ? 'Flota tranquila. Toca A cuando una burbuja pase junto a Helen para leer el recuerdo.' : 'Flota tranquila. Pulsa Espacio / E cuando una burbuja pase junto a Helen para leer el recuerdo.',
      'No hay prisa: es un momento para recordar.'];
  }

  start() {
    if (this.mode === 'nadar') {
      this.needle = 0;
      this.nDir = 1;
      this.nSpeed = 0.9 + this.level * 0.15;
      this.zone = 0.26 - this.level * 0.04;
      this.hPos = 0; this.hVel = 18; this.hDir = 1;
      this.pPos = 0; this.pDir = 1;
      this.lengths = 0;
      this.strokes = 0;
      this.perfects = 0;
      this.splash = 0;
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
    if (this.mode === 'nadar') this.tickSwim(dt); else this.tickFloat(dt);
  }

  // ------------------------------------------------------------------ nadar
  tickSwim(dt) {
    this.needle += this.nDir * this.nSpeed * dt;
    if (this.needle > 1) { this.needle = 1; this.nDir = -1; }
    if (this.needle < 0) { this.needle = 0; this.nDir = 1; }
    this.splash = Math.max(0, this.splash - dt);
    if (this.pressA()) {
      const off = Math.abs(this.needle - 0.5);
      if (off < this.zone / 2) {
        const perfect = off < this.zone / 6;
        this.hVel = Math.min(70, this.hVel + (perfect ? 16 : 10));
        this.strokes++;
        if (perfect) this.perfects++;
        this.score += perfect ? 12 : 8;
        this.splash = 0.3;
        Audio.sfx(perfect ? 'perfect' : 'splash');
        this.pop(perfect ? '¡Brazada perfecta!' : '¡Bien!', perfect ? PAL.gold : '#fff3c8');
        // cada vez un poquito más de ritmo
        this.nSpeed = Math.min(2.4, this.nSpeed + 0.03);
      } else {
        this.hVel = Math.max(10, this.hVel - 8);
        Audio.sfx('miss');
        this.pop('Fuera de ritmo', '#f7a8c4');
      }
    }
    this.hVel = Math.max(10, this.hVel - dt * 9);
    // avance (en «metros»: 25 m por largo)
    this.hPos += this.hDir * this.hVel * dt * 0.004;
    if (this.hPos >= 1) { this.hPos = 1; this.hDir = -1; this.lengths++; this.score += 20; Audio.sfx('good'); this.pop(`¡Largo ${this.lengths}!`, PAL.gold); }
    if (this.hPos <= 0 && this.hDir < 0) { this.hPos = 0; this.hDir = 1; this.lengths++; this.score += 20; Audio.sfx('good'); this.pop(`¡Largo ${this.lengths}!`, PAL.gold); }
    const pv = 0.1 + this.level * 0.015;
    this.pPos += this.pDir * pv * dt;
    if (this.pPos >= 1) { this.pPos = 1; this.pDir = -1; }
    if (this.pPos <= 0) { this.pPos = 0; this.pDir = 1; }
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
      this.bubbles.push({ x: rand(0.15, 0.85), y: 1.1, v: 0.16 + rand(0, 0.06) + this.pt * 0.003 + this.level * 0.03, r: rand(5, 8), wob: rand(0, 6) });
    }
    const press = this.pressA();
    for (const b of this.bubbles) {
      b.y -= b.v * dt;
      b.wob += dt;
    }
    if (press) {
      // la burbuja más cercana a la altura de Helen
      let best = null, bd = 1;
      for (const b of this.bubbles) {
        const d = Math.abs(b.y - 0.5);
        if (d < 0.16 && d < bd) { best = b; bd = d; }
      }
      if (best) {
        this.bubbles = this.bubbles.filter((b) => b !== best);
        const text = this.order[this.caught % this.order.length];
        this.caught++;
        this.score += bd < 0.06 ? 15 : 10;
        this.reading = { text, t: 0 };
        Audio.sfx('sparkle');
      } else Audio.sfx('bounce');
    }
    this.bubbles = this.bubbles.filter((b) => b.y > -0.15);
    if (this.pt >= this.length && !this.reading) this.finish();
  }

  headerRight() {
    if (this.mode === 'nadar') return `${(this.lengths || 0) * 25} m · ${Math.max(0, Math.ceil(this.length - this.pt))} s`;
    return `Recuerdos ${this.caught || 0} · ${Math.max(0, Math.ceil(this.length - this.pt))} s`;
  }

  computeStars() {
    if (this.mode === 'nadar') return this.lengths >= 7 ? 3 : this.lengths >= 4 ? 2 : 1;
    return this.caught >= 8 ? 3 : this.caught >= 4 ? 2 : 1;
  }

  resultText() {
    if (this.mode === 'nadar') return [`${this.lengths * 25} metros nadados`, `${this.strokes} brazadas (${this.perfects} perfectas)`];
    return [`${this.caught} recuerdos bonitos`, 'Qué bien se está flotando...'];
  }

  // ------------------------------------------------------------------ dibujo
  draw(ctx, st) {
    const t = this.t;
    R(ctx, st.x, st.y, st.w, st.h, '#e9e4da');
    R(ctx, st.x + 4, st.y + 4, st.w - 8, st.h - 8, '#3fa9de');
    // brillos del agua
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (let k = 0; k < 18; k++) {
      const px = st.x + 6 + ((k * 41 + Math.floor(t * 10) * (k % 3 + 1)) % (st.w - 16));
      const py = st.y + 8 + ((k * 29) % (st.h - 16));
      ctx.fillRect(px, py, 3 + (k % 3), 1);
    }
    if (this.mode === 'nadar') this.drawSwim(ctx, st); else this.drawFloat(ctx, st);
  }

  drawSwim(ctx, st) {
    const t = this.t;
    const lanes = 3;
    const lh = Math.floor((st.h - 40) / lanes);
    for (let i = 1; i < lanes; i++) {
      const y = st.y + 6 + i * lh;
      for (let x = st.x + 6; x < st.x + st.w - 6; x += 4) R(ctx, x, y, 2, 1, (x / 4) % 4 < 2 ? '#e0475b' : '#ffffff');
    }
    const x0 = st.x + 14, x1 = st.x + st.w - 26;
    const swimmer = (pos, dir, lane, hair, cap, kick) => {
      const x = Math.round(x0 + (x1 - x0) * pos);
      const y = st.y + 6 + lane * lh + Math.floor(lh / 2) - 3;
      const arm = Math.floor(t * (kick ? 7 : 4)) % 2;
      // cuerpo bajo el agua
      ctx.fillStyle = 'rgba(255,230,210,0.55)';
      ctx.fillRect(x - (dir > 0 ? 10 : -2), y + 2, 10, 3);
      // brazos
      R(ctx, x + (dir > 0 ? 3 : -5) + (arm ? 0 : -3) * dir, y + (arm ? -2 : 5), 3, 2, '#f1c6a6');
      // cabeza
      R(ctx, x - 2, y, 6, 6, PAL.ink);
      R(ctx, x - 1, y + 1, 4, 4, '#f1c6a6');
      R(ctx, x - 1, y + 1, 4, 2, cap || hair);
      if (hair && !cap) { P(ctx, x - 2, y + 2, hair); P(ctx, x + 3, y + 2, hair); }
      // espuma
      if (kick) { ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(x - (dir > 0 ? 14 : -8), y + 2 + arm, 4, 2); }
    };
    swimmer(this.pPos ?? 0, this.pDir ?? 1, 0, '#3d2b22', '#9a2f42', true);
    swimmer(this.hPos ?? 0, this.hDir ?? 1, 1, '#3b2119', null, (this.splash || 0) > 0);
    Font.draw(ctx, 'Pablo', st.x + 8, st.y + 7, '#dff3ff');
    Font.draw(ctx, 'Helen', st.x + 8, st.y + 7 + lh, '#ffe3ef');
    // medidor de ritmo
    const mx = st.x + 20, my = st.y + st.h - 26, mw = st.w - 40;
    R(ctx, mx - 2, my - 2, mw + 4, 14, '#1f1828');
    R(ctx, mx, my, mw, 10, '#3b2d4a');
    const z = this.zone || 0.26;
    R(ctx, mx + Math.round(mw * (0.5 - z / 2)), my, Math.round(mw * z), 10, '#4fa05e');
    R(ctx, mx + Math.round(mw * (0.5 - z / 6)), my, Math.round(mw * z / 3), 10, '#88c47f');
    const nx = mx + Math.round(mw * (this.needle ?? 0.5));
    R(ctx, nx - 1, my - 3, 3, 16, PAL.gold);
    R(ctx, nx, my - 2, 1, 14, '#fff3c8');
    bar(ctx, st.x + st.w - 60, st.y + st.h - 40, 50, 6, ((this.hVel || 10) - 10) / 60, '#5ec2e6');
    Font.draw(ctx, 'ritmo', st.x + st.w - 60, st.y + st.h - 50, '#dff3ff');
  }

  drawFloat(ctx, st) {
    const t = this.t;
    const hs = getCharacterSprites('helen');
    // Helen flotando boca arriba en el centro
    const cx = st.x + st.w / 2, cy = st.y + st.h / 2;
    const bob = Math.round(Math.sin(t * 1.5) * 1);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(Math.round(cx - 16), Math.round(cy + 6 + bob), 32, 2);
    ctx.save();
    ctx.translate(Math.round(cx), Math.round(cy + bob));
    ctx.rotate(-Math.PI / 2);
    ctx.drawImage(hs.sleepy, -17, -11);
    ctx.restore();
    ctx.fillStyle = 'rgba(63,169,222,0.45)';
    ctx.fillRect(Math.round(cx - 20), Math.round(cy + 2 + bob), 40, 8);
    // zona de «atrapar»
    if (this.level < 2) {
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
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
      const a = Math.min(1, this.reading.t / 0.25);
      ctx.globalAlpha = a;
      panel(ctx, x, y, w, h);
      lines.forEach((l, i) => Font.draw(ctx, l, x + 8, y + 5 + i * Font.LINE, '#fbf3e4'));
      ctx.globalAlpha = 1;
    }
  }
}
