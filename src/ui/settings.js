// Páginas de Ajustes e Instalación compartidas por el título y el menú de pausa.
import { Audio } from '../core/audio.js';
import { Install } from './install.js';

const SIDE = { left: 'izquierda', right: 'derecha' };

export function settingsPage(game, menu, opts = {}) {
  const s = game.settings;
  const items = [
    { label: () => `Sonido: ${Audio.muted ? 'NO' : 'SÍ'}`, keep: true, action: () => game.toggleMute() },
    { label: () => `Música: ${s.music === false ? 'NO' : 'SÍ'}`, keep: true, action: () => game.toggleMusic() },
    { label: () => `Volumen: ${Math.round((s.volume || 0.8) * 100)} %`, keep: true, action: () => game.cycleVolume() },
    { label: () => `Joystick: a la ${SIDE[s.stickSide || 'left']}`, keep: true, action: () => game.toggleSide('stick') },
    { label: () => `Botón A: a la ${SIDE[s.aSide || 'right']}`, keep: true, action: () => game.toggleSide('a') },
  ];
  if (opts.coop) items.push({ label: opts.coop.label, keep: true, action: opts.coop.action });
  if (!Install.standalone()) items.push({ label: 'Instalar la app', keep: true, action: () => installApp(menu) });
  items.push({ label: 'Volver', back: true });
  menu.push({ title: 'Ajustes', items, footer: 'Se guardan en este dispositivo' });
}

/** Instala la app: diálogo del sistema (Android/Chrome) o instrucciones (iPhone). */
export function installApp(menu) {
  if (Install.standalone()) {
    menu.push({ title: 'Instalar la app', items: [line('¡Ya la estás usando como app!'), { label: 'Volver', back: true }] });
    return;
  }
  if (Install.canPrompt()) {
    Install.prompt().then((ok) => { if (ok === null) showSteps(menu); });
    return;
  }
  showSteps(menu);
}

function showSteps(menu) {
  const items = Install.isIOS()
    ? [line('En el iPhone (Safari):'), line('1. Toca Compartir (cuadrado con flecha)'), line('2. «Añadir a pantalla de inicio»'), line('3. Ábrela desde su icono: pantalla completa')]
    : Install.isAndroid()
      ? [line('En Android (Chrome):'), line('1. Toca el menú ⋮ de arriba a la derecha'), line('2. «Instalar aplicación» o'), line('   «Añadir a pantalla de inicio»')]
      : [line('En el ordenador (Chrome / Edge):'), line('pulsa el icono de instalar de la barra'), line('de direcciones, o menú → «Instalar»'), line('En iPhone: Compartir → «A pantalla de inicio»')];
  items.push({ label: 'Volver', back: true });
  menu.push({ title: 'Instalar la app', items, footer: 'Se juega sin conexión una vez instalada' });
}


function line(t) { return { label: t, keep: true, dim: true, action: () => {} }; }
