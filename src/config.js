// Constantes globales del juego.
const params = new URLSearchParams(location.search);

export const CONFIG = {
  // Resolución adaptativa: el lado corto de la pantalla muestra al menos
  // MIN_SHORT_SIDE píxeles de juego y se escala por un ENTERO (pixel perfect).
  MIN_SHORT_SIDE: 180,
  MAX_SCALE: 12,

  STEP: 1 / 60,               // paso fijo de simulación (60 Hz)

  WALK_SPEED: 64,             // px de juego por segundo
  RUN_SPEED: 100,

  INTERACT_RANGE: 16,         // GDD 4.2: indicador a menos de 16 px

  SAVE_KEY: 'undia.save.v1',
  SAVE_VERSION: 1,

  // ?debug abre las herramientas de depuración desde el principio.
  DEBUG: params.has('debug'),
  // ?escena=prologo|manana|epilogo|carta salta directamente a una escena.
  START_SCENE: params.get('escena'),
  // ?hora=19:30 fuerza la hora al entrar (útil para probar la iluminación).
  START_TIME: params.get('hora'),
  // ?escala=2 fuerza el factor de ampliación (p. ej. para ver el plano entero).
  FORCE_SCALE: Number(params.get('escala')) || 0,
};
