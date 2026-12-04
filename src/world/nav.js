// Navegación A* sobre una rejilla de 4 px para que Pablo y Kibu se muevan solos
// por el mapa sin atravesar muebles ni paredes.
export class NavGrid {
  constructor(world, cell = 4) {
    this.world = world;
    this.cell = cell;
    this.dirty = true;
  }

  build() {
    const w = this.world, c = this.cell;
    this.cols = Math.ceil(w.w / c);
    this.rows = Math.ceil(w.h / c);
    this.walk = new Uint8Array(this.cols * this.rows);
    const hb = { x: 0, y: 0, w: 10, h: 4 };
    for (let j = 0; j < this.rows; j++) {
      for (let i = 0; i < this.cols; i++) {
        hb.x = i * c + c / 2 - 5;
        hb.y = j * c + c / 2 - 4;
        this.walk[j * this.cols + i] = w.blocked(hb) ? 0 : 1;
      }
    }
    this.dirty = false;
  }

  ok(i, j) { return i >= 0 && j >= 0 && i < this.cols && j < this.rows && this.walk[j * this.cols + i] === 1; }

  cellOf(x, y) {
    return [Math.max(0, Math.min(this.cols - 1, Math.floor(x / this.cell))), Math.max(0, Math.min(this.rows - 1, Math.floor(y / this.cell)))];
  }
  center(i, j) { return { x: i * this.cell + this.cell / 2, y: j * this.cell + this.cell / 2 }; }

  nearest(i, j) {
    if (this.ok(i, j)) return [i, j];
    for (let r = 1; r < 16; r++) {
      for (let dj = -r; dj <= r; dj++) {
        for (let di = -r; di <= r; di++) {
          if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
          if (this.ok(i + di, j + dj)) return [i + di, j + dj];
        }
      }
    }
    return null;
  }

  /** ¿Se puede ir en línea recta? (muestreo sobre la rejilla) */
  clear(x0, y0, x1, y1) {
    const d = Math.hypot(x1 - x0, y1 - y0);
    const n = Math.max(1, Math.ceil(d / 2));
    for (let k = 0; k <= n; k++) {
      const x = x0 + ((x1 - x0) * k) / n, y = y0 + ((y1 - y0) * k) / n;
      const [i, j] = this.cellOf(x, y);
      if (!this.ok(i, j)) return false;
    }
    return true;
  }

  /** Devuelve una lista de puntos {x,y} desde (x0,y0) hasta (x1,y1), o null. */
  findPath(x0, y0, x1, y1) {
    if (this.dirty) this.build();
    const s = this.nearest(...this.cellOf(x0, y0));
    const g = this.nearest(...this.cellOf(x1, y1));
    if (!s || !g) return null;
    const cols = this.cols, N = cols * this.rows;
    const start = s[1] * cols + s[0], goal = g[1] * cols + g[0];
    const gScore = new Float32Array(N).fill(Infinity);
    const came = new Int32Array(N).fill(-1);
    const closed = new Uint8Array(N);
    const heap = [];
    const push = (node, f) => {
      heap.push([f, node]);
      let i = heap.length - 1;
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (heap[p][0] <= heap[i][0]) break;
        [heap[p], heap[i]] = [heap[i], heap[p]];
        i = p;
      }
    };
    const pop = () => {
      const top = heap[0];
      const last = heap.pop();
      if (heap.length) {
        heap[0] = last;
        let i = 0;
        for (;;) {
          const l = i * 2 + 1, r = l + 1;
          let m = i;
          if (l < heap.length && heap[l][0] < heap[m][0]) m = l;
          if (r < heap.length && heap[r][0] < heap[m][0]) m = r;
          if (m === i) break;
          [heap[m], heap[i]] = [heap[i], heap[m]];
          i = m;
        }
      }
      return top[1];
    };
    const h = (n) => {
      const dx = Math.abs((n % cols) - g[0]), dy = Math.abs(Math.floor(n / cols) - g[1]);
      return Math.max(dx, dy) + 0.414 * Math.min(dx, dy);
    };
    gScore[start] = 0;
    push(start, h(start));
    const dirs = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
    let found = false;
    while (heap.length) {
      const cur = pop();
      if (cur === goal) { found = true; break; }
      if (closed[cur]) continue;
      closed[cur] = 1;
      const ci = cur % cols, cj = Math.floor(cur / cols);
      for (const [di, dj, cost] of dirs) {
        const ni = ci + di, nj = cj + dj;
        if (!this.ok(ni, nj)) continue;
        if (di && dj && (!this.ok(ci + di, cj) || !this.ok(ci, cj + dj))) continue; // sin cortar esquinas
        const n = nj * cols + ni;
        const t = gScore[cur] + cost;
        if (t < gScore[n]) { gScore[n] = t; came[n] = cur; push(n, t + h(n)); }
      }
    }
    if (!found) return null;
    const cells = [];
    for (let n = goal; n !== -1; n = came[n]) cells.push(n);
    cells.reverse();
    const pts = cells.map((n) => this.center(n % cols, Math.floor(n / cols)));
    if (this.ok(...this.cellOf(x1, y1))) pts[pts.length - 1] = { x: x1, y: y1 };
    // suavizado: nos quedamos con los puntos imprescindibles
    const out = [];
    let ax = x0, ay = y0, k = 0;
    while (k < pts.length) {
      let far = k;
      for (let m = pts.length - 1; m > k; m--) {
        if (this.clear(ax, ay, pts[m].x, pts[m].y)) { far = m; break; }
      }
      out.push(pts[far]);
      ax = pts[far].x; ay = pts[far].y;
      k = far + 1;
    }
    return out;
  }
}
