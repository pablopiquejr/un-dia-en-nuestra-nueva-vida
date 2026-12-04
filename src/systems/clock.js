// Reloj del juego: no avanza en tiempo real, sino por bloques discretos asociados
// a cada acción o minijuego (GDD 2.2). Rango jugable 09:00 – 23:00.
import { Emitter, formatTime } from '../core/util.js';

export const DAY_START = 9 * 60;
export const DAY_END = 23 * 60;

export const SLOTS = [
  { id: 'manana', name: 'Mañana', from: 0, to: 12 * 60 },
  { id: 'mediodia', name: 'Mediodía', from: 12 * 60, to: 15 * 60 + 30 },
  { id: 'tarde', name: 'Tarde', from: 15 * 60 + 30, to: 19 * 60 },
  { id: 'atardecer', name: 'Atardecer', from: 19 * 60, to: 21 * 60 },
  { id: 'noche', name: 'Noche', from: 21 * 60, to: 24 * 60 },
];

export function slotAt(min) {
  for (const s of SLOTS) if (min >= s.from && min < s.to) return s;
  return SLOTS[SLOTS.length - 1];
}

/** Fase de la jornada según el GDD 2.1. */
export function phaseAt(min) {
  if (min < 10 * 60 + 30) return { n: 1, name: 'Apertura' };
  if (min < 20 * 60 + 30) return { n: 2, name: 'Libre albedrío' };
  return { n: 3, name: 'Epílogo y cierre' };
}

export class Clock extends Emitter {
  constructor() {
    super();
    this.minutes = DAY_START;
  }
  get slot() { return slotAt(this.minutes); }
  get phase() { return phaseAt(this.minutes); }
  get label() { return formatTime(this.minutes); }

  set(min) {
    const before = this.slot.id;
    this.minutes = Math.max(0, Math.min(DAY_END, Math.round(min)));
    this.emit('change', this.minutes);
    if (this.slot.id !== before) this.emit('slot', this.slot);
  }

  /** Avanza un bloque de tiempo y devuelve los minutos realmente avanzados. */
  advance(mins) {
    const from = this.minutes;
    this.set(this.minutes + mins);
    const delta = this.minutes - from;
    if (delta > 0) this.emit('advance', delta, from);
    return delta;
  }
}
