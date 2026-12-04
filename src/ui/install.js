// Instalar el juego como app (PWA) en iPhone, Android y ordenador.
let deferred = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; });
window.addEventListener('appinstalled', () => { deferred = null; });

export const Install = {
  standalone() {
    const mm = (q) => window.matchMedia && window.matchMedia(q).matches;
    return mm('(display-mode: standalone)') || mm('(display-mode: fullscreen)') || navigator.standalone === true;
  },
  canPrompt() { return !!deferred; },
  isIOS() { return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); },
  isAndroid() { return /android/i.test(navigator.userAgent); },
  async prompt() {
    if (!deferred) return false;
    const ev = deferred;
    try {
      await ev.prompt();
      deferred = null;
      const r = await ev.userChoice;
      return r && r.outcome === 'accepted';
    } catch (_) {
      return null;   // el navegador no lo ha permitido: se mostrarán las instrucciones
    }
  },
};
