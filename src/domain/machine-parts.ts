/* Las partes de la computadora, dichas desde que se entra. Lo que va en cifra es la ciudad; los objetos con que
 * se lee, nunca. Cada una dice qué es en una línea y se ubica: en su familia del Circuito, en su capa del núcleo
 * o en las circulaciones. Las palabras son las del glosario (`terminal-glossary.ts`), más cortas. */
export interface MachinePart {
  id: string;
  term: string;
  text: string;
  /** La familia del Circuito, tal como la titula `circuit.js`; o las piezas de una capa del núcleo; o las circulaciones, que
   * no tienen lugar fijo. */
  family?: string;
  layer?: 'zero-day';
  flows?: true;
}

export const MACHINE_PARTS: MachinePart[] = [
  { id: 'versiones', term: 'Versiones', family: 'versiones', text: 'Siete configuraciones de la ciudad, leídas como software. Corren a la vez y ninguna borra a otra.' },
  { id: 'pachaboard', term: 'Pachaboard', family: 'pachaboard', text: 'La placa madre: el Programa Medellín, la CPU, la RAM y los zero-day bugs.' },
  { id: 'circulaciones', term: 'Circulaciones', flows: true, text: 'Lo que corre por dentro: agua, oro, dinero, energía, sangre y nueve más. Cada una se abre escuchando.' },
  { id: 'zero-day', term: 'Zero-day bugs', layer: 'zero-day', text: 'Tensiones que corren desde el arranque y el programa no previó. La RAM las cruza sin resolverlas.' },
  { id: 'glitches', term: 'Glitches', family: 'glitches', text: 'Fugas pegadas al Pachaboard: colonialismo interno, neoliberalismo, crisis climática, conflicto armado.' },
  { id: 'dependencias', term: 'Dependencias', family: 'dependencias', text: 'Modelos de ciudad que Medellín importa, cada uno con su kernel: Metellinum, Nueva York, Detroit, Miami, Silicon Valley.' },
  { id: 'apis', term: 'APIs', family: 'apis', text: 'Las interfaces por donde la ciudad expone y pide imágenes: Medellificación, Miamification.' },
  { id: 'mods', term: 'Mods', family: 'mods', text: 'Variantes que se bifurcan de una versión sin reemplazarla: un barrio, una comunidad, un sueño de ciudad.' },
  { id: 'usuarios', term: 'Usuarios', family: 'usuarios', text: 'Las posiciones que recibe quien entra: perfiles, roles y etiquetas. Se pueden llevar, rechazar o devolver.' },
  { id: 'cosmograma', term: 'Cosmograma', family: 'cosmograma', text: 'Hanan, Kay y Uku Pacha: los tres planos que ordenan las piezas.' },
  { id: 'chasis', term: 'Chasis', family: 'chasis', text: 'El soporte: ríos, laderas, calles y subsuelo.' },
];
