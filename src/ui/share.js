// Pantalla «Compartir»: QR con el enlace del juego (GDD 1.4) para abrirlo al
// instante en el iPhone de Helen, y botón para copiar el enlace.
import { Font } from '../core/font.js';
import { Audio } from '../core/audio.js';
import { makeQR, drawQR } from '../core/qr.js';
import { PAL } from '../art/palette.js';
import { panel } from '../systems/dialogue.js';

export function gameUrl() {
  return location.origin + location.pathname.replace(/index\.html$/, '');
}

export class ShareOverlay {
  constructor(screen, input) {
    this.screen = screen;
    this.input = input;
    this.t = 0;
    this.closed = false;
    this.url = gameUrl();
    this.local = /^(localhost|127\.|192\.168\.|10\.|172\.)/.test(location.hostname);
    try { this.qr = makeQR(this.url); } catch (_) { this.qr = null; }
    this.copied = 0;
    this.done = new Promise((r) => { this.resolve = r; });
    this.buttons = [];
  }

  close() { if (!this.closed) { this.closed = true; this.resolve(); } }
  uiButtons() { return this.buttons; }

  copy() {
    const ok = () => { this.copied = 2; Audio.sfx('confirm'); };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(this.url).then(ok, () => {});
      else ok();
    } catch (_) { /* noop */ }
  }

  update(dt) {
    this.t += dt;
    this.copied = Math.max(0, this.copied - dt);
    if (this.t < 0.3) return;
    const p1 = this.input.p1;
    if (this.input.takeUi('share_copy') || p1.take('debug')) { this.copy(); return; }
    if (this.input.takeUi('share_close') || p1.take('a') || p1.take('b') || p1.take('start') || this.input.takeTap()) { Audio.sfx('cancel'); this.close(); }
  }

  render(ctx) {
    const s = this.screen;
    ctx.fillStyle = 'rgba(12,9,18,0.86)';
    ctx.fillRect(0, 0, s.w, s.h);
    const w = Math.min(s.w - 12, 280);
    const avail = s.h - s.safe.top - s.safe.bottom - 12;
    const urlLines = Font.wrap(this.url, w - 20);
    const note = this.local
      ? 'Versión local: en el iPhone funciona con la misma wifi. Publica el juego (ver README) para que el QR funcione en cualquier sitio.'
      : 'Escanéalo con la cámara del iPhone. Después: Compartir → «Añadir a pantalla de inicio» para jugar a pantalla completa.';
    const noteLines = Font.wrap(note, w - 20);
    const textH = 18 + urlLines.length * Font.LINE + noteLines.length * Font.LINE + 38;
    const qrMax = Math.max(60, Math.min(w - 40, avail - textH));
    const n = this.qr ? this.qr.size + 8 : 1;
    const scale = Math.max(1, Math.floor(qrMax / n));
    const qrSize = n * scale;
    const h = Math.min(avail, textH + qrSize + 6);
    const x = Math.round((s.w - w) / 2), y = Math.max(s.safe.top + 6, Math.round((s.h - h) / 2));
    panel(ctx, x, y, w, h);
    Font.draw(ctx, 'Comparte el juego', x + w / 2, y + 6, PAL.gold, { align: 'center' });
    let cy = y + 20;
    if (this.qr) drawQR(ctx, this.qr, Math.round(x + (w - qrSize) / 2), cy, scale);
    else Font.draw(ctx, '(enlace demasiado largo para el QR)', x + w / 2, cy + 20, '#f7a8c4', { align: 'center' });
    cy += qrSize + 4;
    urlLines.forEach((l) => { Font.draw(ctx, l, x + w / 2, cy, '#fff3c8', { align: 'center' }); cy += Font.LINE; });
    cy += 2;
    noteLines.forEach((l) => { Font.draw(ctx, l, x + 10, cy, '#a596b5'); cy += Font.LINE; });
    // botones
    const bh = this.input.touchMode ? 18 : 14;
    const bw = Math.floor((w - 30) / 2), by = y + h - bh - 5;
    this.buttons = [
      { id: 'share_copy', x: x + 10, y: by, w: bw, h: bh },
      { id: 'share_close', x: x + 20 + bw, y: by, w: bw, h: bh },
    ];
    panel(ctx, x + 10, by, bw, bh, true);
    panel(ctx, x + 20 + bw, by, bw, bh, true);
    const ly = by + Math.floor((bh - 10) / 2);
    Font.draw(ctx, this.copied > 0 ? '¡Copiado!' : 'Copiar enlace', x + 10 + bw / 2, ly, this.copied > 0 ? PAL.gold : '#e3d5c2', { align: 'center' });
    Font.draw(ctx, 'Cerrar', x + 20 + bw + bw / 2, ly, '#e3d5c2', { align: 'center' });
  }
}
