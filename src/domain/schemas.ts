/* Medallo City — Esquemas Zod para Validación de Colecciones Los esquemas son la fuente de los tipos
 * (src/domain/types.ts deriva con z.infer), de modo que contrato y validación no pueden divergir en silencio. */

import { z } from 'zod';
import { BOUND_VALUE, validBound, boundRange } from './time-bounds';

/* b07 es Medellinnovation (v3.0, framework El Valle del Software). */
export const WorldIdSchema = z.enum(['b01', 'b02', 'b03', 'b04', 'b05', 'b06', 'b07']);

/* Los ocho IDs originales del kernel siguen siendo inmutables (contrato), pero el kernel ya no tiene ocho
 * patrones fijos: cualquier id de un nodo `kernel-pattern` es válido como foco. */
export const KERNEL_LEGACY_IDS = ['k01', 'k02', 'k03', 'k04', 'k05', 'k06', 'k07', 'k08'] as const;
export const KernelIdSchema = z.string().min(1);

/* Capa del kernel triangular a la que pertenece un patrón. `program`: aro Programa Medellín · `cpu`: aro de
 * funciones de la CPU · `zero-day`: aro de Zero-day bugs · `ram`: el taypi ch’ixi-chhixi, en el centro. */
export const KernelLayerSchema = z.enum(['program', 'cpu', 'zero-day', 'ram']);

export const NodeKindSchema = z.enum([
  'world',
  'framework',
  'user-layer',
  'profiling',
  'user-profile',
  'profile-tag',
  'permissions',
  'origin',
  'kernel',
  'kernel-pattern',
  'concept',
  'commit',
  'state',
  'distribution',
  'territory',
  'external-model',
  'api',
  'api-gateway',
  // Kernel externo de tres elementos bajo su fork ch’ixi o API
  'external-kernel',
  // Uno de los cinco elementos (agua, fuego, tierra, aire, éter)
  'element',
  // Componente del kernel (Programa Medellín, CPU, Zero-day bugs) o categoría Glitch
  'kernel-component',
  // Glitch, fuga del código adherida al kernel por fuera del triángulo
  'glitch',
  // Runtime autónomo conectado a un plano del cosmograma
  'runtime',
  // Hardware del stack: la PSU (fuente de poder) y la GPU (Meridiano psicotrópico)
  'hardware',
  // Mod, versión distinta de la ciudad que se bifurca de una versión (La Ciudad Podrida)
  'mod',
  // I/O de tres elementos bajo un kernel externo, en espejo
  'io',
  // Elemento de interfaz gráfica (GUI): el Visaje, sobre la GPU
  'gui',
  // Una sola clase para los tres planos del cosmograma (Hanan, Kay, Uku)
  'cosmogram-plane',
  'reference',
  'material',
  'manuscript',
  'composition',
  'method'
]);

export const EditorialStatusSchema = z.enum([
  'project-decision',
  'interpretation',
  'pending-verification',
  'documented',
  'disputed'
]);

export const NavigationTargetSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('page'),
    path: z.string().min(1)
  }),
  z.object({
    kind: z.literal('anchor'),
    ownerId: z.string().min(1),
    anchor: z.string().min(1)
  }),
  z.object({
    kind: z.literal('unavailable'),
    reason: z.string().min(1)
  })
]);

// Los límites de un nodo usan la misma forma que los de un acontecimiento (AAAA, AAAA-MM, AAAA-MM-DD o -AAAA para
// años antes de la era común).
export const HistoricalTimeSchema = z.object({
  start: z.string().regex(BOUND_VALUE).nullable(),
  end: z.string().regex(BOUND_VALUE).nullable(),
  precision: z.enum(['day', 'month', 'year', 'decade', 'century', 'range', 'unknown']),
  status: z.enum(['documented', 'approximate', 'disputed', 'unknown']),
  sourceIds: z.array(z.string())
}).superRefine((time, ctx) => {
  const bounds = [time.start, time.end].map(value => {
    if (value === null) return null;
    const parts = value.replace(/^-/, '').split('-').length;
    const precision = ['range', 'unknown'].includes(time.precision)
      ? parts === 3 ? 'day' : parts === 2 ? 'month' : 'year'
      : time.precision;
    return {value, precision};
  });
  for (const bound of bounds) if (bound && !validBound(bound))
    ctx.addIssue({code:'custom',message:'Fecha o precisión histórica inválida'});
  const [from, to] = bounds;
  if (from && to && validBound(from) && validBound(to) && boundRange(from)[0] > boundRange(to)[1])
    ctx.addIssue({code:'custom',message:'Intervalo histórico invertido'});
}).nullable();

export const WorldModeSchema = z.enum(['version', 'crash', 'virtual-machine', 'runtime']);

/* Una pieza puede declarar también el Sitio de Aná, que es versión (v0) sin ser uno de los siete bloques.
 * `WorldIdSchema` no cambia: sigue nombrando los mundos que tienen bloque, página y llave de escucha propios. */
export const PieceWorldIdSchema = z.enum([...WorldIdSchema.options, 'init-ana-metellinum']);

export const NodeRecordSchema = z.object({
  id: z.string().min(1),
  kind: NodeKindSchema,
  title: z.string().min(1),
  subtitle: z.string().optional(),
  aliases: z.array(z.string()).default([]),
  summary: z.string().min(1),
  /* Estatuto y límites de la pieza. `summary` dice lo que se oye; esto se lee en la Terminal y en el cajón de
   * evidencia. */
  limits: z.string().min(1).optional(),
  worldMode: WorldModeSchema.optional(),
  parentId: z.string().optional(),
  worldIds: z.array(PieceWorldIdSchema).default([]),
  readingOrder: z.number().optional(),
  historicalTime: HistoricalTimeSchema,
  status: EditorialStatusSchema,
  sourceIds: z.array(z.string()).default([]),
  claimIds: z.array(z.string()).default([]),
  navigation: NavigationTargetSchema,
  /* Elementos de un kernel externo o de un I/O, exactamente tres; ver validate-graph. */
  elements: z.array(z.string().min(1)).optional(),
  /* Capa del kernel triangular (solo nodos `kernel-pattern`; ver validate-graph). */
  kernelLayer: KernelLayerSchema.optional()
});

export const RelationKindSchema = z.enum([
  'reading-sequence',
  'lineage',
  'fork',
  'fork-proposed',
  'analogy',
  'reactivates',
  'tension',
  'sustains',
  'transforms',
  'manifests',
  'configures',
  'documents',
  'opens-to',
  'situates',
  // Afinidad elemental (solo un elemento puede ser origen)
  'imbues',
  // Una función de la CPU ejecuta un patrón del Programa Medellín
  'executes',
  // Contacto con un glitch, sin garantía de productividad o emancipación.
  'leaks',
  // Un I/O es la entrada y salida de un kernel externo
  'interfaces',
  // Circulación situada y representación, distintas de genealogía o causalidad.
  'circulates',
  'represents'
]);

export const RelationRecordSchema = z.object({
  id: z.string().min(1),
  sourceId: z.string().min(1),
  targetId: z.string().min(1),
  kind: RelationKindSchema,
  label: z.string().min(1),
  explanation: z.string().min(1),
  status: EditorialStatusSchema,
  sourceIds: z.array(z.string()).default([]),
  claimIds: z.array(z.string()).default([])
});

export const ClaimKindSchema = z.enum(['historical', 'interpretive', 'project-decision']);
export const ClaimStatusSchema = z.enum(['pending', 'supported', 'disputed']);
export const EvidenceSupportSchema = z.enum(['supports', 'qualifies', 'contradicts']);

export const ClaimRecordSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
  kind: ClaimKindSchema,
  status: ClaimStatusSchema,
  evidence: z.array(z.object({
    sourceId: z.string().min(1),
    locator: z.string().min(1),
    support: EvidenceSupportSchema
  })).default([])
});

export const SourceKindSchema = z.enum([
  'archive',
  'historical-archive',
  'archive-document',
  'book',
  'academic',
  'academic-paper',
  'document',
  'phonogram',
  'press',
  'audiovisual',
  'oral',
  'oral-testimony',
  'sound-archive'
]);

export const SourceRecordSchema = z.object({
  id: z.string().min(1),
  kind: SourceKindSchema,
  title: z.string().min(1),
  author: z.string().optional(),
  year: z.union([z.number().int(), z.string()]).optional(),
  repository: z.string().optional(),
  locator: z.string().optional(),
  url: z.url().optional(),
  notes: z.string().optional()
});
