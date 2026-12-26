/* Medallo City — Repositorio Central de Contenido y Acceso a Grafos Fuente única de verdad estructurada para
 * vistas, generadores y validadores. M02.1–M02.3: la semilla se valida (esquemas + integridad + invariantes)
 * ANTES de construir los índices; una mutación inválida lanza SeedValidationError con mensajes accionables y el
 * build falla. */

import type { NodeRecord, RelationRecord, ClaimRecord, SourceRecord, WorldId, KernelId, ValidationResult } from '../domain/types';
import { SEED_NODES } from '../data/seed/nodes';
import { SEED_RELATIONS } from '../data/seed/relations';
import { SEED_CLAIMS } from '../data/seed/claims';
import { SEED_SOURCES } from '../data/seed/sources';
import { validateGraph } from '../domain/validate-graph';
import { ELEMENT_IDS } from '../domain/relation-catalog';
import { validateRawSeed, SeedValidationError } from '../domain/seed-validation';
import { readISCExtension } from '../domain/isc-validation';
import type { ISCExtension } from '../domain/isc-schemas';
import { SEED_ISC_EXTENSION } from '../data/seed/isc';
import { publicClaims, publicExtensionView, publicNodes, publicRelations, publicSources } from '../domain/public-meta';

export class ContentRepository {
  private nodes: Map<string, NodeRecord>;
  private relations: RelationRecord[];
  private claims: Map<string, ClaimRecord>;
  private sources: Map<string, SourceRecord>;
  private subnodesByParent: Map<string, NodeRecord[]> = new Map();
  private relationsByNode: Map<string, RelationRecord[]> = new Map();
  private extension: ISCExtension | null = null;

  constructor(
    nodes: NodeRecord[] = SEED_NODES,
    relations: RelationRecord[] = SEED_RELATIONS,
    claims: ClaimRecord[] = SEED_CLAIMS,
    sources: SourceRecord[] = SEED_SOURCES,
    extension?: unknown,

    publico = false
  ) {
    // Validación completa de la semilla cruda antes de indexar (M02.1).
    // Zod, duplicados, huérfanos, referencias, ciclos de padres y del
    // catálogo, navegación y coherencia del estatuto editorial.
    const raw = validateRawSeed(nodes, relations, claims, sources);
    if (!raw.isValid) {
      throw new SeedValidationError(raw.errors);
    }

    ({nodes,relations,claims,sources}=raw.data!);

    // Invariantes del grafo (conteo de mundos, modos, kernel, fechas).
    const graph = validateGraph(nodes, relations, claims);
    if (!graph.isValid) {
      throw new SeedValidationError(graph.errors);
    }

    if (extension !== undefined) {
      const received = readISCExtension(extension, { nodes, relations, claims, sources });
      this.extension = received.compatible ? received.data : null;
      if (publico && this.extension) this.extension = publicExtensionView(this.extension);
    }

    if (publico) ({ nodes, relations, claims, sources } = { nodes: publicNodes(nodes), relations: publicRelations(relations), claims: publicClaims(claims), sources: publicSources(sources) });
    this.nodes = new Map(nodes.map((n) => [n.id, n] as const));
    this.relations = [...relations];
    this.claims = new Map(claims.map((c) => [c.id, c] as const));
    this.sources = new Map(sources.map((s) => [s.id, s] as const));

    // Índices compartidos O(1) para evitar barridos lineales redundantes (M09.2)
    for (const node of nodes) {
      if (node.parentId) {
        let list = this.subnodesByParent.get(node.parentId);
        if (!list) {
          list = [];
          this.subnodesByParent.set(node.parentId, list);
        }
        list.push(node);
      }
    }

    for (const rel of relations) {
      let srcList = this.relationsByNode.get(rel.sourceId);
      if (!srcList) {
        srcList = [];
        this.relationsByNode.set(rel.sourceId, srcList);
      }
      srcList.push(rel);

      let tgtList = this.relationsByNode.get(rel.targetId);
      if (!tgtList) {
        tgtList = [];
        this.relationsByNode.set(rel.targetId, tgtList);
      }
      tgtList.push(rel);
    }
  }

  // --- Nodos ---
  getAllNodes(): NodeRecord[] {
    return Array.from(this.nodes.values());
  }

  getNode(id: string): NodeRecord | undefined {
    return this.nodes.get(id);
  }

  getWorlds(): NodeRecord[] {
    return this.getAllNodes()
      .filter((n) => n.kind === 'world')
      .sort((a, b) => (a.readingOrder ?? 0) - (b.readingOrder ?? 0));
  }

  getSubnodesForWorld(worldId: WorldId): NodeRecord[] {
    return this.subnodesByParent.get(worldId) ?? [];
  }

  getKernelPatterns(): NodeRecord[] {
    return this.getAllNodes().filter((n) => n.kind === 'kernel-pattern');
  }

  getTerritoryNodes(): NodeRecord[] {
    return this.getAllNodes().filter((n) => n.kind === 'territory' && n.id !== 'territorio');
  }

  getExternalModels(): NodeRecord[] {
    return this.getAllNodes().filter((n) => (n.kind === 'external-model' || n.kind === 'api' || n.kind === 'api-gateway') && n.id !== 'modelos');
  }

  /* Los cinco elementos, en el orden canónico (agua, fuego, tierra, aire, éter). */
  getElementNodes(): NodeRecord[] {
    return ELEMENT_IDS.map((id) => this.nodes.get(id)).filter((n): n is NodeRecord => n?.kind === 'element');
  }

  /* Kernels externos de tres elementos, uno bajo cada dependencia. */
  getExternalKernels(): NodeRecord[] {
    return this.getAllNodes().filter((n) => n.kind === 'external-kernel');
  }

  /* Glitches adheridos al kernel, en el orden de la semilla. */
  getGlitchNodes(): NodeRecord[] {
    return this.getAllNodes().filter((n) => n.kind === 'glitch');
  }

  /* Componentes del kernel (Programa Medellín, CPU, Zero-day bugs) y la categoría Glitch. */
  getKernelComponents(): NodeRecord[] {
    return this.getAllNodes().filter((n) => n.kind === 'kernel-component');
  }

  /* Runtimes autónomos conectados al cosmograma (Meridiano psicotrópico). */
  getRuntimeNodes(): NodeRecord[] {
    return this.getAllNodes().filter((n) => n.kind === 'runtime');
  }

  /* Mods, versiones distintas de la ciudad. */
  getModNodes(): NodeRecord[] {
    return this.getAllNodes().filter((n) => n.kind === 'mod');
  }

  /* I/O de tres elementos bajo los kernels externos. */
  getIoNodes(): NodeRecord[] {
    return this.getAllNodes().filter((n) => n.kind === 'io');
  }

  /* Hardware del stack (PSU y GPU). */
  /* Elementos de interfaz gráfica (GUI): el Visaje. */
  getGuiNodes(): NodeRecord[] {
    return this.getAllNodes().filter((n) => n.kind === 'gui');
  }

  getHardwareNodes(): NodeRecord[] {
    return this.getAllNodes().filter((n) => n.kind === 'hardware');
  }

  getApiNodes(): NodeRecord[] {
    return this.getAllNodes().filter((n) => n.kind === 'api');
  }

  getMethodNodes(): NodeRecord[] {
    return this.getAllNodes().filter((n) => n.kind === 'method');
  }

  /** Getters tipados que sustituyen a los `filter(Boolean) as any[]` de las páginas (M02.2). */
  getClaimsForIds(ids: readonly string[]): ClaimRecord[] {
    return ids
      .map((id) => this.claims.get(id))
      .filter((c): c is ClaimRecord => c !== undefined);
  }

  getSourcesForIds(ids: readonly string[]): SourceRecord[] {
    return ids
      .map((id) => this.sources.get(id))
      .filter((s): s is SourceRecord => s !== undefined);
  }

  // --- Relaciones ---
  getAllRelations(): RelationRecord[] {
    return [...this.relations];
  }

  getRelationsForNode(nodeId: string): RelationRecord[] {
    return this.relationsByNode.get(nodeId) ?? [];
  }

  getRelationsByKind(kind: RelationRecord['kind']): RelationRecord[] {
    return this.relations.filter((r) => r.kind === kind);
  }

  getManifestationsForKernel(kernelId: KernelId): RelationRecord[] {
    return this.relations.filter(
      (r) => r.sourceId === kernelId && r.kind === 'manifests'
    );
  }

  // --- Claims y Fuentes ---
  getAllClaims(): ClaimRecord[] {
    return Array.from(this.claims.values());
  }

  getClaim(id: string): ClaimRecord | undefined {
    return this.claims.get(id);
  }

  getAllSources(): SourceRecord[] {
    return Array.from(this.sources.values());
  }

  /* Datos recibidos; la ficha canónica sigue disponible sin extensión. */
  getISCExtension(): ISCExtension | null { return this.extension; }
  getNodeExtension(id: string) { return this.extension?.nodeExtensions.find(n => n.nodeId === id); }
  getRelationExtension(id: string) { return this.extension?.relationExtensions.find(r => r.relationId === id); }
  getFicheForNode(id: string) { return this.extension?.ficheConfigs.find(f => f.nodeId === id); }
  getEventsForNode(id: string) { return this.extension?.events.filter(e => e.nodeIds.includes(id)) ?? []; }

  getSource(id: string): SourceRecord | undefined {
    return this.sources.get(id);
  }

  // --- Validación del Grafo ---
  validate(): ValidationResult {
    const raw = validateRawSeed(
      this.getAllNodes(),
      this.getAllRelations(),
      this.getAllClaims(),
      this.getAllSources()
    );
    const graph = validateGraph(
      this.getAllNodes(),
      this.getAllRelations(),
      this.getAllClaims()
    );
    return {
      isValid: raw.isValid && graph.isValid,
      errors: [...graph.errors, ...raw.errors],
      warnings: [...graph.warnings, ...raw.warnings]
    };
  }
}

// Instancia singleton por defecto
export const defaultRepository = new ContentRepository(SEED_NODES, SEED_RELATIONS, SEED_CLAIMS, SEED_SOURCES, SEED_ISC_EXTENSION, true);

export const seedRepository = new ContentRepository(SEED_NODES, SEED_RELATIONS, SEED_CLAIMS, SEED_SOURCES, SEED_ISC_EXTENSION);
