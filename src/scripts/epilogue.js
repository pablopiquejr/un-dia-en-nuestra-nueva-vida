// Fase 3 · Epílogo y cierre (GDD 2.1 y 5.1). La Carta Final se lee en la cena,
// en la azotea o, si se van directos a la cama, en el dormitorio. Después de leerla:
// a la cama, Helen vuelve a arrinconar a Pablo, se cae... «Cómo no.» y fundido a negro.
import { SPOTS } from '../world/layout.js';
import { pabloFallsOffBed } from './day.js';

function toBed(S) {
  S.ensureMap('piso');
  S.setupDay(false);
  if (S.clock.minutes < 22 * 60 + 30) S.setTime(22 * 60 + 30, true);
  for (const ch of [S.helen, S.pablo]) { ch.stopWalk(); ch.resetPose(); ch.setSwimsuit(false); ch.inWater = false; ch.floatie = false; }
  S.swim = null;
  S.layInBed(S.helen, SPOTS.bedHelen);
  S.layInBed(S.pablo, SPOTS.bedPablo);
  if (S.kibuBrain.revealed) {
    S.kibu.stopWalk();
    S.kibu.resetPose();
    S.kibu.place(126, 452, 'down');
    S.kibu.setPose('lie');
  }
  S.camera.snapTo(SPOTS.bedCamera.x, SPOTS.bedCamera.y, S.screen);
}

/** A la cama sin haber leído la carta: Pablo la da en el dormitorio. */
export async function runEpilogue(S, fromBed = false) {
  S.control = false;
  S.follow = false;
  S.objective('');
  if (fromBed) await S.fadeOut(0.7);
  else S.game.setFade(1);
  if (S.flag('cartaLeida')) return runFinale(S, 'cama', true);
  toBed(S);
  await S.fadeIn(0.9);
  if (!fromBed) await S.title('Fase 3 · Epílogo', '22:30 — Buenas noches', 2.2);
  await S.wait(0.4);
  await S.say('pablo', 'Qué día más bonito, cosita.');
  await S.say('helen', 'El mejor. Aunque mañana quiero arroz con frijoles para desayunar.');
  S.pablo.showEmote('sweat', 1.4);
  await S.say('pablo', 'Lo sabía... Oye, antes de dormir... tengo algo para ti.');
  S.particles.hearts(S.pablo.x, S.pablo.y - 26, 5);
  S.sfx('heart');
  await S.wait(1.0);
  await S.fadeOut(1.3);
  S.flag('cartaLeida', true);
  S.save(true);
  S.game.go('letter', 'cama');
}

/** Después de la carta: a dormir, Pablo se cae otra vez... «Cómo no.» Fundido a negro y fin. */
export async function runFinale(S, from = 'cama', alreadyDark = false) {
  S.control = false;
  S.follow = false;
  S.objective('');
  if (!alreadyDark) S.game.setFade(1);
  toBed(S);
  if (from === 'azotea') await S.title('Tras la carta...', 'bajan de la azotea y se van a dormir', 2.2);
  else if (from === 'cena') await S.title('Tras la carta...', 'recogen la mesa y se van a dormir', 2.2);
  await S.fadeIn(1.0);
  const lines = {
    azotea: 'La azotea, las vistas, la carta... No me voy a olvidar nunca de esta noche.',
    cena: 'La mejor cena de mi vida. Y la mejor carta.',
    cama: 'Te quiero muchísimo, friki.',
  };
  await S.say('helen', lines[from] || lines.cama);
  S.pablo.showEmote('heart', 1.4);
  await S.say('pablo', 'Y yo a ti, cosita. Buenas noches.');
  S.helen.showEmote('zzz', 2.2);
  S.sfx('snore');
  if (S.kibuBrain.revealed) S.kibu.showEmote('zzz', 2);
  await S.wait(1.4);
  await pabloFallsOffBed(S);
  if (S.kibuBrain.revealed) { S.kibu.setPose('lieAwake'); S.sfx('yip'); S.kibu.say('¿Wuf?', 1.2); }
  await S.wait(0.9);
  S.pablo.showEmote('dots', 1.6);
  await S.say('pablo', 'Cómo no.');
  await S.wait(0.6);
  await S.fadeOut(2.4);
  S.flag('finJuego', true);
  S.game.unlockInfinite();
  S.save(true);
  S.game.go('ending');
}
