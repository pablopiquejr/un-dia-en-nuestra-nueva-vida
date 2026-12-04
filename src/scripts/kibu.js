// Kibu, la mascota sorpresa (GDD 1.3): aparición a mediodía y las interacciones
// directas (acariciarle, jugar a la pelota y darle una chuche).
import { KIBU_HIDE } from '../ai/kibu.js';
import { choice } from '../core/util.js';

const KITCHEN_SPOT = { x: 182, y: 300 };

/** El olor de la comida despierta a Kibu, que sale de debajo de la cama y corre a la cocina. */
export async function revealKibu(S) {
  const k = S.kibu;
  S.sfx('bark');
  await S.wait(0.3);
  S.helen.showEmote('exclaim', 1.2);
  S.pablo.showEmote('question', 1.2);
  await S.say('narrador', '«¡Guau!» ...Se ha oído un ladrido. ¿Desde el dormitorio?');
  // la cámara va a la cama: algo se mueve debajo
  await S.pan(132, 476, 0.9);
  k.visible = true;
  k.resetPose();
  k.place(KIBU_HIDE.x, KIBU_HIDE.y, 'right');
  await S.wait(0.5);
  S.sfx('bark');
  k.say('¡Guau!', 1.0);
  await S.walk(k, [[160, 492]], 34);
  k.dir = 'up';
  k.showEmote('heart', 1.2);
  await S.wait(0.5);
  // corre entusiasmado hacia la cocina
  S.camera.follow(k);
  const path = S.world.nav.findPath(k.x, k.y, KITCHEN_SPOT.x, KITCHEN_SPOT.y);
  if (path) await S.walk(k, path, 120);
  else k.place(KITCHEN_SPOT.x, KITCHEN_SPOT.y);
  S.camera.follow(S.helen);
  k.faceTowards(S.helen.x, S.helen.y);
  k.setPose('celebrate');
  S.sfx('bark');
  k.say('¡Guau, guau!', 1.4);
  await S.wait(0.8);
  k.setPose('sit', k.dir);
  S.particles.hearts(k.x, k.y - 16, 4);
  S.helen.showEmote('heart', 1.8);
  await S.say('helen', '¡¿Y este perrito?! ¡Es un Shiba Inu!');
  await S.say('pablo', 'Se llama Kibu. Bueno... todavía no existe. Es el Shiba que tendremos algún día. Por lo visto ha olido el arroz con frijoles.');
  const c = await S.choose('helen', '', ['¡Es precioso! Ven aquí, Kibu ♥', '¿Desde cuándo vivía debajo de la cama?', '¿Le damos arroz con frijoles?']);
  if (c === 0) {
    S.helen.setPose('interact');
    k.setPose('celebrate');
    S.sfx('yip');
    S.particles.hearts(k.x, k.y - 16, 5);
    await S.say('helen', '¿Quién es el perrito más bonito del mundo? ¡Tú!');
    S.helen.setPose(null);
  } else if (c === 1) {
    await S.say('pablo', 'Desde esta mañana. Dormía como un tronco... como tú cuando me echas de la cama.');
  } else {
    S.pablo.showEmote('sweat', 1.4);
    await S.say('pablo', '¡Ni hablar! Un poquito de pollo sin sal y su pienso. El arroz con frijoles es solo tuyo, vieja corneta.');
  }
  k.setPose('sit', k.dir);
  S.sfx('bark');
  k.say('¡Guau!', 1.2);
  await S.say('narrador', 'Kibu se une a la familia: a partir de ahora os acompañará por el piso y por la urbanización.');
  S.kibuBrain.reveal();
  S.flag('kibu', true);
  S.toast('¡Kibu se une a vosotros!', 'heart');
  if (S.input.coop === 'kibu') S.later(2.6, () => S.toast('Jugador 2: ya puedes mover a Kibu (flechas/IJKL · Enter ladra · Tab)', 'heart'));
}

/** Interacción directa con Kibu: acariciar, jugar y chuches. */
export async function kibuInteract(S) {
  const k = S.kibu, B = S.kibuBrain;
  S.helen.faceTowards(k.x, k.y);
  k.faceTowards(S.helen.x, S.helen.y);
  if (k.pose === 'lie' || k.pose === 'sleepy') { k.resetPose(); }
  const c = await S.choose('helen', '¡Kibu! ♥', ['Acariciarle', 'Jugar a la pelota', 'Darle una chuche', 'Nada']);
  if (c === 0) {
    S.helen.setPose('interact');
    k.setPose('celebrate');
    S.sfx('yip');
    S.particles.hearts(k.x, k.y - 16, 4);
    k.say(choice(['¡Guau! ♥', '¡Wuf, wuf!']), 1.2);
    await S.wait(0.9);
    S.helen.setPose(null);
    k.setPose(null);
    await S.say('helen', choice(['¿Quién es el perrito más bonito del mundo? ¡Tú!', 'Qué orejitas, qué colita... ¡te comería!', 'Mi Shiba precioso ♥']));
    if (Math.random() < 0.5) await S.say('pablo', choice(['A mí no me haces esas carantoñas.', 'Kibu, déjame algo de cariño para mí, ¿eh?']));
  } else if (c === 1) {
    S.helen.setPose('interact');
    S.later(0.3, () => { if (S.helen.pose === 'interact') S.helen.setPose(null); });
    B.throwBall(S.helen, S.helen.dir);
    k.say('¡Guau!', 0.8);
    S.sfx('bark');
    if (S.input.coop === 'kibu' && !B.auto) S.toast('Jugador 2: ¡trae la pelota a Helen!', 'heart');
  } else if (c === 2) {
    if (B.treatCool > 0) {
      k.setPose('sit', k.dir);
      await S.say('helen', 'Ya te has comido una hace nada... ¡no me pongas esa carita!');
      S.sfx('yip');
      await S.say('pablo', 'Esa carita es la tuya cuando tienes hambre, cosita.');
      k.setPose(null);
      return;
    }
    B.treatCool = 45;
    await S.say('helen', 'Kibu... ¡sentado!');
    k.setPose('sit', k.dir);
    await S.wait(0.6);
    S.sfx('yip');
    S.particles.hearts(k.x, k.y - 16, 3);
    k.say('¡Guau! ♥', 1.2);
    await S.say('helen', '¡Muy bien! Toma tu chuche.');
    k.setPose('celebrate');
    await S.wait(0.8);
    k.setPose(null);
  }
}
