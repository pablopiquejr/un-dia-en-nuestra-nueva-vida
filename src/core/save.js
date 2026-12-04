// Persistencia local (localStorage). Sin servidores: todo vive en el dispositivo.
import { CONFIG } from '../config.js';

function storage() {
  try {
    const s = window.localStorage;
    const k = '__undia_test__';
    s.setItem(k, '1'); s.removeItem(k);
    return s;
  } catch (_) {
    return null; // modo privado muy estricto: el juego funciona, pero sin guardar
  }
}
const store = storage();

export function defaultSettings() {
  return { muted: false, volume: 0.8, showHitboxes: false };
}

export const Save = {
  available: !!store,

  load() {
    if (!store) return null;
    try {
      const raw = store.getItem(CONFIG.SAVE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data || data.version !== CONFIG.SAVE_VERSION) return null;
      return data;
    } catch (_) {
      return null;
    }
  },

  write(data) {
    if (!store) return false;
    try {
      store.setItem(CONFIG.SAVE_KEY, JSON.stringify({ ...data, version: CONFIG.SAVE_VERSION, savedAt: Date.now() }));
      return true;
    } catch (_) {
      return false;
    }
  },

  clear() {
    if (!store) return;
    try { store.removeItem(CONFIG.SAVE_KEY); } catch (_) { /* noop */ }
  },

  hasGame() {
    const d = this.load();
    return !!(d && d.game && d.game.chapter);
  },

  // Ajustes (sonido…) separados de la partida para que "Borrar partida" no los toque.
  loadSettings() {
    if (!store) return defaultSettings();
    try {
      return { ...defaultSettings(), ...(JSON.parse(store.getItem(CONFIG.SAVE_KEY + '.settings')) || {}) };
    } catch (_) {
      return defaultSettings();
    }
  },
  writeSettings(s) {
    if (!store) return;
    try { store.setItem(CONFIG.SAVE_KEY + '.settings', JSON.stringify(s)); } catch (_) { /* noop */ }
  },
};
