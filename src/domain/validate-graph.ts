/* Medallo City — Validador del Grafo y Reglas de Integridad */

import type { NodeRecord, RelationRecord, ClaimRecord, ValidationIssue, ValidationResult } from './types';
import { RELATION_CATALOG, COSMOGRAM_PLANE_IDS } from './relation-catalog';
import { detectCycle } from './cycles';
import { KERNEL_LEGACY_IDS } from './schemas';

export function validateGraph(
  nodes: NodeRecord[],
  relations: RelationRecord[],
  claims: ClaimRecord[] = []
): ValidationResult {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];

  const nodeMap = new Map<string, NodeRecord>();
  for (const node of nodes) {
    if (nodeMap.has(node.id)) {
      errors.push({
        severity: 'error',
        code: 'DUPLICATE_NODE_ID',
        message: `El ID de nodo '${node.id}' está duplicado.`,
        entityId: node.id
      });
    }
    nodeMap.set(node.id, node);
  }

  // 1. Invariante: exactamente 7 mundos
  const worlds = nodes.filter((n) => n.kind === 'world');
  if (worlds.length !== 7) {
    errors.push({
      severity: 'error',
      code: 'INVALID_WORLD_COUNT',
      message: `Se requieren exactamente 7 mundos, pero se encontraron ${worlds.length}.`
    });
  }

  // Los tres planos del cosmograma comparten una sola clase.
  for (const [kind, ids] of [['world', ['b01','b02','b03','b04','b05','b06','b07']], ['origin',['init-ana-metellinum']], ['cosmogram-plane', COSMOGRAM_PLANE_IDS]] as const) {
    if (nodes.filter(n => n.kind === kind).map(n => n.id).sort().join(',') !== [...ids].sort().join(',')) errors.push({severity:'error',code:'CANONICAL_IDS_MISMATCH',message:`IDs canónicos incorrectos: ${kind}`});
  }
  // Los ocho IDs originales del kernel no desaparecen (IDs inmutables). Su tipo puede cambiar (k03, el Visaje, es
  // ahora la GUI), el ID no.
  for (const id of KERNEL_LEGACY_IDS) {
    if (!nodeMap.has(id)) errors.push({severity:'error',code:'CANONICAL_IDS_MISMATCH',message:`IDs canónicos incorrectos: el patrón original '${id}' no existe.`, entityId: id});
  }
  const orders = worlds.map(n => n.readingOrder);
  if (orders.some(o => o === undefined || !Number.isInteger(o)) || new Set(orders).size !== worlds.length) errors.push({severity:'error',code:'INVALID_READING_ORDER',message:'El orden de lectura debe ser entero y único.'});

  // 2. Invariante: INIT no es un mundo
  const initNode = nodeMap.get('init-ana-metellinum');
  if (initNode && initNode.kind === 'world') {
    errors.push({
      severity: 'error',
      code: 'INIT_CANNOT_BE_WORLD',
      message: 'INIT es un umbral fundacional (kind: origin), no debe ser un mundo.',
      entityId: 'init-ana-metellinum'
    });
  }

  // 3. Invariante: Modos de mundo específicos
  const b05 = nodeMap.get('b05');
  if (b05 && b05.worldMode !== 'crash') {
    errors.push({
      severity: 'error',
      code: 'B05_MUST_BE_CRASH',
      message: `El mundo B05 debe tener worldMode: 'crash', se encontró '${b05.worldMode}'.`,
      entityId: 'b05'
    });
  }

  const b06 = nodeMap.get('b06');
  if (b06 && b06.worldMode !== 'virtual-machine' && b06.worldMode !== 'runtime') {
    errors.push({
      severity: 'error',
      code: 'B06_MUST_BE_VIRTUAL_MACHINE',
      message: `El mundo B06 debe tener worldMode: 'virtual-machine', se encontró '${b06.worldMode}'.`,
      entityId: 'b06'
    });
  }

  for (const worldId of ['b01', 'b02', 'b03', 'b04', 'b07'] as const) {
    const w = nodeMap.get(worldId);
    if (w && w.worldMode !== 'version') {
      errors.push({
        severity: 'error',
        code: 'WORLD_MUST_BE_VERSION',
        message: `El mundo ${worldId} debe tener worldMode: 'version'.`,
        entityId: worldId
      });
    }
  }

  // 4. Invariante: cada patrón del kernel vive en una capa del triángulo (Programa Medellín, CPU, Zero-day bugs o
  // RAM); la RAM es exclusiva del taypi ch’ixi-chhixi y ningún otro nodo declara capa.
  const kernelPatterns = nodes.filter((n) => n.kind === 'kernel-pattern');
  for (const node of nodes) {
    if (node.kind === 'kernel-pattern' && !node.kernelLayer) {
      errors.push({ severity: 'error', code: 'KERNEL_LAYER_MISSING', message: `El patrón del kernel '${node.id}' no declara su capa (program, cpu, zero-day o ram).`, entityId: node.id });
    } else if (node.kind !== 'kernel-pattern' && node.kernelLayer) {
      errors.push({ severity: 'error', code: 'KERNEL_LAYER_OUTSIDE_KERNEL', message: `El nodo '${node.id}' declara capa del kernel pero no es un patrón del kernel.`, entityId: node.id });
    }
  }
  const ram = kernelPatterns.filter((n) => n.kernelLayer === 'ram');
  if (kernelPatterns.length > 0 && ram.length !== 1) {
    errors.push({ severity: 'error', code: 'KERNEL_RAM_NOT_EXCLUSIVE', message: `La RAM del kernel es exclusiva del taypi ch’ixi-chhixi: se esperaba 1 patrón en la capa 'ram', hay ${ram.length}.` });
  }

  // 4b. Cada kernel externo tiene exactamente tres elementos y se manifiesta en un fork ch’ixi o una API (si no, el
  // grafo no lo dibuja); ningún otro nodo declara elementos.
  for (const node of nodes) {
    if (node.kind === 'external-kernel' || node.kind === 'io') {
      if (node.elements?.length !== 3) {
        errors.push({
          severity: 'error',
          code: 'EXTERNAL_KERNEL_ELEMENTS',
          message: `El ${node.kind === 'io' ? 'I/O' : 'kernel externo'} '${node.id}' debe tener exactamente 3 elementos (tiene ${node.elements?.length ?? 0}).`,
          entityId: node.id
        });
      }
      // Advertencia (no error): las validaciones parciales traen solo algunas relaciones.
      const linked = node.kind === 'io'
        ? relations.some((r) => r.sourceId === node.id && r.kind === 'interfaces' && nodeMap.get(r.targetId)?.kind === 'external-kernel')
        : relations.some((r) => r.sourceId === node.id && r.kind === 'manifests' && ['external-model', 'api'].includes(nodeMap.get(r.targetId)?.kind ?? ''));
      if (!linked) {
        warnings.push({
          severity: 'warning',
          code: 'EXTERNAL_KERNEL_UNLINKED',
          message: `'${node.id}' no está enganchado a su figura (${node.kind === 'io' ? 'kernel externo' : 'fork ch’ixi o API'}).`,
          entityId: node.id
        });
      }
    } else if (node.elements) {
      errors.push({
        severity: 'error',
        code: 'ELEMENTS_OUTSIDE_EXTERNAL_KERNEL',
        message: `El nodo '${node.id}' declara elementos pero no es un kernel externo ni un I/O.`,
        entityId: node.id
      });
    }
  }

  // 5. Integridad referencial de relaciones
  const relationIds = new Set<string>();
  for (const rel of relations) {
    if (relationIds.has(rel.id)) {
      errors.push({
        severity: 'error',
        code: 'DUPLICATE_RELATION_ID',
        message: `El ID de relación '${rel.id}' está duplicado.`,
        entityId: rel.id
      });
    }
    relationIds.add(rel.id);

    if (!RELATION_CATALOG[rel.kind]) {
      errors.push({
        severity: 'error',
        code: 'INVALID_RELATION_KIND',
        message: `El tipo de relación '${rel.kind}' no pertenece al catálogo canónico.`,
        entityId: rel.id
      });
    }

    if (!nodeMap.has(rel.sourceId)) {
      errors.push({
        severity: 'error',
        code: 'ORPHAN_RELATION_SOURCE',
        message: `La relación '${rel.id}' apunta a un origen inexistente '${rel.sourceId}'.`,
        entityId: rel.id
      });
    }

    if (!nodeMap.has(rel.targetId)) {
      errors.push({
        severity: 'error',
        code: 'ORPHAN_RELATION_TARGET',
        message: `La relación '${rel.id}' apunta a un destino inexistente '${rel.targetId}'.`,
        entityId: rel.id
      });
    }

    // Solo los tres planos del cosmograma sitúan entidades.
    if (rel.kind === 'situates' && !(COSMOGRAM_PLANE_IDS as readonly string[]).includes(rel.sourceId)) {
      errors.push({
        severity: 'error',
        code: 'SITUATES_SOURCE_NOT_PLANE',
        message: `La relación '${rel.id}' es 'situates' pero su origen '${rel.sourceId}' no es Hanan, Kay ni Uku Pacha.`,
        entityId: rel.id
      });
    }

    // Solo un elemento impregna.
    if (rel.kind === 'imbues' && nodeMap.get(rel.sourceId)?.kind !== 'element') {
      errors.push({
        severity: 'error',
        code: 'IMBUES_SOURCE_NOT_ELEMENT',
        message: `La relación '${rel.id}' es 'imbues' pero su origen '${rel.sourceId}' no es un elemento.`,
        entityId: rel.id
      });
    }

    // La CPU ejecuta el programa; lo que se fuga, se fuga a un glitch.
    if (rel.kind === 'executes') {
      const from = nodeMap.get(rel.sourceId), to = nodeMap.get(rel.targetId);
      if (from?.kernelLayer !== 'cpu' || to?.kernelLayer !== 'program') {
        errors.push({ severity: 'error', code: 'EXECUTES_NOT_CPU_TO_PROGRAM', message: `La relación '${rel.id}' es 'executes' pero no va de una función de la CPU a un patrón del Programa Medellín.`, entityId: rel.id });
      }
    }
    if (rel.kind === 'interfaces' && (nodeMap.get(rel.sourceId)?.kind !== 'io' || nodeMap.get(rel.targetId)?.kind !== 'external-kernel')) {
      errors.push({ severity: 'error', code: 'INTERFACES_NOT_IO_TO_KERNEL', message: `La relación '${rel.id}' es 'interfaces' pero no va de un I/O a un kernel externo.`, entityId: rel.id });
    }
    if (rel.kind === 'leaks' && nodeMap.get(rel.targetId)?.kind !== 'glitch') {
      errors.push({ severity: 'error', code: 'LEAKS_TARGET_NOT_GLITCH', message: `La relación '${rel.id}' es 'leaks' pero su destino '${rel.targetId}' no es un glitch.`, entityId: rel.id });
    }

    if (!rel.explanation || rel.explanation.trim() === '') {
      warnings.push({
        severity: 'warning',
        code: 'MISSING_RELATION_EXPLANATION',
        message: `La relación '${rel.id}' carece de explicación editorial situada.`,
        entityId: rel.id
      });
    }
  }

  // 6. Invariante de aciclicidad en subgrafos DAG obligatorios (reading-sequence y lineage)
  for (const kind of ['reading-sequence', 'lineage'] as const) {
    const subRelations = relations.filter((r) => r.kind === kind);
    const cycle = detectCycle(subRelations);
    if (cycle) {
      errors.push({
        severity: 'error',
        code: 'CYCLE_IN_DAG_RELATION',
        message: `Se detectó un ciclo ilegal en las relaciones de tipo '${kind}': ${cycle.join(' -> ')}`
      });
    }
  }

  for (const world of worlds) {
    if (world.historicalTime !== null) {
      errors.push({
        severity: 'error',
        code: 'WORLD_HISTORICAL_TIME_MUST_BE_NULL',
        message: `El mundo '${world.id}' debe tener historicalTime: null en P0 para no fabricar fechas de sesión.`,
        entityId: world.id
      });
    }
  }

  // 8. Validación de claims
  const claimMap = new Map<string, ClaimRecord>();
  for (const c of claims) {
    claimMap.set(c.id, c);
    if (c.status === 'supported' && c.evidence.length === 0) {
      errors.push({
        severity: 'error',
        code: 'SUPPORTED_CLAIM_WITHOUT_EVIDENCE',
        message: `El claim '${c.id}' figura como 'supported' pero carece de evidencias primarias localizadas.`,
        entityId: c.id
      });
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
}
