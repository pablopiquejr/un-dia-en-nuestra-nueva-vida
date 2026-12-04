// Pablo autónomo (GDD 1.3 y Fase 2): rutinas vivas por el piso (PC con hiperfoco,
// cocinar, leer en el balcón, sofá, siesta, tumbona, entrenar rugby, plantas...),
// pequeñas rutinas en las zonas comunes y conversaciones por iniciativa propia.
//
// La IA solo actúa cuando ningún guion tiene el control (S.follow && !director.busy).
import { CONFIG } from '../config.js';
import { rand, choice } from '../core/util.js';
import { slotAt } from '../systems/clock.js';
import { SPOTS } from '../world/layout.js';

// ------------------------------------------------------------------ rutinas del piso
// go = punto transitable al que camina · seat = dónde se coloca para la actividad.
export const ROUTINES = {
  pc: {
    label: 'jugando en el PC', go: { x: 118, y: 338 }, seat: { x: 107, y: 351 }, pose: 'sit', dir: 'down', bias: 1.5,
    hyper: true, dur: [42, 64], emote: 'dots', w: { manana: 2, mediodia: 3, tarde: 4, atardecer: 2, noche: 2 },
    lines: ['¡Vamos, vamos, vamos!', 'Una vuelta más y lo dejo...', 'Curva... contracurva... ¡dentro!', 'Este volante es una maravilla.'],
  },
  clases: {
    label: 'preparando sus clases de FP', go: { x: 118, y: 338 }, seat: { x: 107, y: 351 }, pose: 'sit', dir: 'down', bias: 1.5,
    hyper: true, dur: [36, 50], emote: 'idea', w: { manana: 2, mediodia: 1, tarde: 2 },
    lines: ['Redes neuronales para FP, nivel: que lo entiendan todos.', 'Mmm... este ejemplo con frijoles queda genial.', 'Corrigiendo prácticas... ¿quién ha copiado a quién?'],
  },
  sofa: {
    label: 'viendo La que se avecina', go: { x: 132, y: 293 }, seat: { x: 124, y: 313 }, pose: 'sit', dir: 'up',
    dur: [34, 48], emote: 'music', w: { mediodia: 1, tarde: 2, atardecer: 3, noche: 4 },
    lines: ['Jajaja, ¡Amador!', 'Este capítulo me lo sé de memoria.', '¡La junta de vecinos, otra vez!'],
  },
  cocinar: {
    label: 'cocinando', go: { x: 200, y: 272 }, dir: 'right', dur: [26, 38], emote: 'idea', sfx: 'sizzle',
    w: { manana: 1, mediodia: 3, atardecer: 2, noche: 1 },
    lines: ['Un poquito de comino...', 'Sofrito: el secreto del experto.', '¿Esto lleva laurel? Lleva laurel.'],
  },
  cafe: {
    label: 'haciéndose un café', go: { x: 202, y: 252 }, dir: 'right', dur: [12, 18], emote: 'heart',
    w: { manana: 4, mediodia: 1, tarde: 2 }, lines: ['Cafecito... imprescindible.', 'Sin café no hay experto.'],
  },
  leer: {
    label: 'leyendo en el balcón', go: { x: 62, y: 270 }, seat: { x: 61, y: 294 }, pose: 'sit', dir: 'left',
    dur: [34, 50], emote: 'question', w: { manana: 2, tarde: 3, atardecer: 3 },
    lines: ['Este libro de IA es buenísimo.', 'Capítulo 7: «Cómo convencer a tu pareja de que no todo es arroz con frijoles».'],
  },
  tumbona: {
    label: 'tomando el sol', go: { x: 140, y: 146 }, seat: { x: 133, y: 116 }, pose: 'sleepy', dir: 'down', bias: 18,
    dur: [30, 44], emote: 'zzz', w: { manana: 1, mediodia: 3, tarde: 2 }, lines: ['Vitamina D...', 'Esto es vida.'],
  },
  siesta: {
    label: 'echándose una siesta', go: { x: 158, y: 478 }, seat: SPOTS.bedPablo, pose: 'lie', dir: 'down',
    dur: [30, 42], emote: 'zzz', sfx: 'snore', w: { tarde: 3 }, when: (S) => S.clock.minutes >= 14 * 60 && S.clock.minutes < 18 * 60,
    lines: ['Zzz... placaje... zzz...'],
  },
  rugby: {
    label: 'entrenando placajes', go: { x: 200, y: 130 }, dir: 'down', dur: [20, 30], emote: 'sweat', anim: 'rugby',
    w: { manana: 2, tarde: 2 }, lines: ['¡Y uno! ¡Y dos!', 'El sábado hay partido: hay que estar fino.', 'Placaje... ¡placaje!'],
  },
  plantas: {
    label: 'regando las plantas', go: { x: 96, y: 122 }, dir: 'left', dur: [12, 18], emote: 'music',
    w: { manana: 2, atardecer: 1 }, lines: ['Romero, lavanda... y la palmerita de Helen.'],
  },
  barbacoa: {
    label: 'limpiando la barbacoa', go: { x: 244, y: 92 }, dir: 'up', dur: [16, 24], emote: 'idea',
    w: { atardecer: 1, mediodia: 1 }, lines: ['Este verano, barbacoa con los vecinos.'],
  },
};

// Pequeñas rutinas en las zonas comunes cuando Helen se queda quieta.
const AREA_SPOTS = {
  urbanizacion: [
    { go: { x: 140, y: 90 }, seat: { x: 140, y: 80 }, pose: 'sit', dir: 'down', bias: 3, line: 'Qué bien se está aquí al solecito.' },
    { go: { x: 262, y: 90 }, seat: { x: 262, y: 80 }, pose: 'sit', dir: 'down', bias: 3, line: '¿Echamos un pádel, cosita?' },
    { go: { x: 120, y: 226 }, dir: 'up', line: 'El agua tiene que estar buenísima.' },
    { go: { x: 228, y: 206 }, dir: 'right', line: 'Esta pista está pidiendo un partido.' },
  ],
  garaje: [
    { go: { x: 211, y: 114 }, dir: 'up', line: 'Mírale qué bonito, mi ST-Line...' },
  ],
  azotea: [
    { go: { x: 96, y: 56 }, dir: 'up', line: 'Desde aquí se ve medio Madrid.' },
    { go: { x: 230, y: 64 }, dir: 'up', line: 'Las Cuatro Torres... ¡qué vistas!' },
    { go: { x: 240, y: 132 }, dir: 'up', line: 'Cocinar aquí arriba tiene que ser una pasada.' },
  ],
};

function weighted(list) {
  const total = list.reduce((n, it) => n + it.w, 0);
  let r = Math.random() * total;
  for (const it of list) { r -= it.w; if (r <= 0) return it; }
  return list[list.length - 1];
}

export class PabloBrain {
  constructor(S) {
    this.S = S;
    this.mode = 'follow';    // 'follow' (acompaña a Helen) | 'routine' (va a su aire)
    this.reset();
  }

  reset() {
    this.state = 'rest';     // rest | walk | do | approach | area
    this.task = null;
    this.restT = rand(1, 3);
    this.t = 0;
    this.lineT = rand(6, 10);
    this.talkT = rand(45, 70);
    this.aiWalk = false;
    this.paused = false;
    this.helenIdle = 0;
    this.repath = 0;
  }

  get p() { return this.S.pablo; }

  setMode(mode) {
    if (mode === this.mode) return;
    this.endTask(true);
    this.mode = mode;
    this.state = 'rest';
    this.restT = 0.5;
  }

  /** ¿Está absorto en el PC (hiperfoco, GDD 1.3)? */
  isHyper() { return this.state === 'do' && this.task && this.task.hyper; }

  /** Lo que está haciendo ahora (para el indicador de interacción). */
  activity() { return this.state === 'do' && this.task ? this.task.label : null; }

  /** Minutos de juego que le quedan a la tarea actual (para «esperar a que termine»). */
  remainingMinutes() {
    if (!this.task || this.state !== 'do') return 0;
    return Math.max(10, Math.round(((this.task.durS - this.t) / this.task.durS) * 40 / 5) * 5);
  }

  /** Termina la tarea en curso (levantándose si estaba sentado o tumbado). */
  endTask(standUp = true) {
    const S = this.S, p = this.p;
    if (this.aiWalk) { p.stopWalk(); this.aiWalk = false; }
    if (this.state === 'do' && this.task && standUp) {
      if (this.task.pose) S.standUp(p, this.task.go.x, this.task.go.y, this.task.pose === 'lie' ? 'left' : this.task.dir);
      else p.setPose(null);
    }
    this.task = null;
    this.state = 'rest';
    this.restT = rand(2, 4);
  }

  /** Pablo deja lo que esté haciendo para atender a Helen. */
  interrupt() {
    if (this.aiWalk) { this.p.stopWalk(); this.aiWalk = false; }
    if (this.state === 'approach' || this.state === 'walk' || this.state === 'area') { this.state = 'rest'; this.restT = rand(2, 3); }
  }

  walkTo(x, y, speed = CONFIG.WALK_SPEED) {
    const S = this.S, p = this.p;
    const path = S.world.nav.findPath(p.x, p.y, x, y);
    if (!path) return false;
    this.aiWalk = true;
    p.walkTo(path, speed).then(() => { this.aiWalk = false; });
    return true;
  }

  // ------------------------------------------------------------------ bucle
  update(dt) {
    const S = this.S, p = this.p;
    if (S.swim) return;   // en la piscina lo mueve la escena (puede ir por toda la piscina)
    const scripted = !S.follow || S.director.busy;
    if (scripted) {
      if (!this.paused) {
        this.paused = true;
        this.pausedPose = p.pose;
        if (this.aiWalk) { p.stopWalk(); this.aiWalk = false; }
      }
      return;
    }
    if (this.paused) {
      this.paused = false;
      // Si un guion ha movido a Pablo, retomamos desde cero; si no, sigue con lo suyo.
      const sameTask = this.state === 'do' && this.task && p.pose === (this.task.pose || null)
        && Math.hypot(p.x - this.task.at.x, p.y - this.task.at.y) < 3;
      if (!sameTask) { this.task = null; this.state = 'rest'; this.restT = rand(1.5, 3); }
    }

    const h = S.helen;
    const free = S.canControl();
    this.helenIdle = h.moving ? 0 : this.helenIdle + dt;

    // Iniciativa: de vez en cuando Pablo se acerca a Helen para preguntarle algo.
    if (free && S.state.chapter === 'dia' && !this.isHyper() && this.state !== 'approach') {
      this.talkT -= dt;
      if (this.talkT <= 0 && S.pabloHasSomethingToSay()) this.startApproach();
      else if (this.talkT <= 0) this.talkT = rand(30, 50);
    }
    if (this.state === 'approach') { this.updateApproach(dt); return; }

    if (this.mode === 'follow' || S.mapId !== 'piso') this.updateCompanion(dt);
    else this.updateRoutine(dt);
  }

  // ------------------------------------------------------------------ acompañar a Helen
  updateCompanion(dt) {
    const S = this.S, p = this.p, h = S.helen;
    // Pequeñas rutinas en los exteriores cuando Helen se queda quieta un rato.
    if (this.state === 'area') {
      const far = Math.hypot(h.x - p.x, h.y - p.y) > 80;
      if (far || h.moving && Math.hypot(h.x - p.x, h.y - p.y) > 60) {
        if (p.pose) S.standUp(p, this.task.go.x, this.task.go.y, 'down');
        this.task = null; this.state = 'rest';
        return;
      }
      if (this.aiWalk) return;
      if (!this.task.started) {
        this.task.started = true;
        if (this.task.pose) S.sitAt(p, this.task.seat.x, this.task.seat.y, this.task.dir, this.task.bias || 0);
        else p.dir = this.task.dir;
        if (this.task.line && Math.random() < 0.7) p.say(this.task.line, 2.6);
      }
      return;
    }
    if (p.pose && p.pose !== 'interact') {
      // un guion lo dejó sentado: se levanta para seguir a Helen
      p.resetPose();
    }
    const spots = AREA_SPOTS[S.mapId];
    if (spots && this.helenIdle > 7 && !h.moving && S.canControl()) {
      const near = spots.filter((s) => Math.hypot(s.go.x - h.x, s.go.y - h.y) < 110);
      if (near.length && Math.random() < dt * 0.5) {
        const spot = choice(near);
        if (this.walkTo(spot.go.x, spot.go.y)) {
          this.task = { ...spot, started: false };
          this.state = 'area';
          return;
        }
      }
    }
    this.follow(dt);
  }

  follow(dt) {
    const S = this.S, p = this.p, h = S.helen;
    if (p.walk) return;
    const dh = Math.hypot(h.x - p.x, h.y - p.y);
    const trail = h.trail;
    let target = null, acc = 0;
    for (let i = trail.length - 1; i > 0; i--) {
      acc += Math.hypot(trail[i].x - trail[i - 1].x, trail[i].y - trail[i - 1].y);
      if (acc >= 20) { target = trail[i - 1]; break; }
    }
    if (!target || dh < 17) {
      p.moving = false;
      if (dh < 60) p.faceTowards(h.x, h.y);
      return;
    }
    const dx = target.x - p.x, dy = target.y - p.y;
    const d = Math.hypot(dx, dy);
    if (d > 140) { p.place(target.x, target.y); return; }
    if (d < 1) { p.moving = false; return; }
    const sp = Math.min(d, (CONFIG.WALK_SPEED * 1.1 + (d > 26 ? 30 : 0)) * dt);
    p.x += (dx / d) * sp;
    p.y += (dy / d) * sp;
    p.setDirFromVector(dx, dy);
    p.moving = true;
    p.animRate = 1.1;
  }

  // ------------------------------------------------------------------ rutinas del piso
  updateRoutine(dt) {
    const S = this.S, p = this.p;
    switch (this.state) {
      case 'rest':
        if (p.pose && p.pose !== 'interact') p.resetPose();
        this.restT -= dt;
        if (this.restT <= 0) this.chooseTask();
        break;
      case 'walk':
        if (!this.aiWalk && !p.walk) this.startTask();
        break;
      case 'do': this.doTask(dt); break;
      default: this.state = 'rest'; break;
    }
  }

  chooseTask() {
    const S = this.S;
    const slot = slotAt(S.clock.minutes).id;
    const options = [];
    for (const [id, r] of Object.entries(ROUTINES)) {
      const w = r.w[slot] || 0;
      if (!w || (r.when && !r.when(S))) continue;
      if (this.lastTask === id) continue;
      if (S.taskBlocked && S.taskBlocked(id)) continue;
      options.push({ id, w });
    }
    if (!options.length) { this.restT = 3; return; }
    const pick = weighted(options);
    const r = ROUTINES[pick.id];
    if (!this.walkTo(r.go.x, r.go.y)) { this.restT = 2; this.lastTask = pick.id; return; }
    this.task = { id: pick.id, ...r, at: r.seat || r.go };
    this.state = 'walk';
  }

  startTask() {
    const S = this.S, p = this.p, r = this.task;
    if (!r) { this.state = 'rest'; return; }
    // Si Helen está justo en el sitio (p. ej. sentada en la silla del PC), busca otra cosa.
    if (r.seat && Math.hypot(S.helen.x - r.seat.x, S.helen.y - r.seat.y) < 10) { this.task = null; this.state = 'rest'; this.restT = 1; return; }
    if (r.pose === 'lie') S.layInBed(p, r.seat);
    else if (r.pose === 'sleepy') {
      p.stopWalk(); p.place(r.seat.x, r.seat.y, r.dir); p.setPose('sleepy'); p.shadow = false; p.sortBias = r.bias || 0;
    } else if (r.pose) S.sitAt(p, r.seat.x, r.seat.y, r.dir, r.bias || 0);
    else { p.place(r.go.x, r.go.y, r.dir); }
    this.lastTask = r.id;
    this.t = 0;
    this.task.durS = rand(r.dur[0], r.dur[1]);
    this.lineT = rand(4, 8);
    this.state = 'do';
    if (r.emote) p.showEmote(r.emote, 2);
  }

  doTask(dt) {
    const S = this.S, p = this.p, r = this.task;
    this.t += dt;
    const near = Math.hypot(S.helen.x - p.x, S.helen.y - p.y) < 100 && S.mapId === 'piso';
    if (r.anim === 'rugby') p.setPose(Math.floor(this.t * 2.5) % 2 ? 'celebrate' : null);
    if (r.hyper && Math.floor(this.t) % 6 === 0 && !p.emote) p.showEmote('dots', 2.2);
    this.lineT -= dt;
    if (this.lineT <= 0) {
      this.lineT = rand(9, 15);
      if (near && r.lines && !p.bubble) p.say(choice(r.lines), 2.8);
      if (near && r.sfx) S.sfx(r.sfx);
      if (r.emote && Math.random() < 0.5) p.showEmote(r.emote, 1.8);
    }
    if (this.t >= r.durS) {
      if (r.hyper && near) { p.showEmote('exclaim', 1.2); p.say('¡PRIMERO! ...¿Alguien me llamaba?', 2.6); }
      if (r.anim) p.setPose(null);
      this.endTask(true);
    }
  }

  /** Termina ya la tarea (p. ej. Helen espera a que acabe la carrera). */
  finishNow() {
    if (this.state === 'do') this.endTask(true);
  }

  // ------------------------------------------------------------------ iniciativa
  startApproach() {
    this.endTask(true);
    this.state = 'approach';
    this.repath = 0;
    this.approachT = 0;
    this.p.showEmote('idea', 1.6);
  }

  updateApproach(dt) {
    const S = this.S, p = this.p, h = S.helen;
    this.approachT += dt;
    const d = Math.hypot(h.x - p.x, h.y - p.y);
    if (!S.canControl() || this.approachT > 14) {
      // Helen está ocupada: lo intentará más tarde
      if (this.aiWalk) { p.stopWalk(); this.aiWalk = false; }
      this.state = 'rest'; this.restT = 2; this.talkT = rand(20, 35);
      return;
    }
    if (d < 24) {
      if (this.aiWalk) { p.stopWalk(); this.aiWalk = false; }
      this.state = 'rest'; this.restT = rand(3, 5);
      this.talkT = rand(80, 120);
      S.pabloStartsTalk();
      return;
    }
    this.repath -= dt;
    if (this.repath <= 0) {
      this.repath = 0.7;
      const ang = Math.atan2(p.y - h.y, p.x - h.x);
      this.walkTo(h.x + Math.cos(ang) * 16, h.y + Math.sin(ang) * 10, CONFIG.WALK_SPEED * 1.25);
    }
  }
}
