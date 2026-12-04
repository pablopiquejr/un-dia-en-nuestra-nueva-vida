// Director de cinemáticas: ejecuta guiones async/await y permite cancelarlos
// de golpe (por ejemplo al usar los atajos de depuración).
export const CANCEL = Symbol('cancel');

export class Director {
  constructor() {
    this.pending = new Set();
    this.timers = [];
    this.running = 0;
  }

  get busy() { return this.running > 0; }

  /** Envuelve una promesa para que se rechace con CANCEL si se cancela todo. */
  guard(promise) {
    return new Promise((resolve, reject) => {
      const entry = { reject };
      this.pending.add(entry);
      promise.then(
        (v) => { if (this.pending.delete(entry)) resolve(v); },
        (e) => { if (this.pending.delete(entry)) reject(e); },
      );
    });
  }

  wait(sec) {
    return this.guard(new Promise((res) => this.timers.push({ t: sec, res })));
  }

  update(dt) {
    if (!this.timers.length) return;
    const done = [];
    for (const tm of this.timers) { tm.t -= dt; if (tm.t <= 0) done.push(tm); }
    if (done.length) {
      this.timers = this.timers.filter((t) => t.t > 0);
      for (const tm of done) tm.res();
    }
  }

  cancelAll() {
    const list = [...this.pending];
    this.pending.clear();
    this.timers = [];
    for (const e of list) e.reject(CANCEL);
  }

  async run(fn) {
    this.running++;
    try {
      await fn();
    } catch (e) {
      if (e !== CANCEL) console.error(e);
    } finally {
      this.running--;
    }
  }
}
