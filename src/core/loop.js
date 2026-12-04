// Bucle de juego con paso fijo (60 Hz) e interpolación-free: la lógica siempre
// avanza en pasos idénticos y solo se dibuja cuando hubo al menos un paso.
import { CONFIG } from '../config.js';

export function startLoop(update, render) {
  const STEP = CONFIG.STEP;
  let acc = 0;
  let last = performance.now();

  function frame(now) {
    let dt = (now - last) / 1000;
    last = now;
    if (dt > 0.25) dt = 0.25;           // pestaña en segundo plano, etc.
    acc += dt;
    let steps = 0;
    while (acc >= STEP && steps < 5) {
      update(STEP);
      acc -= STEP;
      steps++;
    }
    if (steps >= 5) acc = 0;
    if (steps > 0) render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
