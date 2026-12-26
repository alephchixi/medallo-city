/* La consola se sirve en /. Las rutas históricas son alias de lectura; los enlaces públicos apuntan a los modos
 * del inicio. */
export const PORTAL_PATH = '/';
export const ARCHITECTURE_PATH = '/arquitectura/';
export const EXPERIENCE_PATH = '/';
/* El recorrido empieza dentro de Medellinnovation; la portada lleva allí, con la introducción cada vez. */

/* Git lleva al historial. Experiencia reúne el hub y el objeto en /experiencia/. La portada lleva directo a
 * Experiencia, y su enlace «código» abre este historial. */
export const GIT_PATH = '/historial/';

/* El código. En Experiencia vive dentro del objeto: «Abrir máquina» revela el tótem del núcleo, que lleva al
 * circuito. Sus páginas comparten un menú, que no aparece en Experiencia ni en los mundos que se abren desde
 * ella. */
/** El circuito: el grafo completo, en la Pachaboard de la reversa con la exploración abierta. */
export const CIRCUIT_PATH = '/?mode=circuit&node=kernel';
/** La terminal: todo el modelo en texto, con sus referencias y filtros. */
export const TERMINAL_PATH = '/terminal/';
/** Vuelta del código a Experiencia, con la máquina abierta. */
export const CODE_HOME_PATH = `${EXPERIENCE_PATH}?maquina=abierta`;
/* El método; al final reúne lo que antes estaba en Acerca. */
export const METHOD_PATH = '/metodo/';
/** El menú del código; `match` es el prefijo de ruta que lo marca como actual. */
export const CODE_MENU = [
  { label: 'Maquinaria', href: '/', match: '/maquinaria/' },
  { label: 'Circuito', href: CIRCUIT_PATH, match: ARCHITECTURE_PATH },
  { label: 'Historial', href: '/?mode=git', match: GIT_PATH },
  { label: 'Terminal', href: '/?mode=terminal', match: TERMINAL_PATH },
  { label: 'Método', href: '/?mode=terminal&file=%2Fterminal%2Fmetodo%2F', match: METHOD_PATH }
] as const;
