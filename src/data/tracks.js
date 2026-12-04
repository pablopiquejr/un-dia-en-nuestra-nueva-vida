// Banda sonora chiptune "chill" (composiciones originales, salvo «Noche de paz»,
// villancico de 1818 en dominio público). Cada pista suena en un momento del juego.
//
// Formato: lead.bars = un compás por cadena, una ficha por corchea:
//   nota (p. ej. 'E5'), '-' = mantener la nota anterior, '.' = silencio.
// Patrones de 16 semicorcheas por compás: bajo x = fundamental, o = quinta, h = octava;
// arpegio: dígito = nota del acorde; batería: x = golpe.

const PROLOGO = {
  bpm: 96, swing: 0.08,
  chords: ['G', 'D', 'Em', 'C', 'G', 'D', 'Em', 'C'],
  pad: { vol: 0.04, cutoff: 1500 },
  bass: { pattern: 'x...x...x...o...', oct: 2, vol: 0.11 },
  arp: { pattern: '0.1.2.1.0.1.2.1.', oct: 4, vol: 0.025, wave: 'pulse12' },
  lead: { vol: 0.05, wave: 'pulse25', bars: [
    'B4 - D5 - G5 - F#5 G5', 'A5 - - - F#5 - D5 -', 'E5 - G5 - B5 - A5 G5', 'E5 - - - . . D5 -',
    'B4 - D5 - G5 - A5 B5', 'C6 - - - A5 - F#5 -', 'G5 - E5 - B5 - A5 G5', 'G5 - - - . . . .'] },
  drums: { kick: 'x.......x.......', snare: '....x.......x...', hat: '..x...x...x...x.', vol: 0.42 },
};

export const TRACKS = {
  // Pantalla de título: caja de música cálida
  titulo: {
    bpm: 76, swing: 0.1,
    chords: ['Cmaj7', 'Am7', 'Fmaj7', 'G6', 'Cmaj7', 'Em7', 'Fmaj7', 'G7'],
    pad: { vol: 0.045, cutoff: 1300 },
    bass: { pattern: 'x.......o.......', oct: 2, vol: 0.1 },
    arp: { pattern: '0.2.1.3.2.1.0.2.', oct: 4, vol: 0.026, wave: 'pulse12' },
    lead: { vol: 0.05, wave: 'bell', bars: [
      'E5 - G5 - B5 - A5 G5', 'A5 - - - E5 - G5 -', 'F5 - A5 - C6 - B5 A5', 'G5 - - - - - . .',
      'E5 - G5 - B5 - C6 D6', 'B5 - - - G5 - E5 -', 'F5 - E5 - D5 - C5 D5', 'D5 - - - . . . .'] },
    drums: { hat: '....x.......x...', vol: 0.28 },
  },

  // Prólogo: el día de las llaves, con ilusión
  prologo: PROLOGO,
  // Montaje en avance rápido
  montaje: { ...PROLOGO, bpm: 150, drums: { kick: 'x...x...x...x...', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', vol: 0.5 } },

  // Mañana y mediodía: lo-fi de café (y frijoles)
  manana: {
    bpm: 88, swing: 0.16,
    chords: ['Fmaj7', 'Em7', 'Dm7', 'Cmaj7'],
    pad: { vol: 0.04, cutoff: 1400 },
    bass: { pattern: 'x.....x...x.....', oct: 2, vol: 0.11 },
    arp: { pattern: '0...2...1...3...', oct: 4, vol: 0.022, wave: 'pulse12' },
    lead: { vol: 0.047, wave: 'pulse25', bars: [
      '. A5 C6 - A5 G5 F5 -', 'E5 - G5 - . . D5 E5', 'F5 - A5 - G5 F5 E5 -', 'C5 - - - . . . .',
      '. A5 C6 - D6 C6 A5 -', 'G5 - B5 - . . A5 G5', 'F5 - A5 C6 - A5 G5 -', 'E5 - - - C5 - . .'] },
    drums: { kick: 'x.....x...x.....', snare: '....x.......x...', hat: '..x...x...x...x.', vol: 0.38 },
  },

  // Tarde: siesta perezosa
  tarde: {
    bpm: 78, swing: 0.2,
    chords: ['Bbmaj7', 'Gm7', 'Ebmaj7', 'F7sus4'],
    pad: { vol: 0.045, cutoff: 1200 },
    bass: { pattern: 'x.......x.o.....', oct: 2, vol: 0.11 },
    arp: { pattern: '0.2.3.2.1.2.3.2.', oct: 4, vol: 0.02, wave: 'triangle' },
    lead: { vol: 0.045, wave: 'pulse25', bars: [
      'D5 - - F5 - - A5 -', 'G5 - - - D5 - . .', 'Eb5 - G5 - Bb5 - A5 G5', 'F5 - - - . . . .',
      'D5 - F5 - Bb5 - C6 -', 'D6 - - - Bb5 - G5 -', 'G5 - F5 - Eb5 - D5 -', 'C5 - - - . . . .'] },
    drums: { kick: 'x.........x.....', snare: '....x.......x...', hat: '..x.......x.....', vol: 0.3 },
  },

  // Atardecer en Madrid: nostálgico
  atardecer: {
    bpm: 74, swing: 0.12,
    chords: ['Am7', 'Fmaj7', 'Cmaj7', 'G6'],
    pad: { vol: 0.05, cutoff: 1100 },
    bass: { pattern: 'x.......x.......', oct: 2, vol: 0.11 },
    arp: { pattern: '0.1.2.3.4.3.2.1.', oct: 4, vol: 0.028, wave: 'pulse12' },
    lead: { vol: 0.045, wave: 'triangle', bars: [
      'E5 - - C5 - - D5 E5', 'A5 - - - G5 - E5 -', 'G5 - - E5 - - D5 C5', 'D5 - - - . . . .',
      'E5 - - C5 - - D5 E5', 'A5 - - - C6 - B5 A5', 'G5 - E5 - D5 - C5 -', 'B4 - - - . . . .'] },
    drums: { kick: 'x.......x.......', hat: '....x.......x...', vol: 0.24 },
  },

  // Noche: luces de la ciudad, muy tranquila
  noche: {
    bpm: 64,
    chords: ['Em9', 'Cmaj7', 'Am7', 'B7sus4'],
    pad: { vol: 0.05, cutoff: 900 },
    bass: { pattern: 'x...............', oct: 2, vol: 0.1 },
    arp: { pattern: '0...2...4...2...', oct: 4, vol: 0.022, wave: 'bell' },
    lead: { vol: 0.04, wave: 'bell', bars: [
      'B5 - - - G5 - - -', 'E5 - - - . . G5 A5', 'C6 - - - B5 - A5 -', 'F#5 - - - . . . .',
      'B5 - - - D6 - - -', 'E6 - - - D6 - B5 -', 'A5 - - - G5 - F#5 -', 'E5 - - - . . . .'] },
  },

  // Zonas comunes y garaje: brisa de urbanización
  exterior: {
    bpm: 100, swing: 0.1,
    chords: ['D', 'Bm', 'G', 'A'],
    pad: { vol: 0.035, cutoff: 1600 },
    bass: { pattern: 'x...x.o.x...x.o.', oct: 2, vol: 0.11 },
    arp: { pattern: '0.1.2.1.0.1.2.1.', oct: 4, vol: 0.022, wave: 'pulse12' },
    lead: { vol: 0.045, wave: 'pulse25', bars: [
      'F#5 - A5 - D6 - A5 -', 'B5 - - - F#5 - . .', 'G5 - B5 - D6 - C#6 B5', 'A5 - - - . . E5 F#5',
      'F#5 - A5 - D6 - E6 -', 'F#6 - - - D6 - B5 -', 'G5 - B5 - A5 - G5 -', 'E5 - - - . . . .'] },
    drums: { kick: 'x.....x...x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', vol: 0.34 },
  },

  // Minijuegos: con ritmo pero sin agobiar
  minijuego: {
    bpm: 118, swing: 0.05,
    chords: ['Am', 'F', 'C', 'G'],
    pad: { vol: 0.03, cutoff: 1800 },
    bass: { pattern: 'x.x.o.x.x.x.o.x.', oct: 2, vol: 0.12 },
    arp: { pattern: '0.1.2.1.0.1.2.1.', oct: 4, vol: 0.02, wave: 'pulse12' },
    lead: { vol: 0.044, wave: 'pulse25', bars: [
      'A5 A5 C6 - A5 G5 E5 -', 'F5 F5 A5 - F5 E5 C5 -', 'E5 G5 C6 - B5 C6 G5 -', 'G5 - B5 - D6 - B5 -',
      'A5 A5 C6 - E6 D6 C6 -', 'A5 - F5 - A5 - C6 -', 'G5 - E5 - G5 - C6 -', 'B5 - D6 - G5 - - -'] },
    drums: { kick: 'x...x...x...x...', snare: '....x.......x...', hat: 'x.xxx.xxx.xxx.xx', vol: 0.42 },
  },

  // Sala de cine comunitaria
  cine: {
    bpm: 84, swing: 0.15,
    chords: ['Dm', 'Bb', 'F', 'A7'],
    pad: { vol: 0.045, cutoff: 1200 },
    bass: { pattern: 'x...o...x...o...', oct: 2, vol: 0.11 },
    arp: { pattern: '0.2.1.2.0.2.1.2.', oct: 4, vol: 0.02, wave: 'pulse12' },
    lead: { vol: 0.042, wave: 'square', bars: [
      'D5 - F5 - A5 - - -', 'Bb5 - - - A5 - G5 -', 'A5 - - - F5 - C5 -', 'C#5 - - - E5 - A4 -',
      'D5 - F5 - A5 - D6 -', 'D6 - - - C6 - Bb5 -', 'A5 - G5 - F5 - E5 -', 'D5 - - - . . . .'] },
    drums: { kick: 'x.......x.......', snare: '....x.......x...', hat: '..x...x...x...x.', vol: 0.28 },
  },

  // Carta final: «Noche de paz» en caja de música (3/4)
  carta: {
    bpm: 64, beats: 3,
    chords: ['C', 'C', 'C', 'C', 'G', 'G', 'C', 'C', 'F', 'F', 'C', 'C', 'F', 'F', 'C', 'C', 'G', 'G', 'C', 'C', 'C', 'G', 'C', 'C'],
    pad: { vol: 0.05, cutoff: 1000 },
    bass: { pattern: 'x...........', oct: 2, vol: 0.1 },
    arp: { pattern: '0...1...2...', oct: 4, vol: 0.02, wave: 'bell' },
    lead: { vol: 0.06, wave: 'bell', transpose: 12, bars: [
      'G4 - - A4 G4 -', 'E4 - - - - -', 'G4 - - A4 G4 -', 'E4 - - - - -',
      'D5 - - - D5 -', 'B4 - - - - -', 'C5 - - - C5 -', 'G4 - - - - -',
      'A4 - - - A4 -', 'C5 - - B4 A4 -', 'G4 - - A4 G4 -', 'E4 - - - - -',
      'A4 - - - A4 -', 'C5 - - B4 A4 -', 'G4 - - A4 G4 -', 'E4 - - - - -',
      'D5 - - - D5 -', 'F5 - - D5 B4 -', 'C5 - - - - -', 'E5 - - - - -',
      'C5 - - G4 E4 -', 'G4 - - F4 D4 -', 'C4 - - - - -', '- - - - - -'] },
  },

  // ---------------------------------------------------------------- modo infinito navideño
  // Villancicos populares de dominio público en versión chiptune de 16 bits.

  // «Jingle Bells» (J. L. Pierpont, 1857)
  xmasJingle: {
    bpm: 132,
    chords: ['C', 'C', 'C', 'C', 'F', 'C', 'D7', 'G', 'C', 'C', 'C', 'C', 'F', 'C', 'G7', 'C'],
    pad: { vol: 0.03, cutoff: 1600 },
    bass: { pattern: 'x...o...x...o...', oct: 2, vol: 0.11 },
    arp: { pattern: '0.2.1.2.0.2.1.2.', oct: 4, vol: 0.018, wave: 'pulse12' },
    lead: { vol: 0.05, wave: 'pulse25', bars: [
      'E5 - E5 - E5 - - -', 'E5 - E5 - E5 - - -', 'E5 - G5 - C5 - - D5', 'E5 - - - - - - -',
      'F5 - F5 - F5 - - F5', 'F5 - E5 - E5 - E5 E5', 'E5 - D5 - D5 - E5 -', 'D5 - - - G5 - - -',
      'E5 - E5 - E5 - - -', 'E5 - E5 - E5 - - -', 'E5 - G5 - C5 - - D5', 'E5 - - - - - - -',
      'F5 - F5 - F5 - - F5', 'F5 - E5 - E5 - E5 E5', 'G5 - G5 - F5 - D5 -', 'C5 - - - - - . .'] },
    drums: { kick: 'x.......x.......', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', vol: 0.36 },
  },

  // «We Wish You a Merry Christmas» (tradicional inglés), en 3/4
  xmasWish: {
    bpm: 138, beats: 3,
    chords: ['G', 'C', 'D', 'D', 'Em', 'C', 'D', 'G'],
    pad: { vol: 0.035, cutoff: 1400 },
    bass: { pattern: 'x...o...o...', oct: 2, vol: 0.1 },
    arp: { pattern: '0.1.2.1.2.1.', oct: 4, vol: 0.018, wave: 'bell' },
    lead: { vol: 0.055, wave: 'pulse25', bars: [
      'G5 - G5 A5 G5 F#5', 'E5 - E5 - E5 -', 'A5 - A5 B5 A5 G5', 'F#5 - D5 - D5 -',
      'B5 - B5 C6 B5 A5', 'G5 - E5 - D5 D5', 'E5 - A5 - F#5 -', 'G5 - - - D5 -'] },
    drums: { kick: 'x...........', snare: '....x...x...', hat: 'x.x.x.x.x.x.', vol: 0.3 },
  },

  // «Deck the Halls» (tradicional galés)
  xmasDeck: {
    bpm: 112, swing: 0.06,
    chords: ['C', 'C', 'G', 'C', 'C', 'C', 'G', 'C', 'G', 'C', 'D', 'G', 'C', 'C', 'F', 'C'],
    pad: { vol: 0.035, cutoff: 1500 },
    bass: { pattern: 'x.......o.......', oct: 2, vol: 0.11 },
    arp: { pattern: '0.1.2.1.0.1.2.1.', oct: 4, vol: 0.018, wave: 'bell' },
    lead: { vol: 0.055, wave: 'bell', bars: [
      'G5 - - F5 E5 - D5 -', 'C5 - D5 - E5 - C5 -', 'D5 E5 F5 D5 E5 - - D5', 'C5 - B4 - C5 - - -',
      'G5 - - F5 E5 - D5 -', 'C5 - D5 - E5 - C5 -', 'D5 E5 F5 D5 E5 - - D5', 'C5 - B4 - C5 - - -',
      'D5 - - E5 F5 - D5 -', 'E5 - - F5 G5 - D5 -', 'E5 F#5 G5 - A5 B5 C6 -', 'B5 - A5 - G5 - - -',
      'G5 - - F5 E5 - D5 -', 'C5 - D5 - E5 - C5 -', 'A5 A5 A5 G5 F5 - - E5', 'D5 - - - C5 - - -'] },
    drums: { kick: 'x.......x.......', snare: '....x.......x...', hat: '..x...x...x...x.', vol: 0.3 },
  },
};
