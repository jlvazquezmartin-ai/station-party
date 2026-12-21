// Game data: colegas, lines, spots.
export const NPCS = [
  { id: 'stuntman', likes: ['cerveza', 'breakbeat', 'dnb', 'serranito', 'kebab', 'cana'], hard: true, at: [7, -10], hint: 'Llevo todo el día con el breakbeat en la cabeza y sin probar bocado.' },
  { id: 'jose', moto: '#C0272D', likes: ['cerveza', 'videojuego', 'pollo', 'langostino', 'pimiento', 'mosca', 'mpa3', 'mitsubishi', 'cogollo', 'pitillo', 'metallica', 'entradamoto'], at: [-4, -12], face: 0.6, hint: 'Estoy cansao, cansao, cansao.' },
  { id: 'david', likes: ['whisky', 'metallica', 'langostino', 'pimiento', 'mosca', 'pollo'], at: [-12, 10.4], hint: 'Hoy me pide el cuerpo rock del duro y algo fuerte pa’ beber.' },
  { id: 'sergio', likes: ['cerveza', 'pelicula', 'pollo', 'serranito', 'kebab', 'pizza', 'gambasajillo', 'puntillitas', 'chistorra', 'solomillo', 'cochinillo', 'gambas'], at: [8.5, 19], hint: 'Me apetece algo tranquilito: una cañita y una peli.' },
  { id: 'angel', likes: ['cerveza', 'pollo', 'videojuego', 'langostino', 'pimiento', 'mosca', 'mpa3', 'mitsubishi', 'cogollo', 'pitillo', 'breakbeat', 'dnb', 'cana'], at: [12, 26], hint: 'Hoy me apetece consola, buena música y algo de mantenimiento, illo.' },
  { id: 'antv', likes: ['cerveza', 'pollo', 'videojuego', 'langostino', 'pimiento', 'mosca', 'mpa3', 'mitsubishi', 'cogollo', 'pitillo', 'breakbeat', 'dnb', 'cana'], at: [-26, 9.5], hint: 'Operación 5 Haiku.' },
  { id: 'idris', likes: ['kebab', 'videojuego', 'langostino', 'pimiento', 'mosca', 'mpa3', 'mitsubishi', 'cogollo', 'pitillo', 'breakbeat', 'dnb', 'pollo'], at: [-17, 20], hint: 'Tengo un hambre que me comía un camello entero.' },
  { id: 'marco', likes: ['pizza', 'cerveza', 'langostino', 'pimiento', 'mosca', 'mpa3', 'mitsubishi', 'cogollo', 'pitillo', 'pollo'], at: [7, 0], hint: 'A mí esta noche hay que arrancarme, ¿eh?' },
  { id: 'mecanico', likes: ['cerveza', 'breakbeat', 'dnb', 'langostino', 'pimiento', 'mosca', 'mpa3', 'mitsubishi', 'cogollo', 'pitillo', 'serranito', 'gambasajillo', 'pollo'], at: [45.8, 18.8], hint: 'Hoy el cuerpo me pide mantenimiento.' },
  { id: 'cala', likes: ['cerveza', 'pelicula', 'metallica', 'gambasajillo', 'serranito'], at: [-15, -25], hint: 'Hoy me pide el cuerpo heavy y algo fresquito, pero de la buena.' },
  { id: 'destroyer', likes: ['cochinillo', 'langostino', 'pimiento', 'mosca', 'mpa3', 'mitsubishi', 'cogollo', 'pitillo', 'gambasajillo', 'serranito', 'cocacola', 'altavoz', 'breakbeat', 'dnb', 'gambas', 'pollo'], at: [-35, 2], hint: 'Yo con algo pa’ fumar y un buen asado me apaño.' },
  { id: 'carglass', moto: '#1E4FA3', likes: ['cerveza', 'entradamoto', 'pollo', 'gambasajillo', 'langostino', 'pimiento', 'mosca', 'mpa3', 'mitsubishi', 'cogollo', 'pitillo', 'gambas'], hard: true, at: [7, 33], face: 0, hint: 'Vengo del curro muerto, quillo.' },
  { id: 'daniele', likes: ['cerveza', 'pizza', 'langostino', 'pimiento', 'mosca', 'mpa3', 'mitsubishi', 'cogollo', 'pitillo', 'gambasajillo', 'serranito', 'chistorra', 'solomillo', 'gambas', 'pollo'], at: [-23.5, 25], hint: 'Echo de menos Italia, illo…' },
  { id: 'hugo', likes: ['cerveza', 'altavoz', 'pollo', 'langostino', 'pimiento', 'mosca', 'mpa3', 'mitsubishi', 'cogollo', 'pitillo'], at: [31, 10.3], hint: 'Necesito venirme arriba, primo.' },
  { id: 'garvao', likes: ['breakbeat', 'dnb', 'videojuego', 'pollo', 'langostino', 'pimiento', 'mosca', 'mpa3', 'mitsubishi', 'cogollo', 'pitillo'], at: [-15, 30], from: 20, hint: 'Llevo tres días jugando a la consola con los cascos puestos.' },
  { id: 'johnny', likes: ['cocacola', 'breakbeat', 'altavoz', 'chaleco', 'nautico'], hard: true, at: [42, 9.5], hint: 'Yo con un refresquito y musiquita, que me cuido.' },
  { id: 'lora', likes: ['cerveza', 'turbo', 'pollo', 'langostino', 'pimiento', 'mosca', 'mpa3', 'mitsubishi', 'cogollo', 'pitillo'], at: [33.3, -28.6], hint: 'El coche me va más lento que el caballo del malo.' },
  { id: 'juan', likes: ['cerveza', 'poker', 'pollo', 'langostino', 'pimiento', 'mosca', 'mpa3', 'mitsubishi', 'cogollo', 'pitillo'], at: [-12.5, 34], from: 18, hint: 'Tengo la batería al 2 %.' },
  { id: 'moy', likes: ['cocacola', 'puntillitas', 'pelicula', 'serranito'], at: [-20, 37], hint: 'Hoy no bebo, illo. Algo frito y una peli y soy feliz.' },
  { id: 'pedrola', likes: ['videojuego', 'chistorra', 'cbd'], at: [27, 17], hint: 'Tengo hambre y quiero algo pa’ relajarme, pero de lo legal, ¿eh?' },
  { id: 'salva', likes: ['detector', 'cana', 'langostino', 'pimiento', 'mosca', 'mpa3', 'mitsubishi', 'cogollo', 'pitillo', 'cbd', 'entradamoto', 'breakbeat', 'pollo'], hard: true, at: [-16.6, -30.6], hint: 'Mañana me voy de pesca o a buscar tesoros, ya veré.' },
  { id: 'victor', likes: ['whisky', 'solomillo', 'chistorra', 'breakbeat', 'dnb', 'langostino', 'pimiento', 'mosca', 'pollo'], hard: true, at: [10, -33], hint: 'Hoy quiero cenar en condiciones y con una copita, illo.' },
  { id: 'oscar', likes: ['ron', 'dnb', 'breakbeat', 'langostino', 'pimiento', 'mosca', 'mpa3', 'mitsubishi', 'cogollo', 'pitillo', 'pollo'], at: [-36, 30], hint: 'Hoy toca ron y bajos gordos.' },
  { id: 'ruano', likes: ['cerveza', 'langostino', 'pimiento', 'mosca', 'mpa3', 'mitsubishi', 'cogollo', 'pitillo', 'videojuego', 'dnb', 'metallica', 'breakbeat', 'pollo'], at: [-37, -38], hint: 'Si me traes algo pa’ espabilar, voy hasta andando.' },
  { id: 'guillermo', likes: ['cerveza', 'videojuego', 'gambas', 'langostino', 'pimiento', 'mosca', 'mpa3', 'mitsubishi', 'cogollo', 'pitillo', 'breakbeat', 'dnb', 'pollo'], at: [14, 42.5], hint: 'Yo con una fresquita, la consola y marisco, soy el rey.' },
];

// La cerveza vale para todo el mundo menos para Johnny y Antoñito Destroyer.
export const BEERS = ['cerveza'];
for (const n of NPCS) if (n.id !== 'johnny' && n.id !== 'destroyer') for (const b of BEERS) if (!n.likes.includes(b)) n.likes.push(b);

export const GIVER_SPOTS = {
  wilson: [6, -18], mackenzie: [-30, -25], pinomontano: [-22, 16.5], bachillera: [27, 10], gilio: [-8, -25], tresmil: [-36.5, 20],
};
export const GIVER_POOL = ['langostino', 'pimiento', 'mosca', 'pollo', 'mpa3', 'mitsubishi', 'cogollo', 'pitillo'];
export const GIVER_COUNT = 3;
export const GIVER_LINES = {
  wilson: 'Illo, toma esto. Me lo debe, ya hablamos.',
  mackenzie: 'Quillo, pa’ ti. Me lo debe, ¿eh?',
  pinomontano: '¡Ozú! Toma, toma… me lo debe, ya hablamos.',
  bachillera: 'Esto te lo guardaba yo. Me lo debe.',
  gilio: 'Venga, pa’ que veas. Me lo debe, primo.',
  tresmil: 'Toma, miarma. Ya hablamos… me lo debe.',
};

export const SALUDOS = ['¡Illo! ¡Illo!...', '¿Qué dice, loco?', '¿Cómo estás, su hermano?', '¿Qué pasa, society?', '¿Qué pasa, camarasa?', '¿Qué hace, rayolase?', '¿Ese loco del coco?', '¡Amo, el tío ahí!', '¿Qué dice su primo?', '¿Qué dice su colega?'];
export const SALUDO_DE = {
  hugo: ['¿Qué pasa, tronki?'],
  idris: ['Salam alaikum, hermano.'],
  destroyer: ['Hombre, por lo menos me llamas para algo, y no solo para pasar la ITV.'],
  daniele: ['Ciao, bello! ¿Qué dice, loco?', 'Mamma mia, Station! ¿Qué pasa, amico?', 'Ehi, fratello! Come stai?'],
  marco: ['Ciao, amico mio! ¿Qué dice, loco?', 'Ma dai, Station! ¿Qué pasa?', 'Ehi, bello! Tutto bene?'],
};
export const ASK_DE = {
  angel: 'Tengo que probar una impresora láser nueva que tengo en casa, pero bueno… a ver qué me ofreces.',
  david: 'Estoy muy liado con el taxi, pero bueno… ¿qué tienes que ofrecerme?',
};
export const ITALIANO = { yes: ['Perfetto!', 'Andiamo!', 'Che figata!', 'Va bene, va bene!'], no: ['Ma che dici...', 'Mamma mia...', 'Ma va!', 'Dai, no...'] };
export const INVITES = ['Illo, esta noche fiesta en mi casa, ¿te vienes?', 'Me monto un fiestón en el piso, ¿te apuntas o qué?'];
export const ASKS = ['¿Y qué me ofreces tú?', 'Depende… ¿qué hay allí, miarma?'];
export const YES = ['¡Arsa! Eso es otra cosa, me apunto.', 'Quillo, con eso voy hasta andando.', '¡Vamos p’allá!'];
export const NO = ['Ozú, illo, ¿eso es lo que traes? Paso.', 'Tela… búscate a otro, primo.'];
export const TRAP_NO = '¿Eso me vas a ofrecer? Vete al carajo.';
export const HARD_LINE = 'Coño, a ti te cuento por dos, que eres difícil de convencer.';

export const ITEM_SPOTS = [
  [-37, -45], [-37, -30], [-35, -15], [-37, 12], [-35, 38], [-25, -25], [-10, -26], [2, -26], [15, -25], [28, -25], [42, -25],
  [-14, -33], [0, -33], [16, -33], [-5, -15], [-3, -6], [-8.5, -1],
  [7, -15], [7, -4], [7, 4], [7, 15], [7, 28], [7, 38],
  [-30, 9.5], [-18, 9.5], [-8, 9.5], [12, 9.5], [25, 9.5], [44, 9.5],
  [-22, 14.5], [-14, 17], [-24, 30], [-12, 27.5], [-18, 39], [26, 22], [34, 16], [29, 25.5],
  [0, 42.5], [20, 42.5], [-20, 42.5], [40, 42.5],
];

// Spots for characters that come with a vehicle: [x, z, rot] (rot 0 = along x, 1 = along z)
export const VSPOTS = [
  [-26, -26.6, 0], [-6, -26.6, 0], [20, -26.6, 0], [40, -26.6, 0],
  [17, 7.6, 0], [27, 7.6, 0], [42, 7.6, 0], [-12, 7.6, 0],
  [-26, 41.6, 0], [-8, 41.6, 0], [22, 41.6, 0], [36, 41.6, 0],
  [4.3, -14, 1], [4.3, -2, 1], [4.3, 21, 1], [4.3, 35, 1],
  [-38.6, -44, 1], [-38.6, -18, 1], [-38.6, 16, 1], [-38.6, 36, 1],
];
export const FIXED = { mecanico: [45.8, 18.8], lora: [33.3, -28.6] };
export const BURGER = [30, 39.6];
export const ALAMEDA = [-18, 16.5];
export const TIENDA = [36, -43];
export const VAN = [34, -1.5];
export const PELU = [44.6, -43];
export const TALLER = [46.8, 16.8];
export const PARENTS = [-25, 7.2];
export const HOME = [31, -6];
export const START = [34.3, 0.15];

export const DIFFS = {
  facil: { name: 'Fácil', secs: 360, slots: 12, start: 8, active: 28, hardNeeds: 1, keepOnFail: true },
  normal: { name: 'Normal', secs: 240, slots: 10, start: 8, active: 24, hardNeeds: 2, keepOnFail: false },
  dificil: { name: 'Difícil', secs: 180, slots: 8, start: 6, active: 18, hardNeeds: 2, keepOnFail: false },
};
export const GOAL = 10;
