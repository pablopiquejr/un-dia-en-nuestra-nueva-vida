// Cocina (GDD 3.1, evento obligatorio de mediodía): congrí, el arroz con frijoles
// de Helen, en tres pasos: picar el sofrito con buen pulso, echar los
// ingredientes en orden y remover sin que se pegue. Cada vez la receta es más larga.
import { Minigame, drawSprite, bar, R, P, Font, PAL, Audio, panel } from './base.js';
import { getCharacterSprites } from '../art/characters.js';
import { rand } from '../core/util.js';
import { disc, oval } from '../art/pixels.js';

const ING = {
  Aceite: ['#e9c85a', '#c9a43a'],
  Ajo: ['#f6f2e6', '#d9d1c3'],
  Cebolla: ['#e8c9a8', '#c99b72'],
  Pimiento: ['#d9534f', '#a63a3a'],
  Frijoles: ['#3b2326', '#5a3438'],
  Arroz: ['#f6f2e6', '#e3dccd'],
  Comino: ['#a0703c', '#7a5230'],
  Laurel: ['#5b9b5e', '#3d7344'],
  Sal: ['#ffffff', '#cfd6e6'],
};
const RECIPES = [
  ['Aceite', 'Cebolla', 'Frijoles', 'Arroz'],
  ['Aceite', 'Ajo', 'Cebolla', 'Frijoles', 'Arroz'],
  ['Aceite', 'Ajo', 'Cebolla', 'Pimiento', 'Frijoles', 'Comino', 'Arroz'],
];

export class CocinaGame extends Minigame {
  constructor(S, opts = {}) {
    super(S, { id: 'cocina', title: opts.title || 'Cocina · Congrí', subtitle: opts.subtitle || 'Arroz con frijoles, por supuesto', minutes: 0, length: 60 });
    this.maxW = 280; this.maxH = 200;
    this.layoutButtons([['mg_left', '◀'], ['mg_a', 'A'], ['mg_right', '▶']]);
  }

  help() {
    return [
      '1) Picar: pulsa A cuando el cuchillo pase por la marca.',
      '2) Receta: memoriza el orden y elige cada ingrediente (◀ ▶ y A).',
      '3) Remover: pulsa A para remover y que no se pegue.',
    ];
  }

  start() {
    this.stage = 'picar';
    this.st = 0;
    this.knife = 0; this.kDir = 1; this.kSpeed = 0.8 + this.level * 0.15;
    this.mark = rand(0.25, 0.75);
    this.chops = 0; this.chopGood = 0;
    this.recipe = RECIPES[Math.min(RECIPES.length - 1, this.level)];
    this.showT = 0;
    this.pot = [];
    this.sel = 0;
    this.options = [];
    this.wrong = 0;
    this.heat = 0.4; this.inZone = 0; this.stirT = 0; this.stirs = 0;
    this.msg = 'Picar el sofrito';
  }

  nextOptions() {
    const need = this.recipe[this.pot.length];
    const pool = Object.keys(ING).filter((k) => k !== need);
    const opts = [need];
    while (opts.length < 4) {
      const k = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
      opts.push(k);
    }
    this.options = opts.sort(() => Math.random() - 0.5);
    this.sel = Math.min(this.sel, 3);
  }

  tick(dt) {
    this.st += dt;
    const p1 = this.input.p1;
    if (this.stage === 'picar') {
      this.knife += this.kDir * this.kSpeed * dt;
      if (this.knife > 1) { this.knife = 1; this.kDir = -1; }
      if (this.knife < 0) { this.knife = 0; this.kDir = 1; }
      if (this.pressA()) {
        const d = Math.abs(this.knife - this.mark);
        this.chops++;
        if (d < 0.07) {
          const perfect = d < 0.025;
          this.chopGood++;
          this.score += perfect ? 15 : 10;
          Audio.sfx(perfect ? 'perfect' : 'good');
          this.pop(perfect ? '¡Corte perfecto!' : '¡Chop!', perfect ? PAL.gold : '#fff3c8');
          this.kSpeed = Math.min(2.2, this.kSpeed + 0.12);
        } else { Audio.sfx('thud'); this.pop('Casi...', '#f7a8c4'); }
        this.mark = rand(0.15, 0.85);
        if (this.chops >= 6) { this.stage = 'receta'; this.st = 0; this.msg = 'Memoriza la receta'; Audio.sfx('sizzle'); }
      }
    } else if (this.stage === 'receta') {
      const showDur = 2.6 + this.recipe.length * 0.3;
      if (this.st < showDur) return;
      if (!this.options.length) { this.nextOptions(); this.msg = '¿Qué va ahora?'; }
      if (p1.take('left') || this.tapped('mg_left')) { this.sel = (this.sel + 3) % 4; Audio.sfx('select'); }
      if (p1.take('right') || this.tapped('mg_right')) { this.sel = (this.sel + 1) % 4; Audio.sfx('select'); }
      // toque directo sobre un ingrediente
      let picked = null;
      for (let i = 0; i < 4; i++) if (this.tapped('mg_i' + i)) picked = i;
      if (picked == null && (p1.take('a') || this.tapped('mg_a'))) picked = this.sel;
      if (picked != null) {
        this.sel = picked;
        const choice = this.options[picked];
        const need = this.recipe[this.pot.length];
        if (choice === need) {
          this.pot.push(choice);
          this.score += 12;
          Audio.sfx('pop');
          this.pop(`¡${choice}!`, '#fff3c8');
          if (this.pot.length >= this.recipe.length) {
            this.stage = 'remover'; this.st = 0; this.msg = 'Remueve sin que se pegue';
            this.options = [];
          } else this.nextOptions();
        } else {
          this.wrong++;
          Audio.sfx('miss');
          this.pop(need === 'Frijoles' ? '¡Los frijoles, cosita!' : `Ahora toca: ${need}`, '#f7a8c4');
        }
      }
    } else if (this.stage === 'remover') {
      const rise = 0.16 + this.level * 0.05 + this.st * 0.012;
      this.heat = Math.min(1, this.heat + rise * dt);
      if (this.pressA()) { this.heat = Math.max(0, this.heat - 0.11); this.stirs++; Audio.sfx('tick'); }
      const ok = this.heat > 0.35 && this.heat < 0.7;
      if (ok) { this.inZone += dt; this.score += dt * 6; }
      if (this.st > 9) { this.score = Math.round(this.score); this.finish(); }
    }
  }

  headerRight() { return `${Math.round(this.score)} pts`; }

  computeStars() {
    const chop = this.chopGood / 6;
    const order = this.recipe.length / (this.recipe.length + this.wrong);
    const stir = this.inZone / 9;
    const k = (chop + order + stir) / 3;
    return k > 0.75 ? 3 : k > 0.45 ? 2 : 1;
  }

  resultText() {
    return [`Cortes buenos: ${this.chopGood}/6 · fallos de receta: ${this.wrong}`, `Congrí ${['bueno', 'riquísimo', 'de campeonato'][this.stars - 1] || 'bueno'} · ${Math.round(this.score)} pts`];
  }

  uiButtons() {
    if (!this.touch) return this.buttons;
    if (this.stage === 'receta' && this.options.length && this.phase === 'play') return this.ingredientRects();
    return this.buttons;
  }

  ingredientRects() {
    const st = this.stageRect(this.maxW, this.maxH);
    const w = Math.floor((st.w - 20) / 4);
    return this.options.map((name, i) => ({ id: 'mg_i' + i, label: name, x: st.x + 8 + i * (w + 1), y: st.y + st.h - 44, w: w - 2, h: 36 }));
  }

  drawButtons(ctx) {
    if (this.stage === 'receta' && this.options.length && this.phase === 'play') return; // los ingredientes ya son botones
    super.drawButtons(ctx);
  }

  draw(ctx, st) {
    const t = this.t;
    // encimera
    R(ctx, st.x, st.y, st.w, st.h, '#ece7df');
    R(ctx, st.x, st.y, st.w, 26, '#d9d1c3');
    for (let x = st.x + 4; x < st.x + st.w; x += 12) R(ctx, x, st.y + 4, 10, 8, '#f3f1ec');
    const hs = getCharacterSprites('helen'), ps = getCharacterSprites('pablo');
    const stage = this.phase === 'play' ? this.stage : 'picar';
    // en el paso de la receta los botones de ingredientes ocupan la parte de abajo
    const cy = stage === 'receta' ? st.y + 40 : st.y + st.h - 44;
    drawSprite(ctx, hs.interact.down, st.x + 6, cy);
    drawSprite(ctx, ps.stand.down, st.x + 28, cy);
    Font.draw(ctx, this.msg || '', st.x + st.w / 2, st.y + 30, '#5a4870', { align: 'center' });
    if (stage === 'picar') {
      // tabla de cortar con la cebolla y el cuchillo
      const bx = st.x + 60, by = st.y + 50, bw = st.w - 80, bh = 60;
      R(ctx, bx, by, bw, bh, '#c99766'); R(ctx, bx, by, bw, 2, '#e1b888'); R(ctx, bx, by + bh - 2, bw, 2, '#a87749');
      const veg = ['Cebolla', 'Ajo', 'Pimiento'][Math.floor((this.chops || 0) / 2) % 3];
      const [c1, c2] = ING[veg];
      oval(ctx, bx + 10, by + 18, bw - 20, 24, c2);
      oval(ctx, bx + 11, by + 19, bw - 22, 20, c1);
      for (let i = 0; i < (this.chops || 0); i++) R(ctx, bx + 14 + i * 9, by + 18, 1, 24, c2);
      const mx = bx + 10 + Math.round((bw - 20) * (this.mark ?? 0.5));
      R(ctx, mx - 1, by - 6, 3, bh + 12, 'rgba(246,196,83,0.8)');
      const kx = bx + 10 + Math.round((bw - 20) * (this.knife ?? 0));
      R(ctx, kx - 1, by - 14, 3, 30, '#c7ccd4'); R(ctx, kx - 1, by - 14, 3, 1, '#ffffff');
      R(ctx, kx - 2, by - 22, 5, 9, '#2b2730');
      Font.draw(ctx, `Cortes: ${this.chops || 0}/6`, bx, by + bh + 4, '#5a4870');
    } else if (stage === 'receta') {
      this.drawPot(ctx, st.x + 70, st.y + 46, t);
      const showDur = 2.6 + this.recipe.length * 0.3;
      if (this.st < showDur) {
        // la receta (que hay que memorizar)
        const w = Math.min(st.w - 20, 200);
        const lines = this.recipe.map((k, i) => `${i + 1}. ${k}`);
        const h = lines.length * Font.LINE + 18;
        const x = st.x + st.w - w - 8, y = st.y + 40;
        panel(ctx, x, y, w, h);
        Font.draw(ctx, 'Receta de la abuela', x + w / 2, y + 4, PAL.gold, { align: 'center' });
        lines.forEach((l, i) => Font.draw(ctx, l, x + 10, y + 16 + i * Font.LINE, '#fbf3e4'));
        bar(ctx, x + 8, y + h - 5, w - 16, 3, 1 - this.st / showDur, PAL.gold);
      } else {
        Font.draw(ctx, `En la olla: ${this.pot.length}/${this.recipe.length}`, st.x + 70, st.y + 94, '#5a4870');
        const rects = this.ingredientRects();
        rects.forEach((r, i) => {
          const sel = i === this.sel;
          panel(ctx, r.x, r.y, r.w, r.h, true);
          if (sel) R(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 'rgba(246,196,83,0.3)');
          const [c1, c2] = ING[r.label];
          disc(ctx, r.x + r.w / 2, r.y + 12, 6, c2);
          disc(ctx, r.x + r.w / 2, r.y + 12, 5, c1);
          Font.draw(ctx, r.label, r.x + r.w / 2, r.y + 22, sel ? '#fff3c8' : '#e3d5c2', { align: 'center', limit: 99 });
        });
      }
    } else {
      this.drawPot(ctx, st.x + st.w / 2 - 30, st.y + 44, t);
      const gx = st.x + st.w - 40, gy = st.y + 44, gh = 80;
      R(ctx, gx - 2, gy - 2, 16, gh + 4, '#1f1828');
      R(ctx, gx, gy, 12, gh, '#3b2d4a');
      R(ctx, gx, gy + Math.round(gh * 0.3), 12, Math.round(gh * 0.35), '#4fa05e');
      const hy = gy + gh - Math.round(gh * (this.heat ?? 0.4));
      R(ctx, gx - 3, hy - 1, 18, 3, this.heat > 0.7 ? '#e0475b' : PAL.gold);
      Font.draw(ctx, 'fuego', gx + 6, gy + gh + 4, '#5a4870', { align: 'center' });
      bar(ctx, st.x + 60, st.y + st.h - 14, st.w - 120, 6, (this.st || 0) / 9, '#88c47f');
    }
  }

  drawPot(ctx, x, y, t) {
    R(ctx, x, y + 10, 60, 34, '#45404d');
    R(ctx, x - 4, y + 8, 68, 5, '#6f7580');
    R(ctx, x + 4, y + 13, 52, 4, (this.pot && this.pot.includes('Arroz')) ? '#f6f2e6' : (this.pot && this.pot.includes('Frijoles') ? '#3b2326' : '#8a6a3a'));
    if (this.pot && this.pot.includes('Frijoles')) for (let i = 0; i < 10; i++) P(ctx, x + 6 + ((i * 7) % 48), y + 14 + (i % 2), '#3b2326');
    // vapor
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (let i = 0; i < 3; i++) {
      const sy = y + 4 - ((t * 14 + i * 7) % 18);
      ctx.fillRect(x + 14 + i * 14 + Math.round(Math.sin(t * 3 + i) * 2), sy, 2, 3);
    }
    if (this.stage === 'remover') {
      const a = t * 6;
      R(ctx, x + 30 + Math.round(Math.cos(a) * 14), y - 6 + Math.round(Math.sin(a) * 3), 2, 20, '#a87749');
    }
  }
}
