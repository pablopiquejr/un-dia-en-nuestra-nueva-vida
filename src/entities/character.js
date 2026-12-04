// Personaje (Helen, Pablo y Kibu): movimiento, animación, poses, emoticonos y
// bocadillos. Cada hoja de sprites puede definir su propio ancla y caja de
// colisión (Kibu es más pequeño que los humanos).
import { getCharacterSprites, ANCHOR_X, ANCHOR_Y } from '../art/characters.js';
import { emoteSprite } from '../art/emotes.js';
import { rand } from '../core/util.js';

export class Character {
  constructor(id, x = 0, y = 0) {
    this.id = id;
    this.variant = null;
    this.sprites = getCharacterSprites(id);
    this.name = this.sprites.def.name;
    this.x = x;
    this.y = y;
    this.dir = 'down';
    this.moving = false;
    this.animT = 0;
    this.idleT = rand(0, 3);
    this.frame = 0;
    this.pose = null;        // null | 'sit' | 'lie' | 'lieAwake' | 'celebrate' | 'sleepy' | 'interact'
    this.poseDir = null;     // dirección para 'sit'
    this.z = 0;              // altura extra (saltos/caídas)
    this.sortBias = 0;
    this.sortOverride = null; // profundidad fija (p. ej. tumbados en la cama)
    this.visible = true;
    this.shadow = true;
    this.speed = 64;
    this.emote = null;
    this.bubble = null;
    this.blinkT = rand(2, 5);
    this.blinking = 0;
    this.walk = null;        // movimiento guionizado {pts, i, speed, resolve}
    this.hitW = this.sprites.hitW || 10;
    this.hitH = this.sprites.hitH || 4;
    this.trail = [];         // migas para los seguidores
    this.offsetX = 0;        // empujoncitos visuales (p. ej. en la cama)
    this.offsetY = 0;
  }

  get sortY() { return this.sortOverride != null ? this.sortOverride : this.y + this.sortBias; }

  /** Cambia de variante de sprites (p. ej. Pablo con moratones tras el rugby). */
  setVariant(variant) {
    this.variant = variant || null;
    this.applySprites();
  }

  /** Ponerse o quitarse el bañador (piscina y tumbonas). */
  setSwimsuit(on) {
    if (this.id === 'kibu') return;
    this.swimsuit = !!on;
    this.applySprites();
  }

  /** Tono de piel tras el sol: 'moreno' | 'roja' | null. */
  setTone(tone) {
    if ((this.tone || null) === (tone || null) || this.id === 'kibu') return;
    this.tone = tone || null;
    this.applySprites();
  }

  /** Modo Navidad: gorro de Papá Noel / de elfo. */
  setXmas(on) {
    if (!!this.xmas === !!on || this.id === 'kibu') return;
    this.xmas = !!on;
    this.applySprites();
  }

  applySprites() {
    const name = [this.variant, this.tone, this.xmas ? 'navidad' : null, this.swimsuit ? 'banador' : null].filter(Boolean).join('-') || null;
    this.sprites = getCharacterSprites(this.id, name);
  }

  hitbox(x = this.x, y = this.y) {
    return { x: x - this.hitW / 2, y: y - this.hitH, w: this.hitW, h: this.hitH };
  }

  place(x, y, dir) {
    this.x = x; this.y = y;
    if (dir) this.dir = dir;
    this.trail.length = 0;
    if (this.walk && this.walk.resolve) this.walk.resolve();
    this.walk = null;
    this.moving = false;
  }

  setPose(pose, dir = null) {
    this.pose = pose;
    this.poseDir = dir;
    if (!pose) { this.sortBias = 0; this.sortOverride = null; this.shadow = true; }
  }

  /** Vuelve al estado normal (de pie, sin desplazamientos ni bocadillos). */
  resetPose() {
    this.setPose(null);
    this.z = 0; this.offsetX = 0; this.offsetY = 0;
  }

  faceTowards(x, y) {
    const dx = x - this.x, dy = y - this.y;
    if (Math.abs(dx) > Math.abs(dy)) this.dir = dx < 0 ? 'left' : 'right';
    else this.dir = dy < 0 ? 'up' : 'down';
  }

  setDirFromVector(dx, dy) {
    if (Math.abs(dx) > Math.abs(dy) * 1.05) this.dir = dx < 0 ? 'left' : 'right';
    else if (dy !== 0) this.dir = dy < 0 ? 'up' : 'down';
  }

  /** Camina por una lista de puntos (sin colisiones: rutas a mano o del A*). */
  walkTo(points, speed = this.speed) {
    const pts = Array.isArray(points[0]) ? points.map(([x, y]) => ({ x, y })) : (Array.isArray(points) ? points : [points]);
    return new Promise((resolve) => {
      if (this.walk && this.walk.resolve) this.walk.resolve();
      if (!pts.length) { this.walk = null; resolve(); return; }
      this.walk = { pts, i: 0, speed, resolve };
    });
  }

  /** Busca un camino con la rejilla de navegación del mapa y lo recorre. */
  goTo(world, x, y, speed = this.speed) {
    const path = world.nav.findPath(this.x, this.y, x, y);
    if (!path) return Promise.resolve(false);
    return this.walkTo(path, speed).then(() => true);
  }

  stopWalk() {
    if (this.walk && this.walk.resolve) this.walk.resolve();
    this.walk = null;
    this.moving = false;
  }

  showEmote(type, dur = 1.6) { this.emote = { type, t: 0, dur }; }

  say(text, dur) {
    this.bubble = { text, t: 0, dur: dur || Math.min(5, 1.6 + text.length * 0.055) };
  }

  update(dt) {
    // Ruta guionizada
    if (this.walk) {
      const w = this.walk;
      const p = w.pts[w.i];
      const dx = p.x - this.x, dy = p.y - this.y;
      const d = Math.hypot(dx, dy);
      const step = w.speed * dt;
      if (d <= step || d < 0.01) {
        this.x = p.x; this.y = p.y;
        w.i++;
        if (w.i >= w.pts.length) {
          this.walk = null;
          this.moving = false;
          w.resolve();
        }
      } else {
        this.x += (dx / d) * step;
        this.y += (dy / d) * step;
        this.setDirFromVector(dx, dy);
        this.moving = true;
        this.animRate = w.speed / 64;
      }
    }

    if (this.moving && !this.pose) {
      this.animT += dt * 8 * (this.animRate || 1);
      this.frame = Math.floor(this.animT) % 4;
    } else {
      this.animT = 0;
      this.frame = 0;
    }
    this.idleT += dt;

    // Parpadeo
    this.blinkT -= dt;
    if (this.blinkT <= 0) { this.blinking = 0.12; this.blinkT = rand(2.5, 5.5); }
    if (this.blinking > 0) this.blinking -= dt;

    if (this.emote) { this.emote.t += dt; if (this.emote.t >= this.emote.dur) this.emote = null; }
    if (this.bubble) { this.bubble.t += dt; if (this.bubble.t >= this.bubble.dur) this.bubble = null; }

    // Migas de pan (para que Pablo y Kibu sigan a Helen por donde ella pasa)
    const last = this.trail[this.trail.length - 1];
    if (!last || Math.hypot(last.x - this.x, last.y - this.y) >= 1) {
      this.trail.push({ x: this.x, y: this.y });
      if (this.trail.length > 240) this.trail.shift();
    }
  }

  currentSprite() {
    const s = this.sprites;
    switch (this.pose) {
      case 'sit': return s.sit[this.poseDir || this.dir] || s.sit.down;
      case 'interact': return s.interact[this.dir];
      case 'lie': return s.lie;
      case 'lieAwake': return s.lieAwake;
      case 'celebrate': return s.celebrate;
      case 'sleepy': return s.sleepy;
      default: break;
    }
    if (this.moving) return s.walk[this.dir][this.frame];
    if (this.dir === 'down' && this.blinking > 0) return s.blink.down;
    // Kibu mueve la cola y las orejas cuando está quieto (GDD 4.1)
    if (s.idle) return s.idle[this.dir][Math.floor(this.idleT * 3) % 4];
    return s.stand[this.dir];
  }

  /** Posición (en mundo) de la esquina superior izquierda del sprite. */
  spritePos() {
    const s = this.sprites;
    if ((this.pose === 'lie' || this.pose === 'lieAwake') && !s.lieUsesAnchor) {
      // tumbado con la cabeza hacia el cabecero (abajo): (x, y) = centro de la cabeza en la almohada
      return { x: this.x - ANCHOR_X, y: this.y - s.lieHeadY - this.z };
    }
    return { x: this.x - (s.anchorX ?? ANCHOR_X), y: this.y - (s.anchorY ?? ANCHOR_Y) - this.z };
  }

  /** Punto sobre la cabeza (para emoticonos y bocadillos). */
  headTop() {
    const s = this.sprites;
    if (this.pose === 'lie' || this.pose === 'lieAwake') return { x: this.x, y: this.y - (s.lieUsesAnchor ? 10 : 12) - this.z };
    const top = s.headTop ?? (this.id === 'helen' ? 30 : 33);
    const sitDrop = this.pose === 'sit' ? (s.sitDrop ?? 4) : 0;
    const water = this.inWater ? 9 : 0;
    return { x: this.x, y: this.y - top - this.z + sitDrop + water };
  }

  draw(ctx, camX, camY) {
    if (!this.visible) return;
    const img = this.currentSprite();
    const p = this.spritePos();
    if (this.inWater) { this.drawInWater(ctx, img, p, camX, camY); return; }
    ctx.drawImage(img, Math.round(p.x - camX + this.offsetX), Math.round(p.y - camY + this.offsetY));
  }

  /** En el agua: solo asoma de cintura para arriba, con ondas (y flotador si lo lleva). */
  drawInWater(ctx, img, p, camX, camY) {
    const t = this.animT + this.idleT;
    const bob = Math.round(Math.sin(this.idleT * 2.4) * 1);
    const keep = img.height - 15;                       // filas visibles del sprite
    const x = Math.round(p.x - camX), wl = Math.round(this.y - camY - 6);   // línea del agua
    ctx.drawImage(img, 0, 0, img.width, keep, x, wl - keep + bob, img.width, keep);
    // ondas alrededor
    const cx = Math.round(this.x - camX);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    const spread = this.moving ? 9 + (Math.floor(t * 3) % 2) : 8;
    ctx.fillRect(cx - spread, wl + bob, spread * 2, 1);
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.fillRect(cx - spread - 2, wl + 2 + bob, 4, 1);
    ctx.fillRect(cx + spread - 2, wl + 2 + bob, 4, 1);
    if (this.floatie) {
      // flotador rosa y blanco a la altura de la cintura
      const fy = wl - 3 + bob;
      ctx.fillStyle = '#2a1d2b';
      ctx.fillRect(cx - 10, fy - 1, 20, 6);
      ctx.fillRect(cx - 11, fy, 22, 4);
      for (let i = -10; i < 10; i++) {
        ctx.fillStyle = (Math.floor((i + 10) / 4) % 2) ? '#ffffff' : '#f2789a';
        ctx.fillRect(cx + i, fy, 1, 4);
      }
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.fillRect(cx - 7, fy, 5, 1);
    }
  }

  drawShadow(ctx, camX, camY) {
    if (!this.visible || !this.shadow || this.inWater || this.pose === 'lie' || this.pose === 'lieAwake') return;
    const base = this.sprites.shadowW || 12;
    const w = this.z > 2 ? base - 4 : base;
    ctx.fillStyle = 'rgba(42,29,43,0.22)';
    const x = Math.round(this.x - w / 2 - camX), y = Math.round(this.y - 2 - camY);
    ctx.fillRect(x + 1, y, w - 2, 3);
    ctx.fillRect(x, y + 1, w, 1);
  }

  drawEmote(ctx, camX, camY, time) {
    if (!this.visible || !this.emote) return;
    const e = this.emote;
    const img = emoteSprite(e.type);
    const head = this.headTop();
    const pop = Math.min(1, e.t / 0.12);
    const bob = Math.round(Math.sin(time * 6) * 1);
    const x = Math.round(head.x - 5 - camX);
    const y = Math.round(head.y - 13 - camY + bob + (1 - pop) * 4);
    ctx.drawImage(img, x, y);
  }
}
