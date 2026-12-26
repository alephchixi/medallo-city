/* Medallo City — Catálogo Semántico de Relaciones Reglas de direccionalidad, simetría y restricciones de
 * aciclicidad. */

import type { RelationKind } from './types';

export interface RelationRule {
  kind: RelationKind;
  description: string;
  isSymmetric: boolean;
  mustBeAcyclic: boolean; // Si este subgrafo no admite ciclos
  defaultDirectionDescription: string;
}

export const RELATION_CATALOG: Record<RelationKind, RelationRule> = {
  'reading-sequence': {
    kind: 'reading-sequence',
    description: 'Secuencia editorial de lectura recomendada entre mundos o bloques.',
    isSymmetric: false,
    mustBeAcyclic: true, // Estrictamente DAG
    defaultDirectionDescription: 'sigue editorialmente hacia'
  },
  'lineage': {
    kind: 'lineage',
    description: 'Derivación explícita o herencia directa de un artefacto, código o práctica.',
    isSymmetric: false,
    mustBeAcyclic: true, // Estrictamente DAG
    defaultDirectionDescription: 'da origen o precede genealógicamente a'
  },
  'fork': {
    kind: 'fork',
    description: 'Bifurcación ontológica (fork ch’ixi) de código desde un modelo foráneo o programa matriz.',
    isSymmetric: false,
    mustBeAcyclic: true,
    defaultDirectionDescription: 'se bifurca hacia'
  },
  'fork-proposed': {
    kind: 'fork-proposed',
    description: 'Bifurcación o intento alternativo de ramificación que se separa del curso central.',
    isSymmetric: false,
    mustBeAcyclic: true,
    defaultDirectionDescription: 'se bifurca hacia'
  },
  'analogy': {
    kind: 'analogy',
    description: 'Resonancia conceptual o comparación estructural con un modelo externo u otra entidad.',
    isSymmetric: true,
    mustBeAcyclic: false,
    defaultDirectionDescription: 'resuena análogamente con'
  },
  'reactivates': {
    kind: 'reactivates',
    description: 'Patrón o lectura de partida hacia su reaparición situada; la recurrencia histórica necesita fechas y apoyo propios.',
    isSymmetric: false,
    mustBeAcyclic: false, // Puede tener recurrencias
    defaultDirectionDescription: 'reaparece en'
  },
  'tension': {
    kind: 'tension',
    description: 'Contacto antagónico o complementario con diferencias persistentes y transformación posible sin síntesis forzada. Simetría del vínculo no significa igualdad de poder.',
    isSymmetric: true, // Almacenamiento único, presentación no causal
    mustBeAcyclic: false,
    defaultDirectionDescription: 'mantiene tensión irresuelta con'
  },
  'sustains': {
    kind: 'sustains',
    description: 'Soporte material, energético, institucional o simbólico, con mecanismo y escala propios. Una potencia elemental no acredita suministro eléctrico.',
    isSymmetric: false,
    mustBeAcyclic: false, // Puede ciclar con transforms
    defaultDirectionDescription: 'sostiene bajo condiciones a'
  },
  'transforms': {
    kind: 'transforms',
    description: 'Modificación de una pieza o sus condiciones: infraestructuras sobre territorio y usuarios sobre categorías de perfilamiento.',
    isSymmetric: false,
    mustBeAcyclic: false, // Puede ciclar con sustains (ej. agua -> energía -> agua)
    defaultDirectionDescription: 'interviene o transforma a'
  },
  'manifests': {
    kind: 'manifests',
    description: 'Manifestación situada de un patrón, práctica o lectura en otra entidad, dentro o fuera del Pachaboard; no establece una causa.',
    isSymmetric: false,
    mustBeAcyclic: false,
    defaultDirectionDescription: 'se manifiesta a través de'
  },
  'configures': {
    kind: 'configures',
    description: 'Una pieza organiza la lectura de otra: frameworks, criterios, perfiles y permisos; decisión editorial, no causalidad histórica.',
    isSymmetric: false,
    mustBeAcyclic: true,
    defaultDirectionDescription: 'configura la lectura de'
  },
  'documents': {
    kind: 'documents',
    description: 'Reservado: las fuentes no son nodos. El apoyo documental se registra mediante claims y cotejos, sin aristas nodo–fuente.',
    isSymmetric: false,
    mustBeAcyclic: true,
    defaultDirectionDescription: 'respalda documentalmente a'
  },
  'opens-to': {
    kind: 'opens-to',
    description: 'Umbral de paso que habilita el acceso a un nuevo régimen o territorio.',
    isSymmetric: false,
    mustBeAcyclic: true,
    defaultDirectionDescription: 'abre paso o da umbral a'
  },
  'situates': {
    kind: 'situates',
    description:
      'Situación cosmológica: un plano del cosmograma (Hanan, Kay o Uku Pacha) sitúa una entidad en su dimensión. ' +
      'Conexión que atraviesa el grafo; no es causal, genealógica ni documental.',
    isSymmetric: false,
    mustBeAcyclic: true, // Solo los tres planos pueden ser origen: no puede ciclar
    defaultDirectionDescription: 'sitúa en su plano a'
  },
  'imbues': {
    kind: 'imbues',
    description:
      'Afinidad elemental: uno de los cinco elementos (agua, fuego, tierra, aire, éter) impregna una entidad. ' +
      'Lectura material y simbólica; no es causal, genealógica ni documental.',
    isSymmetric: false,
    mustBeAcyclic: true, // Solo los elementos pueden ser origen: no puede ciclar
    defaultDirectionDescription: 'impregna con su elemento a'
  },
  'executes': {
    kind: 'executes',
    description:
      'Ejecución: una función de la CPU del Pachaboard ejecuta un patrón del Programa Medellín; ' +
      'la acción que convierte la regla en operación. Lectura del proyecto, no causal ni documental.',
    isSymmetric: false,
    mustBeAcyclic: true, // Solo las funciones de la CPU pueden ser origen
    defaultDirectionDescription: 'ejecuta el patrón'
  },
  'leaks': {
    kind: 'leaks',
    description:
      'Contacto de un patrón o función con un glitch. Fallo, reproducción estructural, captura, interrupción y fuga pueden coexistir; no hay productividad o emancipación garantizadas.',
    isSymmetric: false,
    mustBeAcyclic: true, // Solo un glitch puede ser destino
    defaultDirectionDescription: 'se fuga hacia el glitch'
  },
  'interfaces': {
    kind: 'interfaces',
    description:
      'Entrada y salida: un I/O de tres elementos es lo que entra y sale de un kernel externo; ' +
      'lo que la calle devuelve al código importado. Se dibuja en espejo bajo el kernel.',
    isSymmetric: false,
    mustBeAcyclic: true, // Solo un I/O puede ser origen
    defaultDirectionDescription: 'es la entrada y salida del kernel'
  },
  'circulates': {
    kind: 'circulates',
    description: 'Paso situado de repertorios, objetos o signos entre registros. Preserva mediadores, condiciones y diferencia entre circulación, fabricación y origen.',
    isSymmetric: false,
    mustBeAcyclic: false,
    defaultDirectionDescription: 'circula hacia'
  },
  'represents': {
    kind: 'represents',
    description: 'Selección, exposición o representación de una entidad en otro registro; no reemplaza a lo representado ni describe a toda su población.',
    isSymmetric: false,
    mustBeAcyclic: false,
    defaultDirectionDescription: 'representa o selecciona de'
  }
};

/** Planos del cosmograma: los únicos orígenes válidos de una relación `situates`. */
export const COSMOGRAM_PLANE_IDS = ['cosmograma-hanan', 'cosmograma-kay', 'cosmograma-uku'] as const;

export const ELEMENT_IDS = ['elemento-agua', 'elemento-fuego', 'elemento-tierra', 'elemento-aire', 'elemento-eter'] as const;
