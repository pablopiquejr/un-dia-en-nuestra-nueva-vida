// Emoticonos que aparecen en burbujitas sobre las cabezas (GDD 4.1).
import { makeCanvas, paint, R, P } from './pixels.js';
import { PAL } from './palette.js';

const ICONS = {
  heart: ['#e0475b', [
    '.xx.xx.',
    'xxxxxxx',
    'xxxxxxx',
    '.xxxxx.',
    '..xxx..',
    '...x...',
    '.......']],
  exclaim: ['#e8663d', [
    '...x...',
    '...x...',
    '...x...',
    '...x...',
    '.......',
    '...x...',
    '.......']],
  question: ['#4f7cc9', [
    '..xxx..',
    '.x...x.',
    '.....x.',
    '...xx..',
    '...x...',
    '.......',
    '...x...']],
  music: ['#9b59d0', [
    '...xxx.',
    '...x.x.',
    '...x...',
    '...x...',
    '.xxx...',
    'xxxx...',
    '.xx....']],
  zzz: ['#5d7fd1', [
    'xxxx...',
    '..x....',
    '.x.....',
    'xxxx...',
    '....xxx',
    '.....x.',
    '....xxx']],
  sweat: ['#5fb6e6', [
    '...x...',
    '..xx...',
    '.xxxx..',
    '.xxxx..',
    '..xx...',
    '.......',
    '.......']],
  anger: ['#e0475b', [
    '.x...x.',
    'xx...xx',
    '.......',
    '.......',
    'xx...xx',
    '.x...x.',
    '.......']],
  idea: ['#f2c14e', [
    '..xxx..',
    '.xxxxx.',
    '.xxxxx.',
    '..xxx..',
    '..ooo..',
    '...o...',
    '.......']],
  dots: ['#4b3b4f', [
    '.......',
    '.......',
    '.......',
    'x..x..x',
    '.......',
    '.......',
    '.......']],
  star: ['#f2c14e', [
    '...x...',
    '..xxx..',
    'xxxxxxx',
    '.xxxxx.',
    '.xx.xx.',
    '.x...x.',
    '.......']],
  smoke: ['#8a8496', [
    '.xx....',
    'xxxx.x.',
    '.xx.xxx',
    '....xx.',
    '.xx....',
    'xxxx...',
    '.xx....']],
  sparkle: ['#f2c14e', [
    '...x...',
    '...x...',
    '..xxx..',
    'xxxxxxx',
    '..xxx..',
    '...x...',
    '...x...']],
};

const cache = new Map();

/** Devuelve la burbuja (11×11) con el icono. */
export function emoteSprite(type) {
  if (cache.has(type)) return cache.get(type);
  const [c, g] = makeCanvas(11, 11);
  // globo blanco con contorno y piquito
  R(g, 1, 0, 9, 9, PAL.ink);
  R(g, 0, 1, 11, 7, PAL.ink);
  R(g, 1, 1, 9, 7, '#ffffff');
  R(g, 2, 0, 7, 1, PAL.ink);
  R(g, 4, 9, 3, 1, PAL.ink);
  R(g, 5, 10, 1, 1, PAL.ink);
  P(g, 5, 9, '#ffffff');
  const icon = ICONS[type] || ICONS.question;
  // el icono es de 7×7; lo centramos en 9×7
  const [color, rows] = icon;
  paint(g, rows.map((r) => r), { x: color, o: PAL.metalDark }, 2, 1);
  cache.set(type, c);
  return c;
}

export const EMOTE_TYPES = Object.keys(ICONS);
