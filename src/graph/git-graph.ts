/* El Git como grafo, con la idea de git-graph (git-bahn): un modelo de ramas en el que cada tipo de rama tiene su
 * columna, de la más persistente a la izquierda a la más breve a la derecha, con su color, y cada commit es una
 * fila alineada con su columna. Aquí cada pieza del esquema y cada acontecimiento es un commit: - `main` lleva
 * las versiones, de la v0 a la v3.0; - framework, feature, mod, fork y git son ramas breves que salen de su
 * versión. Los fork vienen de afuera: son las dependencias y APIs, y se fusionan en la versión que las importa; -
 * cada versión abre su tramo; siguen sus registros con fecha, del más antiguo al más reciente, y después las
 * piezas, que no llevan fecha; - kernel, chasis, elementos y usuarios son ramas persistentes que corren por toda
 * la historia. Las operaciones Git anotadas en la semilla se dibujan como merges y forks; las demás conexiones
 * aparecen al elegir un commit. Cada commit sabe en qué paso de la reversa aparece (el algoritmo del esquema):
 * así el historial puede verse aparecer paso a paso. Lectura de la semilla y del mapa de la reversa, sin escribir
 * nada. */
import { versionNodes, versionRelations } from './version-view';
import { versionId } from '../domain/console-address.mjs';
import type { ContentRepository } from './repository';
import type { NodeRecord } from '../domain/types';
import map from '../data/reversal-map.json';
import { eventNumbers, groupOf, terminalHref } from './terminal';
import { GIT_OPERATION_LABEL, RELATION_KIND_LABEL, kindLabel } from '../domain/editorial';
import { WORLD_VERSION_TAG, kindTag } from '../domain/presentation';
import { eventTimeLabel } from '../domain/event-time';
import { boundSortKey, historicalTimeLabel } from '../domain/time-bounds';

/** Columnas, de la más persistente a la más breve, con su rama, su color y el grupo de la terminal que reúnen. */
export const GIT_LANES = [
  { key: 'main', branch: 'main', label: 'versiones', persistent: true, color: '#ffd166', group: 'versiones' },
  { key: 'framework', branch: 'framework', label: 'frameworks', persistent: false, color: '#f78c6b', group: 'versiones' },
  { key: 'feature', branch: 'feature', label: 'entradas', persistent: false, color: '#79c0ff', group: 'entradas' },
  { key: 'mod', branch: 'mod', label: 'mods', persistent: false, color: '#ff6b9a', group: 'mods' },
  { key: 'fork', branch: 'fork', label: 'dependencias y APIs', persistent: false, color: '#c39bff', group: 'dependencias' },
  { key: 'git', branch: 'git', label: 'commits, estados y distribuciones', persistent: false, color: '#7ee787', group: 'git' },
  { key: 'kernel', branch: 'kernel', label: 'pachaboard', persistent: true, color: '#ff9e3d', group: 'pachaboard' },
  { key: 'chasis', branch: 'chasis', label: 'chasis', persistent: true, color: '#c8a97e', group: 'chasis' },
  { key: 'elementos', branch: 'elementos', label: 'elementos', persistent: true, color: '#56d4dd', group: 'elementos' },
  { key: 'usuarios', branch: 'usuarios', label: 'usuarios', persistent: true, color: '#b8c2cc', group: 'usuarios' }
] as const;
const laneIndex = (key: string) => GIT_LANES.findIndex((l) => l.key === key);
/** La línea principal: el orden de lectura de la máquina. */
import { GIT_MAIN } from '../domain/git-main';
export { GIT_MAIN };
const NO_VERSION = GIT_MAIN.length;

export interface GitCommit {
  id: string;
  type: 'node' | 'event';
  lane: number;
  row: number;
  /** Versión en que se escribe (índice en GIT_MAIN; la última sin versión). */
  version: number;
  /** Paso de la reversa en que aparece (índice en el mapa). */
  step: number;
  /** Nombre corto, como el hash de un commit: el ID de la pieza o el número del acontecimiento. */
  hash: string;
  title: string;
  kind: string;
  refs: string[];
  date?: string;
  /* Lugar entre los registros con fecha, del más antiguo al más reciente; sin fecha, no tiene. */
  order?: number;
  /** La pieza en que ocurre un acontecimiento. */
  on?: string;
  href: string;
}
export interface GitEdge {
  relationId?:string;
  kind: 'lane' | 'fork' | 'merge' | 'op' | 'rel';
  from: number;
  to: number;
  lane: number;
  step: number;
  /** IDs de los commits que une, para resaltar al elegir uno. */
  a: string;
  b: string;
  label?: string;
}
export interface GitStep { id: string; title: string; nodes: number; relations: number; events: number }
export interface GitGraph { commits: GitCommit[]; edges: GitEdge[]; steps: GitStep[]; byId: Map<string, GitCommit> }

export function gitGraph(repo: ContentRepository): GitGraph {
  const nodes = versionNodes(repo.getAllNodes()), relations = versionRelations(repo.getAllRelations()), ext = repo.getISCExtension();
  const events = (ext?.events ?? []).map(event => ({ ...event, nodeIds: [...new Set(event.nodeIds.map(versionId))] }));
  const nodeMap = new Map(nodes.map((n) => [n.id, n] as const));
  const gitOp = new Map((ext?.relationExtensions ?? []).filter((r) => r.gitOperation).map((r) => [r.relationId, r.gitOperation!] as const));

  // el paso de la reversa en que aparece cada cosa
  const stepOf = { node: new Map<string, number>(), relation: new Map<string, number>(), event: new Map<string, number>() };
  map.positions.forEach((p, i) => {
    for (const id of p.nodes) if (!stepOf.node.has(id)) stepOf.node.set(id, i);
    for (const id of p.relations) if (!stepOf.relation.has(id)) stepOf.relation.set(id, i);
    for (const id of p.events) if (!stepOf.event.has(id)) stepOf.event.set(id, i);
  });
  const nodeOrder = new Map(map.positions.flatMap((p) => p.nodes).map((id, i) => [id, i] as const));

  // la versión de cada pieza: ella misma, su padre o su único mundo; si no, la primera de sus vecinas
  const own = (id: string): number | null => {
    let n = nodeMap.get(id);
    for (let i = 0; n && i < 4; i++) {
      const k = (GIT_MAIN as readonly string[]).indexOf(n.id);
      if (k >= 0) return k;
      if (n.parentId && nodeMap.has(n.parentId)) n = nodeMap.get(n.parentId);
      else return n.worldIds.length === 1 ? (GIT_MAIN as readonly string[]).indexOf(n.worldIds[0]) : null;
    }
    return null;
  };
  const version = new Map<string, number>();
  for (const n of nodes) { const v = own(n.id); if (v !== null && v >= 0) version.set(n.id, v); }
  for (let pass = 0; pass < 3; pass++) {
    for (const n of nodes) {
      if (version.has(n.id)) continue;
      const near = relations.filter((r) => r.sourceId === n.id || r.targetId === n.id).map((r) => version.get(r.sourceId === n.id ? r.targetId : r.sourceId)).filter((v): v is number => v !== undefined);
      if (near.length) version.set(n.id, Math.min(...near));
    }
  }

  const laneOf = (n: NodeRecord) => {
    if (n.kind === 'origin' || n.kind === 'world') return 0;
    if (n.kind === 'framework') return 1;
    const g = groupOf(n.kind);
    return laneIndex({ entradas: 'feature', mods: 'mod', dependencias: 'fork', git: 'git', pachaboard: 'kernel', chasis: 'chasis', elementos: 'elementos', usuarios: 'usuarios' }[g as string] ?? 'feature');
  };
  const eventNumber = eventNumbers(events);
  const anchorOf = new Map(events.map((e) => [e.id, e.nodeIds.find((id) => nodeMap.has(id)) ?? (map.eventNodes as Record<string, string[]>)[e.id]?.[0]] as const));

  const nodeCommit = (n: NodeRecord): Omit<GitCommit, 'row'> => {
    const v = version.get(n.id) ?? NO_VERSION, tag = WORLD_VERSION_TAG[n.id];
    return {
      id: n.id, type: 'node', lane: laneOf(n), version: v, step: stepOf.node.get(n.id) ?? map.positions.length - 1,
      hash: n.id, title: n.title, kind: kindLabel(kindTag(n.id, n.kind)),
      refs: tag ? [`tag: ${tag}`] : [],
      date: n.historicalTime?.start ? historicalTimeLabel(n.historicalTime).split(' · ')[0] : undefined,
      href: laneOf(n) === 0 ? `#historial-${n.id}` : terminalHref(groupOf(n.kind), `n-${n.id}`)
    };
  };
  const eventCommit = (e: (typeof events)[number]): Omit<GitCommit, 'row'> | null => {
    const anchor = anchorOf.get(e.id), host = anchor ? nodeMap.get(anchor) : undefined;
    if (!host) return null;
    return {
      id: e.id, type: 'event', lane: laneOf(host), version: version.get(host.id) ?? NO_VERSION, step: stepOf.event.get(e.id) ?? map.positions.length - 1,
      hash: `e${eventNumber.get(e.id)}`, title: e.title, kind: 'acontecimiento', refs: [],
      date: eventTimeLabel(e.time).split(' · ')[0], on: host.id,
      href: terminalHref('acontecimientos', `e-${eventNumber.get(e.id)}`)
    };
  };

  // filas: versión por versión. La versión abre su tramo; siguen los registros con fecha, en orden, y después las piezas
  // sin ella: primero las dependencias que importa y luego lo demás, en el orden en que lo revela la reversa
  const when = new Map<string, number>();
  for (const e of events) when.set(e.id, e.time.kind === 'calendar' ? boundSortKey(e.time.from) : Infinity);
  for (const n of nodes) when.set(n.id, n.historicalTime?.start ? boundSortKey({ value: n.historicalTime.start, precision: n.historicalTime.precision }) : Infinity);
  const rank = (c: Omit<GitCommit, 'row'>) => c.type === 'event' ? eventNumber.get(c.id)! :
    (GIT_LANES[c.lane].key === 'fork' ? 1e6 : 2e6) + c.step * 1e4 + c.lane * 1e3 + (nodeOrder.get(c.id) ?? 999);
  const all = [...nodes.map(nodeCommit), ...events.map(eventCommit).filter((c) => c !== null)];
  const opens = (c: Omit<GitCommit, 'row'>) => Number(c.type === 'event' || c.lane !== 0);
  const ordered = all.sort((a, b) => a.version - b.version || opens(a) - opens(b) || (when.get(a.id) === when.get(b.id) ? 0 : when.get(a.id)! - when.get(b.id)!) || rank(a) - rank(b));
  const commits: GitCommit[] = ordered.map((c, row) => ({ ...c, row }));
  commits.filter((c) => Number.isFinite(when.get(c.id))).sort((a, b) => when.get(a.id)! - when.get(b.id)! || a.row - b.row).forEach((c, i) => { c.order = i; });
  const byId = new Map(commits.map((c) => [c.id, c] as const));
  const mainRow = new Map(commits.filter((c) => c.lane === 0 && c.type === 'node').map((c) => [c.version, c.row] as const));

  const edges: GitEdge[] = [];
  const stepMax = (...cs: GitCommit[]) => Math.max(...cs.map((c) => c.step));
  // las ramas: tramos por versión (breves) o por toda la historia (persistentes)
  GIT_LANES.forEach((lane, li) => {
    const own = commits.filter((c) => c.lane === li);
    const segments = new Map<string, GitCommit[]>();
    for (const c of own) { const key = lane.persistent ? 'all' : String(c.version); segments.set(key, [...(segments.get(key) ?? []), c]); }
    for (const seg of segments.values()) {
      for (let i = 1; i < seg.length; i++) {
        const [a, b] = [seg[i - 1], seg[i]];
        edges.push({ kind: 'lane', from: a.row, to: b.row, lane: li, step: stepMax(a, b), a: a.id, b: b.id });
      }
      if (li === 0) continue;
      const first = seg[0], last = seg[seg.length - 1], base = mainRow.get(first.version);
      if (base === undefined) continue;
      const root = commits[base];
      // un fork de afuera se fusiona en la versión que lo importa; las demás ramas salen de su versión
      if (lane.key === 'fork') edges.push({ kind: 'merge', from: first.row, to: base, lane: li, step: stepMax(first, root), a: first.id, b: root.id, label: 'merge' });
      else if (first.row > base) edges.push({ kind: 'fork', from: base, to: first.row, lane: li, step: stepMax(first, root), a: root.id, b: first.id });
      // la rama se nombra en su punta, como en git log: las breves con la versión de la que salen
      last.refs.push(lane.persistent ? lane.branch : `${lane.branch}/${WORLD_VERSION_TAG[GIT_MAIN[first.version] ?? ''] ?? 'sin-version'}`);
    }
  });
  const head = commits.filter((c) => c.lane === 0 && c.type === 'node').at(-1);
  if (head) head.refs.unshift('HEAD -> main');

  // las operaciones Git anotadas: entre versiones seguidas son el rótulo de la versión que llega
  // (commit, crash, reboot, parche); las demás se dibujan como arcos
  const mainVersion = (c: GitCommit) => c.lane === 0 && c.type === 'node';
  for (const r of relations) {
    const op = gitOp.get(r.id), a = byId.get(r.sourceId), b = byId.get(r.targetId);
    if (!op || !a || !b) continue;
    if (mainVersion(a) && mainVersion(b) && Math.abs(a.version - b.version) === 1) {
      const target = a.version < b.version ? b : a, label = GIT_OPERATION_LABEL[op] ?? op;
      if (!target.refs.includes(label)) target.refs.push(label);
      continue;
    }
    const [x, y] = a.row < b.row ? [a, b] : [b, a];
    edges.push({ relationId:r.id, kind: 'op', from: x.row, to: y.row, lane: x.lane, step: Math.max(stepMax(x, y), stepOf.relation.get(r.id) ?? 0), a: x.id, b: y.id, label: GIT_OPERATION_LABEL[op] ?? op });
  }
  // todas las conexiones del esquema, y cada acontecimiento con sus piezas: se ven al elegir un commit
  for (const r of relations) {
    const a = byId.get(r.sourceId), b = byId.get(r.targetId);
    if (!a || !b) continue;
    const [x, y] = a.row < b.row ? [a, b] : [b, a];
    edges.push({ relationId:r.id, kind: 'rel', from: x.row, to: y.row, lane: x.lane, step: stepOf.relation.get(r.id) ?? stepMax(x, y), a: x.id, b: y.id, label: RELATION_KIND_LABEL[r.kind] ?? r.kind });
  }
  for (const e of events) {
    const ec = byId.get(e.id);
    if (!ec) continue;
    for (const id of new Set([...e.nodeIds, ...((map.eventNodes as Record<string, string[]>)[e.id] ?? [])])) {
      const n = byId.get(id);
      if (!n) continue;
      const [x, y] = n.row < ec.row ? [n, ec] : [ec, n];
      edges.push({ kind: 'rel', from: x.row, to: y.row, lane: x.lane, step: stepMax(x, y), a: x.id, b: y.id, label: 'acontecimiento' });
    }
  }

  // los pasos de la reversa, con lo que hay revelado hasta cada uno
  let seen = { nodes: 0, relations: 0, events: 0 };
  const steps = map.positions.map((p) => {
    seen = { nodes: seen.nodes + p.nodes.length, relations: seen.relations + p.relations.length, events: seen.events + p.events.length };
    return { id: p.id, title: p.title, ...seen };
  });
  return { commits, edges, steps, byId };
}
