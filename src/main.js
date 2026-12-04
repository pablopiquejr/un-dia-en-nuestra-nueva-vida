// Punto de entrada. Un Día en Nuestra Nueva Vida — regalo de Navidad.
import { CONFIG } from './config.js';
import { Screen } from './core/screen.js';
import { Input } from './core/input.js';
import { startLoop } from './core/loop.js';
import { parseTime } from './core/util.js';
import { Save } from './core/save.js';
import { Game } from './game.js';
import './ui/install.js';   // escucha «beforeinstallprompt» desde el arranque (Android)
import { TitleScene } from './scenes/title.js';
import { PlayScene } from './scenes/play.js';
import { LetterScene } from './scenes/letter.js';
import { EndingScene } from './scenes/ending.js';

const canvas = document.getElementById('screen');
const boot = document.getElementById('boot');

function start() {
  const screen = new Screen(canvas);
  const input = new Input(screen);
  const game = new Game(screen, input);
  game.register('title', new TitleScene(game));
  game.register('play', new PlayScene(game));
  game.register('letter', new LetterScene(game));
  game.register('ending', new EndingScene(game));

  // Atajos por URL (útiles para probar desde Windows): ?escena=prologo|manana|epilogo|carta|continuar  ?hora=19:30
  const scene = CONFIG.START_SCENE;
  const hour = parseTime(CONFIG.START_TIME);
  if (scene === 'prologo') game.go('play', 'prologo');
  else if (scene === 'manana') game.go('play', 'manana');
  else if (scene === 'epilogo') game.go('play', 'epilogo');
  else if (scene === 'carta') game.go('letter');
  else if (scene === 'fin') game.go('ending');
  else if (scene === 'infinito') game.go('play', 'infinito');
  else if (scene === 'continuar') game.go('play', 'continuar', Save.load());
  else if (hour != null) game.go('play', 'hora', hour);
  else game.go('title');

  if (boot) boot.remove();
  window.__game = game; // acceso desde la consola del navegador para depurar
  startLoop((dt) => game.update(dt), () => game.render());
  canvas.focus();
}

try {
  start();
} catch (err) {
  console.error(err);
  if (boot) boot.textContent = 'No se ha podido iniciar el juego: ' + err.message;
}

// PWA: solo en HTTPS (Vercel/GitHub Pages). En local no se registra para no
// quedarnos con versiones antiguas en caché mientras desarrollamos.
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  // Busca versiones nuevas al abrir y al volver a la app; cuando hay una, recarga
  // una sola vez para usarla (así los cambios publicados llegan al momento).
  const hadController = !!navigator.serviceWorker.controller;
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloaded) return;
    reloaded = true;
    try { window.__game && window.__game.scene && window.__game.scene.save && window.__game.scene.save(true); } catch (_) { /* noop */ }
    location.reload();
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((reg) => {
      reg.update().catch(() => {});
      document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
    }).catch(() => {});
  });
}
