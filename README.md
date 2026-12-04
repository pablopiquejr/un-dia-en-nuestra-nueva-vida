# Un Día en Nuestra Nueva Vida 🎄

Videojuego web narrativo en pixel art (regalo de Navidad). HTML5 Canvas + JavaScript
vanilla con módulos ES: **sin dependencias, sin build, sin servidor de pago**.

**Estado: juego completo (Fases 1 a 4 del GDD).**

▶ **Jugar:** https://pablopiquejr.github.io/un-dia-en-nuestra-nueva-vida/
(QR imprimible: https://pablopiquejr.github.io/un-dia-en-nuestra-nueva-vida/tools/qr.html)

Para publicar cambios: `git add -A && git commit -m "..." && git push` (GitHub Pages se actualiza solo en ~1 min; sube `VERSION` en `sw.js` si son cambios grandes).

---

## 1. Probarlo en Windows

Necesitas [Node.js](https://nodejs.org) (`node --version` para comprobarlo).

```powershell
cd "C:\Users\monte\OneDrive\Desktop\regalo-piso"
node tools/serve.mjs
```

Abre **http://localhost:5173** (si ese puerto está ocupado, el servidor usa el siguiente y te
lo dice). Abrir `index.html` con doble clic no funciona: los módulos ES necesitan un servidor.

### En el iPhone, con el PC encendido

1. iPhone y PC en la misma wifi.
2. Al arrancar, `serve.mjs` muestra `En tu red/iPhone: http://192.168.x.x:5173`.
3. Ábrelo en Safari. (Si no carga, permite Node.js en el Firewall de Windows para redes privadas.)

## 2. Controles (GDD 4.2)

| Dispositivo | Moverse | Acción | Menú / pausa |
|---|---|---|---|
| iPhone / táctil | Joystick dinámico (pulgar izquierdo) | Botón **A** (derecha) o tocar | Botón ☰ o el reloj |
| Mac / Windows (teclado) | WASD o flechas (Shift = correr) | Espacio / E / Enter · clic izquierdo | Esc |
| Mando | Stick izquierdo o cruceta | Botón A | Start |

En móvil, mientras se juega hay joystick y botón **A** (se pueden cambiar de lado en **Ajustes**: joystick a la izquierda o derecha, botón A a la izquierda o derecha). En menús y elecciones aparecen botones ▲ ▼ OK junto al panel, sin tapar el texto; en los diálogos basta con tocar la pantalla. **Ajustes** e **Instalar la app** (iPhone y Android) están disponibles desde la pantalla de inicio.

### Modo sofá (juego en pareja, GDD 1.4)

☰ → **Modo sofá** cambia entre:

- **NO** – una sola jugadora.
- **Turnos** – las decisiones de los diálogos se alternan entre Jugador 1 y Jugador 2, y en cada
  franja horaria «manda» un jugador distinto. J1: WASD + E · J2: I/J/K/L + O (o un 2º mando).
- **J2 lleva a Kibu** – un segundo jugador controla a Kibu (en cuanto aparece a mediodía):
  flechas o I/J/K/L (o 2º mando) para correr, **Enter / U / clic derecho / botón B** para ladrar
  (en la cocina pide comida; junto a Helen o Pablo, corazones) y **Tab** para alternar entre
  control manual y seguimiento automático. Helen se mueve entonces con WASD + Espacio/E.

## 3. Cómo es la jornada

- **Prólogo – Entrega de llaves**: piso vacío con cajas, exploración y montaje en avance rápido.
- **Fase 1 · 09:00** – Helen echa a Pablo de la cama; desayuno (¿arroz con frijoles?).
- **Fase 2 · 10:30–20:30 – Libre albedrío**: Pablo va a su aire (PC con **hiperfoco**, cocinar,
  leer en el balcón, siesta, tumbona, entrenar rugby, plantas…), se acerca a proponer cosas
  («¿Cómo hace…?», qué peli ver, qué cenar, planes) y responde a los temas que elijas.
  **Comida obligatoria** con el minijuego de cocina: el olor despierta a **Kibu**, que sale de
  debajo de la cama y corre a la cocina; desde entonces os acompaña (acariciar, pelota, chuches).
  El **ascensor del rellano** lleva a la planta baja (piscina, pádel, gimnasio, coworking y cine),
  al garaje (plaza 131 ST‑2, el Focus ST‑Line) y a la azotea con cocina acristalada.
  Cada actividad y minijuego hace avanzar el reloj. Al volver a casa, queja del tráfico de Madrid.
- **Fase 3 · 20:30–23:00** – Cena íntima (en casa o en la azotea) y la **Carta Final de Navidad**,
  en la cena o en la azotea (o en la cama si os vais directos). Después, a dormir: Helen vuelve a
  arrinconar a Pablo, se cae... «Cómo no.» Fundido a negro y **Fin**.
- **Modo infinito navideño** (se desbloquea al terminar): el reloj no corre, todo está abierto, nieva,
  hay árboles de Navidad y bromas propias (piscina cerrada por frío, vóley en la nieve, cazar copos
  en vez de rayos de sol...).

### Minijuegos (sin game over, con aprendizaje progresivo)

Pádel · Piscina (vóley acuático donde no cubre o flotar con recuerdos mientras Pablo la sujeta; Helen siempre con flotador) · Gimnasio (ritmo) · Cocina (congrí) ·
PC de Pablo (carreras con volante) · Cine (doble sesión: Los juegos del hambre y Fight Club) ·
Coworking (cláusulas de compliance) · Tomar el sol en la terraza (rompeladrillos de rayos: Pablo se pone moreno el resto del día y Helen, roja). Empiezan suaves, se aceleran durante la partida y arrancan un
poco más difíciles cada vez que se repiten. Las mejores marcas se guardan.

### Música

Banda sonora chiptune «chill» sintetizada en el navegador (Web Audio): una pista para el título,
el prólogo, el montaje, cada franja horaria en casa, las zonas comunes, los minijuegos, el cine y
la carta («Noche de paz», dominio público). ☰ → Música / Sonido / Volumen.

## 4. Atajos de prueba

☰ → **Atajos de escena…** (o **F2** / **º**): Modo Prólogo · Saltar a Mañana · Modo Epílogo /
Carta · Ver solo la carta · **Comida + aparición de Kibu** · **Probar minijuego…** · ir a las zonas
comunes, garaje, azotea o casa · saltar de franja horaria · ver colisiones · borrar partida.
☰ → **Reiniciar la jornada (09:00)** para volver a empezar el día.

Por URL:

| URL | Qué hace |
|---|---|
| `?escena=prologo` | Entrega de llaves |
| `?escena=manana` | Despertar a las 09:00 |
| `?escena=epilogo` | Noche → gag de la cama → carta |
| `?escena=carta` | Solo la carta final |
| `?escena=continuar` | Carga la partida guardada |
| `?hora=19:30` | Juego libre a esa hora (desde las 15:00 Kibu ya está con vosotros) |
| `?escala=3` | Fuerza el zoom |

Herramientas: `tools/sprites.html` (hoja de sprites, Kibu incluido) y `tools/qr.html` (QR imprimible).

## 5. Publicarlo gratis (con PWA y QR)

> ⚠️ **No publiques la carpeta `guia-referencias/`** (fotos y plano con vuestra dirección).
> Está excluida en `.gitignore` y `.vercelignore`. Cualquiera con el enlace podrá abrir el juego.

Elige una opción:

- **Netlify Drop** (lo más rápido, sin cuenta de GitHub): copia la carpeta del proyecto **sin**
  `guia-referencias` y arrástrala a https://app.netlify.com/drop. Te da una URL `https://….netlify.app`.
- **Vercel**: desde la carpeta, `npx vercel` y acepta las opciones por defecto (proyecto estático).
  Para la versión definitiva, `npx vercel --prod`.
- **GitHub Pages**: crea un repositorio, sube el proyecto (el `.gitignore` deja fuera las fotos)
  y en *Settings → Pages* elige la rama `main` y la carpeta raíz.

Después:

1. **QR**: abre `https://TU-URL/tools/qr.html`, comprueba la dirección y pulsa *Descargar PNG*
   para imprimirlo en una tarjeta. Dentro del juego también está ☰ → **Compartir el juego (QR)**.
2. **Instalarlo en el iPhone**: Safari → Compartir → «Añadir a pantalla de inicio» (icono propio y
   pantalla completa). Funciona sin conexión tras la primera visita.
3. Si publicas cambios grandes más adelante, sube `VERSION` en `sw.js`.

## 6. Dónde cambiar cosas

| Quiero cambiar… | Archivo |
|---|---|
| Objetos del piso, pendientes, súper, cama… | `src/data/interactions.js` |
| **Sorpresa del armario** (pendiente en el GDD) | `SORPRESA_ARMARIO` en `src/data/interactions.js` |
| Árbol de diálogo con Pablo (temas, iniciativas, hiperfoco) | `src/scripts/talk.js` |
| Rutinas de Pablo (dónde va, cuánto rato, frases) | `ROUTINES` en `src/ai/pablo.js` |
| Kibu: aparición e interacciones / comportamiento | `src/scripts/kibu.js` / `src/ai/kibu.js` |
| Zonas comunes, ascensor, garaje, azotea, queja del tráfico | `src/scripts/areas.js` |
| Despertar, desayuno, comida, cena | `src/scripts/day.js` |
| Minijuegos (dificultad, textos, recuerdos de la piscina) | `src/minigames/*.js` |
| Música (melodías por momento) | `src/data/tracks.js` |
| **Texto de la carta** | `LETTER` en `src/scenes/letter.js` |
| Mapas de zonas comunes (colisiones, objetos) | `src/world/maps.js` · dibujo en `src/art/areas.js` |
| Muebles del piso / tabiques | `src/world/objects.js` · `src/world/layout.js` |
| Aspecto de Helen, Pablo y Kibu | `src/art/characters.js` · `src/art/kibu.js` |

## 7. Estructura

```
index.html · manifest.webmanifest · sw.js · icons/
tools/        serve.mjs, make-icons.mjs, sprites.html, qr.html
src/
  main.js · game.js · config.js
  core/       screen, input (táctil/teclado/mando + 2º jugador), loop, audio (SFX), music (chiptune),
              save, font, util, qr
  art/        palette, pixels, characters, kibu, furniture, house, areas, emotes
  world/      layout (plano), objects, maps (piso + zonas comunes), world, nav (A*), camera
  entities/   character
  ai/         pablo (rutinas, hiperfoco, iniciativa), kibu (seguir, pelota, 2º jugador)
  systems/    clock, lighting, dialogue (con turnos), director, particles
  minigames/  base, padel, piscina, gimnasio, cocina, arcade, cine, coworking
  ui/         hud, menu, screens (tele/portátil/PC), share (QR), icons
  scenes/     title, play, letter
  scripts/    prologue, day, talk, kibu, areas, epilogue
  data/       interactions, tracks
```

## 8. Decisiones sobre el plano

- Escala: **1 m = 32 px**. Orientación de la foto del plano: terraza arriba, balcón a la izquierda,
  cocina a la derecha, dormitorio abajo‑izquierda, baño abajo‑derecha.
- Vista 3/4: cada muro horizontal tiene una «banda» de altura para no comerse los metros.
- Frente al sofá hay **pared** (no cristalera), con la tele, una balda y una foto de los dos.
- **Cama como en el plano**: cabecero contra la pared de abajo, una mesilla a cada lado y los pies
  hacia el armario (de puertas de madera). Lado de la ventana = Helen; lado del baño = Pablo.
- **Media isla con banquetas** en el sitio de la mesa del plano.
- Las zonas comunes no salen en el plano: están diseñadas a partir del GDD (urbanización con
  piscina, pádel, gimnasio, coworking y cine; garaje con la plaza 131 ST‑2; azotea con cocina de cristal).

## 9. Repaso del GDD

**Personajes**: Helen (más bajita, melena rizada; animaciones de andar, quieta, interactuar,
celebrar, sentada y tumbada), Pablo (barba, polo; moratones de rugby algunos días) y Kibu
(Shiba Inu naranja y crema con cola y orejas que se mueven). **Bromas**: arroz con frijoles a todas
horas · Helen echa a Pablo de la cama (y su lado revuelto) · «cosita», «friki», «viejo/vieja
corneta» · hambre = carita seria con humo y Pablo picándola · pendientes y collares perdidos en
rincones (6 coleccionables) · retrasos de Helen al salir · queja del tráfico de Madrid vs. Las
Palmas al volver · vídeos de cubanos en Miami y cómo salieron de Cuba · *La que se avecina* en FDF ·
volante y pedales con hiperfoco · «Estás hablando con alguien considerado como mínimo un experto» ·
«¿Cómo hace…?» (castillo, hacker, quesito y dormir) · Pablo rechaza todas las pelis hasta la doble sesión ·
Helen sin carnet frente al Focus ST‑Line. **Sistemas**: reloj discreto con la luz exacta del GDD
por franja · mapa fiel con colisiones e Y‑sorting · fundidos de 300 ms entre escenas · controles
adaptativos · modo sofá · minijuegos sin game over · audio chiptune con silencio y volumen ·
guardado local · PWA · QR · atajos de escena y reinicio rápido · Carta Final con el texto del GDD.
