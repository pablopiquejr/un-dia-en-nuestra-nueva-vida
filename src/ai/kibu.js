// Kibu (GDD 1.3 y 1.4): duerme bajo la cama hasta la comida; después acompaña a
// Helen y Pablo por todas partes, corretea, pide comida y ladra con corazones.
// En el modo sofá lo controla el 2º jugador (Tab alterna manual / seguimiento).
import { rand, choice } from '../core/util.js';
import { R, P } from '../art/pixels.js';

export const KIBU_HIDE = { x: 124, y: 492 };   // bajo la cama (oculto tras el colchón)

const BARK_LINES = ['¡Guau!', '¡Guau, guau!', '¡Wuf!', '¡Auuu!'];

export class KibuBrain {
  constructor(S) {
    this.S = S;
    this.state = 'hidden';   // hidden | follow | wander | fetch | p2
    this.auto = true;        // en modo sofá: true = seguimiento automático
    this.t = 0;
    this.barkCool = 0;
    this.treatCool = 0;
    this.wanderT = rand(2, 4);
    this.ball = null;
    this.aiWalk = false;
    this.hintShown = false;
  }

  get k() { return this.S.kibu; }
  get revealed() { return this.state !== 'hidden'; }

  hide() {
    const k = this.k;
    this.state = 'hidden';
    this.ball = null;
    k.stopWalk();
    k.resetPose();
    k.visible = false;
    k.place(KIBU_HIDE.x, KIBU_HIDE.y, 'down');
  }

  reveal() {
    const k = this.k;
    k.visible = true;
    this.state = 'follow';
    this.aiWalk = false;
  }

  /** ¿Lo controla el 2º jugador ahora mismo? */
  manual() {
    const S = this.S;
    return S.input.coop === 'kibu' && !this.auto && this.revealed;
  }

  walkTo(x, y, speed = 92) {
    const S = this.S, k = this.k;
    const path = S.world.nav.findPath(k.x, k.y, x, y);
    if (!path) return false;
    this.aiWalk = true;
    k.walkTo(path, speed).then(() => { this.aiWalk = false; });
    return true;
  }

  // ------------------------------------------------------------------ ladrar
  bark(reason) {
    const S = this.S, k = this.k;
    if (this.barkCool > 0) return;
    this.barkCool = 0.7;
    S.sfx('bark');
    k.say(choice(BARK_LINES), 1.1);
    if (!k.pose || k.pose === 'interact') {
      k.setPose('interact');
      S.later(0.35, () => { if (k.pose === 'interact') k.setPose(null); });
    }
    if (reason === 'silent') return;
    const near = (ch, r) => ch.visible && Math.hypot(ch.x - k.x, ch.y - k.y) < r;
    const room = S.world.roomAt(k.x, k.y);
    if (S.mapId === 'piso' && room && room.id === 'cocina' && this.treatCool <= 0) {
      // Pide comida (GDD 1.4): le dan una chuche
      this.treatCool = 45;
      const giver = near(S.pablo, 70) ? S.pablo : S.helen;
      S.later(0.6, () => {
        giver.say(giver === S.pablo ? 'Toma, glotón. Una chuche y ya.' : 'Toma, mi vida: tu chuche ♥', 2.4);
        k.setPose('celebrate');
        S.sfx('yip');
        S.particles.hearts(k.x, k.y - 16, 3);
        S.later(1.1, () => { if (k.pose === 'celebrate') k.setPose(null); });
      });
      return;
    }
    if (near(S.helen, 36)) {
      S.later(0.4, () => { S.helen.showEmote('heart', 1.4); S.particles.hearts(k.x, k.y - 16, 2); S.sfx('heart'); });
    } else if (near(S.pablo, 36)) {
      S.later(0.4, () => {
        S.pablo.showEmote('heart', 1.4);
        if (!S.pablo.bubble) S.pablo.say(choice(['¿Qué pasa, Kibu?', '¡Shhh! Que molestas a los vecinos.', '¿Quién es el perro más bonito?']), 2.2);
      });
    }
  }

  // ------------------------------------------------------------------ pelota
  throwBall(from, dir) {
    const S = this.S;
    const v = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[dir] || [0, 1];
    const dist = rand(50, 80);
    const nav = S.world.nav;
    if (nav.dirty) nav.build();
    const tx = from.x + v[0] * dist + rand(-14, 14), ty = from.y + v[1] * dist + rand(-10, 10);
    const cell = nav.nearest(...nav.cellOf(tx, ty));
    const to = cell ? nav.center(cell[0], cell[1]) : { x: from.x, y: from.y };
    this.ball = { x: from.x, y: from.y - 2, z: 10, sx: from.x, sy: from.y, tx: to.x, ty: to.y, t: 0, dur: 0.7, state: 'air', holder: null };
    S.sfx('woosh', { t: 0.25 });
    if (!this.manual()) { this.state = 'fetch'; this.fetchT = 0; }
  }

  updateBall(dt) {
    const b = this.ball, S = this.S, k = this.k;
    if (!b) return;
    if (b.state === 'air') {
      b.t += dt;
      const q = Math.min(1, b.t / b.dur);
      b.x = b.sx + (b.tx - b.sx) * q;
      b.y = b.sy + (b.ty - b.sy) * q;
      b.z = Math.sin(q * Math.PI) * 26 * (1 - q * 0.3);
      if (q >= 1) { b.state = 'ground'; b.z = 0; S.sfx('bounce'); }
    } else if (b.state === 'ground') {
      if (Math.hypot(k.x - b.x, k.y - b.y) < 9) { b.state = 'held'; S.sfx('yip'); }
    } else if (b.state === 'held') {
      b.x = k.x + (k.dir === 'left' ? -6 : k.dir === 'right' ? 6 : 0);
      b.y = k.y - 1;
      b.z = 5;
      if (Math.hypot(S.helen.x - k.x, S.helen.y - k.y) < 20) {
        // se la devuelve a Helen: ¡corazones!
        this.ball = null;
        S.sfx('heart');
        S.particles.hearts(k.x, k.y - 16, 4);
        S.helen.showEmote('heart', 1.4);
        k.setPose('celebrate');
        S.later(1, () => { if (k.pose === 'celebrate') k.setPose(null); });
        if (this.state === 'fetch') this.state = 'follow';
        S.onKibuFetched && S.onKibuFetched();
      }
    }
  }

  /** Dibujo de la pelota (se añade a los efectos del mapa para el orden en Y). */
  ballEffect() {
    const b = this.ball;
    if (!b) return null;
    return {
      y: b.y + 0.5,
      draw: (ctx, cx, cy) => {
        const x = Math.round(b.x - cx), y = Math.round(b.y - cy);
        ctx.fillStyle = 'rgba(42,29,43,0.25)';
        ctx.fillRect(x - 2, y - 1, 4, 2);
        const zy = y - 4 - Math.round(b.z);
        R(ctx, x - 2, zy, 4, 4, '#2a1d2b');
        R(ctx, x - 1, zy + 1, 2, 2, '#c8e64a');
        P(ctx, x - 1, zy + 1, '#eef89a');
      },
    };
  }

  // ------------------------------------------------------------------ bucle
  update(dt) {
    const S = this.S, k = this.k;
    this.barkCool -= dt;
    this.treatCool -= dt;
    if (this.state === 'hidden') {
      // En el modo sofá, el 2º jugador sabe que Kibu aún duerme
      const p2 = S.input.p2;
      if (p2 && S.input.coop === 'kibu' && (p2.take('a') || p2.take('b') || p2.axis.mag > 0) && !this.hintShown && S.state.chapter === 'dia') {
        this.hintShown = true;
        S.toast('Kibu aún duerme... ¡aparecerá a la hora de comer!', 'heart');
      }
      return;
    }
    this.updateBall(dt);
    if (S.swim) return;   // mientras se bañan, Kibu espera tumbado en el borde
    if (S.director.busy) { if (this.aiWalk) { k.stopWalk(); this.aiWalk = false; } return; }

    // Modo sofá: el 2º jugador
    const p2 = S.input.coop === 'kibu' ? S.input.p2 : null;
    if (p2) {
      if (p2.take('start')) {
        this.auto = !this.auto;
        S.toast(this.auto ? 'Kibu: seguimiento automático' : 'Kibu: lo controla el Jugador 2', 'heart');
        if (!this.auto && this.aiWalk) { k.stopWalk(); this.aiWalk = false; }
      }
      if (this.auto && p2.axis.mag > 0 && S.canControl()) {
        this.auto = false;
        if (this.aiWalk) { k.stopWalk(); this.aiWalk = false; }
        S.toast('Kibu: lo controla el Jugador 2 (Tab para soltarlo)', 'heart');
      }
    }
    if (this.manual()) { this.updateManual(dt, p2); return; }

    if (this.state === 'fetch') { this.updateFetch(dt); return; }
    this.updateFollow(dt);
  }

  updateManual(dt, p2) {
    const S = this.S, k = this.k;
    if (!S.canControl() && !S.overlay) { k.moving = false; return; }
    if (k.pose === 'sit' || k.pose === 'lie' || k.pose === 'sleepy') k.resetPose();
    const ax = p2.axis;
    if (ax.mag > 0 && S.canControl()) {
      const speed = (p2.down('run') ? 130 : 88) * ax.mag;
      S.world.moveBody(k, ax.x * speed * dt, ax.y * speed * dt);
      k.setDirFromVector(ax.x, ax.y);
      k.moving = true;
      k.animRate = speed / 64;
    } else k.moving = false;
    if ((p2.take('a') || p2.take('b')) && S.canControl()) this.bark();
  }

  updateFetch(dt) {
    const S = this.S, k = this.k, b = this.ball;
    this.fetchT += dt;
    if (!b || this.fetchT > 12) { this.state = 'follow'; return; }
    if (b.state === 'air') return;
    if (b.state === 'ground' && !this.aiWalk) {
      if (!this.walkTo(b.x, b.y, 118)) { k.place(b.x, b.y); }
    } else if (b.state === 'held' && !this.aiWalk) {
      const h = S.helen;
      if (!this.walkTo(h.x + 8, h.y + 4, 105)) k.place(h.x + 8, h.y + 4);
    }
  }

  updateFollow(dt) {
    const S = this.S, k = this.k, h = S.helen;
    const dh = Math.hypot(h.x - k.x, h.y - k.y);
    if (dh > 170) { k.stopWalk(); this.aiWalk = false; k.resetPose(); k.place(h.x + 10, h.y + 6); return; }
    // Helen quieta: Kibu curiosea a su alrededor, se sienta o ladra contento.
    if (!h.moving && dh < 70) {
      if (this.aiWalk) return;
      this.wanderT -= dt;
      if (this.wanderT <= 0) {
        this.wanderT = rand(2.5, 5);
        const r = Math.random();
        if (r < 0.45) {
          k.resetPose();
          // curiosea a los lados o detrás de Helen, nunca delante (para no estorbar)
          const facing = { up: -Math.PI / 2, down: Math.PI / 2, left: Math.PI, right: 0 }[h.dir] || 0;
          const a = facing + Math.PI + rand(-1.6, 1.6), d = rand(26, 44);
          this.walkTo(h.x + Math.cos(a) * d, h.y + Math.sin(a) * d * 0.7, 70);
        } else if (r < 0.75) {
          k.faceTowards(h.x, h.y);
          k.setPose('sit', k.dir);
        } else if (r < 0.85 && S.canControl()) {
          this.bark();
        } else {
          k.resetPose();
          k.faceTowards(S.pablo.x, S.pablo.y);
        }
      }
      return;
    }
    if (this.aiWalk) { k.stopWalk(); this.aiWalk = false; }
    if (k.pose && k.pose !== 'interact') k.resetPose();
    // sigue las migas de Helen (más cerca que Pablo para no taparse)
    const trail = h.trail;
    let target = null, acc = 0;
    for (let i = trail.length - 1; i > 0; i--) {
      acc += Math.hypot(trail[i].x - trail[i - 1].x, trail[i].y - trail[i - 1].y);
      if (acc >= 26) { target = trail[i - 1]; break; }
    }
    if (!target || dh < 24) { k.moving = false; return; }
    const dx = target.x - k.x, dy = target.y - k.y;
    const d = Math.hypot(dx, dy);
    if (d < 1) { k.moving = false; return; }
    const sp = Math.min(d, (78 + (d > 20 ? 40 : 0)) * dt);
    k.x += (dx / d) * sp;
    k.y += (dy / d) * sp;
    k.setDirFromVector(dx, dy);
    k.moving = true;
    k.animRate = 1.4;
  }
}
