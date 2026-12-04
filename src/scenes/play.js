// Escena principal: el piso y las zonas comunes, Helen (jugadora), Pablo autónomo,
// Kibu, el reloj, la luz, los diálogos, los minijuegos y las cinemáticas.
// Los guiones viven en src/scripts/ y la IA en src/ai/.
import { CONFIG } from '../config.js';
import { Audio } from '../core/audio.js';
import { Music } from '../core/music.js';
import { Save } from '../core/save.js';
import { Font } from '../core/font.js';
import { formatTime, easeInOut, clamp, rectsOverlap } from '../core/util.js';
import { World } from '../world/world.js';
import { MAPS } from '../world/maps.js';
import { Camera } from '../world/camera.js';
import { SPOTS } from '../world/layout.js';
import { Character } from '../entities/character.js';
import { Clock, phaseAt, SLOTS } from '../systems/clock.js';
import { Lighting, INDOOR_LOOKS } from '../systems/lighting.js';
import { Dialogue, panel } from '../systems/dialogue.js';
import { Director } from '../systems/director.js';
import { Particles } from '../systems/particles.js';
import { Hud, drawPrompt } from '../ui/hud.js';
import { Menu } from '../ui/menu.js';
import { TvOverlay, LaptopOverlay, PcOverlay, SuperTripOverlay } from '../ui/screens.js';
import { ShareOverlay } from '../ui/share.js';
import { settingsPage } from '../ui/settings.js';
import { hotspotsFor, COLLECTIBLES } from '../data/interactions.js';
import { runPrologue, onPrologueRoom } from '../scripts/prologue.js';
import { runWakeUp, runLunch, checkDayEvents } from '../scripts/day.js';
import { runEpilogue, runFinale } from '../scripts/epilogue.js';
import { Snow } from '../systems/particles.js';
import { trafficComplaint } from '../scripts/areas.js';
import { hasInitiative, pabloInitiative } from '../scripts/talk.js';
import { PabloBrain } from '../ai/pablo.js';
import { KibuBrain, KIBU_HIDE } from '../ai/kibu.js';
import { MINIGAMES } from '../minigames/index.js';
import { R, P } from '../art/pixels.js';
import { PAL } from '../art/palette.js';

const COOP_LABEL = { off: 'NO', turnos: 'turnos', kibu: 'J2 lleva a Kibu' };
const SLOT_TRACK = { manana: 'manana', mediodia: 'manana', tarde: 'tarde', atardecer: 'atardecer', noche: 'noche' };

function freshState() {
  return {
    chapter: 'prologo',      // 'prologo' | 'dia'
    minutes: 9 * 60,
    map: 'piso',
    flags: {},
    visited: [],
    found: [],
    objective: '',
    mg: {},                  // estadísticas de minijuegos (se conservan entre jornadas)
    mgToday: [],
  };
}

export class PlayScene {
  constructor(game) {
    this.game = game;
    this.screen = game.screen;
    this.input = game.input;
    this.showHitboxes = !!game.settings.showHitboxes;
    this.worlds = {};
    this.mapId = 'piso';
    this.piso = this.getWorld('piso');
    this.world = this.piso;
    this.camera = new Camera();
    this.camera.setBounds(this.world.w, this.world.h);
    this.clock = new Clock();
    this.lighting = new Lighting();
    this.dialogue = new Dialogue(this.screen, this.input);
    this.hud = new Hud(this.screen, this.input);
    this.menu = new Menu(this.screen, this.input);
    this.director = new Director();
    this.particles = new Particles();
    this.helen = new Character('helen', SPOTS.insideHelen.x, SPOTS.insideHelen.y);
    this.pablo = new Character('pablo', SPOTS.insidePablo.x, SPOTS.insidePablo.y);
    this.kibu = new Character('kibu', KIBU_HIDE.x, KIBU_HIDE.y);
    this.kibu.visible = false;
    this.cast = [this.helen, this.pablo, this.kibu];
    this.world.characters = this.cast.slice();
    this.brain = new PabloBrain(this);
    this.kibuBrain = new KibuBrain(this);
    this.camera.follow(this.helen);
    this.state = freshState();
    this.overlay = null;
    this.tweens = [];
    this.timers = [];
    this.ff = null;
    this.follow = true;
    this.control = false;
    this.hudVisible = true;
    this.room = null;
    this.hotspot = null;
    this.time = 0;
    this.saveTimer = 0;
    this.dirty = false;
    this.turnCount = 0;
    this.wasInside = null;
    this.swim = null;        // baño libre en la piscina (ver scripts/areas.js)
    this.closeUp = null;     // plano corto cinematográfico {x, y, zoom} en coordenadas de mundo
    this.snow = new Snow(90); // nieve del modo infinito navideño

    this.dialogue.topWhen = () => {
      const cam = this.camera.view();
      const limit = this.screen.h - this.screen.safe.bottom - 64;
      return this.cast.some((ch) => {
        const sy = ch.y - cam.y;
        return ch.visible && sy > limit && sy < this.screen.h + 8;
      });
    };

    this.clock.on('change', (m) => {
      this.applyTones();
      this.world.minutes = m;
      this.piso.minutes = m;
      this.state.minutes = m;
      this.lighting.setTime(m, this.clock.slot.id);
    });
    this.clock.on('slot', (slot) => this.onSlot(slot));
    window.addEventListener('pagehide', () => this.save());
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.save(); });
  }

  // =============================================================== mapas
  getWorld(id) {
    if (!this.worlds[id]) {
      const w = new World(MAPS[id]);
      w.showHitboxes = this.showHitboxes;
      this.worlds[id] = w;
    }
    return this.worlds[id];
  }

  /** Cambia de mapa al instante (los personajes van con Helen). */
  setMap(id) {
    const w = this.getWorld(id);
    if (this.world && this.world !== w) { this.world.characters = []; this.world.effects = []; }
    this.world = w;
    this.mapId = id;
    w.characters = this.cast.slice();
    w.minutes = this.clock.minutes;
    w.showHitboxes = this.showHitboxes;
    this.camera.setBounds(w.w, w.h, w.map.camTop || 0);
    this.lighting.setFixed(w.map.look ? INDOOR_LOOKS[w.map.look] : null);
    this.room = null;
    this.wasInside = null;
    this.state.map = id;
  }

  ensureMap(id) { if (this.mapId !== id) this.setMap(id); }

  /** Viaje en ascensor con fundidos de 300 ms (GDD 3). */
  async travel(id, spawnKey = 'elevator') {
    await this.fadeOut(0.3);
    this.setMap(id);
    const sp = this.world.map.spawn[spawnKey] || this.world.map.spawn.elevator;
    for (const ch of this.cast) { ch.stopWalk(); ch.resetPose(); }
    this.helen.place(sp.x, sp.y, sp.dir);
    this.pablo.place(sp.x + 14, sp.y + 4, sp.dir);
    if (this.kibuBrain.revealed) this.kibu.place(sp.x - 12, sp.y + 6, sp.dir);
    for (const ch of this.cast) if (ch.visible) this.unstick(ch);
    this.brain.reset();
    this.camera.follow(this.helen);
    this.camera.snap(this.screen);
    this.sfx('ding');
    this.dirty = true;
    await this.fadeIn(0.3);
  }

  // =============================================================== ciclo de vida
  enter(mode, data) {
    this.reset();
    switch (mode) {
      case 'nueva': Save.clear(); this.state = freshState(); this.startPrologue(); break;
      case 'continuar': this.resume(data); break;
      case 'prologo': this.startPrologue(); break;
      case 'manana': this.startMorning(); break;
      case 'epilogo': this.startEpilogue(); break;
      case 'hora': this.startAtTime(data); break;
      case 'finale': this.director.run(() => runFinale(this, data || 'cama')); break;
      case 'infinito': this.startInfinite(); break;
      default: this.startPrologue(); break;
    }
  }

  /** Juego libre a una hora concreta (atajo ?hora=HH:MM). */
  startAtTime(min) {
    this.reset();
    this.ensureMap('piso');
    this.setupDay(false);
    this.flagsForTime(min);
    this.setTime(min, true);
    this.helen.place(150, 330, 'down');
    this.pablo.place(132, 340, 'right');
    if (this.kibuBrain.revealed) this.kibu.place(166, 338, 'left');
    this.camera.snap(this.screen);
    this.control = true;
    this.game.setFade(1);
    this.game.fadeTo(0, 0.5);
  }

  exit() { this.save(); this.reset(); }

  /** Corta cualquier cinemática y deja la escena en un estado limpio. */
  reset() {
    this.director.cancelAll();
    this.dialogue.cancel();
    this.overlay = null;
    this.tweens = [];
    this.timers = [];
    this.ff = null;
    this.pendingPhase = 0;
    this.menu.close();
    this.hud.clear();
    this.lighting.clearOverride();
    this.particles.clear();
    this.swim = null;
    this.closeUp = null;
    for (const ch of this.cast) {
      ch.stopWalk();
      ch.resetPose();
      ch.inWater = false; ch.floatie = false; ch.setSwimsuit(false);
      ch.emote = null; ch.bubble = null; ch.visible = true;
    }
    this.kibu.visible = this.kibuBrain.revealed;
    this.applyTones();
    this.kibuBrain.ball = null;
    this.brain.reset();
    this.camera.follow(this.helen);
    this.follow = true;
    this.control = false;
    this.hudVisible = true;
  }

  /** Modo infinito navideño (se desbloquea al terminar): el tiempo no corre, todo
   *  está disponible, nieva y hay bromas exclusivas de Navidad. */
  startInfinite() {
    this.reset();
    const { found, mg } = this.state;
    this.state = freshState();
    this.state.found = found || [];
    this.state.mg = mg || {};
    this.state.chapter = 'dia';
    this.state.infinite = true;
    this.state.flags = { desayuno: true, comida: true, cena: true, kibu: true, pactoCine: true, avisoComida: true, retrasoSalida: true, iniciativa_atardecer: true };
    this.state.objective = '';
    this.ensureMap('piso');
    this.setupDay(false);
    this.setTime(19 * 60, true);
    this.pablo.setVariant(null);
    this.brain.setMode('routine');
    this.helen.place(150, 330, 'down');
    this.pablo.place(132, 340, 'right');
    this.kibuBrain.reveal();
    this.kibu.place(166, 338, 'left');
    this.applyDecor();
    this.camera.follow(this.helen);
    this.camera.snap(this.screen);
    this.game.setFade(1);
    this.director.run(async () => {
      await this.fadeIn(0.8);
      await this.title('Modo infinito · Navidad', 'El reloj se detiene: ¡a disfrutar sin prisa!', 2.8);
      this.toast('¡Está nevando en Madrid!', 'star');
      this.control = true;
      this.save(true);
    });
  }

  /** Decoración navideña (árboles con luces) solo en el modo infinito. */
  applyDecor() {
    const on = !!this.state.infinite;
    for (const id of Object.keys(MAPS)) this.getWorld(id).setGroup('navidad', on);
    for (const m of Object.values(MAPS)) m.snowy = on;
    this.helen.setXmas(on);
    this.pablo.setXmas(on);
  }

  startPrologue() {
    this.reset();
    const { found, mg } = this.state;
    this.state = freshState();
    this.state.found = found;
    this.state.mg = mg || {};
    this.ensureMap('piso');
    this.applyDecor();
    this.pablo.setVariant(null);
    this.brain.setMode('follow');
    this.kibuBrain.hide();
    this.director.run(() => runPrologue(this));
  }

  startMorning() {
    this.reset();
    this.state.infinite = false;
    this.applyDecor();
    this.state.chapter = 'dia';
    this.state.flags = {};
    this.state.objective = '';
    this.state.mgToday = [];
    this.director.run(() => runWakeUp(this));
  }

  startEpilogue() {
    this.reset();
    this.state.chapter = 'dia';
    this.director.run(() => runEpilogue(this));
  }

  resume(data) {
    const g = data && data.game;
    if (!g || g.chapter === 'prologo') { this.state = freshState(); if (g) { this.state.found = g.found || []; this.state.mg = g.mg || {}; } this.startPrologue(); return; }
    this.state = { ...freshState(), ...g };
    this.applyDecor();
    this.pablo.setVariant(this.state.flags.rugby ? 'rugby' : null);
    this.setMap(g.map && MAPS[g.map] ? g.map : 'piso');
    this.setupDay(false);
    this.clock.set(g.minutes);
    this.lighting.setTime(g.minutes, this.clock.slot.id, true);
    if (g.helen) this.helen.place(g.helen.x, g.helen.y, g.helen.dir);
    if (g.pablo) this.pablo.place(g.pablo.x, g.pablo.y, g.pablo.dir);
    if (this.state.flags.kibu) {
      this.kibuBrain.reveal();
      if (g.kibu) this.kibu.place(g.kibu.x, g.kibu.y, g.kibu.dir);
      else this.kibu.place(this.helen.x - 12, this.helen.y + 6, 'down');
    } else this.kibuBrain.hide();
    this.brain.setMode(g.pabloMode || (this.state.flags.desayuno ? 'routine' : 'follow'));
    for (const ch of this.cast) if (ch.visible) this.unstick(ch);
    this.camera.snap(this.screen);
    this.control = true;
    this.game.setFade(1);
    this.game.fadeTo(0, 0.6);
    this.toast('Partida recuperada', 'heart');
  }

  /** Al saltar de hora con los atajos, damos por hechas las comidas anteriores. */
  flagsForTime(min) {
    const f = this.state.flags;
    f.desayuno = f.desayuno || min >= 10 * 60;
    f.comida = f.comida || min >= 15 * 60;
    f.cena = f.cena || min >= 22 * 60;
    this.brain.setMode(f.desayuno ? 'routine' : 'follow');
    if (f.comida) this.revealKibuQuiet();
  }

  /** Kibu aparece sin cinemática (atajos de depuración y partidas cargadas). */
  revealKibuQuiet() {
    if (this.kibuBrain.revealed) return;
    this.kibuBrain.reveal();
    this.kibu.resetPose();
    this.kibu.place(this.helen.x - 12, this.helen.y + 6, 'down');
    this.state.flags.kibu = true;
  }

  /** Piso amueblado, sin cajas, puerta cerrada (estado normal de la jornada). */
  setupDay(resetTime = true) {
    this.state.chapter = 'dia';
    this.piso.setFurnished(true);
    this.piso.setBoxes(false);
    this.piso.setDoor(false);
    if (resetTime) this.setTime(9 * 60, true);
  }

  setTime(min, instant = false) {
    this.clock.set(min);
    this.lighting.setTime(this.clock.minutes, this.clock.slot.id, instant);
    this.world.minutes = this.clock.minutes;
    this.piso.minutes = this.clock.minutes;
    this.dirty = true;
  }

  onSlot(slot) {
    if (this.input.coop === 'turnos' && this.state.chapter === 'dia') {
      this.later(0.5, () => this.toast(`${slot.name}: manda el Jugador ${this.controlPlayer()}`, 'star'));
    }
  }

  // =============================================================== guardado
  snapshot() {
    const pos = (ch) => ({ x: Math.round(ch.x), y: Math.round(ch.y), dir: ch.dir });
    return {
      game: {
        ...this.state,
        map: this.mapId,
        minutes: this.clock.minutes,
        helen: pos(this.helen),
        pablo: pos(this.pablo),
        kibu: this.kibuBrain.revealed ? pos(this.kibu) : null,
        pabloMode: this.brain.mode,
      },
    };
  }
  /** Guarda la partida. El autoguardado no guarda a mitad de una cinemática
   *  (posiciones sentados/tumbados); los guiones llaman a save(true) en momentos seguros. */
  save(force = false) {
    if (this.game.scene !== this) return;
    if (this.director.busy && !force) return;
    Save.write(this.snapshot());
    this.dirty = false;
  }

  /** Si un personaje ha quedado dentro de un mueble, lo saca al hueco libre más cercano. */
  unstick(ch) {
    if (!this.world.blocked(ch.hitbox())) return;
    for (let r = 2; r <= 80; r += 2) {
      for (let a = 0; a < 16; a++) {
        const x = ch.x + Math.cos((a / 16) * Math.PI * 2) * r;
        const y = ch.y + Math.sin((a / 16) * Math.PI * 2) * r;
        if (!this.world.blocked(ch.hitbox(x, y))) { ch.place(Math.round(x), Math.round(y)); return; }
      }
    }
    const sp = this.world.map.spawn.elevator;
    ch.place(sp.x, sp.y);
  }

  // =============================================================== API para guiones
  say(who, text) { return this.director.guard(this.dialogue.say(who, text)); }
  choose(who, text, options) {
    // Modo sofá por turnos (GDD 1.4): las decisiones se alternan entre los dos jugadores.
    let turn = null;
    if (this.input.coop === 'turnos' && this.state.chapter === 'dia') turn = (this.turnCount++ % 2) + 1;
    return this.director.guard(this.dialogue.choose(who, text, options, { turn }));
  }
  wait(s) { return this.director.wait(s); }
  walk(ch, pts, speed) { return this.director.guard(ch.walkTo(pts, speed)); }
  pan(x, y, dur = 0.8) { return this.director.guard(this.camera.panTo(x, y, dur, this.screen)); }
  fadeOut(d = 0.5) { return this.director.guard(this.game.fadeTo(1, d)); }
  fadeIn(d = 0.5) { return this.director.guard(this.game.fadeTo(0, d)); }
  title(t, sub, d = 2.6) { return this.director.guard(this.hud.showTitle(t, sub, d)); }
  toast(text, icon) { this.hud.toast(text, { icon }); }
  sfx(name, opt) { Audio.sfx(name, opt); }
  objective(text) { this.state.objective = text || ''; this.dirty = true; }
  flag(name, v) { if (v === undefined) return !!this.state.flags[name]; this.state.flags[name] = v; this.dirty = true; return v; }

  tween(obj, to, dur, ease = easeInOut) {
    return this.director.guard(new Promise((resolve) => {
      const from = {};
      for (const k of Object.keys(to)) from[k] = obj[k];
      this.tweens.push({ obj, from, to, t: 0, dur: Math.max(0.01, dur), ease, resolve });
    }));
  }

  openOverlay(kind) {
    const Cls = { tv: TvOverlay, laptop: LaptopOverlay, pc: PcOverlay, super: SuperTripOverlay }[kind];
    this.overlay = new Cls(this.screen, this.input);
    this.overlay.xmas = !!this.state.infinite;
    return this.overlay;
  }
  closeOverlayWait(ov) { return this.director.guard(ov.waitClose()); }

  /** Lanza un minijuego y espera a que termine. Devuelve { score, stars, newBest } o null. */
  async playMinigame(id, opts = {}) {
    const def = MINIGAMES[id];
    if (!def) return null;
    const mg = def.make(this, opts);
    this.overlay = mg;
    const res = await this.director.guard(mg.done);
    if (this.overlay === mg) this.overlay = null;
    if (!res || !res.played) return null;
    const st = this.mgStats(mg.id);
    st.plays++;
    st.best = Math.max(st.best || 0, Math.round(res.score || 0));
    st.stars = Math.max(st.stars || 0, res.stars || 0);
    if (!this.state.mgToday.includes(mg.id)) this.state.mgToday.push(mg.id);
    this.dirty = true;
    if (opts.advance !== false && mg.minutes > 0) this.advance(mg.minutes);
    return res;
  }
  mgStats(id) {
    const all = this.state.mg || (this.state.mg = {});
    return all[id] || (all[id] = { plays: 0, best: 0, stars: 0 });
  }
  mgPlayedToday(id) { return (this.state.mgToday || []).includes(id); }

  /** Avanza el reloj (bloques discretos) con aviso y campanita. */
  advance(mins) {
    if (this.state.infinite) return 0;   // en el modo infinito el tiempo no corre
    const before = this.clock.minutes;
    const d = this.clock.advance(mins);
    if (d > 0) {
      const h = Math.floor(d / 60), m = d % 60;
      this.toast(`+${h ? h + ' h' : ''}${h && m ? ' ' : ''}${m ? m + ' min' : ''} · ${formatTime(this.clock.minutes)}`, 'sun');
      Audio.sfx('chime');
      const p0 = phaseAt(before).n, p1 = phaseAt(this.clock.minutes).n;
      if (p1 !== p0) this.pendingPhase = p1;
      this.dirty = true;
    }
    return d;
  }

  /** Coloca a alguien tumbado en la cama (entre el colchón y el edredón). */
  layInBed(ch, spot) {
    ch.stopWalk();
    ch.place(spot.x, spot.y, 'down');
    ch.setPose('lie');
    ch.shadow = false;
    // Entre el colchón (sortY 519) y el edredón (519.6); el cabecero (522.2) va delante.
    const bed = this.piso.objects.get('bed').def;
    ch.sortOverride = bed.y + bed.h + 0.3;
  }

  standUp(ch, x, y, dir = 'down') {
    ch.setPose(null);
    ch.z = 0;
    ch.place(x, y, dir);
  }

  sitAt(ch, x, y, dir, bias = 0, z = 0) {
    ch.stopWalk();
    ch.place(x, y, dir);
    ch.setPose('sit', dir);
    ch.shadow = false;
    ch.sortBias = bias;
    ch.z = z;
  }

  /** Temporizador sencillo (no bloquea; se limpia al reiniciar la escena). */
  later(sec, fn) { this.timers.push({ t: sec, fn }); }

  collect(id) {
    if (this.state.found.includes(id)) return false;
    this.state.found.push(id);
    const c = COLLECTIBLES.find((k) => k.id === id);
    Audio.sfx('sparkle');
    if (c) this.particles.sparkle(c.x, c.y, 12);
    this.toast(`¡Encontrado! ${this.state.found.length}/${COLLECTIBLES.length}`, 'earring');
    this.dirty = true;
    this.save(true);
    return true;
  }

  /** Tras tomar el sol: Pablo moreno el resto del día; Helen roja un par de horas (y luego nada). */
  applyTones() {
    const f = this.state.flags;
    this.pablo.setTone(f.moreno ? 'moreno' : null);
    this.helen.setTone(f.rojaHasta && this.clock.minutes < f.rojaHasta ? 'roja' : null);
  }

  // ----------------------------------------------------- ganchos de la IA de Pablo
  pabloHasSomethingToSay() { return hasInitiative(this); }
  pabloStartsTalk() { if (this.canControl()) this.director.run(() => pabloInitiative(this)); }
  taskBlocked(id) {
    // si Helen está usando el PC o la cama, Pablo elige otra cosa
    if ((id === 'pc' || id === 'clases') && Math.hypot(this.helen.x - 107, this.helen.y - 351) < 14) return true;
    return false;
  }

  /** Jugador que maneja a Helen en el modo por turnos (alterna con cada franja horaria). */
  controlPlayer() {
    if (this.input.coop !== 'turnos' || this.state.chapter !== 'dia') return 1;
    return (SLOTS.findIndex((s) => s.id === this.clock.slot.id) % 2) + 1;
  }

  // =============================================================== menús
  openMenu() {
    if (this.menu.open) return;
    Audio.sfx('select');
    const items = [{ label: 'Continuar', action: () => {} }];
    if (this.overlay && this.overlay.abort) items.push({ label: 'Salir del minijuego', action: () => this.overlay && this.overlay.abort && this.overlay.abort() });
    items.push(
      { label: 'Ajustes (sonido, controles, instalar)…', keep: true, action: () => settingsPage(this.game, this.menu, { coop: { label: () => `Modo sofá: ${COOP_LABEL[this.input.coop] || 'NO'}`, action: () => this.cycleCoop() } }) },
    );
    if (!this.overlay) items.push({ label: 'Compartir el juego (QR)', action: () => { this.overlay = new ShareOverlay(this.screen, this.input); } });
    items.push(
      { label: 'Controles', keep: true, action: () => this.pushControls() },
      { label: 'Reiniciar la jornada (09:00)', action: () => this.startMorning() },
      { separator: true },
      { label: 'Atajos de escena…', keep: true, dim: true, action: () => this.pushDebug() },
      { label: 'Volver al título', action: () => { this.save(); this.game.go('title'); } },
    );
    this.menu.push({ title: 'Pausa', items, footer: Save.available ? 'Se guarda automáticamente' : 'Sin guardado (modo privado)' });
  }

  cycleCoop() {
    const mode = this.game.cycleCoop();
    this.turnCount = 0;
    if (mode === 'kibu') {
      this.kibuBrain.auto = true;
      this.toast(this.kibuBrain.revealed ? 'J2: flechas o IJKL para mover a Kibu · Enter ladra' : 'J2 controlará a Kibu cuando aparezca (a mediodía)', 'heart');
    } else if (mode === 'turnos') this.toast(`Turnos: decide J1 (WASD/E) y J2 (IJKL/O) · ahora manda J${this.controlPlayer()}`, 'star');
    if (mode !== 'off' && this.input.touchMode) this.later(2.8, () => this.toast('En móvil: turnaos el iPhone · con teclado o 2º mando, cada uno lo suyo', 'heart'));
  }

  pushControls() {
    const line = (t) => ({ label: t, keep: true, dim: true, action: () => {} });
    this.menu.push({
      title: 'Controles',
      items: [
        line('Móvil: joystick y A al jugar · ▲ ▼ OK en menús'),
        line('Teclado: WASD o flechas · Espacio / E: acción'),
        line('Shift: correr · Esc: pausa · F2 / º: atajos'),
        line('Mando: stick + A · Start: pausa'),
        { separator: true },
        line('Modo sofá · Kibu (J2): flechas o I/J/K/L'),
        line('Ladrar: Enter, U, clic derecho o B · Tab: auto'),
        line('Modo sofá · turnos: J2 elige con I/K y O'),
        { separator: true },
        { label: 'Volver', back: true },
      ],
      footer: 'Ajustes: cambia de lado el joystick o el botón A',
    });
  }

  openDebug() {
    if (this.menu.open) return;
    this.pushDebug();
  }

  pushDebug() {
    const jump = (fn) => () => { this.menu.close(); fn(); };
    const at = (min) => () => {
      const wasPrologue = this.state.chapter !== 'dia';
      this.reset();
      if (wasPrologue) this.ensureMap('piso');
      this.setupDay(false);
      this.flagsForTime(min);
      this.setTime(min, true);
      if (wasPrologue || (this.mapId === 'piso' && this.helen.x > 230)) {
        this.helen.place(150, 330, 'down');
        this.pablo.place(132, 340, 'right');
        if (this.kibuBrain.revealed) this.kibu.place(166, 338, 'left');
        this.camera.snap(this.screen);
      }
      for (const ch of this.cast) if (ch.visible) this.unstick(ch);
      this.state.objective = '';
      this.control = true;
      this.toast(`Hora: ${formatTime(min)}`, 'sun');
    };
    this.menu.push({
      title: 'Atajos de escena',
      items: [
        { label: 'Modo Prólogo (entrega de llaves)', action: jump(() => this.startPrologue()) },
        { label: 'Saltar a Mañana (despertar 09:00)', action: jump(() => this.startMorning()) },
        { label: 'Modo Epílogo / Carta', action: jump(() => this.startEpilogue()) },
        { label: 'Ver solo la carta final', action: jump(() => this.game.go('letter')) },
        { label: 'Final: a la cama y «Cómo no.»', action: jump(() => { this.reset(); this.director.run(() => runFinale(this, 'cena')); }) },
        { label: 'Modo infinito navideño', action: jump(() => this.startInfinite()) },
        { separator: true },
        { label: 'Comida + aparición de Kibu', action: jump(() => this.debugLunch()) },
        { label: 'Probar minijuego…', keep: true, action: () => this.pushMinigames() },
        { label: 'Ir a: zonas comunes (planta baja)', action: jump(() => this.debugGo('urbanizacion')) },
        { label: 'Ir a: garaje (plaza 131)', action: jump(() => this.debugGo('garaje')) },
        { label: 'Ir a: azotea', action: jump(() => this.debugGo('azotea')) },
        { label: 'Ir a: casa', action: jump(() => this.debugGo('piso')) },
        { separator: true },
        { label: 'Hora: Mediodía (12:30)', action: at(12 * 60 + 30) },
        { label: 'Hora: Tarde (16:00)', action: at(16 * 60) },
        { label: 'Hora: Atardecer (19:30)', action: at(19 * 60 + 30) },
        { label: 'Hora: Noche (21:30)', action: at(21 * 60 + 30) },
        { separator: true },
        { label: () => `Ver colisiones: ${this.showHitboxes ? 'SÍ' : 'NO'}`, keep: true, action: () => this.toggleHitboxes() },
        { label: 'Borrar partida guardada', action: () => { Save.clear(); this.state.found = []; this.state.mg = {}; this.toast('Partida borrada'); } },
        { label: 'Volver', action: () => {} },
      ],
      footer: 'F2 / º abre este menú',
    });
  }

  toggleHitboxes() {
    this.showHitboxes = !this.showHitboxes;
    for (const w of Object.values(this.worlds)) w.showHitboxes = this.showHitboxes;
    this.game.setHitboxes(this.showHitboxes);
  }

  /** Prepara una jornada jugable (para los atajos) sin tocar el mapa actual. */
  ensureDayForDebug(min) {
    if (this.state.chapter !== 'dia') {
      this.reset();
      this.ensureMap('piso');
      this.setupDay(false);
      this.flagsForTime(min);
      this.setTime(min, true);
      this.helen.place(150, 330, 'down');
      this.pablo.place(132, 340, 'right');
      this.camera.snap(this.screen);
    }
    this.control = true;
    this.game.setFade(0);
  }

  debugGo(id) {
    this.ensureDayForDebug(Math.max(this.clock.minutes, 11 * 60));
    if (id !== 'piso') this.flag('fuera', 'zonas');
    this.director.run(() => this.travel(id));
  }

  debugLunch() {
    this.reset();
    this.ensureMap('piso');
    this.setupDay(false);
    this.state.flags = { desayuno: true };
    this.kibuBrain.hide();
    this.brain.setMode('routine');
    this.setTime(13 * 60, true);
    this.helen.place(196, 280, 'right');
    this.pablo.place(180, 290, 'right');
    this.camera.snap(this.screen);
    this.control = true;
    this.game.setFade(0);
    this.director.run(() => runLunch(this));
  }

  pushMinigames() {
    const items = Object.entries(MINIGAMES).map(([id, def]) => ({
      label: def.name,
      action: () => {
        this.menu.close();
        this.ensureDayForDebug(Math.max(this.clock.minutes, 12 * 60));
        this.director.run(async () => {
          const r = await this.playMinigame(id, { advance: false });
          if (r) this.toast(`${def.name}: ${'★'.repeat(r.stars)} · ${Math.round(r.score)} pts`, 'star');
        });
      },
    }));
    items.push({ label: 'Volver', action: () => {} });
    this.menu.push({ title: 'Minijuegos', items, footer: 'Sin game over: aprendizaje progresivo' });
  }

  // =============================================================== actualización
  update(dt) {
    this.time += dt;
    const p1 = this.input.p1;

    const hudButtons = this.hud.buttons(true);
    const extra = this.overlay && this.overlay.uiButtons ? this.overlay.uiButtons() : [];
    this.input.setUiButtons(extra.length ? hudButtons.concat(extra) : hudButtons);
    this.hudButtons = hudButtons;
    if (this.input.takeUi('sound')) this.game.toggleMute();
    if (this.input.takeUi('menu')) { if (this.menu.open) this.menu.close(); else this.openMenu(); }
    if (this.input.takeUi('clock') && !this.menu.open) this.openMenu();

    if (this.menu.open) {
      this.input.controlsEnabled = false;
      this.menu.update(dt);
      this.hud.update(dt);
      this.updateMusic();
      return;
    }
    if (p1.take('start')) { this.openMenu(); return; }
    if (p1.take('debug')) { this.openDebug(); return; }

    this.director.update(dt);
    this.updateTweens(dt);
    if (this.timers.length) {
      const due = [];
      for (const tm of this.timers) { tm.t -= dt; if (tm.t <= 0) due.push(tm); }
      if (due.length) { this.timers = this.timers.filter((tm) => tm.t > 0); for (const tm of due) tm.fn(); }
    }

    if (this.dialogue.active) this.dialogue.update(dt);
    else if (this.overlay) {
      this.overlay.update(dt);
      if (this.overlay && this.overlay.closed) this.overlay = null;
    }

    const canControl = this.canControl();
    // joystick y A: al moverse por el mapa y dentro de los minijuegos (no en diálogos)
    const mgPlaying = !!(this.overlay && this.overlay.phase === 'play' && !this.overlay.noStick && !this.dialogue.active);
    this.input.controlsEnabled = canControl || mgPlaying;
    if (canControl) this.updatePlayer(dt);
    else if (!this.helen.walk) this.helen.moving = false;
    if (!canControl) this.hotspot = null;

    if (this.swim) this.updateSwim(dt);
    this.brain.update(dt);
    this.kibuBrain.update(dt);
    const ball = this.kibuBrain.ballEffect();
    this.world.effects = ball ? [ball] : [];

    this.world.update(dt);
    this.updateDoor();
    this.updateHomecoming();
    this.updateFootsteps();
    this.particles.update(dt);
    if (this.ff) this.updateFastForward(dt);
    this.lighting.update(dt);
    this.world.lightsOn = this.lighting.lightsOn;
    this.camera.update(dt, this.screen);
    this.hud.update(dt);
    this.trackRoom();
    this.updateMusic();

    if (canControl && this.state.chapter === 'dia' && !this.state.infinite) checkDayEvents(this);
    if (this.state.infinite) this.snow.update(dt);

    this.saveTimer += dt;
    if (this.saveTimer > 8) {
      this.saveTimer = 0;
      if (this.dirty || canControl) this.save();
    }
  }

  canControl() {
    return this.control && !this.director.busy && !this.dialogue.active && !this.overlay && !this.menu.open;
  }

  /** Música chiptune según el momento (GDD 4.3): franja, lugar, minijuego o montaje. */
  updateMusic() {
    let track;
    if (this.ff) track = 'montaje';
    else if (this.state.infinite) {
      // Navidad: villancicos chiptune que van rotando (los minijuegos, con «Jingle Bells»)
      const list = ['xmasJingle', 'xmasWish', 'xmasDeck', 'carta'];
      track = this.overlay && this.overlay.music ? 'xmasJingle' : list[Math.floor(this.time / 80) % list.length];
    }
    else if (this.overlay && this.overlay.music) track = this.overlay.music;
    else if (this.state.chapter === 'prologo') track = 'prologo';
    else {
      const slot = this.clock.slot.id;
      const bySlot = SLOT_TRACK[slot] || 'manana';
      if (this.mapId === 'piso') track = bySlot;
      else if (this.mapId === 'azotea') track = slot === 'atardecer' || slot === 'noche' ? bySlot : 'exterior';
      else if (this.mapId === 'urbanizacion') track = slot === 'noche' ? 'noche' : 'exterior';
      else track = 'exterior';
    }
    Music.play(track);
  }

  updateTweens(dt) {
    if (!this.tweens.length) return;
    const done = [];
    for (const tw of this.tweens) {
      tw.t += dt;
      const k = tw.ease(Math.min(1, tw.t / tw.dur));
      for (const key of Object.keys(tw.to)) tw.obj[key] = tw.from[key] + (tw.to[key] - tw.from[key]) * k;
      if (tw.t >= tw.dur) done.push(tw);
    }
    if (done.length) {
      this.tweens = this.tweens.filter((t) => !done.includes(t));
      for (const tw of done) tw.resolve();
    }
  }

  updatePlayer(dt) {
    // En el modo por turnos, a Helen la maneja el jugador de la franja actual.
    const p2Turn = this.controlPlayer() === 2 && this.input.p2 && !this.input.touchMode;
    const ctrl = p2Turn ? this.input.p2 : this.input.p1;
    const ax = ctrl.axis;
    const h = this.helen;
    if (h.pose === 'sit' || h.pose === 'sleepy') h.resetPose();
    if (this.swim && ax.mag > 0) {
      // en el agua: más despacio y solo por la zona donde hace pie
      const r = this.swim.helen;
      const sp = CONFIG.WALK_SPEED * 0.6 * ax.mag;
      const nx = h.x + ax.x * sp * dt, ny = h.y + ax.y * sp * dt;
      h.x = clamp(nx, r.x0, r.x1);
      h.y = clamp(ny, r.y0, r.y1);
      if (ny > r.y1 + 0.5 && this.swim.warn <= 0) { this.swim.warn = 5; h.say('¡Por ahí no, que cubre!', 2); h.showEmote('sweat', 1.4); }
      h.setDirFromVector(ax.x, ax.y);
      h.moving = true;
      h.animRate = 0.7;
    } else if (ax.mag > 0) {
      const speed = (ctrl.down('run') ? CONFIG.RUN_SPEED : CONFIG.WALK_SPEED) * ax.mag;
      this.world.moveBody(h, ax.x * speed * dt, ax.y * speed * dt);
      h.setDirFromVector(ax.x, ax.y);
      h.moving = true;
      h.animRate = speed / CONFIG.WALK_SPEED;
    } else {
      h.moving = false;
    }
    this.hotspot = this.findHotspot();
    // Acción: botón A / Espacio / E / mando, o clic izquierdo / toque (GDD 4.2)
    const tap = this.input.takeTap();
    if (this.hotspot && (ctrl.take('a') || tap)) {
      const hs = this.hotspot;
      this.hotspot = null;
      h.moving = false;
      // pose de «interactuar» (GDD 1.3) durante un instante
      h.setPose('interact');
      this.later(0.32, () => { if (h.pose === 'interact') h.setPose(null); });
      this.director.run(() => hs.run(this));
    }
  }

  /** Baño libre: Pablo nada por toda la piscina; Helen, con flotador, solo donde hace pie. */
  updateSwim(dt) {
    const w = this.swim, p = this.pablo;
    w.warn -= dt;
    if (this.director.busy) return;
    w.t -= dt;
    if (!p.walk && w.t <= 0) {
      const r = w.pablo;
      w.t = 1 + Math.random() * 2.5;
      p.walkTo([{ x: r.x0 + Math.random() * (r.x1 - r.x0), y: r.y0 + Math.random() * (r.y1 - r.y0) }], 32);
      if (Math.random() < 0.3 && !p.bubble) {
        const lines = ['¡Qué buena está el agua!', '¡Mira, hago el muerto!', 'Cosita, ¿vienes a lo hondo? ...Vale, vale, no.', '¡Soy un tiburón! Tururú...', 'Este flotador te queda genial.'];
        p.say(lines[Math.floor(Math.random() * lines.length)], 2.6);
      }
    }
  }

  /** La puerta del piso se abre sola al acercarse y se cierra al alejarse. */
  updateDoor() {
    if (this.mapId !== 'piso' || this.state.chapter !== 'dia' || this.director.busy) return;
    const w = this.world;
    const near = (ch) => ch.visible && ch.x > 210 && ch.x < 256 && ch.y > 342 && ch.y < 378;
    const want = this.cast.some(near);
    if (want && !w.doorOpen) { w.setDoor(true); this.sfx('door'); }
    else if (!want && w.doorOpen) {
      const col = w.map.door.collider;
      if (!this.cast.some((ch) => ch.visible && rectsOverlap(ch.hitbox(), col))) { w.setDoor(false); this.sfx('door'); }
    }
  }

  /** Al volver a casa, la queja recurrente del tráfico de Madrid (GDD 3.1). */
  updateHomecoming() {
    if (this.mapId !== 'piso' || this.state.chapter !== 'dia') { this.wasInside = null; return; }
    const inside = this.helen.x < 229;
    if (this.wasInside === false && inside && this.state.flags.fuera && this.canControl()) {
      this.director.run(() => trafficComplaint(this));
    }
    this.wasInside = inside;
  }

  /** Pisadas suaves sincronizadas con los frames de paso. */
  updateFootsteps() {
    const h = this.helen;
    if (!h.moving || h.pose) { this.stepFrame = -1; return; }
    if (h.frame !== this.stepFrame) {
      this.stepFrame = h.frame;
      if (h.frame === 1 || h.frame === 3) Audio.sfx('step', { alt: h.frame === 3 });
    }
  }

  findHotspot() {
    const h = this.helen;
    const v = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[h.dir];
    const px = h.x + v[0] * 7, py = h.y - 2 + v[1] * 7;
    let best = null, bestD = Infinity;
    for (const hs of hotspotsFor(this)) {
      // Pablo y Kibu ceden: si hay un objeto cerca, gana el objeto
      const d = Math.hypot(hs.x - px, hs.y - py) + (hs.id === 'pablo' || hs.id === 'kibu' ? 9 : 0);
      const raw = hs.id === 'pablo' || hs.id === 'kibu' ? d - 9 : d;
      if (raw <= (hs.r || CONFIG.INTERACT_RANGE) && d < bestD) { best = hs; bestD = d; }
    }
    return best;
  }

  trackRoom() {
    const r = this.world.roomAt(this.helen.x, this.helen.y);
    const id = r ? r.id : null;
    if (id !== this.room) {
      this.room = id;
      if (id && this.mapId === 'piso' && this.state.chapter === 'prologo') onPrologueRoom(this, id);
    }
  }

  // =============================================================== avance rápido (montaje)
  startFastForward() { this.ff = { t: 0, day: 1 }; }
  stopFastForward() { this.ff = null; this.lighting.clearOverride(); }
  updateFastForward(dt) {
    const f = this.ff;
    f.t += dt;
    const w = 2.3;
    const k = (1 - Math.cos(f.t * w)) / 2;      // 0 = día, 1 = noche
    this.lighting.setOverrideMix('manana', 'noche', k);
    this.lighting.minutes = 9 * 60 + ((f.t * w) / (Math.PI * 2) % 1) * 12 * 60;
    f.day = 1 + Math.floor((f.t * w + Math.PI) / (Math.PI * 2));
  }

  // =============================================================== dibujo
  render(ctx) {
    const view = { w: this.screen.w, h: this.screen.h };
    const cam = this.camera.view();
    if (this.world.map.sky) this.lighting.renderSky(ctx, cam, view, this.time);
    else { ctx.fillStyle = PAL.void; ctx.fillRect(0, 0, view.w, view.h); }
    const snowing = this.state.infinite && this.world.map.sky;
    if (snowing && this.mapId === 'piso') this.snow.render(ctx, view.w, view.h, 0.9);   // tras el piso: solo se ve en el cielo
    this.world.render(ctx, cam, view);
    if (snowing && this.mapId !== 'piso') {
      ctx.fillStyle = 'rgba(255,255,255,0.05)';   // ambiente de nieve
      ctx.fillRect(0, 0, view.w, view.h);
    }
    this.particles.render(ctx, cam.x, cam.y, false);
    this.lighting.renderOverlay(ctx, cam, view, this.world.getLights());
    if (snowing && this.mapId !== 'piso') this.snow.render(ctx, view.w, view.h, 0.95);

    this.renderGlints(ctx, cam);
    if (this.closeUp) this.renderCloseUp(ctx, cam, view);
    for (const ch of this.world.characters) ch.drawEmote(ctx, cam.x, cam.y, this.time);
    this.renderBubbles(ctx, cam);
    this.particles.render(ctx, cam.x, cam.y, true);

    const canControl = this.canControl();
    if (this.hotspot && canControl) {
      drawPrompt(ctx, this.hotspot.x - cam.x, this.hotspot.ay - cam.y, this.hotspot.label, this.time, this.input.touchMode, this.input.lastDevice === 'gamepad');
    }
    if (this.ff) this.renderFastForward(ctx);

    const dialogOnTop = this.dialogue.active && this.dialogue.cur.top;
    const showHud = this.hudVisible && !this.ff && !dialogOnTop && !(this.overlay && this.overlay.music);
    this.hud.render(ctx, {
      showHud,
      prologue: this.state.chapter === 'prologo',
      clock: formatTime(this.clock.minutes),
      slot: this.clock.slot,
      objective: showHud ? this.state.objective : '',
      found: this.state.found.length,
      total: COLLECTIBLES.length,
      muted: Audio.muted,
      buttons: this.hudButtons || [],
      badge: showHud ? this.coopBadge() : null,
      place: showHud && this.mapId !== 'piso' ? this.world.map.name : null,
    });
    if (this.overlay) this.overlay.render(ctx);
    this.dialogue.render(ctx);
    if (this.game.fade.a < 0.01) this.hud.renderTitle(ctx);
    this.menu.render(ctx);
  }

  /** Plano corto: amplía una zona de la escena ya dibujada y pone bandas de cine. */
  renderCloseUp(ctx, cam, view) {
    const c = this.closeUp, z = c.zoom || 2;
    if (!this._cu || this._cu.width !== view.w || this._cu.height !== view.h) {
      this._cu = document.createElement('canvas');
      this._cu.width = view.w; this._cu.height = view.h;
    }
    const g = this._cu.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, view.w, view.h);
    g.drawImage(ctx.canvas, 0, 0, view.w, view.h, 0, 0, view.w, view.h);
    const sw = view.w / z, sh = view.h / z;
    const sx = Math.max(0, Math.min(view.w - sw, c.x - cam.x - sw / 2));
    const sy = Math.max(0, Math.min(view.h - sh, c.y - cam.y - sh / 2));
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(this._cu, Math.round(sx), Math.round(sy), Math.round(sw), Math.round(sh), 0, 0, view.w, view.h);
    const bar = Math.round(view.h * 0.1);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, view.w, bar);
    ctx.fillRect(0, view.h - bar, view.w, bar);
  }

  coopBadge() {
    const c = this.input.coop;
    if (c === 'turnos' && this.state.chapter === 'dia') return `Turno: J${this.controlPlayer()}`;
    if (c === 'kibu') return this.kibuBrain.revealed ? `J2 · Kibu ${this.kibuBrain.auto ? '(auto)' : ''}` : 'J2 · Kibu duerme';
    return null;
  }

  /** Lo que debe verse aunque la pantalla esté fundida a negro. */
  renderAboveFade(ctx) {
    this.hud.renderTitle(ctx);
    if (this.game.fade.a > 0.5) this.dialogue.render(ctx);
  }

  renderGlints(ctx, cam) {
    if (this.state.chapter !== 'dia' || this.mapId !== 'piso') return;
    for (const c of COLLECTIBLES) {
      if (this.state.found.includes(c.id)) continue;
      const ph = (this.time * 0.8 + c.x * 0.13) % 3;
      if (ph > 0.5) continue;
      const k = ph / 0.5;
      const x = Math.round(c.x - cam.x), y = Math.round(c.y - cam.y);
      const col = k < 0.5 ? '#ffffff' : '#f6c453';
      P(ctx, x, y, col);
      if (k > 0.15 && k < 0.85) { P(ctx, x - 1, y, col); P(ctx, x + 1, y, col); P(ctx, x, y - 1, col); P(ctx, x, y + 1, col); }
    }
  }

  renderBubbles(ctx, cam) {
    for (const ch of this.world.characters) {
      if (!ch.visible || !ch.bubble) continue;
      const b = ch.bubble;
      const lines = Font.wrap(b.text, 104);
      const w = Math.max(...lines.map((l) => Font.measure(l))) + 8;
      const h = lines.length * Font.LINE + 4;
      const head = ch.headTop();
      let x = Math.round(head.x - cam.x - w / 2);
      x = clamp(x, 2, this.screen.w - w - 2);
      const y = Math.round(head.y - cam.y - h - 6 - (ch.emote ? 12 : 0));
      const a = Math.min(1, b.t / 0.12, (b.dur - b.t) / 0.25);
      ctx.globalAlpha = Math.max(0, a);
      R(ctx, x + 1, y, w - 2, h, PAL.ink);
      R(ctx, x, y + 1, w, h - 2, PAL.ink);
      R(ctx, x + 1, y + 1, w - 2, h - 2, '#fffaf0');
      const tx = clamp(Math.round(head.x - cam.x), x + 3, x + w - 4);
      R(ctx, tx - 1, y + h, 3, 1, PAL.ink); P(ctx, tx, y + h, '#fffaf0'); P(ctx, tx, y + h + 1, PAL.ink);
      const color = ch.id === 'helen' ? '#8a3a5c' : ch.id === 'kibu' ? '#a0522d' : '#2f4f7f';
      lines.forEach((l, i) => Font.draw(ctx, l, x + 4, y + 2 + i * Font.LINE, color));
      ctx.globalAlpha = 1;
    }
  }

  renderFastForward(ctx) {
    const s = this.screen;
    const label = `▶▶ x64   Día ${this.ff.day}`;
    const w = Font.measure(label) + 14;
    const x = Math.round((s.w - w) / 2), y = s.safe.top + 8;
    panel(ctx, x, y, w, 16, true);
    Font.draw(ctx, label, x + 7, y + 3, '#fff3c8', { hl: PAL.gold });
    // líneas de vídeo en avance rápido
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    const off = Math.floor(this.time * 90) % 12;
    for (let yy = off; yy < s.h; yy += 12) ctx.fillRect(0, yy, s.w, 1);
    R(ctx, 0, 0, s.w, 2, 'rgba(255,255,255,0.08)');
  }
}
