// Un mapa del juego (el piso, la urbanización, el garaje o la azotea): capa base
// horneada, objetos, colisiones, orden por profundidad (Y-sorting) y animaciones.
import { TV_SCREEN, LAPTOP_SCREEN, STRING_BULBS } from '../art/furniture.js';
import { R, P, line } from '../art/pixels.js';
import { PAL } from '../art/palette.js';
import { rectsOverlap, easeOutBack, clamp } from '../core/util.js';
import { NavGrid } from './nav.js';

export class World {
  /** @param {object} map definición del mapa (ver world/maps.js) */
  constructor(map) {
    this.map = map;
    this.id = map.id;
    this.w = map.w;
    this.h = map.h;
    this.base = map.bake();
    this.objects = new Map();
    for (const def of map.objects) {
      this.objects.set(def.id, {
        def,
        art: def.art(),
        visible: def.group !== 'furniture' && def.group !== 'boxes' && def.group !== 'navidad',
        pop: 1,
        out: 0,
      });
    }
    this.door = map.door ? { closed: map.door.art(false), open: map.door.art(true) } : null;
    this.doorOpen = false;
    this.characters = [];
    this.effects = [];
    this.showHitboxes = false;
    this.time = 0;
    this.minutes = 540;
    this.lightsOn = 0;
    this.nav = new NavGrid(this);
    this.rebuild();
  }

  // --------------------------------------------------------------- estado
  setGroup(group, visible) {
    for (const o of this.objects.values()) {
      if (o.def.group === group) { o.visible = visible; o.pop = 1; o.out = 0; }
    }
    this.rebuild();
  }
  setFurnished(v) { this.setGroup('furniture', v); }
  setBoxes(v) { this.setGroup('boxes', v); }

  popIn(id) {
    const o = this.objects.get(id);
    if (!o) return;
    o.visible = true; o.pop = 0; o.out = 0;
    this.rebuild();
  }
  popOut(id) {
    const o = this.objects.get(id);
    if (o && o.visible) o.out = 0.0001;
  }
  setDoor(open) {
    if (!this.door || this.doorOpen === !!open) return;
    this.doorOpen = !!open;
    this.rebuild();
  }

  rebuild() {
    this.colliders = this.map.walls.slice();
    if (this.door && !this.doorOpen) this.colliders.push(this.map.door.collider);
    for (const o of this.objects.values()) {
      if (!o.visible || o.out > 0 || !o.def.solid) continue;
      const d = o.def;
      this.colliders.push(d.col || { x: d.x, y: d.y, w: d.w, h: d.h });
    }
    this.nav.dirty = true;
  }

  roomAt(x, y) {
    for (const r of this.map.rooms) if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return r;
    return null;
  }

  // --------------------------------------------------------------- colisiones
  blocked(r) {
    for (const c of this.colliders) if (rectsOverlap(r, c)) return c;
    if (r.x < 0 || r.y < 0 || r.x + r.w > this.w || r.y + r.h > this.h) return { x: 0, y: 0, w: 0, h: 0 };
    return null;
  }

  moveAxis(ch, d, axis) {
    let remaining = d;
    while (Math.abs(remaining) > 1e-6) {
      const s = Math.abs(remaining) < 0.5 ? remaining : Math.sign(remaining) * 0.5;
      const nx = axis === 'x' ? ch.x + s : ch.x;
      const ny = axis === 'y' ? ch.y + s : ch.y;
      const hit = this.blocked(ch.hitbox(nx, ny));
      if (hit) return hit;
      ch.x = nx; ch.y = ny;
      remaining -= s;
    }
    return null;
  }

  /** Mueve con deslizamiento y "empujoncito" en las esquinas (ayuda en puertas). */
  moveBody(ch, dx, dy) {
    const hx = dx ? this.moveAxis(ch, dx, 'x') : null;
    const hy = dy ? this.moveAxis(ch, dy, 'y') : null;
    const push = 0.9;
    if (hy && !dx && hy.w) {
      const hb = ch.hitbox();
      const overL = hb.x + hb.w - hy.x, overR = hy.x + hy.w - hb.x;
      if (overL > 0 && overL <= 5) this.moveAxis(ch, -push, 'x');
      else if (overR > 0 && overR <= 5) this.moveAxis(ch, push, 'x');
    }
    if (hx && !dy && hx.h) {
      const hb = ch.hitbox();
      const overT = hb.y + hb.h - hx.y, overB = hx.y + hx.h - hb.y;
      if (overT > 0 && overT <= 4) this.moveAxis(ch, -push, 'y');
      else if (overB > 0 && overB <= 4) this.moveAxis(ch, push, 'y');
    }
    return !!(hx || hy);
  }

  // --------------------------------------------------------------- luces
  getLights() {
    const out = [];
    for (const o of this.objects.values()) {
      if (!o.visible || !o.def.light) continue;
      const L = o.def.light;
      let i = L.i;
      if (o.def.id === 'tv') i *= 0.85 + Math.sin(this.time * 9) * 0.08 + Math.sin(this.time * 2.3) * 0.07;
      out.push({ x: o.def.x + L.dx, y: o.def.y + L.dy, r: L.r, color: L.color, i });
    }
    if (this.map.lights) this.map.lights(this, out);
    return out;
  }

  // --------------------------------------------------------------- actualización
  update(dt) {
    this.time += dt;
    let changed = false;
    for (const o of this.objects.values()) {
      if (o.pop < 1) o.pop = Math.min(1, o.pop + dt * 3.2);
      if (o.out > 0) {
        o.out += dt * 4;
        if (o.out >= 1) { o.visible = false; o.out = 0; changed = true; }
      }
    }
    if (changed) this.rebuild();
    for (const ch of this.characters) ch.update(dt);
  }

  // --------------------------------------------------------------- dibujo
  drawObject(ctx, o, cx, cy) {
    const d = o.def;
    const a = o.art;
    const x = d.x + a.ox - cx;
    const y = d.y + a.oy + (d.spriteY || 0) - cy;
    const w = a.c.width, h = a.c.height;
    let s = 1;
    if (o.pop < 1) s = Math.max(0.05, easeOutBack(o.pop));
    if (o.out > 0) s = Math.max(0.02, 1 - o.out);
    if (s !== 1) {
      const dh = Math.max(1, Math.round(h * s));
      const dw = Math.max(1, Math.round(w * (o.out > 0 ? s : clamp(0.7 + 0.3 * s, 0, 1.15))));
      ctx.drawImage(a.c, Math.round(x + (w - dw) / 2), Math.round(y + h - dh), dw, dh);
      return;
    }
    ctx.drawImage(a.c, Math.round(x), Math.round(y));
    this.drawDynamic(ctx, o, Math.round(x), Math.round(y));
  }

  /** Animaciones dentro de los objetos. (x, y) = esquina del sprite en pantalla. */
  drawDynamic(ctx, o, x, y) {
    const t = this.time;
    if (o.def.draw) { o.def.draw(ctx, x + 1, y + 1, t, this); return; }
    switch (o.def.id) {
      case 'tv': drawTvShow(ctx, x + 1 + TV_SCREEN.x, y + 1 + TV_SCREEN.y, TV_SCREEN.w, TV_SCREEN.h, t); break;
      case 'laptop': drawLaptopVideo(ctx, x + 1 + LAPTOP_SCREEN.x, y + 1 + LAPTOP_SCREEN.y, LAPTOP_SCREEN.w, LAPTOP_SCREEN.h, t); break;
      case 'clock': {
        const cxp = x + 6, cyp = y + 6;
        const m = this.minutes;
        const ha = ((m / 60) % 12) / 12 * Math.PI * 2 - Math.PI / 2;
        const ma = (m % 60) / 60 * Math.PI * 2 - Math.PI / 2;
        line(ctx, cxp, cyp, cxp + Math.round(Math.cos(ma) * 4), cyp + Math.round(Math.sin(ma) * 4), PAL.ink);
        line(ctx, cxp, cyp, cxp + Math.round(Math.cos(ha) * 2.6), cyp + Math.round(Math.sin(ha) * 2.6), PAL.red);
        break;
      }
      case 'lights': case 'roofLights': {
        if (this.lightsOn > 0.05) {
          ctx.globalAlpha = this.lightsOn;
          for (const b of STRING_BULBS) {
            const tw = 0.6 + 0.4 * Math.sin(t * 2 + b.x);
            ctx.fillStyle = `rgba(255,214,120,${0.5 * tw})`;
            ctx.fillRect(x + 1 + b.x - 1, y + 1 + b.y - 1, 4, 5);
            P(ctx, x + 1 + b.x, y + 1 + b.y, '#fff8d8');
          }
          ctx.globalAlpha = 1;
        }
        break;
      }
      default: break;
    }
  }

  render(ctx, cam, view) {
    const cx = Math.round(cam.x), cy = Math.round(cam.y);
    ctx.drawImage(this.base, -cx, -cy);

    // fuera de los límites del mapa
    if (this.map.outside) this.map.outside(ctx, cx, cy, view);
    else {
      ctx.fillStyle = PAL.void;
      if (cx < 0) ctx.fillRect(0, 0, -cx, view.h);
      if (cx + view.w > this.w) ctx.fillRect(this.w - cx, 0, cx + view.w - this.w, view.h);
      if (cy < 0 && !this.map.sky) ctx.fillRect(0, 0, view.w, -cy);
      if (cy + view.h > this.h) ctx.fillRect(0, this.h - cy, view.w, cy + view.h - this.h);
    }

    for (const o of this.objects.values()) {
      if (o.visible && (o.def.layer === 'floor' || o.def.layer === 'wall')) this.drawObject(ctx, o, cx, cy);
    }

    if (this.door) {
      const d = this.map.door;
      const art = this.doorOpen ? this.door.open : this.door.closed;
      ctx.drawImage(art.c, d.x + art.ox - cx, d.y + art.oy - cy);
    }

    for (const ch of this.characters) ch.drawShadow(ctx, cx, cy);

    const list = [];
    for (const o of this.objects.values()) {
      if (!o.visible) continue;
      if ((o.def.layer || 'main') !== 'main') continue;
      list.push({ y: o.def.sortY != null ? o.def.sortY : o.def.y + o.def.h, o });
    }
    for (const ch of this.characters) if (ch.visible) list.push({ y: ch.sortY, ch });
    for (const e of this.effects) list.push({ y: e.y, e });
    list.sort((a, b) => a.y - b.y);
    for (const it of list) {
      if (it.o) this.drawObject(ctx, it.o, cx, cy);
      else if (it.ch) it.ch.draw(ctx, cx, cy);
      else if (it.e) it.e.draw(ctx, cx, cy);
    }

    for (const o of this.objects.values()) {
      if (o.visible && o.def.layer === 'over') this.drawObject(ctx, o, cx, cy);
    }
    if (this.showHitboxes) this.drawDebug(ctx, cx, cy);
  }

  drawDebug(ctx, cx, cy) {
    ctx.fillStyle = 'rgba(255,40,80,0.28)';
    for (const c of this.colliders) ctx.fillRect(c.x - cx, c.y - cy, c.w, c.h);
    ctx.strokeStyle = 'rgba(80,200,255,0.6)';
    ctx.lineWidth = 1;
    for (const r of this.map.rooms) ctx.strokeRect(r.x - cx + 0.5, r.y - cy + 0.5, r.w - 1, r.h - 1);
    ctx.fillStyle = 'rgba(40,255,120,0.7)';
    for (const ch of this.characters) {
      const h = ch.hitbox();
      ctx.fillRect(h.x - cx, h.y - cy, h.w, h.h);
    }
  }
}

// ------------------------------------------------------------------ mini pantallas
/** "La que se avecina" en FDF, en bucle continuo (GDD 3.1). */
export function drawTvShow(ctx, x, y, w, h, t) {
  const scene = Math.floor(t / 2.6) % 3;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  if (scene === 0) {
    R(ctx, x, y, w, h, '#8fd0f5');
    R(ctx, x, y + h - 4, w, 4, '#7fbf6a');
    R(ctx, x + 4, y + 4, 28, h - 8, '#f0dcc0');
    for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) {
      const lit = ((i + j + Math.floor(t * 2)) % 7) === 0;
      R(ctx, x + 6 + i * 5, y + 6 + j * 4, 3, 2, lit ? '#ffe07a' : '#6f9fc4');
    }
    R(ctx, x + 15, y + h - 7, 6, 3, '#a0603c');
  } else if (scene === 1) {
    R(ctx, x, y, w, h, '#e9d6b4');
    R(ctx, x, y + h - 5, w, 5, '#b98b5e');
    const b = Math.floor(t * 6) % 2;
    R(ctx, x + 8, y + 6 + b, 4, 4, '#f1c6a6'); R(ctx, x + 7, y + 10 + b, 6, 6, '#3a7bd5');
    R(ctx, x + 24, y + 6 - b + 1, 4, 4, '#f1c6a6'); R(ctx, x + 23, y + 10 - b + 1, 6, 6, '#d5533a');
    R(ctx, x + 8, y + 5 + b, 4, 1, '#3d2b22'); R(ctx, x + 24, y + 6 - b, 4, 1, '#c79a3a');
    if (Math.floor(t * 2) % 2) { R(ctx, x + 13, y + 2, 9, 4, '#ffffff'); R(ctx, x + 14, y + 3, 7, 1, '#888'); }
  } else {
    R(ctx, x, y, w, h, '#4f8fb0');
    R(ctx, x + 12, y + 3, 12, 12, '#f1c6a6');
    R(ctx, x + 12, y + 3, 12, 3, '#2b2420');
    R(ctx, x + 14, y + 8, 2, 2, '#222'); R(ctx, x + 20, y + 8, 2, 2, '#222');
    const mouth = Math.floor(t * 8) % 2;
    R(ctx, x + 16, y + 12, 4, 1 + mouth, '#7a2a2a');
    R(ctx, x + 10, y + 15, 16, 4, '#2f6d8a');
  }
  R(ctx, x + w - 9, y + 1, 8, 5, '#f26b21');
  R(ctx, x + w - 8, y + 2, 1, 3, '#fff'); R(ctx, x + w - 7, y + 2, 1, 1, '#fff');
  R(ctx, x + w - 6, y + 2, 1, 3, '#fff'); R(ctx, x + w - 5, y + 3, 1, 1, '#fff');
  R(ctx, x + w - 4, y + 2, 1, 3, '#fff'); R(ctx, x + w - 3, y + 2, 1, 1, '#fff');
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let j = 1; j < h; j += 2) ctx.fillRect(x, y + j, w, 1);
  ctx.restore();
}

/** Vídeo de "cubanos en Miami" en el portátil de Helen. */
export function drawLaptopVideo(ctx, x, y, w, h, t) {
  R(ctx, x, y, w, h, '#7fd3e8');
  R(ctx, x, y + h - 2, w, 2, '#f2d29b');
  const px = x + 2 + (Math.floor(t * 2) % 2);
  R(ctx, px, y + 1, 1, h - 2, '#7a5638');
  R(ctx, px - 1, y + 1, 3, 1, PAL.leaf);
  R(ctx, x + w - 3, y + 1, 2, 2, '#ffe36b');
  R(ctx, x, y, w, 1, '#e8473b');
  const prog = Math.floor(((t * 0.08) % 1) * w);
  R(ctx, x, y + h - 1, prog, 1, '#e8473b');
}
