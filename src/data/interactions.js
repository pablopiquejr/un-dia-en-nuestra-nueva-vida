// Puntos de interacción del piso y sus mini-guiones.
// (x, y) = punto del suelo desde el que se interactúa · ay = altura de la flechita.
// Todos los textos se pueden editar aquí sin tocar el motor.
import { runBreakfast, runLunch, runDinner, helenHogsTheBed } from '../scripts/day.js';
import { runEpilogue } from '../scripts/epilogue.js';
import { talkToPablo, hyperfocus } from '../scripts/talk.js';
import { elevator, AREA_SPOTS, exitPool } from '../scripts/areas.js';
import { kibuInteract } from '../scripts/kibu.js';
import { SPOTS } from '../world/layout.js';

// ---------------------------------------------------------------------------
// Pendiente de definir en el GDD: el texto de la sorpresa del armario.
export const SORPRESA_ARMARIO = 'Al fondo del armario hay una cajita con una etiqueta: «No abrir hasta el final del día». Mmm... ¿qué será?';
// ---------------------------------------------------------------------------

// Pendientes y collares perdidos de Helen (coleccionables, se guardan).
export const COLLECTIBLES = [
  { id: 'pendienteMesilla', name: 'un pendiente dorado... desparejado, cómo no', x: 96, y: 506 },
  { id: 'pendienteCafetera', name: 'un pendiente de perla junto a la cafetera', x: 215, y: 254 },
  { id: 'aroJardinera', name: 'un aro dorado escondido en la jardinera', x: 82, y: 118 },
  { id: 'collarLavabo', name: 'un collar fino entre los perfumes de Pablo', x: 213, y: 470 },
  { id: 'pendienteSofa', name: 'un pendiente de corazón entre los cojines', x: 97, y: 298 },
  { id: 'collarBalcon', name: 'un collar de perlas en la mesita del balcón', x: 47, y: 278 },
];

async function findIt(S, id, extra) {
  if (S.state.found.includes(id)) return false;
  const c = COLLECTIBLES.find((k) => k.id === id);
  S.collect(id);
  S.helen.showEmote('sparkle', 1.4);
  await S.say('narrador', `¡Has encontrado ${c.name}!`);
  if (extra) await extra();
  if (S.state.found.length === COLLECTIBLES.length) {
    S.pablo.showEmote('heart', 2);
    await S.say('pablo', '¡Los seis! Vale... son seis pendientes y collares sin pareja. Pero es un récord, cosita.');
    S.particles.hearts(S.helen.x, S.helen.y - 30, 5);
  }
  return true;
}

// ---------------------------------------------------------------- salón
async function watchTv(S) {
  S.helen.dir = 'up';
  const ov = S.openOverlay('tv');
  await S.wait(0.5);
  await S.say('pablo', '*La que se avecina* en FDF. Otra vez. Como siempre.');
  const c = await S.choose('helen', '¿Nos la ponemos?', [
    '¡Claro! Es la de la junta de vecinos',
    '¿Cuántas veces la habremos visto ya?',
    'Pon otra cosa, porfa',
  ]);
  if (c === 0) await S.say('pablo', 'Me la sé de memoria... y aun así me sigo riendo.');
  else if (c === 1) await S.say('pablo', 'Según mis cálculos, 1.274. Estás hablando con alguien considerado como mínimo un experto.');
  else await S.say('pablo', 'Imposible, cosita: esta tele solo sabe sintonizar FDF. Viene así de fábrica.');
  await S.closeOverlayWait(ov);
  if (c !== 2) S.advance(45);
}

async function laptop(S) {
  S.helen.dir = 'down';
  const ov = S.openOverlay('laptop');
  await S.wait(0.5);
  await S.say('helen', 'Mira este vídeo: una familia que se fue a Miami... ¡y salieron de Camagüey, como yo!');
  await S.say('pablo', "Llevas tres horas viendo cómo compran en el Sedano's de Hialeah... ¡vas a saberte las calles de Miami antes que la M-30!");
  const c = await S.choose('helen', '', ['Este cuenta cómo salió de Cuba, ¡escucha!', 'Shhh, que ahora enseña la casa', 'Uno más y lo dejo (mentira)']);
  if (c === 0) {
    await S.say('narrador', '«...y cuando por fin aterrizamos en Miami, mi madre lloraba y se reía a la vez.»');
    S.pablo.showEmote('heart', 1.4);
    await S.say('pablo', 'Vale, este me ha emocionado. Luego me cuentas tú cómo era Camagüey, ¿vale?');
  } else if (c === 1) await S.say('pablo', '¡Si tiene hasta piscina! ...Bueno, nosotros también. Y pádel.');
  else await S.say('pablo', 'Eso dijiste hace cinco vídeos, vieja corneta.');
  await S.closeOverlayWait(ov);
  S.advance(45);
}

async function sitOnSofa(S) {
  await S.fadeOut(0.25);
  S.follow = false;
  S.sitAt(S.helen, 102, 313, 'up');
  S.sitAt(S.pablo, 124, 313, 'up');
  kibuRests(S, 114, 296, 'lie');
  await S.fadeIn(0.25);
}

/** Kibu se acurruca cerca cuando los dos se sientan (si ya ha aparecido). */
function kibuRests(S, x, y, pose = 'sit', dir = 'down') {
  if (!S.kibuBrain.revealed) return;
  S.kibu.stopWalk();
  S.kibu.resetPose();
  S.kibu.place(x, y, dir);
  S.kibu.setPose(pose, dir);
}
function kibuUp(S, x, y) {
  if (!S.kibuBrain.revealed) return;
  S.kibu.resetPose();
  S.kibu.place(x, y, 'down');
}
async function standFromSofa(S) {
  await S.fadeOut(0.25);
  S.standUp(S.helen, 112, 295, 'down');
  S.standUp(S.pablo, 132, 293, 'left');
  kibuUp(S, 98, 296);
  S.follow = true;
  await S.fadeIn(0.25);
}

async function sofa(S) {
  await sitOnSofa(S);
  S.pablo.showEmote('heart', 1.4);
  await S.say('pablo', 'Sofá, mantita y La que se avecina. El plan perfecto no existe... ah, sí, es este.');
  const c = await S.choose('helen', '', ['Ponte aquí, cosita', 'Quita, que ocupas medio sofá', '¿Y si vemos una peli?']);
  if (c === 0) { S.particles.hearts(113, 280, 4); S.sfx('heart'); await S.say('pablo', 'Voy, voy. Pero esta vez el sitio del rincón es mío.'); }
  else if (c === 1) await S.say('pablo', '¿Medio sofá? Mira quién habla, la que ocupa el 90% de la cama.');
  else await S.say('pablo', 'Vale, pero hoy elijo yo... (Spoiler: la peli la veremos en el cine de la urbanización.)');
  S.advance(30);
  await standFromSofa(S);
}

async function cushions(S) {
  S.helen.dir = 'left';
  await findIt(S, 'pendienteSofa', () => S.say('pablo', '¿Cómo llega un pendiente hasta ahí? Es un misterio digno de Cuarto Milenio.'));
}

async function pc(S) {
  // Si Pablo está absorto en el PC, entra en juego su hiperfoco (GDD 1.3).
  if (S.brain.isHyper()) return hyperfocus(S);
  await S.fadeOut(0.25);
  S.follow = false;
  S.sitAt(S.helen, 107, 351, 'down', 1.5);
  S.pablo.resetPose();
  S.pablo.place(126, 344, 'left');
  await S.fadeIn(0.25);
  await S.say('pablo', '¿Tú? ¿Con MI volante y MIS pedales?');
  const c = await S.choose('helen', '', ['Aparta, friki: me toca', 'Enséñame a conducir... aquí, que es gratis', 'Mejor no']);
  if (c === 2) {
    await S.say('pablo', 'Sabia decisión. Este volante tiene mucho carácter.');
  } else {
    if (c === 1) await S.say('pablo', 'Lección uno: en la M-30 no se adelanta, se sobrevive.');
    else S.pablo.showEmote('sweat', 1.2);
    const r = await S.playMinigame('arcade');
    if (r && r.stars >= 3) { S.pablo.showEmote('exclaim', 1.2); await S.say('pablo', '¡¿Me has batido el récord?! Esto... esto no puede salir de esta casa.'); }
    else if (r && r.stars === 2) await S.say('pablo', 'Para no tener carnet, no está nada mal. Nada mal.');
    else if (r) await S.say('pablo', 'Lo importante es que el Focus de verdad sigue intacto en el garaje.');
  }
  await S.fadeOut(0.25);
  S.standUp(S.helen, 118, 338, 'down');
  S.follow = true;
  await S.fadeIn(0.25);
}

// ---------------------------------------------------------------- cocina
async function kitchen(S) {
  S.helen.dir = 'right';
  const m = S.clock.minutes;
  if (!S.flag('desayuno')) return runBreakfast(S);
  if (m >= 13 * 60 && !S.flag('comida')) return runLunch(S);
  if (m >= 20 * 60 + 30 && !S.flag('cena')) return runDinner(S);
  if (m >= 20 * 60 + 30 && S.flag('cena')) {
    await S.say('pablo', 'La cocina está cerrada por hoy. Bueno... salvo para un vasito de leche.');
    return;
  }
  const lines = [
    ['helen', '¿Y si hacemos arroz con frijoles? Por variar.'],
    ['pablo', 'Esta vitro tiene tres fuegos: uno para el arroz, otro para los frijoles y otro... para más frijoles.'],
    ['helen', 'Aquí cabe una cafetera, una olla y mi felicidad.'],
  ];
  const [who, text] = lines[Math.floor(Math.random() * lines.length)];
  await S.say(who, text);
}

async function coffee(S) {
  S.helen.dir = 'right';
  const found = await findIt(S, 'pendienteCafetera');
  if (found) return;
  await S.say('helen', 'Un cafecito cubano, bien fuerte y con espumita.');
  S.advance(15);
}

async function island(S) {
  S.helen.dir = 'up';
  await S.say('helen', 'Nuestra media isla con banquetas: aquí se come, se charla y se discute qué peli ver.');
  await S.say('pablo', 'Y se pierde siempre la discusión... yo, quiero decir.');
}

async function fridge(S) {
  S.helen.dir = 'up';
  await S.say('narrador', 'La nevera: imanes de viajes, fotos de los dos... y un táper gigante de arroz con frijoles. Por si acaso.');
}

async function coats(S) {
  S.helen.dir = 'up';
  await S.say('narrador', 'Abrigos, paraguas... y las llaves del Ford Focus ST-Line de Pablo.');
  const c = await S.choose('helen', '', ['Coger las llaves del coche', 'Mejor no tocar nada']);
  if (c === 0) {
    S.pablo.showEmote('exclaim', 1.2);
    await S.say('pablo', '¡Quieta ahí! Primero aprobamos el teórico en Madrid y luego negociamos el ST-Line.');
  }
}

// Queja recurrente al volver a casa (GDD 3.1): el tráfico de Madrid vs. Las Palmas.
const TRAFFIC = [
  ['¡Qué tráfico más infernal tiene Madrid! En Las Palmas, con mis padres, en diez minutos estás en la playa.',
    'La M-30 a mediodía es una prueba de paciencia, lo admito.'],
  ['Cuarenta minutos para hacer dos kilómetros... En Las Palmas esto no pasa, ¿eh? Allí se vive mejor.',
    'Allí no tienes a este experto en recados. Piénsalo.'],
  ['Madrid es precioso, pero el tráfico... Echo de menos Las Palmas y a mis padres.',
    'Un día de estos nos escapamos a verlos. Prometido, cosita.'],
];

async function frontDoor(S) {
  S.helen.dir = 'right';
  const m = S.clock.minutes;
  if (m >= 20 * 60 + 30) {
    await S.say('pablo', 'A estas horas no salimos, cosita: hoy toca noche en casa.');
    return;
  }
  const c = await S.choose('pablo', '¿Vamos un momento a hacer la compra a La Gavia?', ['¡Vamos!', 'Mejor luego']);
  if (c !== 0) return;
  S.follow = false;

  // Los habituales pequeños retrasos de Helen al salir (GDD 1.3)
  await S.say('helen', '¡Voy! Dame cinco minutos...');
  S.pablo.showEmote('dots', 2);
  await S.fadeOut(0.3);
  await S.title('Cinco minutos después...', null, 1.3);
  await S.fadeIn(0.3);
  await S.say('pablo', '¿Ya?');
  await S.say('helen', '¡Casi! Me falta un pendiente... ¿dónde habré dejado el otro?');
  S.pablo.showEmote('sweat', 1.6);
  await S.fadeOut(0.3);
  await S.title('Diez minutos después...', null, 1.3);
  await S.fadeIn(0.3);
  S.helen.showEmote('heart', 1.2);
  await S.say('helen', '¡Lista!');
  await S.say('pablo', 'Récord personal: solo quince minutos.');

  // Salen al rellano
  S.helen.place(220, 358, 'right');
  S.pablo.place(208, 366, 'right');
  S.world.setDoor(true);
  S.sfx('door');
  const p = S.walk(S.pablo, [[226, 366], [244, 366], [276, 372]], 60);
  await S.walk(S.helen, [[244, 358], [262, 356]], 60);
  await p;
  S.world.setDoor(false);
  S.sfx('door');
  await S.fadeOut(0.5);
  // transición: La Gavia, la compra y el maletero del Focus lleno
  const trip = S.openOverlay('super');
  await S.fadeIn(0.3);
  await S.director.guard(trip.done);
  await S.fadeOut(0.3);
  S.overlay = null;
  S.advance(60);

  // Vuelven a entrar: queja del tráfico de Madrid (evento recurrente)
  S.helen.place(266, 360, 'left');
  S.pablo.place(280, 370, 'left');
  S.camera.snap(S.screen);
  await S.fadeIn(0.4);
  S.world.setDoor(true);
  S.sfx('door');
  const p2 = S.walk(S.pablo, [[244, 368], [222, 368], [212, 366]], 56);
  await S.walk(S.helen, [[244, 358], [222, 358], [204, 352]], 56);
  await p2;
  S.world.setDoor(false);
  S.sfx('door');
  const n = (S.state.flags.salidas || 0);
  S.flag('salidas', n + 1);
  const [quejaHelen, respuestaPablo] = TRAFFIC[n % TRAFFIC.length];
  S.helen.showEmote('anger', 1.4);
  await S.say('helen', quejaHelen);
  await S.say('pablo', respuestaPablo);
  S.follow = true;
}

// ---------------------------------------------------------------- balcón y terraza
async function balconyCoffee(S) {
  S.helen.dir = 'up';
  const pending = !S.state.found.includes('collarBalcon');
  await S.fadeOut(0.25);
  S.follow = false;
  S.sitAt(S.helen, 36, 294, 'right');
  S.sitAt(S.pablo, 61, 294, 'left');
  kibuRests(S, 48, 276, 'sit', 'down');
  await S.fadeIn(0.25);
  await S.say('helen', 'Un cafecito en el balcón... esto es vida.');
  await S.say('pablo', 'Café con vistas y con la mejor compañía. Y sin tráfico de la M-30.');
  if (pending) await findIt(S, 'collarBalcon');
  S.advance(30);
  await S.fadeOut(0.25);
  S.standUp(S.helen, 48, 276, 'down');
  S.standUp(S.pablo, 62, 262, 'left');
  kibuUp(S, 36, 270);
  S.follow = true;
  await S.fadeIn(0.25);
}

async function sunbathe(S) {
  const m = S.clock.minutes;
  if (!S.state.infinite && (m < 10 * 60 || m >= 19 * 60)) {
    await S.say('helen', m >= 19 * 60 ? 'Ya no da el sol... pero qué bonita está la terraza con las lucecitas.' : 'Todavía es muy temprano para tomar el sol.');
    return;
  }
  if (S.state.infinite) return snowGame(S);
  const how = await S.choose('helen', '¿Tomamos el sol?', ['Tumbarnos un rato tranquilos', 'Ponernos morenos a fondo (minijuego)', 'Mejor luego']);
  if (how === 2) return;
  if (how === 1) return sunGame(S);
  await S.fadeOut(0.3);
  await S.title('A ponerse el bañador...', null, 1.1);
  S.follow = false;
  S.helen.setSwimsuit(true); S.pablo.setSwimsuit(true);
  S.helen.stopWalk(); S.helen.place(111, 116, 'down'); S.helen.setPose('sleepy'); S.helen.shadow = false; S.helen.sortBias = 18;
  S.pablo.stopWalk(); S.pablo.place(133, 116, 'down'); S.pablo.setPose('sleepy'); S.pablo.shadow = false; S.pablo.sortBias = 18;
  kibuRests(S, 122, 150, 'lie');
  await S.fadeIn(0.3);
  S.helen.showEmote('heart', 1.5);
  await S.say('helen', 'Vitamina D, terraza y tú. Casi casi como en Las Palmas.');
  await S.say('pablo', '¿Casi? Aquí tenemos tumbona premium y camarero experto. Yo.');
  S.advance(60);
  await S.fadeOut(0.3);
  S.helen.setSwimsuit(false); S.pablo.setSwimsuit(false);
  S.standUp(S.helen, 122, 142, 'down');
  S.standUp(S.pablo, 140, 146, 'left');
  kibuUp(S, 108, 150);
  S.follow = true;
  await S.fadeIn(0.3);
}

/** Minijuego de tomar el sol: Helen caza rayos y se queda roja; Pablo, que ni se
 *  echa crema, se pone moreno igualmente (para el resto del día). */
async function sunGame(S) {
  await S.say('helen', 'Hoy me pongo morena como en Las Palmas. ¿Me pasas la crema, cosita?');
  await S.say('pablo', '¿Crema? Yo nunca me echo. Estás hablando con alguien considerado como mínimo un experto en broncearse.');
  S.helen.showEmote('dots', 1.2);
  S.helen.setSwimsuit(true); S.pablo.setSwimsuit(true);
  const r = await S.playMinigame('sol');
  S.helen.setSwimsuit(false); S.pablo.setSwimsuit(false);
  if (!r) return;
  S.flag('moreno', true);
  S.flag('rojaHasta', S.clock.minutes + 120);
  S.applyTones();
  S.helen.showEmote('anger', 1.6);
  await S.say('helen', '¡Pablo! ¡Estoy roja como una gamba! ¡Y eso que me he echado crema!');
  S.pablo.showEmote('heart', 1.2);
  await S.say('pablo', 'Y yo, sin crema y sin moverme de la tumbona... moreno de anuncio. La vida es así, cosita.');
  await S.say('helen', 'Encima mañana estaré igual de blanca que siempre... ¡qué injusticia!');
}

/** Modo infinito navideño: en vez de sol, copos de nieve. */
async function snowGame(S) {
  await S.say('helen', '¿Tomar el sol? ¡Si está nevando!');
  await S.say('pablo', 'Pues cazamos copos. Abrígate, que te pongo el gorro de Papá Noel.');
  await S.playMinigame('sol', { snow: true });
  S.helen.showEmote('heart', 1.4);
  await S.say('helen', 'Tengo la nariz roja... ¡pero de frío! Qué bonita está la terraza nevada.');
}

// ---------------------------------------------------------------- Navidad (modo infinito)
async function belenSpot(S) {
  S.helen.dir = 'up';
  await S.say('narrador', 'El belén del balcón: lo ha hecho a mano el padre de Pablo. Corcho, musgo, ovejitas... y una estrella que se enciende.');
  await S.say('pablo', 'Mi padre le ha dedicado más horas que yo al volante. Y eso ya es decir.');
  S.helen.showEmote('heart', 1.4);
  await S.say('helen', '¡Es precioso! Dile que le ha quedado de concurso.');
}
async function bigTreeSpot(S) {
  S.helen.dir = 'up';
  await S.say('helen', '¡Nuestro primer árbol de Navidad en la terraza! Con luces y con estrella.');
  await S.say('pablo', 'Lo he puesto yo solito. La estrella torcida es un detalle artístico.');
}
async function kibuSnowSpot(S) {
  S.helen.dir = 'left';
  await S.say('helen', '¡Un Kibu de nieve! Con su colita enroscada y todo.');
  await S.say('pablo', 'Estás hablando con alguien considerado como mínimo un experto en escultura canina.');
  if (S.kibuBrain.revealed) { S.kibuBrain.bark('silent'); await S.say('helen', 'Mira, el de verdad está celoso.'); }
}

async function bbq(S) {
  S.helen.dir = 'up';
  await S.say('pablo', 'Este verano: barbacoa con pinchos, maíz y costillas.');
  await S.say('helen', '¿Y arroz con frijoles a la brasa?');
  await S.say('pablo', 'Eso no existe, cosita. ...Bueno, lo inventamos.');
}

async function palm(S) {
  S.helen.dir = 'up';
  await S.say('helen', 'Una palmerita: un trocito de Cuba (y de Miami) en nuestra terraza de Madrid.');
}

async function planter(S) {
  S.helen.dir = 'left';
  const found = await findIt(S, 'aroJardinera', () => S.say('helen', '¡Si lo perdí hace semanas! ...¿Cómo ha llegado aquí antes que las plantas?'));
  if (!found) await S.say('narrador', 'La jardinera: romero, lavanda y alguna flor que Helen riega con mucho amor.');
}

// ---------------------------------------------------------------- dormitorio
async function bed(S) {
  S.helen.dir = 'left';
  if (S.state.infinite) {
    await S.say('helen', 'Una siestecita navideña bajo el edredón...');
    await S.say('pablo', 'Con lo bien que se está... hasta que me eches de la cama. Cómo no.');
    return;
  }
  const m = S.clock.minutes;
  if (m >= 21 * 60 + 30 || (m >= 20 * 60 + 30 && S.flag('cena'))) {
    const c = await S.choose('helen', '¿Nos vamos a dormir?', ['Sí, a la cama', 'Todavía no']);
    if (c === 0) return runEpilogue(S, true);
    return;
  }
  if (m >= 14 * 60 && m < 19 * 60 && !S.flag('siesta')) {
    const c = await S.choose('helen', '¿Una siestecita?', ['¡Siesta!', 'Mejor no, que luego no duermo']);
    if (c !== 0) return;
    S.flag('siesta', true);
    await S.fadeOut(0.3);
    S.follow = false;
    S.layInBed(S.helen, SPOTS.bedHelen);
    S.layInBed(S.pablo, SPOTS.bedPablo);
    kibuRests(S, 126, 452, 'lie');
    S.camera.snapTo(SPOTS.bedCamera.x, SPOTS.bedCamera.y, S.screen);
    await S.fadeIn(0.3);
    S.helen.showEmote('zzz', 2);
    S.pablo.showEmote('zzz', 2);
    S.sfx('snore');
    await S.wait(1.4);
    await helenHogsTheBed(S);
    S.pablo.showEmote('sweat', 1.5);
    await S.say('pablo', 'Cosita... ¿también en la siesta? Me quedan dos centímetros de colchón.');
    await S.say('helen', 'Shhh... que estoy soñando con arroz con frijoles.');
    S.advance(60);
    await S.fadeOut(0.3);
    S.standUp(S.helen, SPOTS.wakeHelen.x, SPOTS.wakeHelen.y, 'down');
    S.standUp(S.pablo, SPOTS.wakePablo.x, SPOTS.wakePablo.y, 'left');
    kibuUp(S, 110, 452);
    S.camera.follow(S.helen);
    S.follow = true;
    await S.fadeIn(0.3);
    return;
  }
  await S.say('helen', 'La cama... mi lado, deshecho; el de Pablo, impecable. Como siempre.');
  await S.say('pablo', 'Y eso que tu lado ocupa tres cuartas partes del colchón.');
}

async function nightHelen(S) {
  S.helen.dir = 'down';
  const found = await findIt(S, 'pendienteMesilla');
  if (!found) await S.say('narrador', 'Tu mesilla: un caos precioso. Un vaso de agua, el móvil, el cargador... y collares enredados.');
}

async function nightPablo(S) {
  S.helen.dir = 'down';
  await S.say('narrador', 'La mesilla de Pablo: un libro, sus gafas y todo perfectamente alineado. Sospechosamente impecable.');
}

async function closet(S) {
  S.helen.dir = 'up';
  await S.say('narrador', SORPRESA_ARMARIO);
}

// ---------------------------------------------------------------- baño
async function vanity(S) {
  S.helen.dir = 'right';
  const found = await findIt(S, 'collarLavabo');
  await S.say('narrador', 'Debajo del lavabo hay más perfumes de Pablo que en una perfumería del centro.');
  if (!found) await S.say('pablo', 'Es una colección, no un vicio. Cada uno es para una ocasión.');
}

async function shower(S) {
  S.helen.dir = 'down';
  await S.say('helen', 'La ducha. Pablo jura que la usa...');
  await S.say('pablo', '¡Que sí la uso! ...Los martes. Y los partidos de rugby cuentan.');
}

async function toilet(S) {
  S.helen.dir = 'right';
  await S.say('narrador', 'El trono donde Pablo lee artículos de IA durante cuarenta minutos.');
}

// ---------------------------------------------------------------- rellano
async function box(S, label) {
  await S.say('narrador', `Una caja de mudanza: «${label}».`);
  if (label.includes('HELEN')) await S.say('pablo', '¿Siete cajas de ropa? Yo tengo una. Y me sobra sitio.');
  else if (label.includes('FRIKADAS')) await S.say('helen', 'Frágil... ¿qué llevas aquí, friki? ¿Otro volante?');
  else if (label.includes('PENDIENTES')) await S.say('pablo', 'Ninguno tiene pareja. Es una tradición.');
}

// ---------------------------------------------------------------- registro
const DAY_SPOTS = [
  { id: 'tv', x: 126, y: 246, ay: 196, label: 'Ver la tele', run: watchTv },
  { id: 'laptop', x: 104, y: 256, ay: 254, label: 'Portátil de Helen', run: laptop },
  { id: 'laptopE', x: 127, y: 278, ay: 258, label: 'Portátil de Helen', run: laptop },
  { id: 'laptopS', x: 108, y: 294, ay: 262, label: 'Portátil de Helen', run: laptop },
  { id: 'sofa', x: 132, y: 295, ay: 284, label: 'Sentarse juntos', run: sofa },
  { id: 'cojines', x: 92, y: 295, ay: 288, label: 'Cojines', run: cushions, when: (S) => !S.state.found.includes('pendienteSofa') },
  { id: 'pc', x: 107, y: 340, ay: 320, label: 'PC de Pablo', run: pc },
  { id: 'cocina', x: 202, y: 274, ay: 254, label: 'Cocinar', run: kitchen },
  { id: 'cafetera', x: 203, y: 252, ay: 238, label: 'Cafetera', run: coffee },
  { id: 'isla', x: 160, y: 278, ay: 250, label: 'Media isla', run: island },
  { id: 'nevera', x: 192, y: 334, ay: 282, label: 'Nevera', run: fridge },
  { id: 'abrigos', x: 218, y: 334, ay: 282, label: 'Armario', run: coats },
  { id: 'puerta', x: 223, y: 358, ay: 334, label: 'Ir al súper', run: frontDoor },
  { id: 'balcon', x: 48, y: 282, ay: 268, label: 'Café en el balcón', run: balconyCoffee },
  { id: 'tumbonas', x: 130, y: 140, ay: 88, label: 'Tomar el sol', run: sunbathe },
  { id: 'barbacoa', x: 244, y: 90, ay: 56, label: 'Barbacoa', run: bbq },
  { id: 'palmera', x: 254, y: 176, ay: 128, label: 'Palmera', run: palm },
  { id: 'jardinera', x: 92, y: 118, ay: 104, label: 'Jardinera', run: planter },
  { id: 'cama', x: 152, y: 478, ay: 452, label: 'Cama', run: bed },
  { id: 'camaPies', x: 124, y: 459, ay: 440, label: 'Cama', run: bed },
  { id: 'mesillaHelen', x: 94, y: 509, ay: 484, label: 'Tu mesilla', run: nightHelen },
  { id: 'mesillaPablo', x: 155, y: 509, ay: 484, label: 'Mesilla de Pablo', run: nightPablo },
  { id: 'armario', x: 104, y: 436, ay: 380, label: 'Armario', run: closet },
  { id: 'lavabo', x: 200, y: 486, ay: 458, label: 'Lavabo', run: vanity },
  { id: 'ducha', x: 206, y: 508, ay: 470, label: 'Ducha', run: shower },
  { id: 'vater', x: 198, y: 462, ay: 444, label: 'Váter', run: toilet },
  { id: 'ascensor', x: 266, y: 336, ay: 290, label: 'Ascensor', run: elevator },
  { id: 'belen', x: 48, y: 252, ay: 222, label: 'Belén', run: belenSpot, when: (S) => S.state.infinite },
  { id: 'arbolXmas', x: 227, y: 138, ay: 66, label: 'Árbol de Navidad', run: bigTreeSpot, when: (S) => S.state.infinite },
  { id: 'kibuNieve', x: 181, y: 162, ay: 132, label: 'Kibu de nieve', run: kibuSnowSpot, when: (S) => S.state.infinite },
];

export function hotspotsFor(S) {
  const out = [];
  if (S.swim) {
    out.push({ id: 'salirAgua', x: 151, y: 132, ay: 112, label: 'Salir del agua', r: 20, run: exitPool });
    const p = S.pablo;
    out.push({ id: 'pablo', x: p.x, y: p.y - 2, ay: p.y - 30, label: 'Hablar con Pablo', r: 18, run: (s) => s.say('pablo', '¡Mira cómo buceo! ...Bueno, cómo hago que buceo.') });
    return out;
  }
  if (S.mapId !== 'piso') {
    for (const h of AREA_SPOTS[S.mapId] || []) if (!h.when || h.when(S)) out.push(h);
  } else if (S.state.chapter === 'dia') {
    for (const h of DAY_SPOTS) if (!h.when || h.when(S)) out.push(h);
  } else {
    for (const o of S.world.objects.values()) {
      if (o.def.group !== 'boxes' || !o.visible || o.out > 0) continue;
      const d = o.def;
      out.push({ id: d.id, x: d.x + d.w / 2, y: d.y + d.h + 4, ay: d.y - 12, label: 'Mirar caja', r: 14, run: (s) => box(s, d.label) });
    }
    out.push(DAY_SPOTS.find((h) => h.id === 'ascensor'));
  }
  const p = S.pablo;
  if (p.visible && (!p.pose || p.pose === 'sit' || p.pose === 'sleepy' || p.pose === 'celebrate') && !S.ff) {
    const hyper = S.brain && S.brain.isHyper();
    out.push({ id: 'pablo', x: p.x, y: p.y - 2, ay: p.y - (p.pose === 'sit' ? 34 : 38), label: hyper ? 'Pablo (hiperfoco)' : 'Hablar con Pablo', r: 18, run: talkToPablo });
  }
  const k = S.kibu;
  if (k && k.visible && S.kibuBrain.revealed && !S.kibuBrain.manual()) {
    out.push({ id: 'kibu', x: k.x, y: k.y - 1, ay: k.y - 24, label: 'Kibu', r: 15, run: kibuInteract });
  }
  return out;
}
