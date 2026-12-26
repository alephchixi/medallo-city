/* Lo que responde `man` en la Terminal y lo que usa «Explicar». Las palabras salen del glosario de la semilla y
 * los tipos de conexión, de `machine-object.ts`: aquí no se escribe ninguna definición. `keys` son las palabras
 * que acepta `man`, sin tildes; `kinds`, los tipos de archivo o de conexión que se explican con esta línea;
 * `match`, las formas que se reconocen dentro de una lectura; `limits`, solo donde protege. */
import { glossaryFamilies, glossaryText } from './glossary';
import { RELATION_LINES } from './machine-object';
import { cleanTags } from './public-meta';

export interface GlossaryLine { term: string; text: string; keys: string[]; family: string; kinds?: string[]; match?: string[]; limits?: string }

const fold = (text: string) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-');

export const PIECE_TERMS: GlossaryLine[] = glossaryFamilies.flatMap(({ title, entries }) => entries.map((g) => ({
  term: g.term, text: glossaryText(g), keys: g.keys, family: title,
  ...(g.kinds?.length && { kinds: g.kinds }), ...(g.match?.length && { match: g.match }), ...(g.limits && { limits: cleanTags(g.limits) })
})));

/** Los que comparten nombre con una palabra del glosario («fork», «fuga», «tensión», «interfaz») se piden con «conexion-». */
export const RELATION_TERMS: GlossaryLine[] = Object.values(RELATION_LINES).map(([term, text]) => {
  const key = fold(term), taken = PIECE_TERMS.some((g) => g.keys.includes(key));
  return { term, text, keys: [taken ? `conexion-${key}` : key], family: 'Cómo se unen dos piezas', kinds: [term] };
});

/* La ayuda de la Terminal de la consola. Es texto: llega con el índice, no dentro del JavaScript. */
export const TERMINAL_HELP: [string, string][] = [
  ['ls [grupo]', 'Lista los archivos de un directorio.'],
  ['cat <nombre>', 'Abre una pieza, acontecimiento, fuente o entrada de método. Si sigue en cifra, dice qué señal la abre.'],
  ['concordancia <frase>', 'Busca en lecturas abiertas y en títulos de fuentes. Usa campo=, edicion= y voz= (comillas para valores de varias palabras), --sin-acentos o --variantes.'],
  ['grep <texto>', 'Busca en todo el texto, con nombres, títulos y alias. Acepta erratas y plurales, y dice qué señal abre lo cifrado. Escribir sin comando hace lo mismo.'],
  ['cd <grupo>', 'Cambia de directorio; cd .. vuelve al conjunto.'],
  ['man <palabra>', 'Dice qué quiere decir una palabra de la máquina: man kernel, man fork… Sin palabra, el glosario entero.'],
  ['sigue', 'Propone el paso siguiente, según lo que ya oíste y leíste.'],
  ['clear', 'Limpia la salida y la búsqueda, y vuelve al índice.'],
  ['pwd · tree · history', 'Dónde estás, el árbol con lo decodificado y los comandos escritos.'],
  ['status · decode', 'Cuánto de la máquina está decodificado y qué señales faltan por escuchar.'],
  ['listen <señal>', 'Pone a sonar una señal del Decodificador: escuchar decodifica.'],
  ['oir <pieza>', 'Pone a sonar la señal de la versión de esa pieza o, si sigue en cifra, la que falta para abrirla. No hay grabación por pieza.'],
  ['ruta <pieza> <pieza>', 'El camino más corto entre dos piezas, con la explicación de cada conexión en fila. Circuito, Historial y Terminal quedan filtrados a ese camino; «Todo, sin capa» lo suelta.'],
  ['declarar · separar · sostener · documentar <pieza>', 'Las cuatro operaciones de la oída sobre una pieza: desde dónde se oye, qué es hecho y qué lectura, qué deja sin llenar y por dónde llegó.']
];
/* Cada operación de la oída lee una línea del archivo de la pieza; `sostener` es la de sus límites. */
export const TERMINAL_OPS: Record<string, string> = { declarar: 'declarar', separar: 'separar', sostener: 'límites', documentar: 'documentar' };
/* Lo que responde `oir`: sin pista para ese mundo, y con ella. */
export const TERMINAL_OIR = ['esa pieza no tiene una señal de su versión.', 'Es la señal de su versión: no hay grabación por pieza.', 'ruta: no hay un camino entre esas dos piezas, o falta decodificar alguna. Uso: ruta b04 b05'];
export const TERMINAL_HELP_NOTE = '↑ y ↓ recuperan los comandos escritos. Tab completa nombres únicos.';
