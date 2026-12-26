import { VERSION_SECONDS } from './listening-thresholds';

/* Lo que dice «Sigue». Viaja en el HTML de la consola; `client/navigator/guide.js` pone los nombres. {0}, {1} y
 * {2} son, en las señales, la canción, la versión y la parte que abre; en lo sin leer, la parte y la versión.
 * Cada paso lleva su frase y el rótulo de su botón. */
export const GUIDE_COPY = {
  parts: ['el marco', 'las circulaciones', 'las piezas'],
  first: [`Empieza por «{0}»: a los ${VERSION_SECONDS} segundos abre el primer texto de la ciudad.`, 'Oír «{0}»'],
  stay: 'Quédate en «{0}»: su texto está por abrirse.',
  signal: ['{1}: falta oír «{0}», que abre {2}.', 'Oír «{0}»'],
  next: ['Sigue otra versión de la ciudad, {1}. Se empieza a abrir con «{0}».', 'Oír «{0}»'],
  voice: ['Falta oír «{0}», una voz que no es de una sola versión.', 'Oír «{0}»'],
  read: ['Se abrió y sigue sin leer: {1}, {0}.', 'Leer'],
  see: ['{0}: ya sonaron sus tres señales. Mira sus piezas en 3D.', 'Ver en 3D'],
  tied: '«{0}» tiene una conexión con esta pieza y sigue sin leer.',
  mate: '«{0}» es de la misma versión y sigue sin leer.',
  open: 'Leer «{0}»',
  route: ['¿Qué lleva de «{0}» a «{1}»? La Terminal dice el camino más corto, conexión por conexión.', 'Ver la ruta'],
  method: ['El Método cuenta cómo se oyó la ciudad y cómo se hizo esta consola.', 'Abrir el Método'],
  search: ['Busca un barrio, una canción o una palabra: la Terminal dice dónde está y qué señal la abre.', 'Buscar'],
};
