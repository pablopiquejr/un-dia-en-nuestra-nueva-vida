// Service worker: red primero (siempre la última versión si hay conexión) y,
// saltándose la caché HTTP de GitHub Pages (10 min) para que los cambios lleguen ya;
// si no hay red, lo guardado en caché (se puede jugar sin conexión).
// Sube VERSION al publicar cambios grandes.
const VERSION = 'undia-v17';

const SHELL = [
  './', './index.html', './manifest.webmanifest', './icons/apple-touch-icon.png', './icons/favicon.png',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './src/ai/kibu.js',
  './src/ai/pablo.js', './src/art/areas.js', './src/art/characters.js', './src/art/emotes.js',
  './src/art/furniture.js', './src/art/house.js', './src/art/kibu.js', './src/art/palette.js',
  './src/art/pixels.js', './src/art/xmas.js', './src/config.js', './src/core/audio.js', './src/core/font.js',
  './src/core/input.js', './src/core/loop.js', './src/core/music.js', './src/core/qr.js',
  './src/core/save.js', './src/core/screen.js', './src/core/util.js', './src/data/interactions.js',
  './src/data/tracks.js', './src/entities/character.js', './src/game.js', './src/main.js',
  './src/minigames/arcade.js', './src/minigames/base.js', './src/minigames/cine.js',
  './src/minigames/cocina.js', './src/minigames/coworking.js', './src/minigames/gimnasio.js',
  './src/minigames/index.js', './src/minigames/padel.js', './src/minigames/piscina.js',
  './src/minigames/sol.js', './src/scenes/ending.js', './src/scenes/letter.js', './src/scenes/play.js',
  './src/scenes/title.js', './src/scripts/areas.js', './src/scripts/day.js', './src/scripts/epilogue.js',
  './src/scripts/kibu.js', './src/scripts/prologue.js', './src/scripts/talk.js', './src/systems/clock.js',
  './src/systems/dialogue.js', './src/systems/director.js', './src/systems/lighting.js',
  './src/systems/particles.js', './src/ui/hud.js', './src/ui/icons.js', './src/ui/install.js',
  './src/ui/menu.js', './src/ui/screens.js', './src/ui/settings.js', './src/ui/share.js',
  './src/ui/touch.js', './src/world/camera.js', './src/world/layout.js', './src/world/maps.js',
  './src/world/nav.js', './src/world/objects.js', './src/world/world.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => Promise.all(SHELL.map((url) => cache.add(new Request(url, { cache: 'reload' })).catch(() => null))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(req, { cache: 'no-cache' })   // revalida siempre con el servidor (ETag → 304 rápido)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(VERSION).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match('./index.html'))),
  );
});
