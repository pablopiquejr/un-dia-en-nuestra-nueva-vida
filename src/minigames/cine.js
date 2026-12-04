// Sala de cine comunitaria (GDD 3.2): la doble sesión cómica.
//  1) «Los juegos del hambre»: Pablo da cabezadas; dale un codazo (A) cuando la
//     cabeza empiece a caer. Cada vez cae antes... y al final se duerme igual.
//  2) «Fight Club»: a Helen se le cierran los ojos; pulsa A para aguantar
//     despierta. Spoiler: acaba roncando en la butaca.
import { Minigame, drawSprite, bar, R, P, Font, PAL, Audio } from './base.js';
import { getCharacterSprites } from '../art/characters.js';
import { emoteSprite } from '../art/emotes.js';

export class CineGame extends Minigame {
  constructor(S) {
    super(S, { id: 'cine', title: 'Doble sesión de cine', subtitle: 'Los juegos del hambre + Fight Club', minutes: 0, length: 50, music: 'cine' });
    this.maxW = 300; this.maxH = 210;
    this.layoutButtons([['mg_a', 'A']]);
  }

  help() {
    return [
      '1ª película: Pablo da cabezadas. Pulsa A para darle un codazo cuando su barra entre en la zona amarilla.',
      '2ª película: a Helen le pesan los ojos. ¡Pulsa A para aguantar despierta!',
    ];
  }

  start() {
    this.film = 1;
    this.ft = 0;
    this.sleepP = 0; this.rateP = 0.16 + this.level * 0.03;
    this.nudges = 0; this.perfect = 0;
    this.sleepH = 0; this.awake = 0;
    this.pablo = 'awake';
    this.helen = 'awake';
    this.nudgeT = 0;
    this.interT = 0;
  }

  tick(dt) {
    this.ft += dt;
    this.nudgeT = Math.max(0, this.nudgeT - dt);
    if (this.film === 1) {
      if (this.pablo === 'awake') {
        // cada cabezada llega antes; pasados unos 22 s se duerme sí o sí
        this.sleepP += dt * (this.rateP + this.ft * 0.012);
        if (this.pressA()) {
          if (this.sleepP > 0.55) {
            const perfect = this.sleepP > 0.8;
            this.nudges++;
            if (perfect) this.perfect++;
            this.score += perfect ? 15 : 10;
            this.sleepP = 0;
            this.nudgeT = 0.35;
            Audio.sfx(perfect ? 'perfect' : 'hit');
            this.pop(perfect ? '¡Codazo a tiempo!' : '¡Despierta!', perfect ? PAL.gold : '#fff3c8');
          } else { Audio.sfx('tick'); this.pop('¡Si está despierto!', '#f7a8c4'); }
        }
        if (this.sleepP >= 1 || this.ft > 24) {
          this.pablo = 'asleep';
          this.sleepP = 1;
          Audio.sfx('snore');
          this.pop('Pablo: «zzz...»', '#8fc3ff');
          this.interT = 0;
        }
      } else {
        this.interT += dt;
        if (Math.floor(this.interT * 2) !== Math.floor((this.interT - dt) * 2) && this.interT < 2.5) Audio.sfx('snore');
        if (this.interT > 3) { this.film = 2; this.ft = 0; this.pablo = 'awake'; this.sleepH = 0; Audio.sfx('chime'); }
      }
    } else if (this.film === 2) {
      if (this.helen === 'awake') {
        this.sleepH += dt * (0.12 + this.ft * 0.02 + this.level * 0.02);
        if (this.pressA()) { this.sleepH = Math.max(0, this.sleepH - 0.12); Audio.sfx('blip', { pitch: 900 }); }
        this.awake += dt;
        this.score += dt * 3;
        if (this.sleepH >= 1 || this.ft > 22) {
          this.helen = 'asleep';
          Audio.sfx('snore');
          this.pop('Helen: «zzz...»', '#f7a8c4');
          this.interT = 0;
        }
      } else {
        this.interT += dt;
        if (this.interT > 3) { this.score = Math.round(this.score); this.finish(); }
      }
    }
  }

  headerRight() {
    if (this.film === 1) return `Codazos ${this.nudges || 0}`;
    return `Despierta ${Math.floor(this.awake || 0)} s`;
  }

  computeStars() { return this.nudges >= 7 && this.awake > 14 ? 3 : this.nudges >= 4 ? 2 : 1; }
  resultText() {
    return [`Codazos a Pablo: ${this.nudges} (${this.perfect} perfectos)`, `Helen aguantó ${Math.floor(this.awake)} s de Fight Club`, 'Resultado: los dos dormidos. Como siempre.'];
  }

  draw(ctx, st) {
    const t = this.t;
    R(ctx, st.x, st.y, st.w, st.h, '#120e18');
    // pantalla
    const sw = Math.min(st.w - 30, 220), sh = Math.round(sw * 0.42);
    const sx = st.x + Math.round((st.w - sw) / 2), sy = st.y + 8;
    R(ctx, sx - 3, sy - 3, sw + 6, sh + 6, '#2b2730');
    ctx.save();
    ctx.beginPath(); ctx.rect(sx, sy, sw, sh); ctx.clip();
    if ((this.film || 1) === 1) filmHunger(ctx, sx, sy, sw, sh, t); else filmClub(ctx, sx, sy, sw, sh, t);
    ctx.restore();
    // luz del proyector sobre la sala
    ctx.fillStyle = 'rgba(200,220,255,0.05)';
    ctx.beginPath();
    ctx.moveTo(sx, sy + sh); ctx.lineTo(sx + sw, sy + sh); ctx.lineTo(st.x + st.w / 2 + 10, st.y + st.h); ctx.lineTo(st.x + st.w / 2 - 10, st.y + st.h);
    ctx.fill();
    const title = (this.film || 1) === 1 ? 'Los juegos del hambre' : 'Fight Club';
    Font.draw(ctx, title, st.x + st.w / 2, sy + sh + 4, '#cdb9d9', { align: 'center' });
    // butacas y los dos de espaldas
    const hs = getCharacterSprites('helen'), ps = getCharacterSprites('pablo');
    const by = st.y + st.h - 48;
    const hx = st.x + st.w / 2 - 30, px = st.x + st.w / 2 + 8;
    const nod = this.pablo === 'asleep' ? 4 : Math.round((this.sleepP || 0) * 4);
    const hnod = this.helen === 'asleep' ? 4 : Math.round((this.sleepH || 0) * 3);
    ctx.save();
    ctx.beginPath(); ctx.rect(st.x, st.y, st.w, by + 22 - st.y); ctx.clip();
    drawSprite(ctx, hs.stand.up, hx, by - 6 + hnod);
    drawSprite(ctx, ps.stand.up, px + (this.nudgeT > 0 ? 2 : 0), by - 9 + nod);
    ctx.restore();
    for (const x of [hx - 6, px - 6, hx - 40, px + 34]) {
      R(ctx, x, by + 14, 30, 22, '#7a2a3a'); R(ctx, x, by + 14, 30, 3, '#9a3a4a'); R(ctx, x + 2, by + 36, 26, 6, '#5a1f2b');
    }
    // palomitas entre los dos
    R(ctx, hx + 20, by + 8, 8, 9, '#e0475b'); R(ctx, hx + 22, by + 8, 2, 9, '#ffffff'); R(ctx, hx + 20, by + 5, 8, 3, '#fff3c4');
    // zzz
    if (this.pablo === 'asleep') ctx.drawImage(emoteSprite('zzz'), px + 6, by - 26 + Math.round(Math.sin(t * 3)));
    if (this.helen === 'asleep') ctx.drawImage(emoteSprite('zzz'), hx + 6, by - 24 + Math.round(Math.sin(t * 3 + 1)));
    // medidores
    if (this.phase === 'play') {
      if (this.film === 1) {
        const x = px + 26, y = by - 30;
        R(ctx, x - 1, y - 1, 8, 42, '#1f1828');
        R(ctx, x, y, 6, 40, '#3b2d4a');
        R(ctx, x, y, 6, 18, 'rgba(246,196,83,0.45)');
        R(ctx, x, y, 6, 8, 'rgba(224,71,91,0.55)');
        const k = this.sleepP || 0;
        R(ctx, x, y + 40 - Math.round(40 * k), 6, Math.round(40 * k), '#8fc3ff');
        Font.draw(ctx, 'sueño', x + 3, y + 43, '#8f80a3', { align: 'center' });
      } else {
        bar(ctx, hx - 20, by - 26, 60, 6, 1 - (this.sleepH || 0), '#f7a8c4');
        Font.draw(ctx, 'despierta', hx + 10, by - 36, '#8f80a3', { align: 'center' });
      }
    }
  }
}

/** Escena «distópica» genérica: bosque, fuego y un arco. */
function filmHunger(ctx, x, y, w, h, t) {
  R(ctx, x, y, w, h, '#2b3a5a');
  R(ctx, x, y + h - 14, w, 14, '#2f4a2f');
  for (let i = 0; i < 9; i++) {
    const tx = x + i * (w / 8) - 6;
    R(ctx, tx + 4, y + h - 34, 3, 22, '#3b2a20');
    R(ctx, tx, y + h - 44, 12, 14, '#1f3a2a');
  }
  const fx = x + w / 2 + Math.round(Math.sin(t * 0.5) * 30);
  for (let k = 0; k < 6; k++) R(ctx, fx - 6 + k * 2, y + h - 18 - ((k * 5 + Math.floor(t * 12)) % 8), 2, 6, k % 2 ? '#f29b38' : '#f2c14e');
  const ax = x + ((t * 60) % (w + 40)) - 20;
  R(ctx, ax, y + 20, 12, 1, '#e8e8ec'); P(ctx, ax + 12, y + 20, '#f2c14e');
}

/** Escena «de sótano» genérica: dos siluetas y una pastilla de jabón rosa. */
function filmClub(ctx, x, y, w, h, t) {
  R(ctx, x, y, w, h, '#2a2420');
  R(ctx, x, y + h - 12, w, 12, '#3a302a');
  const b = Math.floor(t * 4) % 2;
  R(ctx, x + w / 2 - 22 + b, y + h - 34, 10, 22, '#1a1614');
  R(ctx, x + w / 2 + 12 - b, y + h - 34, 10, 22, '#1a1614');
  R(ctx, x + w / 2 - 20 + b, y + h - 42, 7, 7, '#1a1614');
  R(ctx, x + w / 2 + 14 - b, y + h - 42, 7, 7, '#1a1614');
  R(ctx, x + 12, y + 10, 12, 6, '#f2a3b3'); R(ctx, x + 13, y + 11, 10, 1, '#ffd0da');
  for (let i = 0; i < 4; i++) R(ctx, x + w - 30 + i * 6, y + 8, 2, 30, 'rgba(255,220,150,0.08)');
}
