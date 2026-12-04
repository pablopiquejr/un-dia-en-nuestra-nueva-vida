// Zonas comunes de la urbanización (GDD 3.2) conectadas por el ascensor:
// planta baja (piscina, pádel, gimnasio, coworking y cine), garaje del sótano -2
// (plaza 131, Ford Focus ST-Line) y azotea con cocina acristalada y vistas.
import { choice } from '../core/util.js';
import { comoHace, dinnerDebate, movieNight } from './talk.js';

const FLOORS = [
  { id: 'piso', label: '3ª planta · Casa' },
  { id: 'urbanizacion', label: 'Planta baja · Zonas comunes' },
  { id: 'garaje', label: 'Sótano -2 · Garaje (plaza 131)' },
  { id: 'azotea', label: 'Azotea · Mirador' },
];

// ------------------------------------------------------------------ ascensor
export async function elevator(S) {
  S.helen.dir = 'up';
  const floors = FLOORS.filter((f) => f.id !== S.mapId);
  const c = await S.choose('narrador', 'Ascensor. ¿A qué planta vamos?', [...floors.map((f) => f.label), 'Mejor nos quedamos']);
  if (c >= floors.length) return;
  await goFloor(S, floors[c].id);
}

export async function goFloor(S, id) {
  const leavingHome = S.mapId === 'piso';
  if (leavingHome && S.state.chapter === 'dia' && !S.flag('retrasoSalida')) {
    // Los habituales pequeños retrasos de Helen al salir (GDD 1.3)
    S.flag('retrasoSalida', true);
    await S.say('helen', '¡Espera! Dame cinco minutos, que me falta un pendiente...');
    S.pablo.showEmote('dots', 2);
    await S.fadeOut(0.3);
    await S.title('Cinco minutos después...', null, 1.2);
    await S.fadeIn(0.3);
    await S.say('pablo', '¿Ya?');
    await S.say('helen', '¡Casi! ...¡Lista! Bueno, con un pendiente de cada color. Nadie se va a dar cuenta.');
    S.pablo.showEmote('sweat', 1.4);
  }
  if (leavingHome) S.flag('fuera', 'zonas');
  if (S.brain.mode !== 'follow') S.brain.setMode('follow');
  await S.travel(id, 'elevator');
  // los objetivos de «bajar a...» o «subir a...» se cumplen al llegar
  if (/zonas comunes|ascensor|^Baja |^Sube /i.test(S.state.objective || '') && !(id === 'urbanizacion' && /^Baja /.test(S.state.objective))) S.objective('');
  await arrival(S, id);
}

/** Primera llegada a cada planta: comentario de bienvenida. */
async function arrival(S, id) {
  const key = 'visto_' + id;
  if (S.flag(key) || S.state.chapter !== 'dia') return;
  S.flag(key, true);
  if (id === 'urbanizacion') {
    S.helen.showEmote('heart', 1.4);
    await S.say('helen', '¡Qué urbanización! Piscina, pádel, gimnasio, coworking... ¡y hasta un cine!');
    await S.say('pablo', 'Y todo a un ascensor de distancia. Estás hablando con alguien considerado como mínimo un experto en elegir piso.');
    S.objective('Disfrutad de las zonas comunes (cada actividad avanza el reloj)');
  } else if (id === 'garaje') {
    await S.say('pablo', 'Sótano -2, plaza 131. Ahí está: mi Ford Focus ST-Line azul oscuro.');
    S.helen.showEmote('dots', 1.4);
    await S.say('helen', 'Tu otra novia, vamos.');
  } else if (id === 'azotea') {
    S.helen.showEmote('heart', 1.6);
    await S.say('helen', '¡Una cocina de cristal en la azotea! Y qué vistas de Madrid...');
    await S.say('pablo', 'Las Cuatro Torres, los tejados... y la M-30, que desde aquí arriba hasta parece bonita.');
  }
}

// ------------------------------------------------------------------ horarios
const HOURS = {
  padel: [9 * 60, 22 * 60, 'La pista de pádel abre de 09:00 a 22:00.'],
  piscina: [11 * 60, 20 * 60 + 30, 'La piscina abre de 11:00 a 20:30. El socorrista es muy estricto.'],
  gimnasio: [9 * 60, 22 * 60, 'El gimnasio abre de 09:00 a 22:00.'],
  coworking: [9 * 60, 20 * 60, 'El coworking abre de 09:00 a 20:00.'],
  cine: [16 * 60, 22 * 60, 'Sala de cine: sesiones de 16:00 a 22:00.'],
};
async function isOpen(S, id) {
  if (S.state.infinite) return true;   // en Navidad, todo abierto (menos la piscina)
  const [a, b, msg] = HOURS[id];
  const m = S.clock.minutes;
  if (m >= a && m < b) return true;
  await S.say('narrador', `Cerrado. ${msg}`);
  return false;
}

// ------------------------------------------------------------------ planta baja
async function padel(S) {
  S.helen.dir = 'right';
  if (!(await isOpen(S, 'padel'))) return;
  const c = await S.choose('pablo', '¿Un partidito de pádel? Peloteo tranquilo, que luego te picas.', ['¡Vamos!', 'Mejor luego']);
  if (c !== 0) return;
  const r = await S.playMinigame('padel');
  if (!r) return;
  if (r.stars >= 3) await S.say('pablo', 'Vale... ' + 'estás hablando con alguien considerado como mínimo un experto en pádel. Y aun así me has dado una paliza.');
  else if (r.stars === 2) await S.say('pablo', '¡Buen peloteo, cosita! La próxima vez, pista central.');
  else await S.say('pablo', 'Lo importante es participar. Y que la bola no acabe en la piscina.');
}

/** Modo infinito navideño: piscina cerrada; vóley en la nieve o tumbarse en el césped. */
async function snowPool(S) {
  await S.say('narrador', 'Piscina cerrada por Navidad. Hay hasta un muñeco de nieve en el trampolín.');
  await S.say('pablo', '¿Un bañito? Hace frío para bañarse... hasta para los pingüinos.');
  const c = await S.choose('helen', '', ['Vóley en la nieve (minijuego)', 'Tumbarnos en el césped nevado (minijuego)', 'Mejor luego, que me congelo']);
  if (c === 2) return;
  await S.playMinigame(c === 0 ? 'voley' : 'flotar', { snow: true });
  S.helen.showEmote('heart', 1.4);
  await S.say('helen', c === 0 ? '¡Qué frío! Pero qué divertido. Esto en Las Palmas no pasa.' : 'Copos de nieve y recuerdos... la mejor Navidad.');
}

async function pool(S) {
  S.helen.dir = 'up';
  if (S.state.infinite) return snowPool(S);
  if (!(await isOpen(S, 'piscina'))) return;
  const opt = await S.choose('helen', '¡Qué buena pinta tiene el agua!', ['Darnos un baño juntos', 'Vóley acuático donde no cubre (minijuego)', 'Flotar con Pablo sujetándome (minijuego)', 'Mejor luego']);
  if (opt === 3) return;
  if (opt === 0) return enterPool(S);
  const c = opt - 1;
  const r = await S.playMinigame(c === 0 ? 'voley' : 'flotar');
  if (!r) return;
  if (c === 0) await S.say('pablo', r.stars >= 2 ? '¡Menudo remate! Y sin soltar el flotador. Eres una crack, cosita.' : 'La pelota acabó más veces en el agua que en tus manos... pero con muchísimo estilo.');
  else {
    S.helen.showEmote('heart', 1.6);
    await S.say('helen', 'Cuántos recuerdos bonitos... y los que nos quedan.');
    await S.say('pablo', 'Los mejores todavía están por llegar, cosita.');
  }
}

// ------------------------------------------------------------------ baño libre en la piscina
// Helen tiene miedo al agua: duda, pero acaba entrando con flotador y solo por la mitad
// donde hace pie (hasta la corchera). Pablo puede nadar por toda la piscina.
const POOL = {
  helen: { x0: 34, x1: 152, y0: 130, y1: 162 },
  pablo: { x0: 34, x1: 152, y0: 130, y1: 210 },
};

function changeClothes(S, on) {
  for (const ch of [S.helen, S.pablo]) ch.setSwimsuit(on);
}

export async function enterPool(S) {
  S.pablo.faceTowards(S.helen.x, S.helen.y);
  await S.say('pablo', '¡Al agua, cosita! Está buenísima.');
  S.helen.showEmote('sweat', 1.6);
  await S.say('helen', 'Uy... no sé, Pablo. Ya sabes que me da un poco de miedo nadar.');
  const c = await S.choose('helen', '', ['Vale... pero solo donde hago pie', 'Mejor me quedo en la orilla mirando', '¿Y si me hundo como una piedra?']);
  if (c === 1) {
    await S.say('pablo', 'Venga, que traigo flotador. Rosa. De tu talla. Y no te suelto ni un segundo.');
    S.helen.showEmote('dots', 1.4);
    await S.say('helen', '...Vale. Pero si me suelta el flotador, te suelto yo a ti.');
  } else if (c === 2) {
    await S.say('pablo', 'Imposible: con este flotador flotaría hasta el Focus. Estás hablando con alguien considerado como mínimo un experto en socorrismo.');
  } else {
    await S.say('pablo', 'Trato hecho: tú por la parte que no cubre, hasta la corchera. Y con flotador.');
  }
  await S.fadeOut(0.4);
  await S.title('A cambiarse...', 'bañador, toalla y flotador', 1.4);
  S.follow = false;
  changeClothes(S, true);
  for (const ch of [S.helen, S.pablo]) { ch.stopWalk(); ch.resetPose(); ch.inWater = true; }
  S.helen.floatie = true;
  S.helen.place(110, 140, 'down');
  S.pablo.place(80, 176, 'up');
  if (S.kibuBrain.revealed) { S.kibu.stopWalk(); S.kibu.resetPose(); S.kibu.place(169, 168, 'left'); S.kibu.setPose('lie'); }
  S.swim = { helen: POOL.helen, pablo: POOL.pablo, t: 1, warn: 0 };
  S.camera.follow(S.helen);
  S.camera.snap(S.screen);
  await S.fadeIn(0.4);
  S.sfx('splash');
  S.helen.showEmote('exclaim', 1.2);
  await S.say('helen', '¡Ay, qué fría! ...Bueno, vale, se está bien. Pero no me sueltes.');
  S.objective('Bañaos en la piscina (Helen, donde hace pie) · ve a la escalera para salir');
  S.toast('Muévete por el agua · la corchera marca dónde cubre', 'heart');
  S.follow = true;
}

export async function exitPool(S) {
  const c = await S.choose('helen', '¿Salimos ya del agua?', ['Sí, que se me arrugan los dedos', 'Un ratito más']);
  if (c !== 0) return;
  await S.fadeOut(0.4);
  S.swim = null;
  for (const ch of [S.helen, S.pablo]) { ch.stopWalk(); ch.inWater = false; ch.floatie = false; }
  changeClothes(S, false);
  S.helen.place(100, 112, 'down');
  S.pablo.place(118, 112, 'left');
  if (S.kibuBrain.revealed) { S.kibu.resetPose(); S.kibu.place(84, 112, 'right'); }
  S.objective('');
  S.advance(45);
  await S.fadeIn(0.4);
  S.helen.showEmote('heart', 1.6);
  await S.say('helen', '¡Al final me ha encantado! Aunque con flotador, eh.');
  await S.say('pablo', 'La próxima vez, sin flotador... o con dos. Lo que tú digas, cosita.');
  if (S.kibuBrain.revealed) { S.kibuBrain.bark('silent'); }
}

async function loungers(S) {
  const m = S.clock.minutes;
  if (S.state.infinite) {
    await S.say('helen', '¿Tumbona? ¡Si están cubiertas de nieve!');
    await S.say('pablo', 'Pues hacemos ángeles de nieve. Estás hablando con alguien considerado como mínimo un experto en ángeles.');
    return;
  }
  if (m >= 20 * 60 + 30) { await S.say('helen', 'Ya no da el sol... pero qué tranquila está la urbanización de noche.'); return; }
  await S.fadeOut(0.3);
  S.follow = false;
  changeClothes(S, true);
  S.helen.stopWalk(); S.helen.place(37, 246, 'down'); S.helen.setPose('sleepy'); S.helen.shadow = false; S.helen.sortBias = 18;
  S.pablo.stopWalk(); S.pablo.place(59, 246, 'down'); S.pablo.setPose('sleepy'); S.pablo.shadow = false; S.pablo.sortBias = 18;
  if (S.kibuBrain.revealed) { S.kibu.place(82, 272, 'down'); S.kibu.setPose('lie'); }
  await S.fadeIn(0.3);
  S.helen.showEmote('heart', 1.4);
  await S.say('helen', 'Tumbona, solecito y piscina... Esto es casi Las Palmas.');
  await S.say('pablo', '¿Casi? Aquí tienes al mejor camarero de Madrid. Yo. ¿Le traigo algo a la señora?');
  const c = await S.choose('helen', '', ['Un mojito sin alcohol', 'Arroz con frijoles', 'Que te calles y tomes el sol']);
  if (c === 0) await S.say('pablo', 'Marchando. Con hierbabuena de la terraza.');
  else if (c === 1) { S.pablo.showEmote('sweat', 1.4); await S.say('pablo', '¿En la piscina? ...Ya ni me sorprende.'); }
  else { S.pablo.showEmote('zzz', 2); await S.say('pablo', 'Me callo. Zzz...'); }
  S.advance(30);
  await S.fadeOut(0.3);
  changeClothes(S, false);
  S.standUp(S.helen, 59, 270, 'down');
  S.standUp(S.pablo, 75, 274, 'left');
  if (S.kibuBrain.revealed) { S.kibu.resetPose(); S.kibu.place(46, 274, 'right'); }
  S.follow = true;
  await S.fadeIn(0.3);
}

async function gym(S) {
  S.helen.dir = 'up';
  if (!(await isOpen(S, 'gimnasio'))) return;
  const c = await S.choose('pablo', '¡Al gimnasio! Hoy toca pierna... y brazos... y cardio.', ['¡A entrenar!', 'Hoy me lo salto']);
  if (c !== 0) return;
  const r = await S.playMinigame('gimnasio');
  if (!r) return;
  S.helen.showEmote('sweat', 1.6);
  await S.say('helen', 'No puedo con mi alma...');
  await S.say('pablo', r.stars >= 2 ? '¡Qué máquina! Esto se merece un arroz con frijoles de recuperación.' : 'Lo importante es venir. Y lo segundo más importante, la merienda de después.');
}

async function cowork(S) {
  S.helen.dir = 'up';
  if (!(await isOpen(S, 'coworking'))) return;
  const c = await S.choose('helen', 'Tengo que revisar unos contratos... ¿teletrabajamos juntos un rato?', ['Sí, un ratito', 'Hoy no se trabaja']);
  if (c !== 0) { await S.say('pablo', 'Eso, eso. Hoy es día de disfrutar.'); return; }
  await S.say('pablo', 'Perfecto: yo preparo las clases de FP y tú salvas a alguna empresa de una multa.');
  const r = await S.playMinigame('coworking');
  if (!r) return;
  await S.say('pablo', r.stars >= 2 ? 'Mi abogada favorita. La más lista de todo el coworking.' : 'Y lo mejor del coworking: el café gratis.');
}

async function cinema(S) {
  S.helen.dir = 'up';
  if (S.flag('cineVisto')) { await S.say('narrador', 'Sala de cine comunitaria. Hoy ya habéis visto (y dormido) la doble sesión.'); return; }
  if (!(await isOpen(S, 'cine'))) {
    if (!S.flag('pactoCine')) await S.say('pablo', 'Luego venimos. Pero la peli la negociamos antes, ¿eh?');
    return;
  }
  if (!S.flag('pactoCine')) await movieNight(S, true);
  else await S.say('pablo', 'Lo pactado: doble sesión. Los juegos del hambre y Fight Club. ¡Palomitas!');
  const c = await S.choose('helen', '', ['¡Que empiece la sesión!', 'Mejor otro rato']);
  if (c !== 0) return;
  const r = await S.playMinigame('cine');
  if (!r) return;
  S.advance(150);
  S.flag('cineVisto', true);
  S.pablo.showEmote('exclaim', 1.2);
  await S.say('pablo', '¿Eh? ¿Ya ha terminado? ...Estaba descansando los ojos.');
  await S.say('helen', 'Roncabas desde el minuto diez de Los juegos del hambre, viejo corneta.');
  await S.say('pablo', '¡Y tú en Fight Club! ¡Que es una obra maestra!');
  S.helen.showEmote('heart', 1.4);
  await S.say('helen', 'Una obra maestra para echarse la siesta.');
}

async function bench(S) {
  S.helen.dir = 'up';
  await S.say('narrador', choice([
    'Un banco al sol frente a la piscina. Huele a cloro y a verano.',
    'Desde el banco se oye el «poc, poc» de la pista de pádel.',
  ]));
}

async function portalSign(S) {
  await S.say('narrador', 'Portal 1. Buzones, ascensor y un tablón con la próxima junta de vecinos (como en La que se avecina).');
}

// ------------------------------------------------------------------ garaje
/** Árbol 5 · El coche y el garaje. */
async function focusCar(S) {
  S.helen.dir = 'up';
  const c = await S.choose('helen', 'El Ford Focus ST-Line azul oscuro de Pablo.', ['Ponerme al volante', 'Dar una vuelta con Pablo', 'Admirar el ST-Line', 'Nada']);
  if (c === 0) {
    S.helen.setPose('interact');
    S.sfx('cancel');
    await S.wait(0.3);
    S.helen.setPose(null);
    S.pablo.showEmote('exclaim', 1.2);
    await S.say('pablo', '¡Quieta ahí! Primero aprobamos el teórico en Madrid y luego negociamos el ST-Line.');
    const r = await S.choose('helen', '', ['¡Pero si conduzco genial... en tu PC!', 'El día que apruebe, el coche es mío', 'Friki.']);
    if (r === 0) await S.say('pablo', 'En el PC chocas y no pasa nada. Aquí chocas y se acaba mi felicidad.');
    else if (r === 1) await S.say('pablo', 'El día que apruebes te lo dejo... los domingos... con supervisión.');
    else { S.pablo.showEmote('heart', 1.2); await S.say('pablo', 'Friki, sí. Pero con coche. Y con carnet.'); }
  } else if (c === 1) {
    if (S.clock.minutes >= 20 * 60 + 30) { await S.say('pablo', 'A estas horas no, cosita. Mañana damos una vuelta.'); return; }
    S.sfx('engine');
    await S.say('pablo', '¡Sube! Una vueltecita por Madrid.');
    await S.fadeOut(0.5);
    await S.title('Una vuelta por Madrid...', S.state.infinite ? '(a ver las luces de Navidad del centro)' : '(y por su M-30)', 2);
    S.advance(60);
    S.flag('fuera', 'coche');
    await S.fadeIn(0.5);
    await S.say('pablo', 'Plaza 131, aparcado a la primera. ' + 'Estás hablando con alguien considerado como mínimo un experto en aparcar.');
  } else if (c === 2) {
    S.pablo.showEmote('heart', 1.4);
    await S.say('pablo', 'Mírale. Azul oscuro, doble escape, llantas ST-Line... Es precioso. Después de ti, claro.');
    await S.say('helen', 'Más te vale ese «claro».');
  }
}

async function storage(S) {
  await S.say('narrador', 'El trastero: cajas de la mudanza que nunca abriréis, un árbol de Navidad... y el volante viejo de Pablo.');
}

// ------------------------------------------------------------------ azotea
async function views(S) {
  const m = S.clock.minutes;
  await S.fadeOut(0.35);
  S.follow = false;
  // los tres en el banco mirando a Madrid (Kibu en medio)
  S.sitAt(S.helen, 106, 70, 'up', -3);
  S.sitAt(S.pablo, 128, 70, 'up', -3);
  if (S.kibuBrain.revealed) { S.kibu.resetPose(); S.kibu.place(117, 71, 'up'); S.kibu.setPose('sit', 'up'); S.kibu.sortBias = -3; S.kibu.z = 6; }
  // encuadre de mirador: skyline arriba, el banco por encima del cuadro de diálogo
  // y sin los marcadores del HUD tapando las vistas
  S.camera.snapTo(117, 52, S.screen);
  S.hudVisible = false;
  await S.fadeIn(0.5);
  S.flag('vistasAzotea', true);
  if (m >= 21 * 60) {
    await S.say('helen', 'Las luces de Madrid... desde nuestra azotea.');
    await S.say('pablo', 'Y las estrellas. Bueno, las tres que deja ver Madrid.');
  } else if (m >= 19 * 60) {
    S.particles.hearts(117, 40, 4);
    await S.say('pablo', 'Mira ese atardecer, cosita. Naranja, como Kibu.');
    await S.say('helen', 'Es precioso. Casi tanto como los de Las Palmas.');
    await S.say('pablo', '¿Casi?');
    await S.say('helen', 'Casi.');
  } else {
    await S.say('pablo', 'Desde aquí se ven las Cuatro Torres... y la M-30, llena, cómo no.');
    await S.say('helen', 'Madrid es precioso desde arriba. Desde abajo, con el tráfico, ya no tanto.');
  }
  S.helen.showEmote('heart', 1.6);
  S.pablo.showEmote('heart', 1.6);
  S.sfx('heart');
  S.advance(m >= 19 * 60 ? 45 : 30);
  // Clímax alternativo: la carta en la azotea (GDD 3.2)
  if (S.state.infinite) {
    await S.say('pablo', 'Madrid nevado y con luces de Navidad... y tú aquí conmigo. No se puede pedir más.');
  } else if (S.flag('cena') || S.clock.minutes >= 21 * 60 + 30) {
    await S.wait(0.6);
    // plano corto de los tres en el banco
    S.closeUp = { x: 117, y: 50, zoom: 2 };
    await S.wait(1.2);
    await S.say('pablo', 'Oye, cosita... ya que estamos aquí arriba, tengo algo para ti.');
    const c = await S.choose('helen', '', ['¿Para mí? ♥', 'Como sea arroz con frijoles, te quiero aún más', 'Mejor en casa, en la cama']);
    if (c !== 2) {
      S.particles.hearts(S.pablo.x, S.pablo.y - 26, 6);
      S.sfx('sparkle');
      await S.wait(0.8);
      await S.fadeOut(1.3);
      S.flag('cartaLeida', true);
      S.save(true);
      S.game.go('letter', 'azotea');
      return;
    }
    S.closeUp = null;
    S.hudVisible = true;
    await S.say('pablo', 'Vale. Pues a casa, que mañana hay que madrugar... para desayunar arroz con frijoles.');
    S.objective('Volved a casa y a la cama (dormitorio)');
  }
  await S.fadeOut(0.3);
  S.hudVisible = true;
  S.kibu.z = 0;
  S.standUp(S.helen, 110, 86, 'down');
  S.standUp(S.pablo, 126, 88, 'left');
  if (S.kibuBrain.revealed) { S.kibu.resetPose(); S.kibu.place(94, 92, 'right'); }
  S.camera.follow(S.helen);
  S.follow = true;
  await S.fadeIn(0.3);
}

async function glassKitchen(S) {
  S.helen.dir = 'up';
  const m = S.clock.minutes;
  if (m >= 20 * 60 + 30 && !S.flag('cena')) {
    const c = await S.choose('pablo', '¿Y si cenamos aquí arriba, en la cocina de cristal?', ['¡Sí! Cena con vistas ♥', 'Mejor en casa']);
    if (c !== 0) return;
    return rooftopDinner(S);
  }
  await S.say('narrador', 'La cocina acristalada de la azotea: fogones, una mesa redonda y Madrid entero al otro lado del cristal.');
  if (!S.flag('cena')) await S.say('pablo', 'Aquí arriba se cena de lujo. Cuando caiga la noche, ¿subimos a cenar?');
}

async function rooftopDinner(S) {
  await dinnerDebate(S);
  S.helen.showEmote('heart', 1.2);
  S.pablo.showEmote('sweat', 1.2);
  await S.say('narrador', '«¡ARROZ CON FRIJOLES!» (los dos a la vez)');
  await S.fadeOut(0.5);
  S.follow = false;
  S.sitAt(S.helen, 244, 162, 'right', 1);
  S.sitAt(S.pablo, 276, 162, 'left', 1);
  if (S.kibuBrain.revealed) { S.kibu.resetPose(); S.kibu.place(260, 182, 'up'); S.kibu.setPose('sit', 'up'); }
  await S.fadeIn(0.5);
  S.advance(60);
  await S.say('pablo', 'Cena íntima con vistas a todo Madrid. Y con velas no, que esto es de la comunidad.');
  await S.say('helen', 'Arroz con frijoles en la azotea. No se puede pedir más.');
  S.flag('cena', true);
  S.objective('Contemplad las vistas desde la barandilla');
  await S.fadeOut(0.3);
  S.standUp(S.helen, 236, 186, 'down');
  S.standUp(S.pablo, 252, 188, 'left');
  if (S.kibuBrain.revealed) { S.kibu.resetPose(); S.kibu.place(222, 190, 'right'); }
  S.follow = true;
  await S.fadeIn(0.3);
}

async function roofTable(S) {
  if (S.clock.minutes >= 20 * 60 + 30 && !S.flag('cena')) return rooftopDinner(S);
  await S.say('helen', 'Una mesa redonda con vistas. Aquí hay que cenar algún día.');
  await S.say('pablo', '«Algún día» suena a esta noche.');
}

async function olive(S) {
  await S.say('narrador', 'Un olivo en maceta. Alguien le ha colgado un lazo rojo de Navidad.');
}

// ------------------------------------------------------------------ registro
const EL = (x, y, ay) => ({ id: 'ascensor', x, y, ay, label: 'Ascensor', run: elevator });

export const AREA_SPOTS = {
  urbanizacion: [
    EL(208, 70, 30),
    { id: 'gimnasio', x: 51, y: 70, ay: 34, label: 'Gimnasio', run: gym },
    { id: 'coworking', x: 107, y: 70, ay: 34, label: 'Coworking', run: cowork },
    { id: 'cine', x: 161, y: 70, ay: 34, label: 'Sala de cine', run: cinema },
    { id: 'piscina', x: 96, y: 226, ay: 210, label: 'Piscina', run: pool },
    { id: 'piscinaN', x: 64, y: 112, ay: 104, label: 'Piscina', run: pool },
    { id: 'tumbonas', x: 59, y: 270, ay: 222, label: 'Tumbonas', run: loungers },
    { id: 'padel', x: 230, y: 206, ay: 190, label: 'Pista de pádel', run: padel },
    { id: 'banco', x: 140, y: 88, ay: 66, label: 'Banco', run: bench },
    { id: 'tablon', x: 236, y: 70, ay: 34, label: 'Tablón del portal', run: portalSign },
  ],
  garaje: [
    EL(160, 64, 20),
    { id: 'focus', x: 211, y: 114, ay: 66, label: 'Ford Focus ST-Line', run: focusCar },
    { id: 'trastero', x: 41, y: 64, ay: 22, label: 'Trastero', run: storage },
  ],
  azotea: [
    EL(143, 124, 84),
    { id: 'vistas', x: 80, y: 54, ay: 34, label: 'Contemplar las vistas', run: views },
    { id: 'vistas2', x: 140, y: 54, ay: 34, label: 'Contemplar las vistas', run: views },
    { id: 'cocinaCristal', x: 240, y: 126, ay: 100, label: 'Cocina acristalada', run: glassKitchen },
    { id: 'mesaAzotea', x: 260, y: 176, ay: 146, label: 'Mesa con vistas', run: roofTable },
    { id: 'olivo', x: 66, y: 224, ay: 194, label: 'Olivo', run: olive },
  ],
};

// ------------------------------------------------------------------ queja del tráfico al volver (GDD 3.1)
const COMPLAINTS = {
  coche: [
    ['¡Qué tráfico más infernal tiene Madrid! En Las Palmas, con mis padres, en diez minutos estás en la playa.', 'La M-30 a esta hora es una prueba de paciencia, lo admito.'],
    ['Cuarenta minutos para hacer dos kilómetros... En Las Palmas esto no pasa, ¿eh? Allí se vive mejor.', 'Allí no tienes a este experto al volante. Piénsalo.'],
  ],
  zonas: [
    ['¡Qué ruido de coches! Hasta desde la piscina se oía la M-30. En Las Palmas, con mis padres, solo se oye el mar.', 'Te compro un altavoz con olas. Problema resuelto.'],
    ['Madrid es precioso, pero el tráfico... Echo de menos Las Palmas y a mis padres.', 'Un día de estos nos escapamos a verlos. Prometido, cosita.'],
    ['¿Has visto la caravana que había en la calle? En Las Palmas se vive muchísimo mejor.', 'En Las Palmas no hay urbanización con cine. ...Vale, hay playa. Empate.'],
  ],
};

export async function trafficComplaint(S) {
  const kind = S.state.flags.fuera === 'coche' ? 'coche' : 'zonas';
  S.flag('fuera', false);
  const n = S.state.flags.quejas || 0;
  S.flag('quejas', n + 1);
  const list = COMPLAINTS[kind];
  const [queja, respuesta] = list[n % list.length];
  S.helen.showEmote('anger', 1.4);
  await S.say('helen', queja);
  S.pablo.faceTowards(S.helen.x, S.helen.y);
  await S.say('pablo', respuesta);
}

export { comoHace };
