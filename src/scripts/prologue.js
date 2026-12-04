// Prólogo: «El primer día / Entrega de llaves» (GDD 2.1).
// Helen y Pablo entran al piso vacío, lo recorren con ilusión y, al terminar,
// una cinemática en avance rápido monta los muebles hasta el primer despertar.
import { SPOTS } from '../world/layout.js';
import { MONTAGE } from '../world/objects.js';
import { runWakeUp } from './day.js';

const ROOM_LINES = {
  salon: [['helen', '¡Qué luz entra por el ventanal!'], ['pablo', 'Aquí la tele... y un sofá enorme.']],
  cocina: [['helen', 'Cocina nueva... ¡aquí haremos arroz con frijoles!'], ['pablo', '¿Tú no te cansas nunca de los frijoles?']],
  terraza: [['helen', '¡¿Esta terraza es nuestra?! ¡Cabe hasta una barbacoa!'], ['pablo', 'Y dos tumbonas: una para ti y otra... también para ti.']],
  balcon: [['helen', 'Un balconcito para el café de la mañana.'], ['pablo', 'Café con vistas. Esto es vida.']],
  dormitorio: [['helen', 'Aquí irá la cama... y mi lado será el más grande.'], ['pablo', '¿Tu lado? Si duermes en diagonal...']],
  bano: [['helen', 'Un baño para nosotros solos. Bueno, y para tus perfumes.'], ['pablo', 'Lo justo y necesario: unos cuarenta.']],
};
const REQUIRED = Object.keys(ROOM_LINES);

function progressText(S) {
  const n = S.state.visited.filter((r) => REQUIRED.includes(r)).length;
  return `Explora vuestro nuevo hogar (${n}/${REQUIRED.length})`;
}

export async function runPrologue(S) {
  S.state.chapter = 'prologo';
  S.world.setFurnished(false);
  S.world.setBoxes(true);
  S.world.setDoor(false);
  S.setTime(11 * 60, true);
  S.objective('');
  S.follow = false;
  S.control = false;
  S.helen.place(SPOTS.landingHelen.x, SPOTS.landingHelen.y, 'left');
  S.pablo.place(SPOTS.landingPablo.x, SPOTS.landingPablo.y, 'left');
  S.camera.follow(S.helen);
  S.camera.snap(S.screen);
  S.game.setFade(1);

  await S.fadeIn(1.0);
  await S.title('Prólogo', 'El día de la entrega de llaves', 2.6);
  await S.say('pablo', 'Portal 1, tercera planta... ¡esta es nuestra puerta, cosita!');
  S.pablo.showEmote('music', 1.4);
  await S.say('pablo', 'Tengo las llaves. ¿Preparada?');
  const c = await S.choose('helen', '', [
    '¡Abre ya, que me muero de ganas!',
    'Espera, ¡que me hago una foto!',
    '¿Seguro que es aquí, friki?',
  ]);
  if (c === 1) {
    S.sfx('confirm');
    S.helen.showEmote('heart', 1.4);
    await S.say('helen', '¡Click! Para el álbum: «Día 1 en nuestro piso».');
  } else if (c === 2) {
    await S.say('pablo', 'Estás hablando con alguien considerado como mínimo un experto... en encontrar puertas.');
  }

  // Pablo abre la puerta
  await S.walk(S.pablo, [[244, 366]], 50);
  S.pablo.dir = 'left';
  S.sfx('unlock');
  await S.wait(0.5);
  S.world.setDoor(true);
  S.sfx('door');
  await S.wait(0.35);
  S.helen.showEmote('exclaim', 1.0);
  await S.wait(0.4);
  const pabloIn = S.walk(S.pablo, [[240, 368], [222, 368], [214, 366]], 52);
  await S.walk(S.helen, [[244, 358], [222, 358], [200, 350], [186, 346]], 56);
  await pabloIn;
  S.world.setDoor(false);
  S.sfx('door');
  S.helen.dir = 'left';
  S.pablo.dir = 'left';
  S.helen.showEmote('heart', 1.6);
  await S.say('helen', '¡Ay, Pablo! Está vacío... ¡y es precioso!');
  await S.say('pablo', 'Salón, cocina, dormitorio, baño, terraza y balcón. Todo nuestro. Bueno, y un poquito del banco.');
  await S.say('pablo', 'Venga, explóralo todo. Yo te sigo.');

  S.objective(progressText(S));
  S.follow = true;
  S.control = true;
  S.room = null; // para que la estancia actual cuente como visitada
  S.save(true);
}

/** Se llama al entrar en una estancia durante el prólogo. */
export function onPrologueRoom(S, id) {
  if (!ROOM_LINES[id] || S.state.visited.includes(id) || !S.control) return;
  S.state.visited.push(id);
  const [[w1, t1], [w2, t2]] = ROOM_LINES[id];
  const first = w1 === 'helen' ? S.helen : S.pablo;
  const second = w2 === 'helen' ? S.helen : S.pablo;
  first.say(t1, 2.4);
  S.later(2.3, () => second.say(t2, 2.8));
  S.objective(progressText(S));
  S.dirty = true;
  const n = S.state.visited.filter((r) => REQUIRED.includes(r)).length;
  if (n === REQUIRED.length) {
    const tryStart = () => {
      if (S.state.chapter !== 'prologo') return;
      if (S.director.busy || S.dialogue.active || S.menu.open) { S.later(1, tryStart); return; }
      S.director.run(() => runMontage(S));
    };
    S.later(5.2, tryStart);
  }
}

/** Cinemática de avance rápido: los muebles van apareciendo, pasan los días. */
export async function runMontage(S) {
  S.control = false;
  S.follow = false;
  S.pablo.faceTowards(S.helen.x, S.helen.y);
  await S.say('pablo', 'Bueno, cosita... ¿y si empezamos a montar muebles?');
  const c = await S.choose('helen', '', ['¡Vamos allá!', '¿Tú? ¿Montando muebles?']);
  if (c === 1) await S.say('pablo', 'Estás hablando con alguien considerado como mínimo un experto... en muebles de Ikea.');
  S.objective('');
  await S.fadeOut(0.45);
  S.hudVisible = false;
  S.startFastForward();
  S.sfx('woosh', { t: 1.4 });

  let first = true;
  for (const step of MONTAGE) {
    S.helen.place(step.helen.x, step.helen.y, step.helen.dir);
    S.pablo.place(step.pablo.x, step.pablo.y, step.pablo.dir);
    if (first) {
      S.camera.snapTo(step.cx, step.cy, S.screen);
      await S.fadeIn(0.35);
      first = false;
    } else {
      await S.pan(step.cx, step.cy, 0.55);
    }
    S.pablo.showEmote('sweat', 2.2);
    for (const id of step.boxes) {
      const d = S.world.objects.get(id).def;
      S.world.popOut(id);
      S.particles.puff(d.x + d.w / 2, d.y + d.h - 2, 7, 5);
      S.sfx('poof');
      await S.wait(0.12);
    }
    let i = 0;
    for (const id of step.items) {
      const d = S.world.objects.get(id).def;
      S.world.popIn(id);
      S.particles.puff(d.x + d.w / 2, d.y + d.h - 1, 6, Math.max(4, d.w / 3));
      S.sfx('pop', { pitch: 0.85 + i * 0.07 });
      S.helen.setPose(i % 2 ? 'celebrate' : null);
      i++;
      await S.wait(0.24);
    }
    S.helen.setPose('celebrate');
    S.helen.showEmote('heart', 1.0);
    await S.wait(0.6);
    S.helen.setPose(null);
  }
  await S.wait(0.3);
  await S.fadeOut(0.8);
  S.stopFastForward();
  S.world.setBoxes(false);
  S.world.setFurnished(true);
  S.hudVisible = true;
  S.helen.setPose(null);
  await S.title('Unos días después...', null, 2.2);
  await runWakeUp(S, true);
}
