// Árbol de diálogo no lineal con Pablo (GDD 1.3 y 5.1): Helen elige tema
// (comida, pelis, rugby, tráfico de Madrid, vídeos de Miami...) y Pablo toma la
// iniciativa por su cuenta («¿Cómo hace...?», qué cenar, qué peli ver, planes).
// Las respuestas cambian con la franja horaria y con lo que ya ha pasado hoy.
import { slotAt } from '../systems/clock.js';
import { choice } from '../core/util.js';

const EXPERTO = 'Estás hablando con alguien considerado como mínimo un experto';

// ------------------------------------------------------------------ Helen pregunta
export async function talkToPablo(S) {
  const p = S.pablo;
  S.brain.interrupt();
  S.helen.faceTowards(p.x, p.y);
  if (!p.pose) p.faceTowards(S.helen.x, S.helen.y);

  if (S.state.chapter === 'prologo') {
    const c = await S.choose('helen', '', ['¿Te gusta nuestro piso, cosita?', '¿Dónde ponemos tu PC, friki?', 'Nada, sigamos mirando']);
    if (c === 0) await S.say('pablo', 'Me encanta. Pero lo que más me gusta es con quién lo voy a compartir.');
    else if (c === 1) await S.say('pablo', 'En el salón, junto al tabique del dormitorio. Con volante y pedales. Innegociable.');
    return;
  }
  if (S.brain.isHyper()) return hyperfocus(S);

  // La primera vez en cada franja, Pablo se adelanta con su propia pregunta.
  const slot = slotAt(S.clock.minutes).id;
  const key = 'iniciativa_' + slot;
  if (!S.flag(key)) {
    S.flag(key, true);
    const fn = slotInitiative(S, slot);
    if (fn) return fn(S);
  }

  const follow = S.brain.mode === 'follow';
  const c = await S.choose('helen', '', [
    'Charlar un rato...',
    follow ? 'Ve a lo tuyo, friki' : 'Ven conmigo, cosita',
    '¿Me quieres, cosita?',
    'Pregúntame cómo hace algo',
    'Nada, nada',
  ]);
  if (c === 0) return chat(S, slot);
  if (c === 1) {
    if (follow) {
      await S.say('pablo', choice(['¡A sus órdenes! Si me necesitas, estaré por aquí haciendo cosas de experto.', 'Vale, vale. Me voy a mis cosas... pero te echaré de menos.']));
      S.brain.setMode('routine');
    } else {
      S.pablo.showEmote('heart', 1.2);
      await S.say('pablo', choice(['¡Voy! Contigo al fin del mundo. O al menos hasta la cocina.', 'Donde tú vayas, cosita.']));
      S.brain.setMode('follow');
    }
    return;
  }
  if (c === 2) {
    S.pablo.showEmote('heart', 1.8);
    S.particles.hearts(p.x, p.y - 30, 4);
    S.sfx('heart');
    await S.say('pablo', choice([
      'Más que a mi volante y mis pedales juntos. Y eso es decir muchísimo, cosita.',
      'Más que tú al arroz con frijoles. Bueno... casi igual.',
      'Muchísimo. Y eso que me echas de la cama todas las noches.',
    ]));
    return;
  }
  if (c === 3) return comoHace(S);
}

/** Submenú de temas (comida, pelis, rugby, tráfico, vídeos de Miami). */
async function chat(S, slot) {
  const food = !S.flag('comida') ? '¿Qué comemos hoy?' : !S.flag('cena') ? '¿Qué cenamos?' : '¿Y mañana qué desayunamos?';
  const c = await S.choose('helen', '', [
    food,
    '¿Vemos una peli?',
    '¿Qué tal el rugby?',
    'Qué tráfico hay en Madrid...',
    'Mira este vídeo de una familia en Miami...',
  ]);
  if (c === 0) return foodTalk(S);
  if (c === 1) return movieNight(S, false);
  if (c === 2) return rugbyTalk(S);
  if (c === 3) return trafficTalk(S, slot);
  return videoTalk(S);
}

/** Árbol 1 · Menú de la jornada (iniciativa de Helen). */
export async function foodTalk(S) {
  if (!S.flag('comida')) {
    const r = await S.choose('helen', 'Oye, ¿qué comemos hoy?', ['¡Arroz con frijoles, por supuesto!', 'Sorpréndeme, chef experto.', 'Tengo tanta hambre que me estoy enfadando...']);
    if (r === 0) await S.say('pablo', '¿Arroz con frijoles otra vez? ¡Pero si desayunaste eso mismo, vieja corneta!');
    else if (r === 1) await S.say('pablo', 'Estás hablando con alguien considerado como mínimo un experto culinario... marcha una sorpresa.');
    else { S.helen.showEmote('smoke', 1.6); await S.say('pablo', '¡Alerta roja! Carita seria activada. Vamos volando a la cocina antes de que salgas echando humo.'); }
  } else if (!S.flag('cena')) {
    await dinnerDebate(S);
  } else {
    await S.say('helen', '¿Y mañana qué desayunamos?');
    S.pablo.showEmote('sweat', 1.4);
    await S.say('pablo', 'No me lo digas. Empieza por «arroz» y acaba por «frijoles».');
  }
}

/** Pablo toma la iniciativa: debatir qué cenar. */
export async function dinnerDebate(S) {
  S.pablo.showEmote('idea', 1.2);
  const c = await S.choose('pablo', 'Cosita, debate serio: ¿qué cenamos esta noche?', ['Arroz con frijoles. Innegociable.', 'Pizza, para variar', 'Lo que diga el experto']);
  if (c === 0) await S.say('pablo', 'Sabía que dirías eso. Lo sabía desde esta mañana, vieja corneta.');
  else if (c === 1) await S.say('pablo', '¿Pizza? ¿Tú? ...Vale, ya veo que es broma. Arroz con frijoles, entonces.');
  else await S.say('pablo', 'El experto propone... arroz con frijoles. Porque el experto quiere seguir vivo.');
}

/** Árbol 4 · Negociar la peli: Pablo rechaza todo lo que propone Helen hasta pactar la doble sesión. */
export async function movieNight(S, pabloAsks) {
  if (S.flag('cineVisto')) {
    await S.say('pablo', '¿Otra peli? Si hoy ya nos hemos dormido en dos. Mañana, la tercera.');
    return;
  }
  if (S.flag('pactoCine')) {
    await S.say('pablo', 'Lo pactado: doble sesión en el cine de la urbanización. Los juegos del hambre y Fight Club. ¡A partir de las cuatro!');
    return;
  }
  if (pabloAsks) {
    S.pablo.showEmote('idea', 1.2);
    await S.say('pablo', 'Esta noche, peli en el cine de la urbanización. Pero esta vez la elegimos bien.');
  }
  const rejections = {
    0: '¿Los juegos del hambre? ¿Otra vez distopías adolescentes? Me duermo antes de que salga el primer tributo.',
    1: '¿Una comedia romántica? Mmm... no. Siguiente propuesta.',
    2: '¿De miedo? Para que luego no duermas y me eches de la cama antes de tiempo. No.',
  };
  let tries = 0;
  for (;;) {
    const c = await S.choose('helen', tries ? '¿Y esta?' : '¿Qué peli vemos?', ['Los juegos del hambre', 'Una comedia romántica', 'Una de miedo', 'Elige tú, anda']);
    if (c === 3) break;
    S.pablo.showEmote('sweat', 1.0);
    await S.say('pablo', rejections[c]);
    tries++;
    if (tries >= 2) { S.helen.showEmote('anger', 1.2); await S.say('helen', '¡Siempre igual! Todo lo que propongo, que no.'); break; }
  }
  await S.say('pablo', 'Fight Club. Una obra maestra.');
  await S.say('helen', '¿Otra vez esa? Si siempre me quedo dormida, viejo corneta.');
  await S.say('pablo', 'Trato: doble sesión en el cine de la urbanización. Los juegos del hambre y Fight Club. A ver quién se duerme primero.');
  S.helen.showEmote('heart', 1.4);
  await S.say('helen', 'Hecho. Y luego no digas que tú no roncas.');
  S.flag('pactoCine', true);
  if (S.clock.minutes < 16 * 60) S.toast('Cine: sesiones a partir de las 16:00 (planta baja)', 'star');
}

async function rugbyTalk(S) {
  if (S.flag('rugby')) {
    await S.say('helen', '¿Qué tal el rugby? Ese moratón no lo llevabas ayer.');
    S.pablo.showEmote('sweat', 1.4);
    await S.say('pablo', 'Un moratón con forma de Portugal y otro con forma de balón. Pero ganamos, cosita.');
    const c = await S.choose('helen', '', ['¡Mi jugador favorito! ♥', 'Un día te vas a romper algo, friki', '¿Ganasteis o eso dices tú?']);
    if (c === 0) { S.particles.hearts(S.pablo.x, S.pablo.y - 30, 3); await S.say('pablo', 'Con una animadora así, cualquiera pierde.'); }
    else if (c === 1) await S.say('pablo', 'Imposible. ' + EXPERTO + ' en placajes.');
    else await S.say('pablo', 'Ganamos moralmente. Que es la victoria más importante.');
  } else {
    await S.say('helen', '¿Qué tal el rugby?');
    await S.say('pablo', 'El sábado hay partido. Ve preparando el hielo para los moratones y la cara de «te lo dije».');
  }
}

async function trafficTalk(S, slot) {
  await S.say('helen', 'Qué tráfico hay en Madrid... En Las Palmas, con mis padres, en diez minutos estás en la playa.');
  if (slot === 'atardecer' || slot === 'noche') await S.say('pablo', 'Allí tienes playa y a tus padres; aquí, la M-30 y a mí. Empate técnico, ¿no?');
  else await S.say('pablo', 'La M-30 a esta hora es una prueba de paciencia. Pero mira el lado bueno: hoy no cogemos el coche.');
  const c = await S.choose('helen', '', ['Empate técnico... vale', 'Gana Las Palmas por goleada', '¿Y si nos escapamos a verles?']);
  if (c === 0) { S.helen.showEmote('heart', 1.2); await S.say('pablo', 'Lo apunto: «empate técnico». Esto es una victoria histórica.'); }
  else if (c === 1) { S.pablo.showEmote('sweat', 1.2); await S.say('pablo', 'Normal. Contra el mar y tus padres no puedo competir.'); }
  else { S.particles.hearts(S.helen.x, S.helen.y - 30, 3); await S.say('pablo', 'Prometido, cosita. Un día de estos cogemos un vuelo a Las Palmas.'); }
}

/** Árbol 3 · Vídeos y sofá (iniciativa de Helen). */
async function videoTalk(S) {
  await S.say('pablo', 'Llevas tres horas viendo cómo compran en el Sedano\'s de Hialeah... ¡vas a saberte las calles de Miami antes que la M-30!');
  const c = await S.choose('helen', '', ['¡Este cuenta cómo salió de Cuba!', 'Shhh, que ahora enseña su casa', 'Uno más y lo dejo (mentira)']);
  if (c === 0) await S.say('pablo', 'Vale, ese sí lo veo contigo. Pero luego me cuentas tú cómo era Camagüey.');
  else if (c === 1) await S.say('pablo', '¡Si tiene hasta piscina! ...Bueno, nosotros también. Y pádel.');
  else await S.say('pablo', 'Eso dijiste hace cinco vídeos, vieja corneta.');
}

// ------------------------------------------------------------------ Árbol 2 · «¿Cómo hace...?»
// Imitaciones: un castillo, un hacker, alguien comiendo quesito y alguien durmiendo.
const IMITACIONES = {
  castillo: { opt: 'Alzar los brazos en almenas', ok: '¡Un castillo con almenas y todo! Diez de diez.' },
  hacker: { opt: 'Teclear a toda velocidad', ok: '¡Jajaja! Un hacker de película. Ya me has hackeado el corazón.' },
  queso: { opt: 'Comer quesito con ansia', ok: '¡Jajaja! Igualita que tú con el quesito de la nevera.' },
  dormir: { opt: 'Cerrar los ojos y a dormir', ok: '¡Clavado! Así exactamente, justo antes de echarme de la cama.' },
};
const COMO_HACE = [
  { cosa: 'un castillo', id: 'castillo', otra: 'hacker' },
  { cosa: 'un hacker', id: 'hacker', otra: 'dormir' },
  { cosa: 'alguien comiendo quesito', id: 'queso', otra: 'castillo' },
  { cosa: 'alguien durmiendo', id: 'dormir', otra: 'queso' },
];
const FRIKI = 'Hace: «deja el ordenador y ven aquí, friki»';

/** Helen hace la imitación con su animación. */
async function imitate(S, id) {
  const h = S.helen;
  if (id === 'castillo') {
    h.setPose('celebrate'); h.say('¡Así!', 1.4); S.sfx('confirm');
    await S.wait(1.2);
  } else if (id === 'hacker') {
    h.setPose('interact'); h.say('Clic, clic, clic...', 1.6);
    for (let i = 0; i < 8; i++) { S.sfx('type'); await S.wait(0.14); }
  } else if (id === 'queso') {
    h.setPose('interact'); h.say('¡Ñam, ñam, ñam!', 1.6);
    for (let i = 0; i < 3; i++) { S.sfx('pop', { pitch: 1.2 }); await S.wait(0.35); }
  } else {
    h.setPose('sleepy'); h.showEmote('zzz', 1.6); S.sfx('snore');
    await S.wait(1.5);
  }
  h.setPose(null);
}

export async function comoHace(S) {
  const n = S.state.flags.imitaciones || 0;
  const q = COMO_HACE[n % COMO_HACE.length];
  S.flag('imitaciones', n + 1);
  S.pablo.showEmote('idea', 1.2);
  await S.say('pablo', `¡Cosita! A ver si estás atenta... ¿cómo hace ${q.cosa}?`);
  const ids = Math.random() < 0.5 ? [q.id, q.otra] : [q.otra, q.id];
  const c = await S.choose('helen', '', [IMITACIONES[ids[0]].opt, IMITACIONES[ids[1]].opt, FRIKI]);
  if (c === 2) {
    S.helen.setPose('interact');
    await S.wait(0.5);
    S.helen.setPose(null);
    S.pablo.showEmote('sweat', 1.5);
    await S.say('pablo', '...Touché. Eso ha dolido, vieja corneta. ¡Jajaja!');
    return;
  }
  const did = ids[c];
  await imitate(S, did);
  S.pablo.showEmote('heart', 1.5);
  S.particles.hearts(S.pablo.x, S.pablo.y - 30, 3);
  if (did === q.id) await S.say('pablo', IMITACIONES[did].ok);
  else await S.say('pablo', `¡Jajaja! Te he preguntado por ${q.cosa}... pero me ha encantado igual. Doce puntos.`);
}

// ------------------------------------------------------------------ hiperfoco (GDD 1.3)
export async function hyperfocus(S) {
  const p = S.pablo;
  const what = S.brain.task ? S.brain.task.label : 'en el PC';
  // lo que ve Pablo: la última vuelta del campeonato con volante y pedales
  const ov = S.brain.task && S.brain.task.id === 'pc' ? S.openOverlay('pc') : null;
  try {
    await hyperfocusTalk(S, p, what);
  } finally {
    if (ov) ov.close();
  }
}

async function hyperfocusTalk(S, p, what) {
  await S.say('helen', '¿Pablo?');
  p.showEmote('dots', 2);
  await S.wait(0.6);
  await S.say('helen', '¡¡PABLO!!');
  p.showEmote('dots', 2);
  await S.say('narrador', `(Pablo está ${what} en modo *hiperfoco*: no responde a llamadas externas hasta terminar.)`);
  const c = await S.choose('helen', '', ['Esperar a que termine', '«¡Deja el ordenador y ven aquí, friki!»', 'Quitarle un pedal', 'Dejarle tranquilo']);
  if (c === 0) {
    const mins = S.brain.remainingMinutes();
    S.advance(mins);
    S.brain.finishNow();
    p.showEmote('exclaim', 1.2);
    await S.say('pablo', '¡PRIMERO! ...¿Me decías algo, cosita?');
    S.helen.showEmote('anger', 1.0);
    await S.say('helen', 'Nada. Solo llevaba media hora llamándote.');
  } else if (c === 1) {
    p.showEmote('exclaim', 1.2);
    await S.say('pablo', '¡Voy! ¡Voy! Dos vueltas más y soy todo tuyo.');
    S.later(5, () => { if (S.brain.isHyper()) { S.brain.finishNow(); S.brain.setMode('follow'); p.say('¡Ya estoy! ¿Qué querías, cosita?', 2.6); } });
  } else if (c === 2) {
    S.sfx('cancel');
    p.showEmote('sweat', 1.6);
    await S.say('pablo', '¡Sabotaje! ¡Eso es antirreglamentario!');
    S.brain.finishNow();
    S.helen.showEmote('heart', 1.2);
    await S.say('helen', 'Ahora ya me haces caso. Ven conmigo, friki.');
    S.brain.setMode('follow');
  }
}

// ------------------------------------------------------------------ Pablo pregunta (iniciativa)
function slotInitiative(S, slot) {
  if (slot === 'manana') return comoHace;
  if (slot === 'mediodia') return !S.flag('comida') ? hungryTease : comoHace;
  if (slot === 'tarde') return S.flag('pactoCine') || S.flag('cineVisto') ? invitePlan : (s) => movieNight(s, true);
  if (slot === 'atardecer') return S.flag('vistasAzotea') ? invitePlan : inviteRooftop;
  if (!S.flag('cena')) return dinnerDebate;
  return null;
}

/** Pablo pica a Helen cuando tiene hambre (y ella le suelta pullas). */
async function hungryTease(S) {
  S.helen.showEmote('smoke', 1.6);
  await S.say('pablo', choice(['Uy, esa carita seria... ¿hambre o enfado? ¿O las dos?', '¿Eso es humo saliendo de tu cabeza, cosita?']));
  const c = await S.choose('helen', '', ['No me hables, que tengo hambre.', 'Ni una broma más hasta que coma, viejo corneta.', 'Cuidado, que muerdo.']);
  if (c === 0) await S.say('pablo', 'Entendido: modo silencio hasta el arroz con frijoles.');
  else if (c === 1) await S.say('pablo', '¿Ni una? ...Vale, media. ¿Cómo se llama un frijol enfadado? ¡Un frijolérico! ...Ya me voy a la cocina.');
  else { S.pablo.showEmote('sweat', 1.4); await S.say('pablo', '¡Alerta roja! Vamos a la cocina antes de que me muerdas.'); }
  if (S.clock.minutes >= 13 * 60) S.objective('¡Hora de comer! Ve a la cocina');
}

/** Invitación a subir a la azotea al atardecer. */
async function inviteRooftop(S) {
  S.pablo.showEmote('idea', 1.2);
  const c = await S.choose('pablo', 'Cosita, está atardeciendo... ¿subimos a la azotea a ver las vistas?', ['¡Vamos! ♥', 'Luego, que estoy liada']);
  if (c === 0) {
    S.brain.setMode('follow');
    S.objective('Sube a la azotea en el ascensor (rellano)');
    await S.say('pablo', 'Te espero en el ascensor. Bueno, mejor voy contigo.');
  } else await S.say('pablo', 'Vale, pero que no se nos escape la puesta de sol.');
}

/** Planes en las zonas comunes según la hora y lo que falta por hacer hoy. */
async function invitePlan(S) {
  const m = S.clock.minutes;
  const plans = [];
  if (!S.mgPlayedToday('padel') && m < 21 * 60) plans.push(['¿Un partidito de pádel abajo?', 'Baja a la pista de pádel (planta baja)']);
  if (!S.mgPlayedToday('voley') && !S.mgPlayedToday('flotar') && m >= 11 * 60 && m < 20 * 60 + 30) plans.push(['¿Bajamos a la piscina? Te llevo el flotador.', 'Baja a la piscina (planta baja)']);
  if (!S.mgPlayedToday('gimnasio') && m < 22 * 60) plans.push(['¿Gimnasio? Hoy toca pierna...', 'Baja al gimnasio (planta baja)']);
  if (!S.mgPlayedToday('coworking') && m < 20 * 60) plans.push(['¿Teletrabajamos un rato en el coworking?', 'Baja al coworking (planta baja)']);
  if (S.flag('pactoCine') && !S.flag('cineVisto') && m >= 16 * 60 && m < 22 * 60) plans.push(['¿Vamos ya al cine? La doble sesión nos espera.', 'Baja a la sala de cine (planta baja)']);
  if (!plans.length) return comoHace(S);
  const [ask, obj] = choice(plans);
  S.pablo.showEmote('idea', 1.2);
  const c = await S.choose('pablo', ask, ['¡Venga!', 'Ahora no, friki']);
  if (c === 0) {
    S.brain.setMode('follow');
    S.objective(obj);
    await S.say('pablo', '¡Bien! Coge el ascensor del rellano, que yo te sigo.');
  } else await S.say('pablo', 'Vale, vale. Pero que conste que lo he propuesto yo.');
}

/** ¿Tiene Pablo algo que proponer ahora mismo? */
export function hasInitiative(S) {
  if (S.state.chapter !== 'dia' || !S.flag('desayuno')) return false;
  if (S.state.infinite) return Math.random() < 0.6;
  const slot = slotAt(S.clock.minutes).id;
  if (!S.flag('iniciativa_' + slot)) return !!slotInitiative(S, slot);
  return Math.random() < 0.5;
}

/** Pablo se ha acercado a Helen para hablar (lo lanza su IA). */
export async function pabloInitiative(S) {
  const p = S.pablo;
  S.helen.faceTowards(p.x, p.y);
  p.faceTowards(S.helen.x, S.helen.y);
  p.showEmote('exclaim', 0.8);
  const slot = slotAt(S.clock.minutes).id;
  const key = 'iniciativa_' + slot;
  if (!S.flag(key)) {
    S.flag(key, true);
    const fn = slotInitiative(S, slot);
    if (fn) return fn(S);
  }
  const extra = [comoHace, invitePlan];
  if (!S.flag('comida') && S.clock.minutes >= 13 * 60) extra.push(hungryTease);
  if (S.kibuBrain.revealed) extra.push(kibuChat);
  if (S.state.infinite) extra.push(xmasChat, xmasChat);
  extra.push(expertChat);
  return choice(extra)(S);
}

/** Bromas exclusivas del modo infinito navideño. */
async function xmasChat(S) {
  const lines = [
    ['¡Cosita, está nevando en Madrid! ¿Hacemos un muñeco de nieve en la urbanización?', ['¡Sí! Con bufanda roja', 'Que lo haga Kibu'], ['Y con un pendiente desparejado de nariz.', 'Kibu se lo comería. La nariz, digo.']],
    ['Para Nochebuena había pensado... ¿pavo? ¿cordero?', ['Arroz con frijoles', 'Turrón y arroz con frijoles'], ['Sabía que dirías eso. Feliz Navidad, vieja corneta.', 'Ese menú no lo tiene ni el chef más experto. Bueno, yo sí.']],
    ['¿Qué quieres que te traigan los Reyes?', ['Un Shiba Inu de verdad', 'Que no me eches de la cama... digo, que no te caigas'], ['Kibu ya está aquí. Bueno, casi. Algún día.', 'Imposible. Es tradición.']],
  ];
  const [q, opts, ans] = lines[Math.floor(Math.random() * lines.length)];
  await S.say('pablo', q);
  const c = await S.choose('helen', '', opts);
  await S.say('pablo', ans[c]);
}

async function kibuChat(S) {
  await S.say('pablo', choice([
    'Oye... ¿te imaginas que Kibu existiera de verdad? Sería el perro más mimado de Madrid.',
    'Kibu me ha mirado con cara de «sácame a pasear». ¿Bajamos luego a la urbanización?',
  ]));
  const c = await S.choose('helen', '', ['Algún día, cosita ♥', 'Si lo sacas tú a las siete de la mañana...', '¡Kibu! ¿Quién es el más bonito?']);
  if (c === 0) { S.particles.hearts(S.helen.x, S.helen.y - 30, 3); await S.say('pablo', 'Algún día. Prometido.'); }
  else if (c === 1) { S.pablo.showEmote('sweat', 1.2); await S.say('pablo', '...¿A las siete? Lo hablamos con calma. Mucha calma.'); }
  else { S.kibuBrain.bark('silent'); S.particles.hearts(S.kibu.x, S.kibu.y - 16, 3); await S.say('pablo', '¡Él! ¡Él es el más bonito!'); }
}

async function expertChat(S) {
  const topics = [
    ['¿Sabías que he montado el armario sin mirar las instrucciones?', ['¿Y por qué sobran seis tornillos?', 'Mi héroe ♥'], ['Son tornillos de repuesto. ' + EXPERTO + ' en muebles.', 'Lo sé. Lo sé.']],
    ['He enseñado redes neuronales a mis alumnos de FP con un ejemplo de arroz con frijoles.', ['¿Y lo han entendido?', '¿Y les has dado de probar?'], ['Perfectamente. La capa de entrada: el arroz. La de salida: tu felicidad.', 'No, que no da para todos. Ese es solo tuyo.']],
    ['Cosita, ¿tú sabes lo bonito que es esto? Nuestro piso, tú, yo...', ['Y Kibu, algún día', 'Y el arroz con frijoles'], ['Y Kibu. Algún día.', 'Cómo no...']],
  ];
  const [q, opts, ans] = choice(topics);
  await S.say('pablo', q);
  const c = await S.choose('helen', '', opts);
  await S.say('pablo', ans[c]);
}
