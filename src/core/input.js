// Entrada unificada: teclado, táctil (joystick + botón A al jugar; ▲ ▼ OK en menús), ratón y mando.
// Cada jugador es un "Controller" con su propio mapa de teclas; así el modo
// cooperativo de Kibu (Fase 2) solo tendrá que añadir un segundo Controller.
import { clamp } from './util.js';
import { Audio } from './audio.js';

export const BUTTONS = ['up', 'down', 'left', 'right', 'a', 'b', 'start', 'run', 'debug'];

export const P1_KEYS = {
  KeyW: 'up', ArrowUp: 'up',
  KeyS: 'down', ArrowDown: 'down',
  KeyA: 'left', ArrowLeft: 'left',
  KeyD: 'right', ArrowRight: 'right',
  Space: 'a', KeyE: 'a', Enter: 'a', NumpadEnter: 'a',
  KeyX: 'b', KeyQ: 'b', Backspace: 'b',
  Escape: 'start', KeyP: 'start',
  ShiftLeft: 'run', ShiftRight: 'run',
  F2: 'debug', Backquote: 'debug',
};

// Modo sofá con Kibu (GDD 4.2): el jugador 1 usa WASD + Espacio/E y el jugador 2
// mueve a Kibu con flechas o I/J/K/L, ladra con Enter (o clic derecho / botón B del
// 2º mando) y con Tab alterna entre control manual y seguimiento automático.
export const P1_KEYS_COOP = {
  KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right',
  Space: 'a', KeyE: 'a', KeyX: 'b', KeyQ: 'b',
  Escape: 'start', KeyP: 'start', ShiftLeft: 'run', F2: 'debug', Backquote: 'debug',
};
export const P2_KEYS = {
  KeyI: 'up', ArrowUp: 'up',
  KeyK: 'down', ArrowDown: 'down',
  KeyJ: 'left', ArrowLeft: 'left',
  KeyL: 'right', ArrowRight: 'right',
  Enter: 'a', NumpadEnter: 'a', KeyU: 'a', KeyO: 'b',
  Tab: 'start', ShiftRight: 'run',
};
// Modo turnos: el jugador 2 elige en los diálogos con I/K y confirma con O o U.
export const P2_TURN_KEYS = { KeyI: 'up', KeyK: 'down', KeyJ: 'left', KeyL: 'right', KeyO: 'a', KeyU: 'a' };

const GAME_CODES = new Set([...Object.keys(P1_KEYS), ...Object.keys(P2_KEYS)]);

export class Controller {
  constructor(input, { keys, gamepadIndex = null, touch = false }) {
    this.input = input;
    this.keys = keys;
    this.gamepadIndex = gamepadIndex;
    this.useTouch = touch;
    this.held = {};
    this.pressed = {};
    this.prevHeld = {};
    this.latch = {};
    this.axis = { x: 0, y: 0, mag: 0 };
    this.stickDirs = {};
    this.repeatAt = {};     // el stick también navega menús y minijuegos (con histéresis)
    this.prevStick = {};
  }

  down(btn) { return !!this.held[btn]; }
  hit(btn) { return !!this.pressed[btn]; }
  /** Consume una pulsación para que nadie más la procese en este tick. */
  take(btn) { const p = !!this.pressed[btn]; this.pressed[btn] = false; return p; }

  latchCode(code) {
    const b = this.keys[code];
    if (b) this.latch[b] = true;
  }

  update() {
    const held = {};
    for (const code of this.input.codes) {
      const b = this.keys[code];
      if (b) held[b] = true;
    }

    let gx = 0, gy = 0;
    const stick = {};
    if (this.gamepadIndex != null) {
      const gp = getPad(this.gamepadIndex, this.input.p2 && this.input.p2 !== this);
      if (gp) {
        const btn = (i) => !!(gp.buttons[i] && gp.buttons[i].pressed);
        const map = { 0: 'a', 1: 'b', 9: 'start', 8: 'debug', 12: 'up', 13: 'down', 14: 'left', 15: 'right', 5: 'run', 7: 'run' };
        let any = false;
        for (const i in map) if (btn(i)) { held[map[i]] = true; any = true; }
        const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
        if (Math.hypot(ax, ay) > 0.25) { gx = ax; gy = ay; any = true; }
        // direcciones «digitales» del stick: se activan al 60 % y se sueltan al 35 %
        const th = (v, prev) => (prev ? Math.abs(v) > 0.35 : Math.abs(v) > 0.6);
        if (ax < 0 && th(ax, this.prevStick.left)) stick.left = true;
        if (ax > 0 && th(ax, this.prevStick.right)) stick.right = true;
        if (ay < 0 && th(ay, this.prevStick.up)) stick.up = true;
        if (ay > 0 && th(ay, this.prevStick.down)) stick.down = true;
        if (any) {
          this.input.lastDevice = 'gamepad';
          Audio.unlock();
        }
      }
    }

    if (this.useTouch && this.input.aButton.down) held.a = true;
    // Botones ▲ ▼ OK de los menús en táctil (se pueden mantener para avanzar rápido)
    if (this.useTouch) {
      if (this.input.uiDown('nav_up')) held.up = true;
      if (this.input.uiDown('nav_down')) held.down = true;
    }
    // Joystick táctil: también da direcciones «digitales» (minijuegos), con histéresis
    if (this.useTouch && this.input.stick.active) {
      const st = this.input.stick;
      const tx = (st.kx - st.bx) / st.radius, ty = (st.ky - st.by) / st.radius;
      const th = (v, prev) => (prev ? Math.abs(v) > 0.3 : Math.abs(v) > 0.55);
      if (tx < 0 && th(tx, this.prevStick.left)) stick.left = true;
      if (tx > 0 && th(tx, this.prevStick.right)) stick.right = true;
      if (ty < 0 && th(ty, this.prevStick.up)) stick.up = true;
      if (ty > 0 && th(ty, this.prevStick.down)) stick.down = true;
    }

    const now = performance.now();
    const pressed = {};
    for (const b of BUTTONS) {
      if ((held[b] && !this.prevHeld[b]) || this.latch[b]) pressed[b] = true;
      if (stick[b] && !this.prevStick[b] && !held[b]) pressed[b] = true;
      // repetición al mantener una dirección (para recorrer menús largos)
      const dirHeld = (held[b] || stick[b]) && (b === 'up' || b === 'down' || b === 'left' || b === 'right');
      if (dirHeld) {
        if (!this.repeatAt[b]) this.repeatAt[b] = now + 420;
        else if (now >= this.repeatAt[b]) { pressed[b] = true; this.repeatAt[b] = now + 130; }
      } else this.repeatAt[b] = 0;
    }
    this.prevStick = stick;
    this.latch = {};
    this.prevHeld = held;
    this.held = held;
    this.pressed = pressed;

    // Eje de movimiento (normalizado) + magnitud 0..1
    let x = 0, y = 0, mag = 0;
    if (held.left) x -= 1;
    if (held.right) x += 1;
    if (held.up) y -= 1;
    if (held.down) y += 1;
    if (x || y) {
      const l = Math.hypot(x, y);
      x /= l; y /= l; mag = 1;
    } else if (gx || gy) {
      const l = Math.hypot(gx, gy);
      x = gx / l; y = gy / l;
      mag = clamp((l - 0.25) / 0.65, 0.35, 1);
    } else if (this.useTouch && this.input.stick.active) {
      const s = this.input.stick;
      const dx = s.kx - s.bx, dy = s.ky - s.by;
      const l = Math.hypot(dx, dy);
      if (l > s.radius * 0.22) {
        x = dx / l; y = dy / l;
        mag = clamp(l / s.radius, 0.35, 1);
      }
    }
    this.axis = { x, y, mag };
  }
}

/** Mando i; el jugador 1 usa el primer mando conectado si no hay 2º jugador. */
function getPad(i, coop) {
  if (!navigator.getGamepads) return null;
  const pads = navigator.getGamepads();
  if (!pads) return null;
  if (pads[i]) return pads[i];
  if (i === 0 && !coop) for (const p of pads) if (p && p.connected) return p;
  return null;
}

export class Input {
  constructor(screen) {
    this.screen = screen;
    this.codes = new Set();
    this.lastDevice = 'keyboard';
    // En móviles/tablets mostramos los controles táctiles desde el principio.
    this.touchMode = !!(window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches);
    this.controlsEnabled = true;   // joystick visible/activo (lo decide la escena)

    this.stick = { active: false, id: null, bx: 0, by: 0, kx: 0, ky: 0, radius: 22, homeX: 0, homeY: 0 };
    this.aButton = { x: 0, y: 0, r: 14, down: false, id: null };
    this.sides = { stick: 'left', a: 'right' };  // configurable en Ajustes (zurdos/diestros)

    this.uiButtons = [];           // [{id,x,y,w,h}] registrados por la UI cada frame
    this.navButtons = [];          // ▲ ▼ OK de menús y elecciones (los coloca quien dibuja)
    this.uiHeld = new Map();       // pointerId → id del botón que se mantiene pulsado
    this.uiLatch = new Set();
    this.uiTaps = new Set();
    this.tapLatch = [];
    this.taps = [];
    this.anyLatch = false;
    this.anyPressed = false;

    this.p1 = new Controller(this, { keys: P1_KEYS, gamepadIndex: 0, touch: true });
    this.p2 = null;
    this.coop = 'off';
    this.controllers = [this.p1];

    this.layout();
    screen.onResize(() => this.layout());
    this.bind();
  }

  /** Activa el modo sofá: 'off' | 'turnos' | 'kibu'. */
  setCoop(mode) {
    this.coop = mode;
    if (mode === 'off') {
      this.p1.keys = P1_KEYS;
      this.p2 = null;
    } else {
      this.p1.keys = mode === 'kibu' ? P1_KEYS_COOP : P1_KEYS;
      if (!this.p2) this.p2 = new Controller(this, { keys: P2_KEYS, gamepadIndex: 1 });
      this.p2.keys = mode === 'kibu' ? P2_KEYS : P2_TURN_KEYS;
    }
    this.controllers = this.p2 ? [this.p1, this.p2] : [this.p1];
  }

  /** Coloca el botón A dentro del área segura. */
  layout() {
    const s = this.screen;
    const r = this.aButton.r, sr = this.stick.radius;
    const st = this.stick;
    st.homeX = this.sides.stick === 'right' ? s.w - s.safe.right - sr - 12 : s.safe.left + sr + 12;
    st.homeY = s.h - s.safe.bottom - sr - 12;
    this.aButton.x = this.sides.a === 'left' ? s.safe.left + r + 12 : s.w - s.safe.right - r - 12;
    this.aButton.y = s.h - s.safe.bottom - r - 14;
    // si los dos van al mismo lado, la A se coloca encima del joystick
    if (this.sides.a === this.sides.stick) { this.aButton.x = st.homeX; this.aButton.y = st.homeY - sr - r - 26; }
  }

  /** Lado del joystick y del botón A ('left' | 'right'). */
  setSides(stick, a) {
    this.sides = { stick: stick === 'right' ? 'right' : 'left', a: a === 'left' ? 'left' : 'right' };
    this.layout();
  }

  bind() {
    window.addEventListener('keydown', (e) => {
      if (GAME_CODES.has(e.code) || e.code === 'F2') e.preventDefault();
      this.lastDevice = 'keyboard';
      if (!e.repeat) {
        for (const c of this.controllers) c.latchCode(e.code);
        this.anyLatch = true;
      }
      this.codes.add(e.code);
    });
    window.addEventListener('keyup', (e) => { this.codes.delete(e.code); });
    window.addEventListener('blur', () => { this.codes.clear(); this.releaseAllPointers(); });

    const el = this.screen.display;
    el.addEventListener('pointerdown', (e) => this.pointerDown(e));
    el.addEventListener('pointermove', (e) => this.pointerMove(e));
    el.addEventListener('pointerup', (e) => this.pointerUp(e));
    el.addEventListener('pointercancel', (e) => this.pointerUp(e));
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    // iOS: evitar zoom por gesto y doble toque
    document.addEventListener('gesturestart', (e) => e.preventDefault());
    el.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
    el.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  }

  pointerDown(e) {
    e.preventDefault();
    const isTouch = e.pointerType === 'touch' || e.pointerType === 'pen';
    if (isTouch) { this.touchMode = true; this.lastDevice = 'touch'; } else this.lastDevice = 'mouse';
    try { this.screen.display.setPointerCapture(e.pointerId); } catch (_) { /* noop */ }
    const p = this.screen.toGame(e.clientX, e.clientY);
    this.anyLatch = true;
    // Clic derecho = ladrido de Kibu (jugador 2 en modo sofá)
    if (!isTouch && e.button === 2) {
      if (this.p2) this.p2.latch.a = true;
      return;
    }

    const slop = isTouch ? 7 : 3;   // con el dedo, zona de toque más generosa
    // botones ▲ ▼ OK de los menús
    for (const b of this.navButtons) {
      if (p.x >= b.x - 4 && p.x < b.x + b.w + 4 && p.y >= b.y - 4 && p.y < b.y + b.h + 4) {
        const btn = { nav_up: 'up', nav_down: 'down', nav_ok: 'a' }[b.id];
        if (btn) this.p1.latch[btn] = true;
        this.uiHeld.set(e.pointerId, b.id);
        return;
      }
    }
    for (const b of this.uiButtons) {
      if (p.x >= b.x - slop && p.x < b.x + b.w + slop && p.y >= b.y - slop && p.y < b.y + b.h + slop) {
        this.uiLatch.add(b.id);
        this.uiHeld.set(e.pointerId, b.id);
        return;
      }
    }
    if (isTouch) {
      const a = this.aButton;
      if (this.controlsEnabled && Math.hypot(p.x - a.x, p.y - a.y) <= a.r + 10) {
        a.down = true; a.id = e.pointerId;
        this.p1.latch.a = true;
        return;
      }
      // Joystick dinámico: solo mientras se juega (no tapa diálogos ni menús)
      const s = this.stick;
      const sideOk = this.sides.stick === 'right' ? p.x > this.screen.w * 0.45 : p.x < this.screen.w * 0.55;
      if (this.controlsEnabled && !s.active && sideOk && p.y > this.screen.h * 0.25) {
        const m = s.radius + 4;
        s.active = true; s.id = e.pointerId;
        s.bx = clamp(p.x, m + this.screen.safe.left, this.screen.w - m - this.screen.safe.right);
        s.by = clamp(p.y, m, this.screen.h - m - this.screen.safe.bottom);
        s.kx = p.x; s.ky = p.y;
        return;
      }
    }
    this.tapLatch.push({ x: p.x, y: p.y });
  }

  pointerMove(e) {
    const s = this.stick;
    if (s.active && e.pointerId === s.id) {
      const p = this.screen.toGame(e.clientX, e.clientY);
      const dx = p.x - s.bx, dy = p.y - s.by;
      const l = Math.hypot(dx, dy);
      const max = s.radius;
      if (l > max) { s.kx = s.bx + (dx / l) * max; s.ky = s.by + (dy / l) * max; } else { s.kx = p.x; s.ky = p.y; }
    }
  }

  pointerUp(e) {
    this.uiHeld.delete(e.pointerId);
    const s = this.stick;
    if (s.active && e.pointerId === s.id) { s.active = false; s.id = null; }
    const a = this.aButton;
    if (a.down && e.pointerId === a.id) { a.down = false; a.id = null; }
  }

  releaseAllPointers() {
    this.uiHeld.clear();
    this.stick.active = false; this.stick.id = null;
    this.aButton.down = false; this.aButton.id = null;
  }

  /** Se llama al principio de cada tick de simulación. */
  update() {
    this.uiTaps = this.uiLatch; this.uiLatch = new Set();
    this.taps = this.tapLatch; this.tapLatch = [];
    this.anyPressed = this.anyLatch; this.anyLatch = false;
    for (const c of this.controllers) c.update();
    if (!this.controlsEnabled && this.stick.active) { this.stick.active = false; this.stick.id = null; }
  }

  /** Consume el toque sobre un botón de la UI. */
  takeUi(id) {
    if (this.uiTaps.has(id)) { this.uiTaps.delete(id); return true; }
    return false;
  }
  /** ¿Hay algún dedo/ratón manteniendo pulsado este botón de la UI? */
  uiDown(id) {
    for (const v of this.uiHeld.values()) if (v === id) return true;
    return false;
  }

  /** Consume el primer toque genérico (o null). */
  takeTap() { return this.taps.shift() || null; }

  setUiButtons(list) { this.uiButtons = list; }
  setNavButtons(list) { this.navButtons = list; }
}
