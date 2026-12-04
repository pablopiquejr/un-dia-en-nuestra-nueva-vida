// La jornada (GDD 2.1): Fase 1 · Apertura (09:00–10:30), Fase 2 · Libre albedrío
// (10:30–20:30) con la comida obligatoria y la aparición de Kibu, y Fase 3 ·
// Epílogo (20:30–23:00) con la cena íntima y la opción de subir a la azotea.
import { SPOTS } from '../world/layout.js';
import { runEpilogue } from './epilogue.js';
import { revealKibu } from './kibu.js';
import { goFloor } from './areas.js';

/** Helen se va adueñando del colchón y empuja a Pablo hacia el borde este. */
export async function helenHogsTheBed(S) {
  await S.tween(S.helen, { x: SPOTS.bedHelen.x + 12 }, 0.6);
  await S.tween(S.pablo, { x: SPOTS.bedPablo.x + 9 }, 0.35);
}

/** Caída de Pablo por el lado este de la cama (gag recurrente). */
export async function pabloFallsOffBed(S) {
  await helenHogsTheBed(S);
  S.pablo.showEmote('exclaim', 0.8);
  await S.wait(0.45);
  S.pablo.setPose('lieAwake');
  S.pablo.sortOverride = null;
  S.pablo.sortBias = 0;
  S.pablo.emote = null;
  const fall = S.tween(S.pablo, { x: SPOTS.floorByBed.x, y: SPOTS.floorByBed.y }, 0.36);
  await S.tween(S.pablo, { z: 7 }, 0.16);
  await S.tween(S.pablo, { z: 0 }, 0.2);
  await fall;
  S.sfx('thud');
  S.camera.shake = 0.35;
  S.sitAt(S.pablo, SPOTS.floorByBed.x, SPOTS.floorByBed.y, 'down');
  S.pablo.showEmote('star', 1.8);
  await S.wait(1.0);
}

export async function runWakeUp(S, fromMontage = false) {
  S.ensureMap('piso');
  S.setupDay();
  S.objective('');
  S.follow = false;
  S.control = false;
  S.brain.setMode('follow');
  S.kibuBrain.hide();
  // De vez en cuando Pablo amanece con moratones del partido de rugby (GDD 1.3)
  const rugby = Math.random() < 0.5;
  S.flag('rugby', rugby);
  S.pablo.setVariant(rugby ? 'rugby' : null);
  S.layInBed(S.helen, SPOTS.bedHelen);
  S.layInBed(S.pablo, SPOTS.bedPablo);
  S.camera.snapTo(SPOTS.bedCamera.x, SPOTS.bedCamera.y, S.screen);
  if (!fromMontage) S.game.setFade(1);
  await S.fadeIn(1.0);
  await S.title('Fase 1 · Apertura', '09:00 — Buenos días', 2.4);
  S.sfx('ring');
  S.pablo.showEmote('music', 1.4);
  await S.wait(1.1);
  S.helen.showEmote('zzz', 1.8);
  S.sfx('snore');
  await S.wait(1.0);

  // Helen acapara todo el colchón y Pablo acaba en el suelo
  await pabloFallsOffBed(S);

  await S.say('pablo', 'Buenos días a ti también... vieja corneta.');
  const c = await S.choose('helen', '', ['Buenos días, cosita ♥', 'La cama es mía, friki.', 'Es que tenía frío... (mentira)']);
  if (c === 0) {
    S.particles.hearts(S.helen.x, S.helen.y - 16, 3);
    S.sfx('heart');
    await S.say('pablo', 'Cosita, ocupas el 90% de la cama. Lo he medido. Soy un experto.');
  } else if (c === 1) {
    await S.say('pablo', 'Estás hablando con alguien considerado como mínimo un experto... en dormir en el suelo.');
  } else {
    await S.say('pablo', '¿Frío? ¡Si me has robado el edredón entero!');
  }

  await S.fadeOut(0.3);
  S.standUp(S.helen, SPOTS.wakeHelen.x, SPOTS.wakeHelen.y, 'down');
  S.standUp(S.pablo, SPOTS.wakePablo.x, SPOTS.wakePablo.y, 'left');
  S.camera.follow(S.helen);
  await S.fadeIn(0.3);
  if (rugby) {
    S.pablo.showEmote('sweat', 1.4);
    await S.say('helen', '¿Y ese moratón? ¿Otra vez el rugby?');
    await S.say('pablo', 'El partido del sábado. Deberías ver cómo quedó el otro... bueno, mejor no.');
  }
  await S.say('pablo', 'Venga, vamos a desayunar.');
  await S.say('helen', '¿Arroz con frijoles?');
  S.pablo.showEmote('sweat', 1.4);
  await S.say('pablo', '¡¿Para desayunar?! Son las nueve de la mañana, cosita.');
  await S.say('helen', 'El arroz con frijoles no entiende de horarios.');
  S.objective('Ve a la cocina a preparar el desayuno');
  S.follow = true;
  S.control = true;
  S.save(true);
}

/** Sienta a los dos en las banquetas de la media isla, uno frente al otro. */
function sitAtIsland(S) {
  S.sitAt(S.helen, 146, 242.5, 'right', 0.5, 11);
  S.sitAt(S.pablo, 174, 242.5, 'left', 0.5, 11);
  if (S.kibuBrain.revealed) { S.kibu.resetPose(); S.kibu.place(160, 282, 'up'); S.kibu.setPose('sit', 'up'); }
}
function standFromIsland(S) {
  S.standUp(S.helen, 146, 282, 'down');
  S.standUp(S.pablo, 188, 272, 'left');
  if (S.kibuBrain.revealed) { S.kibu.resetPose(); S.kibu.place(164, 290, 'left'); }
}

/** Coloca a los dos en la cocina (Helen en la encimera, Pablo a su lado). */
async function toKitchen(S) {
  S.follow = false;
  await S.fadeOut(0.3);
  S.ensureMap('piso');
  S.helen.resetPose(); S.pablo.resetPose();
  S.helen.place(200, 262, 'right');
  S.pablo.place(196, 294, 'up');
  if (S.kibuBrain.revealed) { S.kibu.resetPose(); S.kibu.place(182, 284, 'right'); }
  S.camera.follow(S.helen);
  S.camera.snap(S.screen);
  await S.fadeIn(0.3);
}

export async function runBreakfast(S) {
  await toKitchen(S);
  await S.say('pablo', 'Vale: tostadas con tomate, café... y para la señora, ¿lo de siempre?');
  const c = await S.choose('helen', '', ['¡Arroz con frijoles!', 'Tostadas con tomate, como buena madrileña de adopción', 'Lo que tú hagas, chef']);
  if (c === 0) {
    S.pablo.showEmote('sweat', 1.4);
    await S.say('pablo', 'Arroz con frijoles para desayunar. Como en Camagüey. Marchando...');
    S.helen.showEmote('heart', 1.4);
  } else if (c === 1) {
    S.pablo.showEmote('exclaim', 1.2);
    await S.say('pablo', '¿Quién eres y qué has hecho con Helen?');
  } else {
    await S.say('pablo', 'Estás hablando con alguien considerado como mínimo un experto en tostadas.');
  }
  await S.fadeOut(0.5);
  sitAtIsland(S);
  await S.fadeIn(0.5);
  S.advance(90);
  await S.wait(0.6);
  await S.say('helen', '¡Qué rico! Desayunar contigo en nuestra casa nueva... todavía no me lo creo.');
  await S.say('pablo', 'Pues créetelo: va a ser así todos los días. Bueno, menos los de rugby.');
  S.flag('desayuno', true);
  S.pendingPhase = 0;
  await S.title('Fase 2 · Libre albedrío', 'Cada actividad hace avanzar el reloj', 2.8);
  await S.fadeOut(0.3);
  standFromIsland(S);
  await S.fadeIn(0.3);
  await S.say('pablo', 'Yo voy a mis cosas, cosita. Si me necesitas, búscame... o llámame, si no estoy en el PC.');
  S.brain.setMode('routine');
  S.objective('Disfrutad del día: el piso, el ascensor del rellano... y los pendientes perdidos');
  S.follow = true;
  S.control = true;
  S.save(true);
}

/** Comida de mediodía: evento obligatorio con minijuego de cocina (GDD 2.1 y 3.1). */
export async function runLunch(S, forced = false) {
  S.follow = false;
  if (forced) {
    S.helen.showEmote('smoke', 1.6);
    S.pablo.faceTowards(S.helen.x, S.helen.y);
    await S.say('pablo', S.mapId === 'piso' ? 'Se acabó: ¡a comer ya, que te veo la carita seria!' : '¡Que son las dos y media! A casa a comer, que te veo la carita seria.');
  }
  await toKitchen(S);
  const c = await S.choose('helen', 'Oye, ¿qué comemos hoy?', [
    '¡Arroz con frijoles, por supuesto!',
    'Sorpréndeme, chef experto.',
    'Tengo tanta hambre que me estoy enfadando...',
  ]);
  if (c === 0) await S.say('pablo', '¿Arroz con frijoles otra vez? ¡Pero si desayunaste eso mismo, vieja corneta!');
  else if (c === 1) await S.say('pablo', 'Estás hablando con alguien considerado como mínimo un experto culinario... marcha una sorpresa.');
  else {
    S.helen.showEmote('smoke', 1.6);
    await S.say('pablo', '¡Alerta roja! Carita seria activada. Vamos volando a la cocina antes de que salgas echando humo.');
  }
  await S.say('helen', 'Sorpresa o no... va a ser congrí. Venga, cocinamos juntos.');
  await S.playMinigame('cocina', { advance: false });
  await S.say('narrador', '(El olor a congrí recién hecho inunda todo el piso...)');
  if (!S.kibuBrain.revealed) await revealKibu(S);
  await S.fadeOut(0.5);
  sitAtIsland(S);
  await S.fadeIn(0.5);
  S.advance(75);
  S.helen.showEmote('heart', 1.4);
  await S.say('helen', 'Mmm... ¡qué rico! Ya vuelvo a ser persona.');
  await S.say('pablo', 'Carita seria desactivada. Misión cumplida.');
  S.flag('comida', true);
  await S.fadeOut(0.3);
  standFromIsland(S);
  await S.fadeIn(0.3);
  S.objective('Disfrutad de la tarde (con Kibu)');
  S.follow = true;
  S.control = true;
  S.save(true);
}

/** Cena íntima (GDD 2.1, Fase 3), con opción de subir después a la azotea. */
export async function runDinner(S) {
  await toKitchen(S);
  S.pablo.showEmote('idea', 1.2);
  const c = await S.choose('pablo', 'Cosita, debate serio: ¿qué cenamos?', [
    'Arroz con frijoles. Innegociable.',
    'Pizza y peli en el sofá',
    'Lo que diga el experto',
  ]);
  if (c === 0) await S.say('pablo', 'Sabía que dirías eso. Lo sabía desde esta mañana.');
  else if (c === 1) await S.say('pablo', '¿Pizza? ¿Tú? ...Vale, ya veo que es broma.');
  else await S.say('pablo', 'El experto propone... déjame adivinar lo que quieres...');
  S.helen.showEmote('heart', 1.2);
  S.pablo.showEmote('sweat', 1.2);
  await S.say('narrador', '«¡ARROZ CON FRIJOLES!» (los dos a la vez)');
  const cook = await S.choose('pablo', '¿Lo cocinamos juntos otra vez?', ['¡Sí! Revancha en la cocina', 'Mejor recalienta lo del mediodía']);
  if (cook === 0) await S.playMinigame('cocina', { advance: false, title: 'Cocina · Congrí (cena)', subtitle: 'Segunda ronda, chef' });
  await S.fadeOut(0.5);
  sitAtIsland(S);
  await S.fadeIn(0.5);
  S.advance(60);
  await S.say('pablo', 'Cena íntima en nuestra media isla. Con velas no, que se nos quema el piso nuevo.');
  S.flag('cena', true);
  const up = await S.choose('pablo', '¿Subimos a la azotea a ver las vistas antes de dormir?', ['¡Sí, subamos! ♥', 'Mejor nos quedamos aquí, que estoy reventada']);
  if (up === 1) {
    // Final en la cena: la carta en la media isla
    await S.say('pablo', 'Vale. Entonces, antes de recoger la mesa... tengo algo para ti.');
    S.particles.hearts(S.pablo.x, S.pablo.y - 26, 6);
    S.sfx('sparkle');
    await S.wait(0.8);
    await S.fadeOut(1.3);
    S.flag('cartaLeida', true);
    S.save(true);
    S.game.go('letter', 'cena');
    return;
  }
  await S.fadeOut(0.3);
  standFromIsland(S);
  await S.fadeIn(0.3);
  S.follow = true;
  S.control = true;
  if (up === 0) {
    S.objective('Contemplad las vistas desde la barandilla de la azotea');
    await goFloor(S, 'azotea');
    S.save(true);
    return;
  }
  S.objective('Ya es tarde: id a la cama');
  S.save(true);
}

// Cuando Helen tiene hambre se pone seria (y suelta pullas) y Pablo no para de picarla.
const HUNGRY_PABLO = [
  'Uy, carita seria... ¡alerta roja!',
  '¿Eso es humo saliendo de tu cabeza?',
  'Te veo seria... ¿hambre o enfado? ¿O las dos?',
  '¡Sonríe, cosita! ...Vale, primero la comida.',
];
const HUNGRY_HELEN = [
  'No me hables, que tengo hambre.',
  'Ni una broma más hasta que coma, viejo corneta.',
  'Cuidado, que muerdo.',
  'Si no como en diez minutos, me pongo seria de verdad.',
];

/** Eventos que dependen de la hora (se comprueban con el control en manos de Helen). */
export function checkDayEvents(S) {
  const m = S.clock.minutes;
  if (S.pendingPhase === 3) {
    S.pendingPhase = 0;
    S.director.run(async () => {
      await S.title('Fase 3 · Epílogo y cierre', '20:30 — cae la noche sobre Madrid', 2.8);
      if (!S.flag('cena')) S.objective(S.mapId === 'piso' ? 'Cenad juntos: en la media isla (cocina) o en la azotea' : 'Volved a casa a cenar (o subid a la azotea a cenar con vistas)');
    });
    return;
  }
  if (S.flag('desayuno') && m >= 13 * 60 && !S.flag('comida')) {
    // La comida es obligatoria: pasadas las 14:30, Pablo la lanza él mismo.
    if (m >= 14 * 60 + 30) {
      S.director.run(() => runLunch(S, true));
      return;
    }
    if (!S.flag('avisoComida')) {
      S.flag('avisoComida', true);
      S.objective('¡Hora de comer! Ve a la cocina');
      S.helen.showEmote('smoke', 2);
      S.gagT = 0;
      S.gagTurn = 0;
    }
    S.gagT = (S.gagT || 0) + 1 / 60;
    if (S.gagT > 16) {
      S.gagT = 0;
      S.gagTurn = (S.gagTurn || 0) + 1;
      S.helen.showEmote('smoke', 2);
      const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
      if (S.gagTurn % 2) S.pablo.say(pick(HUNGRY_PABLO), 2.6);
      else S.helen.say(pick(HUNGRY_HELEN), 2.6);
    }
  }
  if (m >= 23 * 60 && !S.flag('finDia')) {
    S.flag('finDia', true);
    S.director.run(() => runEpilogue(S, true));
  }
}
