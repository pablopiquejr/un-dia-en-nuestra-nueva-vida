// Registro de minijuegos (GDD Fase 3: Pádel, Cocina, Gym, Piscina, PC y Cine, + Coworking).
import { PadelGame } from './padel.js';
import { PiscinaGame } from './piscina.js';
import { GimnasioGame } from './gimnasio.js';
import { CocinaGame } from './cocina.js';
import { ArcadeGame } from './arcade.js';
import { CineGame } from './cine.js';
import { CoworkingGame } from './coworking.js';
import { SolGame } from './sol.js';

export const MINIGAMES = {
  padel: { name: 'Pádel', make: (S) => new PadelGame(S) },
  voley: { name: 'Piscina · vóley acuático', make: (S) => new PiscinaGame(S, 'voley') },
  flotar: { name: 'Piscina · flotar', make: (S) => new PiscinaGame(S, 'flotar') },
  gimnasio: { name: 'Gimnasio', make: (S) => new GimnasioGame(S) },
  cocina: { name: 'Cocina (congrí)', make: (S, opts) => new CocinaGame(S, opts) },
  arcade: { name: 'PC · carreras', make: (S) => new ArcadeGame(S) },
  cine: { name: 'Cine (doble sesión)', make: (S) => new CineGame(S) },
  coworking: { name: 'Coworking', make: (S) => new CoworkingGame(S) },
  sol: { name: 'Tomar el sol (terraza)', make: (S) => new SolGame(S) },
};
