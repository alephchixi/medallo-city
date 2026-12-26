/**
 * Medallo City — Validación de la semilla cruda antes de indexar (M02.1–M02.3)
 * Cada mutación inválida falla aquí con un código accionable, antes de que
 * ContentRepository construya índices (donde los duplicados se silencian).
 *
 * Capa 1: esquemas Zod por registro (contrato = tipos).
 * Capa 2: integridad estructural (duplicados, huérfanos, referencias,
 *          ciclos de padres, aciclicidad de todo el catálogo, navegación,
 *          y coherencia estructural del estatuto editorial).
 */

import { z } from 'zod';
import type { NodeRecord, RelationRecord, ClaimRecord, SourceRecord, ValidationIssue, ValidationResult } from './types';
import {
  NodeRecordSchema,
  RelationRecordSchema,
  ClaimRecordSchema,
  SourceRecordSchema
} from './schemas';
import { RELATION_CATALOG } from './relation-catalog';
import { CANONICAL_ROUTES_P0 } from './routes-manifest';
import { detectCycle } from './cycles';

export function validateRawSeed(
  nodes: NodeRecord[],
  relations: RelationRecord[],
  claims: ClaimRecord[],
  sources: SourceRecord[]
): ValidationResult & {data?:{nodes:NodeRecord[];relations:RelationRecord[];claims:ClaimRecord[];sources:SourceRecord[]}} {
  const issues: ValidationIssue[] = [];
  const error = (code: string, message: string, entityId?: string) =>
    issues.push({ severity: 'error', code, message, entityId });

  // --- Capa 1: esquemas ---
  const zodLayer = <T>(
    label: string,
    schema: z.ZodType,
    records: readonly unknown[]
  ) => {
    const values:T[]=[];
    for (const record of records) {
      const parsed = schema.safeParse(record);
      if (!parsed.success) {
        const rid = (record as { id?: string } | null)?.id ?? '<sin id>';
        for (const issue of parsed.error.issues.slice(0, 5)) {
          const path = issue.path.map(String).join('.');
          error(`SCHEMA_${label.toUpperCase()}`, `${label} '${rid}' viola el contrato en '${path || '(raíz)'}': ${issue.message}`, rid);
        }
      }else values.push(parsed.data as T);
    }
    return values;
  };
  const parsedNodes=zodLayer<NodeRecord>('NODE', NodeRecordSchema, nodes);
  const parsedRelations=zodLayer<RelationRecord>('RELATION', RelationRecordSchema, relations);
  const parsedClaims=zodLayer<ClaimRecord>('CLAIM', ClaimRecordSchema, claims);
  const parsedSources=zodLayer<SourceRecord>('SOURCE', SourceRecordSchema, sources);

  if (issues.length) return { isValid: false, errors: issues, warnings: [] };
  nodes=parsedNodes;relations=parsedRelations;claims=parsedClaims;sources=parsedSources;

  // --- Capa 2: integridad por colección ---
  const checkDuplicates = (label: string, ids: string[]) => {
    const seen = new Set<string>();
    for (const id of ids) {
      if (seen.has(id)) {
        error(`DUPLICATE_${label}_ID`, `El ID de ${label.toLowerCase()} '${id}' está duplicado.`, id);
      }
      seen.add(id);
    }
  };
  checkDuplicates('NODE', nodes.map((n) => n.id));
  checkDuplicates('RELATION', relations.map((r) => r.id));
  checkDuplicates('CLAIM', claims.map((c) => c.id));
  checkDuplicates('SOURCE', sources.map((s) => s.id));

  const nodeMap = new Map(nodes.map((n) => [n.id, n] as const));
  const claimMap = new Map(claims.map((c) => [c.id, c] as const));
  const sourceMap = new Map(sources.map((s) => [s.id, s] as const));

  // Referencias de relaciones
  for (const rel of relations) {
    if (!nodeMap.has(rel.sourceId)) {
      error('ORPHAN_RELATION_SOURCE', `La relación '${rel.id}' apunta a un origen inexistente '${rel.sourceId}'.`, rel.id);
    }
    if (!nodeMap.has(rel.targetId)) {
      error('ORPHAN_RELATION_TARGET', `La relación '${rel.id}' apunta a un destino inexistente '${rel.targetId}'.`, rel.id);
    }
    for (const sid of rel.sourceIds) {
      if (!sourceMap.has(sid)) error('UNKNOWN_SOURCE_REFERENCE', `La relación '${rel.id}' cita la fuente inexistente '${sid}'.`, rel.id);
    }
    for (const cid of rel.claimIds) {
      if (!claimMap.has(cid)) error('UNKNOWN_CLAIM_REFERENCE', `La relación '${rel.id}' cita el claim inexistente '${cid}'.`, rel.id);
    }
  }

  // Referencias de nodos (claims y fuentes) + parent
  for (const node of nodes) {
    for (const cid of node.claimIds ?? []) {
      if (!claimMap.has(cid)) error('UNKNOWN_CLAIM_REFERENCE', `El nodo '${node.id}' cita el claim inexistente '${cid}'.`, node.id);
    }
    for (const sid of node.sourceIds ?? []) {
      if (!sourceMap.has(sid)) error('UNKNOWN_SOURCE_REFERENCE', `El nodo '${node.id}' cita la fuente inexistente '${sid}'.`, node.id);
    }
    if (node.historicalTime) {
      for (const sid of node.historicalTime.sourceIds) {
        if (!sourceMap.has(sid)) {
          error('UNKNOWN_SOURCE_REFERENCE', `La temporalidad de '${node.id}' cita la fuente inexistente '${sid}'.`, node.id);
        }
      }
    }
    if (node.parentId && !nodeMap.has(node.parentId)) {
      error('UNKNOWN_PARENT_REFERENCE', `El nodo '${node.id}' declara el padre inexistente '${node.parentId}'.`, node.id);
    }
    // Estatuto documentado sin respaldo (coherencia estructural)
    if (node.status === 'documented' && node.sourceIds.length === 0) {
      error('DOCUMENTED_NODE_WITHOUT_SOURCE', `El nodo '${node.id}' es 'documented' pero no cita ninguna fuente.`, node.id);
    }
  }

  // Declaraciones documentadas sin respaldo (relaciones)
  for (const rel of relations) {
    if (rel.status === 'documented' && rel.sourceIds.length === 0) {
      error('DOCUMENTED_RELATION_WITHOUT_SOURCE', `La relación '${rel.id}' es 'documented' pero no cita ninguna fuente.`, rel.id);
    }
  }

  // Ciclos de padres (contención editorial no puede ciclar)
  {
    const parentEdges = nodes
      .filter((n) => n.parentId)
      .map((n) => ({ sourceId: n.id, targetId: n.parentId as string }));
    const cycle = detectCycle(parentEdges);
    if (cycle) {
      error('PARENT_CYCLE', `Ciclo de contención detectado: ${cycle.join(' -> ')}`);
    }
  }

  // Aciclicidad de todos los tipos declarados acíclicos en el catálogo
  for (const rule of Object.values(RELATION_CATALOG)) {
    if (!rule.mustBeAcyclic) continue;
    const edges = relations.filter((r) => r.kind === rule.kind);
    const cycle = detectCycle(edges);
    if (cycle) {
      error('CYCLE_IN_DAG_RELATION', `Se detectó un ciclo ilegal en las relaciones de tipo '${rule.kind}': ${cycle.join(' -> ')}`);
    }
  }

  // Navegación estructural: rutas y propietarios de anclas
  for (const node of nodes) {
    const nav = node.navigation;
    if (!nav) {
      error('SCHEMA_NODE', `El nodo '${node.id}' carece de destino de navegación.`, node.id);
      continue;
    }
    if (nav.kind === 'page' && !CANONICAL_ROUTES_P0.some((r) => r.path === nav.path)) {
      error('NAV_PAGE_NOT_IN_MANIFEST', `El nodo '${node.id}' navega a la ruta '${nav.path}' que no está en el manifiesto canónico.`, node.id);
    }
    if (nav.kind === 'anchor' && !nodeMap.has(nav.ownerId)) {
      error('NAV_OWNER_MISSING', `El nodo '${node.id}' declara el propietario de ancla inexistente '${nav.ownerId}'.`, node.id);
    }
  }

  const ownerCycle = detectCycle(nodes.flatMap(n => n.navigation.kind === 'anchor' ? [{sourceId:n.id, targetId:n.navigation.ownerId}] : []));
  if (ownerCycle) error('NAV_OWNER_CYCLE', `Ciclo de propietarios: ${ownerCycle.join(' → ')}`);

  // Claims: respaldo no puede ser más fuerte que su evidencia
  for (const claim of claims) {
    for (const ev of claim.evidence) {
      if (!sourceMap.has(ev.sourceId)) error('UNKNOWN_SOURCE_REFERENCE', `Claim '${claim.id}': fuente inexistente '${ev.sourceId}'.`, claim.id);
    }
    if (claim.status === 'supported') {
      if (claim.evidence.length === 0) {
        error('SUPPORTED_CLAIM_WITHOUT_EVIDENCE', `El claim '${claim.id}' figura como 'supported' pero carece de evidencia.`, claim.id);
      }
      for (const ev of claim.evidence) {
        if (!sourceMap.has(ev.sourceId)) {
          error('UNKNOWN_SOURCE_REFERENCE', `El claim '${claim.id}' cita la fuente inexistente '${ev.sourceId}'.`, claim.id);
        }
        if (!ev.locator || ev.locator.trim() === '' || ev.locator.toUpperCase() === 'TBD') {
          error('CLAIM_LOCATOR_EMPTY', `El claim '${claim.id}' tiene un localizador vacío o genérico ('${ev.locator}').`, claim.id);
        }
      }
      if (
        claim.evidence.length > 0 &&
        claim.evidence.every((ev) => ev.support === 'contradicts')
      ) {
        error('SUPPORTED_CLAIM_ONLY_CONTRADICTION', `El claim '${claim.id}' figura como 'supported' pero toda su evidencia es contradictoria.`, claim.id);
      }
    }
  }

  const errors = issues.filter((i) => i.severity === 'error');
  return { isValid: errors.length === 0, errors, warnings: issues.filter((i) => i.severity === 'warning'),...(errors.length?{}:{data:{nodes,relations,claims,sources}}) };
}

/** Error agregado con todos los problemas de la semilla (mensaje accionable). */
export class SeedValidationError extends Error {
  readonly issues: ValidationIssue[];

  constructor(issues: ValidationIssue[]) {
    const listing = issues
      .slice(0, 20)
      .map((i) => `  [${i.code}] ${i.message}`)
      .join('\n');
    super(
      `La semilla viola el contrato (${issues.length} problema(s)). ` +
      `Corrige antes de indexar:\n${listing}` +
      (issues.length > 20 ? `\n  … y ${issues.length - 20} más` : '')
    );
    this.name = 'SeedValidationError';
    this.issues = issues;
  }
}
