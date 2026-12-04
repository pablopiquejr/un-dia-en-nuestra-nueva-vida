// Fase 3 · Epílogo y cierre: a la cama, el arrinconamiento nocturno de rigor
// y la Carta Final de Navidad (GDD 2.1 y 5.1). Kibu duerme en la alfombra.
import { SPOTS } from '../world/layout.js';
import { pabloFallsOffBed } from './day.js';

export async function runEpilogue(S, fromBed = false) {
  S.control = false;
  S.follow = false;
  S.objective('');
  if (fromBed) await S.fadeOut(0.7);
  else S.game.setFade(1);
  S.ensureMap('piso');
  S.setupDay(false);
  if (S.clock.minutes < 22 * 60 + 30) S.setTime(22 * 60 + 30, true);
  S.layInBed(S.helen, SPOTS.bedHelen);
  S.layInBed(S.pablo, SPOTS.bedPablo);
  const kibu = S.kibuBrain.revealed;
  if (kibu) {
    S.kibu.stopWalk();
    S.kibu.resetPose();
    S.kibu.place(126, 452, 'down');
    S.kibu.setPose('lie');
  }
  S.camera.snapTo(SPOTS.bedCamera.x, SPOTS.bedCamera.y, S.screen);
  await S.fadeIn(0.9);
  if (!fromBed) await S.title('Fase 3 · Epílogo', '22:30 — Buenas noches', 2.2);
  await S.wait(0.4);
  await S.say('pablo', 'Qué día más bonito, cosita.');
  await S.say('helen', 'El mejor. Aunque mañana quiero arroz con frijoles para desayunar.');
  S.pablo.showEmote('sweat', 1.4);
  await S.say('pablo', 'Cómo no...');
  if (kibu) { S.kibu.showEmote('zzz', 2); await S.wait(0.6); }
  S.helen.showEmote('zzz', 2.4);
  S.sfx('snore');
  await S.wait(1.3);

  // Arrinconamiento nocturno (versión de noche)
  await pabloFallsOffBed(S);
  if (kibu) {
    S.kibu.setPose('lieAwake');
    S.sfx('yip');
    S.kibu.say('¿Wuf?', 1.2);
    await S.wait(0.8);
    S.kibu.setPose('lie');
  }

  await S.say('pablo', 'Vale. Ya que estoy despierto... y en el suelo... tengo algo para ti.');
  S.particles.hearts(S.pablo.x, S.pablo.y - 26, 5);
  S.sfx('heart');
  await S.wait(1.0);
  await S.fadeOut(1.3);
  S.game.go('letter');
}
