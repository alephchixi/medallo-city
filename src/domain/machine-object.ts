/* Qué objeto técnico es cada pieza y qué hace, en una línea. Se lee encima del nombre, también en cifra: lo
 * cifrado es la ciudad y no los objetos con que se lee. Por eso ninguna línea nombra un lugar, una fecha o una
 * obra. Sale del tipo de la pieza, de su capa y de su clasificación, tal como están en la semilla: no la cambia
 * ni afirma nada de la ciudad. Las palabras son las del glosario. */
import type { NodeRecord, RelationKind } from './types';

export type MachineObject = [term: string, text: string];

export const MACHINE_OBJECTS = {
  init: ['INIT', 'la primera configuración de la ciudad: desde aquí empieza la cuenta.'],
  version: ['Versión', 'una manera entera de correr la ciudad, con su lema, sus reglas y su sonido.'],
  framework: ['Framework', 'el lema con que su versión se organiza y se presenta.'],
  placa: ['Placa madre', 'a ella se conectan las reglas, los procesos, la memoria y las fallas de la ciudad.'],
  programa: ['Programa', 'la lista de reglas que la ciudad vuelve a correr en cada versión.'],
  cpu: ['CPU', 'ejecuta lo que el programa manda, con seis verbos.'],
  bugs: ['Zero-day bugs', 'las fallas que el programa no previó y que le contestan desde adentro.'],
  glitches: ['Glitches', 'los desajustes pegados por fuera a la placa.'],
  regla: ['Regla del programa', 'una orden que la ciudad vuelve a correr en cada versión.'],
  verbo: ['Verbo de la CPU', 'una operación con que la ciudad cumple sus reglas.'],
  bug: ['Zero-day bug', 'una falla que el programa no previó y que le contesta desde adentro.'],
  ram: ['RAM', 'la memoria de trabajo, donde lo que se contradice está presente a la vez.'],
  glitch: ['Glitch', 'un desajuste pegado a la placa, por fuera de su centro.'],
  gui: ['GUI', 'la cara que la ciudad muestra y con la que lee a quien llega.'],
  gpu: ['GPU', 'el procesador de imágenes. De aquí salen las visiones de la ciudad.'],
  psu: ['PSU', 'la fuente de poder. Reparte los cinco elementos entre las piezas.'],
  elementos: ['Elementos', 'las cinco energías que alimentan la fuente de poder.'],
  elemento: ['Elemento', 'una de las cinco energías que alimentan la fuente de poder.'],
  cosmograma: ['Cosmograma', 'los tres mundos donde se sitúan las piezas.'],
  plano: ['Plano del cosmograma', 'uno de los tres mundos donde se sitúan las piezas.'],
  chasis: ['Chasis', 'la caja que sostiene todo lo demás: el valle.'],
  soporte: ['Pieza del chasis', 'una parte del valle sobre la que se apoyan las demás piezas.'],
  librerias: ['Librerías', 'los modelos de ciudad que Medellín importa, reunidos.'],
  dependencia: ['Dependencia', 'una ciudad ajena de la que Medellín importa código para correr.'],
  kernel: ['Kernel externo', 'lo que hace andar a una ciudad importada, en tres elementos.'],
  io: ['I/O', 'lo que manda una ciudad importada y lo que la calle de Medellín le devuelve.'],
  api: ['API interna', 'una puerta por donde la ciudad se ofrece a las demás.'],
  apiExterna: ['API externa', 'una puerta por donde otra ciudad se le ofrece a Medellín.'],
  gateway: ['API Gateway', 'la portería que decide qué sale con sello de ciudad y qué vuelve.'],
  mod: ['Mod', 'una variante que se abre desde una versión sin reemplazarla.'],
  commit: ['Commit', 'un cambio con fecha en la historia de su versión.'],
  estado: ['Estado del sistema', 'cómo está la ciudad entera en un momento dado.'],
  crash: ['Crash', 'el momento en que el sistema entero se cae.'],
  reboot: ['Reboot', 'el sistema vuelve a arrancar, con lo que quedó.'],
  distribucion: ['Distribución', 'algo que la ciudad empaqueta y pone a circular.'],
  usuarios: ['Usuarios', 'quienes entran a la ciudad, y el papel que ella les asigna.'],
  perfilamiento: ['Perfilamiento', 'la operación con que la ciudad clasifica a quien entra.'],
  permisos: ['Permisos', 'lo que cada quien puede hacer, y por dónde puede pasar.'],
  perfiles: ['Perfiles', 'los papeles y las etiquetas que la ciudad reparte.'],
  rol: ['Rol', 'un papel que la ciudad sabe reconocer.'],
  etiqueta: ['Etiqueta', 'una palabra que clasifica a alguien, y que se puede rechazar o hacer propia.'],
  metodo: ['Método', 'la manera de escuchar con que se abre esta máquina.'],
  estatuto: ['Estatuto', 'qué respalda cada cosa que se lee aquí.'],
  exploit: ['Exploit', 'una entrada que aprovecha una falla de su versión.'],
  infraestructura: ['Infraestructura', 'algo construido sin lo que su versión no corre.'],
  registro: ['Registro', 'lo que su versión dejó sonando, dicho o bailado.'],
  entrada: ['Entrada', 'un apunte de su versión, con su relato y sus fuentes.'],
  circulacion: ['Circulación', 'lo que corre por dentro de la ciudad y la mantiene andando.'],
  acontecimiento: ['Acontecimiento', 'algo que pasó en una fecha, con las piezas que toca.'],
} satisfies Record<string, MachineObject>;
export type MachineObjectKey = keyof typeof MACHINE_OBJECTS;

/** Las piezas únicas, que no se confunden con las demás de su tipo. */
const PIECE: Record<string, MachineObjectKey> = {
  'programa-medellin': 'programa', cpu: 'cpu', 'zero-day-bugs': 'bugs', glitches: 'glitches',
  psu: 'psu', 'runtime-meridiano': 'gpu', modelos: 'librerias', territorio: 'chasis', 'perfiles-usuario': 'perfiles',
  cosmograma: 'cosmograma', elementos: 'elementos', acerca: 'estatuto', 'ext-miami': 'apiExterna',
  'b05-crash': 'crash', 'b06-reboot': 'reboot', 'b01-exploits': 'exploit', 'b05-no-futuro': 'exploit',
  // «La lengua que no quedó escrita»: lo contrario de un registro
  'ana-lengua': 'entrada',
};
const LAYER: Record<string, MachineObjectKey> = { program: 'regla', cpu: 'verbo', 'zero-day': 'bug', ram: 'ram' };
const KIND: Record<string, MachineObjectKey> = {
  origin: 'init', world: 'version', framework: 'framework', kernel: 'placa', glitch: 'glitch', gui: 'gui', element: 'elemento',
  'cosmogram-plane': 'plano', territory: 'soporte', 'external-model': 'dependencia', 'external-kernel': 'kernel', io: 'io', api: 'api',
  'api-gateway': 'gateway', mod: 'mod', commit: 'commit', state: 'estado', distribution: 'distribucion', 'user-layer': 'usuarios',
  profiling: 'perfilamiento', permissions: 'permisos', 'user-profile': 'rol', 'profile-tag': 'etiqueta', method: 'metodo',
};
const CLASS: [string, MachineObjectKey][] = [['infrastructure', 'infraestructura'], ['cultural', 'registro']];

/** Qué objeto es una pieza; `classification`, los valores de esa faceta en la semilla. */
export function objectKey(n: Pick<NodeRecord, 'id' | 'kind' | 'kernelLayer'>, classification: readonly string[] = []): MachineObjectKey {
  const own = PIECE[n.id] ?? (n.kernelLayer ? LAYER[n.kernelLayer] : undefined) ?? KIND[n.kind];
  return own ?? CLASS.find(([value]) => classification.includes(value))?.[1] ?? 'entrada';
}

/** Qué hace cada tipo de conexión, con su nombre. */
export const RELATION_LINES: Record<RelationKind, MachineObject> = {
  'reading-sequence': ['secuencia de lectura', 'el orden en que se leen las versiones. Todas corren a la vez.'],
  lineage: ['genealogía', 'de dónde viene una pieza: la otra le dejó algo.'],
  fork: ['fork', 'una copia que toma su propio camino.'],
  'fork-proposed': ['fork propuesto', 'una copia que alguien imaginó y que no llegó a correr del todo.'],
  analogy: ['analogía', 'una pieza se entiende mejor mirando la otra. Se parecen, y ninguna viene de la otra.'],
  reactivates: ['reactiva', 'una pieza vuelve a poner a correr algo de antes.'],
  tension: ['tensión', 'dos piezas se contradicen y ninguna gana.'],
  sustains: ['sostiene', 'una pieza le sirve de apoyo a la otra.'],
  transforms: ['transforma', 'una pieza cambia a la otra sin borrarla.'],
  manifests: ['manifiesta', 'una pieza se hace visible en la otra.'],
  configures: ['configura', 'una pieza le da forma a la otra.'],
  documents: ['documenta', 'una pieza deja registro de la otra.'],
  'opens-to': ['abre', 'una pieza le da paso a la otra.'],
  situates: ['sitúa', 'dice en qué mundo del cosmograma queda una pieza.'],
  imbues: ['afinidad elemental', 'uno de los cinco elementos le da su carácter a la otra pieza.'],
  executes: ['ejecuta', 'un verbo de la CPU corre una regla del programa.'],
  leaks: ['fuga', 'lo que una regla deja escapar y queda pegado por fuera, en un glitch.'],
  interfaces: ['interfaz', 'por donde dos piezas se hablan.'],
  circulates: ['circula', 'algo que pasa de una pieza a la otra.'],
  represents: ['representa', 'una pieza da la cara por la otra.'],
};
