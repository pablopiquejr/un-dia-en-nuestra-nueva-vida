// Generador de códigos QR sin dependencias (modo byte, versiones 1-10,
// corrección de errores M por defecto). Sirve para compartir el enlace del
// juego con un QR (GDD 1.4) desde el propio juego o desde tools/qr.html.
//
// Implementa el estándar ISO/IEC 18004: Reed-Solomon sobre GF(256),
// patrones de función, colocación en zigzag y elección de la mejor máscara.

const ECC = {
  // [codewords de corrección por bloque, nº de bloques] para versiones 1..10
  L: { bits: 1, per: [7, 10, 15, 20, 26, 18, 20, 24, 30, 18], blocks: [1, 1, 1, 1, 1, 2, 2, 2, 2, 4] },
  M: { bits: 0, per: [10, 16, 26, 18, 24, 16, 18, 22, 22, 26], blocks: [1, 1, 1, 2, 2, 4, 4, 4, 5, 5] },
  Q: { bits: 3, per: [13, 22, 18, 26, 18, 24, 18, 22, 20, 24], blocks: [1, 1, 2, 2, 4, 4, 6, 6, 8, 8] },
  H: { bits: 2, per: [17, 28, 22, 16, 22, 28, 26, 26, 24, 28], blocks: [1, 1, 2, 4, 4, 4, 5, 6, 8, 8] },
};

function rawModules(ver) {
  let r = (16 * ver + 128) * ver + 64;
  if (ver >= 2) {
    const n = Math.floor(ver / 7) + 2;
    r -= (25 * n - 10) * n - 55;
    if (ver >= 7) r -= 36;
  }
  return r;
}

function dataCodewords(ver, ecl) {
  const e = ECC[ecl];
  return Math.floor(rawModules(ver) / 8) - e.per[ver - 1] * e.blocks[ver - 1];
}

// ---------------------------------------------------------------- Reed-Solomon
function gfMul(x, y) {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z & 0xff;
}

function rsDivisor(degree) {
  const res = new Array(degree).fill(0);
  res[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      res[j] = gfMul(res[j], root);
      if (j + 1 < degree) res[j] ^= res[j + 1];
    }
    root = gfMul(root, 0x02);
  }
  return res;
}

function rsRemainder(data, div) {
  const res = new Array(div.length).fill(0);
  for (const b of data) {
    const f = b ^ res.shift();
    res.push(0);
    for (let i = 0; i < div.length; i++) res[i] ^= gfMul(div[i], f);
  }
  return res;
}

// ---------------------------------------------------------------- matriz
function alignPositions(ver) {
  if (ver === 1) return [];
  const n = Math.floor(ver / 7) + 2;
  const step = Math.ceil((ver * 4 + 4) / (n * 2 - 2)) * 2;
  const res = [6];
  for (let pos = ver * 4 + 17 - 7; res.length < n; pos -= step) res.splice(1, 0, pos);
  return res;
}

function getBit(x, i) { return ((x >>> i) & 1) !== 0; }

class Matrix {
  constructor(ver) {
    this.ver = ver;
    this.size = ver * 4 + 17;
    this.mod = Array.from({ length: this.size }, () => new Array(this.size).fill(false));
    this.fn = Array.from({ length: this.size }, () => new Array(this.size).fill(false));
  }
  set(x, y, dark) { this.mod[y][x] = dark; this.fn[y][x] = true; }

  functionPatterns() {
    const s = this.size;
    for (let i = 0; i < s; i++) { this.set(6, i, i % 2 === 0); this.set(i, 6, i % 2 === 0); }
    this.finder(3, 3); this.finder(s - 4, 3); this.finder(3, s - 4);
    const al = alignPositions(this.ver);
    const n = al.length;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if ((i === 0 && j === 0) || (i === 0 && j === n - 1) || (i === n - 1 && j === 0)) continue;
        this.align(al[i], al[j]);
      }
    }
    this.format(ECC.M.bits, 0);
    this.version();
  }

  finder(x, y) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.max(Math.abs(dx), Math.abs(dy));
        const xx = x + dx, yy = y + dy;
        if (xx >= 0 && xx < this.size && yy >= 0 && yy < this.size) this.set(xx, yy, d !== 2 && d !== 4);
      }
    }
  }

  align(x, y) {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) this.set(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  }

  format(eclBits, mask) {
    const data = (eclBits << 3) | mask;
    let rem = data;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    const bits = ((data << 10) | rem) ^ 0x5412;
    const s = this.size;
    for (let i = 0; i <= 5; i++) this.set(8, i, getBit(bits, i));
    this.set(8, 7, getBit(bits, 6));
    this.set(8, 8, getBit(bits, 7));
    this.set(7, 8, getBit(bits, 8));
    for (let i = 9; i < 15; i++) this.set(14 - i, 8, getBit(bits, i));
    for (let i = 0; i < 8; i++) this.set(s - 1 - i, 8, getBit(bits, i));
    for (let i = 8; i < 15; i++) this.set(8, s - 15 + i, getBit(bits, i));
    this.set(8, s - 8, true);
  }

  version() {
    if (this.ver < 7) return;
    let rem = this.ver;
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    const bits = (this.ver << 12) | rem;
    for (let i = 0; i < 18; i++) {
      const c = getBit(bits, i);
      const a = this.size - 11 + (i % 3), b = Math.floor(i / 3);
      this.set(a, b, c);
      this.set(b, a, c);
    }
  }

  codewords(data) {
    const s = this.size;
    let i = 0;
    for (let right = s - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < s; vert++) {
        for (let j = 0; j < 2; j++) {
          const x = right - j;
          const upward = ((right + 1) & 2) === 0;
          const y = upward ? s - 1 - vert : vert;
          if (!this.fn[y][x] && i < data.length * 8) {
            this.mod[y][x] = getBit(data[i >>> 3], 7 - (i & 7));
            i++;
          }
        }
      }
    }
  }

  applyMask(mask) {
    const s = this.size;
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        let inv;
        switch (mask) {
          case 0: inv = (x + y) % 2 === 0; break;
          case 1: inv = y % 2 === 0; break;
          case 2: inv = x % 3 === 0; break;
          case 3: inv = (x + y) % 3 === 0; break;
          case 4: inv = (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; break;
          case 5: inv = ((x * y) % 2) + ((x * y) % 3) === 0; break;
          case 6: inv = (((x * y) % 2) + ((x * y) % 3)) % 2 === 0; break;
          default: inv = (((x + y) % 2) + ((x * y) % 3)) % 2 === 0; break;
        }
        if (!this.fn[y][x] && inv) this.mod[y][x] = !this.mod[y][x];
      }
    }
  }

  penalty() {
    const s = this.size, m = this.mod;
    let p = 0;
    // filas y columnas: tramos largos del mismo color y patrones tipo «buscador»
    const line = (get) => {
      let run = 1, score = 0;
      for (let i = 1; i < s; i++) {
        if (get(i) === get(i - 1)) { run++; if (run === 5) score += 3; else if (run > 5) score++; }
        else run = 1;
      }
      for (let i = 0; i + 10 < s; i++) {
        const pat = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0];
        let a = true, b = true;
        for (let k = 0; k < 11; k++) {
          const v = get(i + k) ? 1 : 0;
          if (v !== pat[k]) a = false;
          if (v !== pat[10 - k]) b = false;
        }
        if (a) score += 40;
        if (b) score += 40;
      }
      return score;
    };
    for (let y = 0; y < s; y++) p += line((i) => m[y][i]);
    for (let x = 0; x < s; x++) p += line((i) => m[i][x]);
    // bloques 2x2
    for (let y = 0; y < s - 1; y++) {
      for (let x = 0; x < s - 1; x++) {
        const c = m[y][x];
        if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) p += 3;
      }
    }
    // equilibrio de oscuros
    let dark = 0;
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) if (m[y][x]) dark++;
    const total = s * s;
    const k = Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1;
    p += Math.max(0, k) * 10;
    return p;
  }
}

/**
 * Codifica un texto (UTF-8) y devuelve { size, modules[y][x] (true = negro), version, mask }.
 * @param {string} text
 * @param {'L'|'M'|'Q'|'H'} ecl
 */
export function makeQR(text, ecl = 'M') {
  const bytes = Array.from(new TextEncoder().encode(text));
  let ver = 0;
  for (let v = 1; v <= 10; v++) {
    const cap = dataCodewords(v, ecl) * 8;
    const need = 4 + (v < 10 ? 8 : 16) + bytes.length * 8;
    if (need <= cap) { ver = v; break; }
  }
  if (!ver) throw new Error('Texto demasiado largo para el QR (máx. ~200 caracteres)');

  // flujo de bits: modo byte (0100) + longitud + datos + terminador + relleno
  const bits = [];
  const push = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  push(0b0100, 4);
  push(bytes.length, ver < 10 ? 8 : 16);
  for (const b of bytes) push(b, 8);
  const capBits = dataCodewords(ver, ecl) * 8;
  push(0, Math.min(4, capBits - bits.length));
  push(0, (8 - (bits.length % 8)) % 8);
  for (let pad = 0xec; bits.length < capBits; pad ^= 0xec ^ 0x11) push(pad, 8);
  const data = [];
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0;
    for (let k = 0; k < 8; k++) b = (b << 1) | bits[i + k];
    data.push(b);
  }

  // bloques + corrección de errores + entrelazado
  const e = ECC[ecl];
  const nBlocks = e.blocks[ver - 1], eccLen = e.per[ver - 1];
  const raw = Math.floor(rawModules(ver) / 8);
  const nShort = nBlocks - (raw % nBlocks);
  const shortLen = Math.floor(raw / nBlocks);
  const div = rsDivisor(eccLen);
  const blocks = [];
  for (let i = 0, k = 0; i < nBlocks; i++) {
    const dat = data.slice(k, k + shortLen - eccLen + (i < nShort ? 0 : 1));
    k += dat.length;
    const ecc = rsRemainder(dat, div);
    if (i < nShort) dat.push(0);
    blocks.push(dat.concat(ecc));
  }
  const all = [];
  for (let i = 0; i < blocks[0].length; i++) {
    blocks.forEach((blk, j) => { if (i !== shortLen - eccLen || j >= nShort) all.push(blk[i]); });
  }

  // matriz: probamos las 8 máscaras y nos quedamos con la de menor penalización
  let best = null;
  for (let mask = 0; mask < 8; mask++) {
    const M = new Matrix(ver);
    M.functionPatterns();
    M.codewords(all);
    M.applyMask(mask);
    M.format(e.bits, mask);
    const p = M.penalty();
    if (!best || p < best.p) best = { p, M, mask };
  }
  return { size: best.M.size, modules: best.M.mod, version: ver, mask: best.mask };
}

/** Dibuja el QR en un canvas 2D con su margen blanco (quiet zone de 4 módulos). */
export function drawQR(ctx, qr, x, y, scale, dark = '#1f1828', light = '#ffffff') {
  const q = 4;
  const n = qr.size + q * 2;
  ctx.fillStyle = light;
  ctx.fillRect(x, y, n * scale, n * scale);
  ctx.fillStyle = dark;
  for (let j = 0; j < qr.size; j++) {
    for (let i = 0; i < qr.size; i++) {
      if (qr.modules[j][i]) ctx.fillRect(x + (i + q) * scale, y + (j + q) * scale, scale, scale);
    }
  }
  return n * scale;
}
