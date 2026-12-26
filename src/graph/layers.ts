import { defaultRepository as repo } from './repository';
import { buildFlows } from './flows';
import { versionId } from '../domain/console-address.mjs';

/* Capas de lectura que filtran a la vez Circuito, Git y Terminal. No son un grafo paralelo: cada capa es una
 * lista de piezas y conexiones que la semilla ya clasifica. Estatuto (qué es lectura, qué convención de la
 * arquitectura y qué tiene afirmaciones con apoyo), procedencia del código, asimetrías (quién ejecuta qué sobre
 * qué espacio) y las circulaciones documentadas. */
export interface Layer { id: string; label: string; group: string; nodes: string[]; relations: string[]; count?: number }
const PROVENANCE: [string, string][] = [['indigenous', 'Indígena'], ['colonial', 'Colonial'], ['enslaved', 'Esclavizada'], ['republican', 'Republicana'], ['industrial', 'Industrial'], ['narco', 'Narco'], ['global', 'Global']];

// Cada grupo se presenta con la pregunta que contesta
const SUPPORT = 'Qué la sostiene', CIRCULATION = 'Qué circula';

export function buildLayers(): Layer[] {
  const nodes = repo.getAllNodes(), relations = repo.getAllRelations(), ext = repo.getISCExtension()!;
  const supported = (ids: readonly string[]) => repo.getClaimsForIds([...ids]).some((c) => c.status === 'supported');
  const between = (ids: Set<string>) => relations.filter((r) => ids.has(r.sourceId) && ids.has(r.targetId)).map((r) => r.id);
  const status = (id: string, label: string, s: string): Layer => ({ id, label, group: SUPPORT, nodes: nodes.filter((n) => n.status === s).map((n) => n.id), relations: relations.filter((r) => r.status === s).map((r) => r.id) });
  const withSupport = new Set(nodes.filter((n) => supported(n.claimIds)).map((n) => n.id));
  const asymmetric = ext.relationExtensions.filter((e) => e.asymmetries.length).map((e) => relations.find((r) => r.id === e.relationId)!);
  const layers: Layer[] = [
    { id: 'estatuto-apoyo', label: 'Con afirmaciones con apoyo', group: SUPPORT, nodes: [...withSupport], relations: relations.filter((r) => supported(r.claimIds)).map((r) => r.id) },
    status('estatuto-lectura', 'Lecturas situadas', 'interpretation'),
    status('estatuto-convencion', 'Convenciones de la arquitectura', 'project-decision'),
    ...PROVENANCE.map(([value, label]): Layer => {
      const ids = new Set(ext.nodeExtensions.filter((e) => e.facets.some((f) => f.dimension === 'codeProvenance' && f.value === value)).map((e) => e.nodeId));
      return { id: `procedencia-${value}`, label, group: 'De dónde viene el código', nodes: [...ids], relations: between(ids) };
    }),
    { id: 'asimetrias', label: 'Asimetrías', group: 'Quién ejecuta qué', nodes: [...new Set(asymmetric.flatMap((r) => [r.sourceId, r.targetId]))], relations: asymmetric.map((r) => r.id) },
    ...buildFlows().map((f): Layer => ({ id: f.id, label: f.label, group: CIRCULATION, nodes: f.nodes.map((n) => n.id), relations: f.relations.map((r) => r.id) }))
  ];
  // B06 y B07 se muestran como una sola pieza, y así se cuentan
  return layers.map((l) => ({ ...l, count: new Set(l.nodes.map(versionId)).size }));
}
/* Las capas documentales, por grupo y en orden, para el panel de la consola. Las circulaciones salen de las
 * catorce del Decodificador, con sus mismos nombres. */
export const layerGroups = () => { const out: { label: string; items: Layer[] }[] = []; for (const l of buildLayers()) { if (l.group === CIRCULATION) continue; const g = out.find((x) => x.label === l.group) ?? (out.push({ label: l.group, items: [] }), out.at(-1)!); g.items.push(l); } return out; };
