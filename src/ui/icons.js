// Iconos pixel art de la interfaz.
import { fromRows } from '../art/pixels.js';
import { PAL } from '../art/palette.js';

const DEFS = {
  sun: ['#f6c453', [
    '....x....',
    '.x.....x.',
    '...xxx...',
    '..xxxxx..',
    'x.xxxxx.x',
    '..xxxxx..',
    '...xxx...',
    '.x.....x.',
    '....x....']],
  sunset: ['#ff9a52', [
    '.........',
    '....x....',
    '.x.....x.',
    '...xxx...',
    '..xxxxx..',
    'xxxxxxxxx',
    '.........',
    '.xx.xx.xx',
    '.........']],
  moon: ['#f6f1d8', [
    '..xxx....',
    '.xxx.....',
    'xxx......',
    'xxx......',
    'xxx.....x',
    'xxx....x.',
    '.xxx.xxx.',
    '..xxxxx..',
    '.........']],
  key: ['#f6c453', [
    '.........',
    '.xxx.....',
    'x...x....',
    'x...xxxxx',
    'x...x.x.x',
    '.xxx.....',
    '.........',
    '.........',
    '.........']],
  earring: ['#f6c453', [
    '...x...',
    '..x.x..',
    '...x...',
    '..xxx..',
    '.x...x.',
    '.x...x.',
    '..xxx..']],
  soundOn: ['#fbf3e4', [
    '....x....',
    '...xx..x.',
    'xxxxx...x',
    'xxxxx.x.x',
    'xxxxx...x',
    '...xx..x.',
    '....x....']],
  soundOff: ['#9b8fae', [
    '....x....',
    '...xx....',
    'xxxxx.x.x',
    'xxxxx..x.',
    'xxxxx.x.x',
    '...xx....',
    '....x....']],
  menu: ['#fbf3e4', [
    'xxxxxxxx',
    '........',
    'xxxxxxxx',
    '........',
    'xxxxxxxx']],
  star: ['#f6c453', [
    '...x...',
    '..xxx..',
    'xxxxxxx',
    '.xxxxx.',
    '.xx.xx.',
    '.x...x.']],
  heart: ['#e0475b', [
    '.xx.xx.',
    'xxxxxxx',
    'xxxxxxx',
    '.xxxxx.',
    '..xxx..',
    '...x...']],
};

const cache = new Map();
export function icon(name) {
  if (cache.has(name)) return cache.get(name);
  const [color, rows] = DEFS[name];
  const c = fromRows(rows, { x: color, o: PAL.ink });
  cache.set(name, c);
  return c;
}
