/* PUBLIC_CONTENT_ROUTES inventaría sus documentos. La interfaz pública es /; los demás documentos son alias hacia
 * sus modos y selecciones. La entrada de la reversa pasa de / a /arquitectura/; / es la portada con Experiencia y
 * Arquitectura, y reenvía las direcciones antiguas con consulta o fragmento. */

import { EXPERIENCE_SLUGS } from './experience-routes';
import { TERMINAL_GROUPS } from './terminal-groups';

export interface CanonicalRoute {
  path: string;
  title: string;
  kind: 'home' | 'world' | 'origin' | 'kernel' | 'territory' | 'models' | 'cosmogram' | 'elements' | 'about' | 'error' | 'method' | 'history' | 'compatibility' | 'styles' | 'portal' | 'experience' | 'experience-world' | 'object' | 'terminal' | 'machinery' | 'graph';
  targetWorldId?: string;
  description: string;
}

export const CANONICAL_ROUTES_P0: CanonicalRoute[] = [
  {
    path: '/arquitectura/',
    title: 'Medallo City Stack: La Computadora Ch’ixi',
    kind: 'home',
    description: 'Entrada por la Virtual Machine y la reversa Git de doce posiciones; lectura nativa y exploración del grafo bajo demanda.'
  },
  {
    path: '/mundos/tacita-de-plata/',
    title: 'MedaYork v0.1 · La Tacita de Plata',
    kind: 'world',
    targetWorldId: 'b01',
    description: 'MedaYork v0.1. La erección de la Villa, el pregón, el orden cívico y la Tacita de Plata.'
  },
  {
    path: '/mundos/capital-industrial/',
    title: 'Medetroit v0.2',
    kind: 'world',
    targetWorldId: 'b02',
    description: 'Medetroit v0.2. La pequeña Detroit de Gonzalo Arango, la capital industrial y las pistas de techno.'
  },
  {
    path: '/mundos/eterna-primavera/',
    title: 'Versión v1.5 — La Eterna (La Eterna Primavera)',
    kind: 'world',
    targetWorldId: 'b03',
    description: 'Versión v1.5: La Eterna | Framework: La Eterna Primavera. Optimización estética interna y camuflaje floral sobre la intoxicación fabril de Detroit.'
  },
  {
    path: '/mundos/medellin-de-las-nieves/',
    title: 'Versión v2.0 — Metrallo (Plata o plomo)',
    kind: 'world',
    targetWorldId: 'b04',
    description: 'Versión v2.0: Metrallo | Framework: Plata o plomo. Fork de Miami (hub mercantil, tráfico, aviación) y atmósfera de Medellín de las Nieves.'
  },
  {
    path: '/mundos/ciudad-podrida/',
    title: 'Crash — Mierdallo (No-Futuro)',
    kind: 'world',
    targetWorldId: 'b05',
    description: 'Crash: Mierdallo | Exploit: No-Futuro (Ciudad Podrida). Código destruido, virus temporal, vacío tras la explosión y tierra fértil para lo oscuro.'
  },
  {
    path: '/mundos/medallo-city/',
    title: 'Medallo City · Virtual Machine v3.0',
    kind: 'world',
    targetWorldId: 'b06',
    description: 'Medallo City es la Virtual Machine v3.0. La memética, el pop global y la ciudad que vuelve a ejecutar sus versiones.'
  },
  {
    path: '/mundos/medellinnovation/',
    title: 'Medallo City · Virtual Machine v3.0 (El Valle del Software)',
    kind: 'world',
    targetWorldId: 'b07',
    description: 'Medellinnovation y El Valle del Software dentro de Medallo City, Virtual Machine v3.0.'
  },
  {
    path: '/origen/',
    title: 'Versión v0 — Sitio de Aná',
    kind: 'origin',
    description: 'Versión v0: Sitio de Aná — la versión inicial: agrícola, indígena y colonial. Dependencia: Metellinum (Nuestra Señora de la Candelaria).'
  },
  {
    path: '/kernel/',
    title: 'Pachaboard: CPU, Programa Medellín, Zero-day bugs y RAM',
    kind: 'kernel',
    description: 'El Pachaboard, el kernel triangular: CPU, Programa Medellín, Zero-day bugs, RAM y glitches.'
  },
  {
    path: '/territorio/',
    title: 'Chasis territorial',
    kind: 'territory',
    description: 'Atmósfera, filos y cerros, laderas, ríos de oro y quebradas, valle, calles y edificios, Río Medellín (Canalización) y cloacas y túneles.'
  },
  {
    path: '/modelos/',
    title: 'Forks Foráneos y Espejos Urbanos',
    kind: 'models',
    description: 'Dependencias, APIs, API Gateway, kernels externos, I/O y mods: Metellinum, New York, Detroit, Miami, Silicon Valley, Miamification, Medellificación, Made in Medellín, Rizoma Punk, Ultrarresistencia, La Ciudad Podrida, Guayaquil, MedaYork, Medetroit y Ciudad Primavera.'
  },
  {
    path: '/cosmograma/',
    title: 'El Cosmograma Tripartito',
    kind: 'cosmogram',
    description: 'Hanan Pacha, Kay Pacha y Uku Pacha: planos de lectura de la máquina, con sus conexiones situadas.'
  },
  {
    path: '/elementos/',
    title: 'Los Cinco Elementos',
    kind: 'elements',
    description: 'Agua, fuego, tierra, aire y éter: afinidades elementales de las versiones, las dependencias, los kernels externos y el chasis territorial.'
  },
  {
    path: '/acerca/',
    title: 'Estatuto Epistemológico y Método',
    kind: 'about',
    // Ya no es una página; la dirección reenvía cada ancla al estatuto, al final del método, o a la terminal
    description: 'Metodología de ingeniería reversa, fuentes primarias y distinciones archivísticas.'
  }
];

export const ERROR_ROUTE: CanonicalRoute = {
  path: '/404.html',
  title: '404 // Bifurcación Desconocida',
  kind: 'error',
  description: 'Esta dirección no existe en Visaje Decoder.'
};

/* Portada y Experiencia; sus mundos son páginas en blanco por ahora. Solo las versiones. /objeto/ reenvía a
 * Experiencia. */
// Las listas siguientes se marcan puras: el grafo del cliente importa este
// manifiesto solo por CANONICAL_ROUTES_P0 y el bundler puede descartarlas.
export const EXPERIENCE_ROUTES:CanonicalRoute[]=/*#__PURE__*/ ([
  {path:'/',title:'Visaje Decoder · Medallo City Navigator',kind:'experience',description:'Consola de la máquina-ciudad, servida directamente en el inicio; modos y selecciones en su consulta.'},
  {path:'/experiencia/',title:'Experiencia · Mundos de Medallo City Navigator',kind:'compatibility',description:'Dirección anterior; reenvía al inicio y conserva la selección.'},
  {path:'/objeto/',title:'Objeto · Reenvío a Experiencia',kind:'object',description:'Experiencia reúne el hub y el objeto; esta dirección reenvía allí.'}
] as CanonicalRoute[]).concat(/*#__PURE__*/ EXPERIENCE_SLUGS.map(world=>({path:world.href,title:`${world.title} · Experiencia`,kind:'experience-world' as const,targetWorldId:world.nodeId,description:`Mundo ${world.pad} de Experiencia; dirección de compatibilidad hacia la consola.`})));

export const PUBLIC_CONTENT_ROUTES:CanonicalRoute[]=/*#__PURE__*/ CANONICAL_ROUTES_P0.concat([
  {path:'/circuito/',title:'Circuito',kind:'compatibility',description:'Abre el modo Circuito en la consola del inicio.'},
  {path:'/maquinaria/',title:'Maquinaria',kind:'machinery',description:'Representación tridimensional del sistema con búsqueda, grupos e inspección canónica; grafo y arquitectura preservados.'},
  {path:'/metodo/',title:'Log de reversa',kind:'method',description:'El artículo del Método.'},
  {path:'/historial/',title:'Historial',kind:'history',description:'Acontecimientos con fechas, fuentes e incertidumbres.'},
  {path:'/terminal/',title:'Terminal',kind:'terminal',description:'Todo el modelo en texto, sin capítulos: piezas, conexiones, afirmaciones, fuentes, acontecimientos y el log de método, con filtros y comandos.'},
  {path:'/recorridos/',title:'Direcciones anteriores',kind:'compatibility',description:'Notas conservadas y equivalencias de las direcciones retiradas.'},
  {path:'/estilos/',title:'Estilos',kind:'styles',description:'Muestra de los componentes y estados de presentación.'}
], EXPERIENCE_ROUTES, /*#__PURE__*/ TERMINAL_GROUPS.map(g=>({path:`/terminal/${g.key}/`,title:`Terminal · ${g.label}`,kind:'terminal' as const,description:`Los archivos de ${g.label} en la terminal, con el índice completo.`})));

/* Rutas públicas independientes fuera de los alias de compatibilidad de `[...legacy].astro`. */
export const STANDALONE_PUBLIC_ROUTES: CanonicalRoute[] = /*#__PURE__*/ [
  { path: '/grafo/', title: 'El grafo abierto · Medallo City Navigator', kind: 'graph', description: 'Descarga abierta del grafo de Medallo City en JSON, GraphML y diez tablas CSV.' }
];

