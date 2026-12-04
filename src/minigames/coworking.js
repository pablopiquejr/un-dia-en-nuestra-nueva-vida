// Coworking (GDD 3.2): Helen y Pablo teletrabajan juntos. Helen, experta en
// compliance, revisa cláusulas (muy de pareja) y decide si cumplen o son un
// riesgo; Pablo prepara sus clases de FP al lado. Cada vez hay menos tiempo.
import { Minigame, drawSprite, bar, R, P, Font, PAL, Audio, panel } from './base.js';
import { getCharacterSprites } from '../art/characters.js';

// ok = true → «Cumple» · ok = false → «Riesgo»
const CLAUSES = [
  { text: 'El arrendatario podrá convivir con un Shiba Inu llamado Kibu.', ok: true },
  { text: 'Pablo podrá jugar con el volante durante las reuniones.', ok: false },
  { text: 'El comedor de empresa servirá arroz con frijoles a diario.', ok: true },
  { text: 'La cama se repartirá exactamente al 50 %.', ok: false, note: 'Inaceptable. Sin más.' },
  { text: 'Los pendientes desparejados se considerarán patrimonio común.', ok: true },
  { text: 'Se limita La que se avecina a una vez por semana.', ok: false },
  { text: 'El hielo para los moratones del rugby correrá a cargo de Pablo.', ok: true },
  { text: 'El tráfico de la M-30 será responsabilidad de Helen.', ok: false },
  { text: 'Helen podrá llamar «friki» a Pablo sin previo aviso.', ok: true },
  { text: 'Pablo elegirá siempre la película del cine.', ok: false },
  { text: 'Se garantiza un cafecito cubano cada mañana.', ok: true },
  { text: 'Helen podrá conducir el Focus ST-Line sin carnet.', ok: false, note: 'Primero, el teórico.' },
  { text: 'Pablo, «considerado como mínimo un experto», revisará la parte técnica.', ok: true },
  { text: 'Se cancelan las videollamadas con Las Palmas.', ok: false },
  { text: 'Los vídeos de cubanos en Miami contarán como formación.', ok: true },
];

export class CoworkingGame extends Minigame {
  constructor(S) {
    super(S, { id: 'coworking', title: 'Coworking · Compliance', subtitle: 'Teletrabajando juntos', minutes: 90, length: 60 });
    this.maxW = 290; this.maxH = 210;
    this.layoutButtons([['mg_left', 'Riesgo'], ['mg_right', 'Cumple']]);
  }

  help() {
    return [this.touch ? 'Lee cada cláusula: toca a la derecha (o joystick →) si «Cumple» y a la izquierda (←) si es «Riesgo».' : 'Lee cada cláusula y decide: → / D «Cumple» · ← / A «Riesgo».',
      'Cada contrato llega con un poquito menos de tiempo. Pablo prepara sus clases al lado.'];
  }

  start() {
    this.deck = CLAUSES.slice().sort(() => Math.random() - 0.5).slice(0, 10);
    this.i = 0;
    this.cardT = 0;
    this.limit = 9 - this.level;
    this.right = 0;
    this.answer = null;
    this.answerT = 0;
  }

  tick(dt) {
    const p1 = this.input.p1;
    if (this.answer) {
      this.answerT += dt;
      if (this.answerT > 1.2) {
        this.answer = null;
        this.i++;
        this.cardT = 0;
        this.limit = Math.max(3.5, this.limit - 0.5);
        if (this.i >= this.deck.length) this.finish();
      }
      return;
    }
    this.cardT += dt;
    const card = this.deck[this.i];
    let pick = null;
    if (p1.take('right') || this.tapped('mg_right')) pick = true;
    if (p1.take('left') || this.tapped('mg_left')) pick = false;
    const tap = this.input.takeTap();
    if (tap && pick === null) pick = tap.x >= this.screen.w / 2;
    if (pick === null && this.cardT > this.limit) pick = 'time';
    if (pick !== null) {
      const ok = pick === card.ok;
      if (ok) {
        this.right++;
        const fast = this.cardT < this.limit * 0.5;
        this.score += fast ? 15 : 10;
        Audio.sfx(fast ? 'perfect' : 'good');
      } else Audio.sfx('miss');
      this.answer = { ok, time: pick === 'time' };
      this.answerT = 0;
    }
    this.pt = Math.min(this.pt, this.length - 1);   // el tiempo lo marcan las cartas
  }

  headerRight() { return `Contrato ${Math.min((this.i || 0) + 1, 10)}/10 · ${this.right || 0} bien`; }
  computeStars() { return this.right >= 9 ? 3 : this.right >= 6 ? 2 : 1; }
  resultText() { return [`${this.right}/10 cláusulas bien revisadas`, 'Pablo: «Estás hablando con una experta en compliance».']; }

  draw(ctx, st) {
    const t = this.t;
    R(ctx, st.x, st.y, st.w, st.h, '#e8e2d6');
    R(ctx, st.x, st.y, st.w, 30, '#cfe6f0');
    for (let x = st.x + 6; x < st.x + st.w - 10; x += 40) {
      const ww = Math.min(30, st.x + st.w - 6 - x);
      R(ctx, x, st.y + 4, ww, 20, '#bfe3f2'); R(ctx, x, st.y + 4, ww, 1, '#ffffff');
    }
    // mesa compartida con los dos portátiles
    const dy = st.y + st.h - 40;
    R(ctx, st.x + 4, dy, st.w - 8, 8, '#c99766'); R(ctx, st.x + 4, dy, st.w - 8, 1, '#e1b888');
    const hs = getCharacterSprites('helen'), ps = getCharacterSprites('pablo');
    const hx = st.x + 16, px = st.x + st.w - 44;
    drawSprite(ctx, hs.sit.down, hx, dy - 30);
    drawSprite(ctx, ps.sit.down, px, dy - 30);
    for (const [x, c] of [[hx + 2, '#e8473b'], [px + 2, '#3b5a8a']]) {
      R(ctx, x, dy - 7, 18, 8, '#2b2730'); R(ctx, x + 1, dy - 6, 16, 6, c);
      if (Math.floor(t * 8 + x) % 3 === 0) P(ctx, x + 4 + Math.floor((t * 20) % 10), dy - 3, '#ffffff');
    }
    // cafés humeantes
    for (const x of [hx + 24, px - 6]) {
      R(ctx, x, dy - 6, 5, 6, '#f3f1ec'); R(ctx, x + 1, dy - 5, 3, 2, '#5a3a22');
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.fillRect(x + 1 + Math.round(Math.sin(t * 3 + x) * 1), dy - 10 - ((t * 8) % 4), 1, 3);
    }
    if (this.phase !== 'play' || !this.deck) return;
    const card = this.deck[Math.min(this.i, this.deck.length - 1)];
    // contrato
    const cw = Math.min(st.w - 90, 170), cx = st.x + Math.round((st.w - cw) / 2), cy = st.y + 36;
    const lines = Font.wrap(card.text, cw - 14);
    const ch = Math.max(56, lines.length * Font.LINE + 30);
    R(ctx, cx + 2, cy + 2, cw, ch, 'rgba(0,0,0,0.2)');
    R(ctx, cx, cy, cw, ch, '#fffdf7');
    R(ctx, cx, cy, cw, 1, '#d9d1c3');
    Font.draw(ctx, `Cláusula ${this.i + 1}`, cx + 6, cy + 4, '#8a7a6a');
    lines.forEach((l, k) => Font.draw(ctx, l, cx + 7, cy + 16 + k * Font.LINE, '#2a1d2b'));
    if (!this.answer) bar(ctx, cx + 6, cy + ch - 7, cw - 12, 4, 1 - this.cardT / this.limit, this.cardT > this.limit * 0.7 ? '#e0475b' : PAL.gold);
    else {
      const ok = this.answer.ok;
      const stamp = ok ? (card.ok ? 'CUMPLE' : 'RIESGO') : (this.answer.time ? '¡TIEMPO!' : 'REVISAR');
      const col = ok ? '#3d8b5f' : '#e0475b';
      Font.draw(ctx, stamp, cx + cw - 8, cy + ch - 14, col, { align: 'right', shadow: '#ffffff' });
      if (card.note && ok) Font.draw(ctx, card.note, cx + 7, cy + ch - 14, '#8a3a5c');
    }
    {
      Font.draw(ctx, '← Riesgo', cx - 4, cy + ch + 4, '#a63a3a', { align: 'left' });
      Font.draw(ctx, 'Cumple →', cx + cw + 4, cy + ch + 4, '#3d8b5f', { align: 'right' });
    }
  }
}
