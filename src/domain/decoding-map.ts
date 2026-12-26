/* El mapa de decodificación: para cada pieza, qué llaves la abren; y el códice de cada llave, con los textos que
 * la consola muestra cuando la pieza queda decodificada. Se calcula en el build desde la semilla, sin escribirla.
 * Reglas: - La primera llave de un mundo abre su nodo y su framework. La tercera abre las piezas de su bahía. -
 * Una pieza compartida toma forma con cualquiera de sus bahías abiertas y nombre con la mayoría. - Una pieza sin
 * mundo se abre con Geofonía (el código fuente) o con la mayoría de sus vecinas decodificadas. - Las dos
 * direcciones de Medallo City comparten las tres llaves de la Virtual Machine. - Las voces abren además piezas
 * sueltas (`KEY_NODES`). Una pieza es la mayor regla que la alcanza; su texto vive en el códice de su primera
 * llave. */
import type { ContentRepository } from '../graph/repository';
import { eventNumbers, nodeObjects, sourceHrefs, terminalEntries, type TerminalEntry } from '../graph/terminal';
import { MACHINE_OBJECTS, RELATION_LINES, type MachineObject, type MachineObjectKey } from './machine-object';
import type { RelationKind } from './types';
import { gitGraph } from '../graph/git-graph';
import { kindLabel, sourceShortCitation } from './editorial';
import { consolePieceTitle, kindTag, WORLD_VERSION_TAG } from './presentation';
import { versionNodes } from '../graph/version-view';
import { CODE_ELEMENTS, DERIVED_KEYS, KEY_NODES, LISTENING_SOURCES, WORLD_KEYS } from './listening';
import { VERSION_KEYS, VERSION_TRACKS, versionStageKey } from './version-tracks';
import { METHOD_BUNDLE } from './method-tranches';

/** Una regla: con al menos `min` de estas llaves, la pieza queda decodificada. */
/* El mensaje de commit de una pieza en el Git es la primera frase de su resumen (lo que se oye); viaja como su
 * longitud (`m`), para no repetir el texto. No corta en abreviaturas («a. C.», «s. F.») ni en iniciales: una
 * frase termina en punto seguido de espacio y mayúscula o comilla. */
export const commitMessage = (summary: string) => summary.match(/^.*?[.!?»](?=\s+[«¿¡A-ZÁÉÍÓÚÑ]|$)/u)?.[0] ?? summary;

export type Rule = [keys: string[], min: number];
export interface NodeDecoding { id: string; home: string; rules: Rule[]; neighbours: boolean }

const WORLD_OF = Object.fromEntries(Object.entries(WORLD_KEYS).map(([key, id]) => [id, key]));

export const KEY_ORDER = [...Object.keys(WORLD_KEYS), 'codigo', ...Object.keys(KEY_NODES),
  ...VERSION_KEYS.flatMap(key => [versionStageKey(key, 1), versionStageKey(key, 2)])];

export function nodeDecodings(repo: ContentRepository): NodeDecoding[] {
  const nodes = repo.getAllNodes();
  const worldKeyOf = (id: string): string | undefined => WORLD_OF[id];
  const extra = new Map<string, string[]>();
  for (const [key, ids] of Object.entries(KEY_NODES)) for (const id of ids) extra.set(id, [...(extra.get(id) ?? []), key]);
  return nodes.map((n) => {
    const rules: Rule[] = [];
    let neighbours = false;
    const own = worldKeyOf(n.id) ?? (n.id.startsWith('framework-') ? worldKeyOf(n.id.slice(10)) : undefined);
    // las hijas de un mundo siguen a su mundo aunque no lo declaren en worldIds
    const parentWorld = n.parentId ? worldKeyOf(n.parentId) : undefined;
    const worlds = [...new Set(n.worldIds.map(worldKeyOf).filter((k): k is string => !!k))];
    if (own) rules.push([[own], 1]);
    else if (worlds.length === 1) rules.push([worlds, 1]);
    else if (worlds.length > 1) rules.push([KEY_ORDER.filter((k) => worlds.includes(k)), Math.floor(worlds.length / 2) + 1]);
    else if (parentWorld) rules.push([[parentWorld], 1]);
    else { rules.push([['codigo'], 1]); neighbours = true; }
    const home = rules[0][0][0];
    if (!own && (worlds.length || parentWorld)) {
      for (const rule of rules) rule[0] = [...new Set(rule[0].map(key => versionStageKey(key, 2)))];
      for (const rule of rules) rule[1] = Math.min(rule[0].length, rule[1]);
    }
    for (const key of extra.get(n.id) ?? []) rules.push([[key], 1]);
    return { id: n.id, home, rules, neighbours };
  });
}

interface CodexNode { t: string; u?: string; s?: string; /* Los límites de la pieza, que el Lector lee completos. */ i?: string; /* Longitud de la primera frase de `s`, que el Git muestra como mensaje del commit. */ m?: number; k?: string; g?: string; h?: string; a?: string[]; r?: string[]; d?: string }

export interface DecodingData {
  map: {
    version: 1;
    keys: { id: string; source?: string; derived?: { keys: string[]; min: number } }[];
    /* Al final, qué objeto técnico es. */
    nodes: [id: string, home: string, rules: Rule[], neighbours: 0 | 1, href: string, file: string, object: MachineObjectKey][];
    /* Con el número de su archivo en la Terminal. */
    events: [id: string, nodeIds: string[], file: number][];
    relations: [id: string, sourceId: string, targetId: string, kind: RelationKind][];
    /* Qué es y qué hace cada objeto técnico y cada tipo de conexión. No nombran la ciudad: se leen en cifra. */
    objects: Record<MachineObjectKey, MachineObject>;
    ties: Record<RelationKind, MachineObject>;
    /** Elementos del código: id, nombre, circulación de la escena y llave que los abre. */
    stageKeys: Record<string, string>;
    elements: [id: string, name: string, flow: string, key: string][];
    /* Los tramos de cada elemento, uno por zona que cruza: elemento y llave de la zona (su mundo o `codigo`). */
    fragments: [element: string, zone: string][];
  };
  codex: Map<string, { nodes: Record<string, CodexNode>; relations: Record<string, { l?: string; x?: string; /* Sus fuentes, cada una con su pasaje y su archivo en la Terminal. */ f?: [text: string, href: string][] }>; events: Record<string, { t: string; n?: string; d?: string; r?: string[] }>; terminal: Record<string, { n: string; t: string; q: string }> }>;
}

/** Por dónde pasa cada circulación (índices de zona) y qué mundo es cada zona; sin escena, cada elemento es un tramo. */
export interface FlowLayout { flows: Record<string, number[]>; sectorIds: string[]; core: number }
const WORLD_KEY_OF = (id: string) => Object.entries(WORLD_KEYS).find(([, n]) => n === id)?.[0];
export function elementFragments(layout?: FlowLayout): [string, string][] {
  return CODE_ELEMENTS.flatMap((e) => {
    const zones = layout?.flows[e.flow] ?? [];
    if (!zones.length) return [[e.id, e.key] as [string, string]];
    return zones.map((z) => [e.id, z === layout!.core ? 'codigo' : (WORLD_KEY_OF(layout!.sectorIds[z]) ?? 'codigo')] as [string, string]);
  });
}

export function decodingData(repo: ContentRepository, methodMarkdown: string, hrefOf: (id: string) => string, layout?: FlowLayout): DecodingData {
  const decodings = nodeDecodings(repo), home = new Map(decodings.map((d) => [d.id, d.home] as const));
  const nodes = repo.getAllNodes(), relations = repo.getAllRelations(), events = repo.getISCExtension()?.events ?? [], eventNumber = eventNumbers(events);
  const present = new Map(versionNodes(nodes).map(node => [node.id, node]));
  const git = gitGraph(repo), commit = new Map(git.commits.map((c) => [c.id, c] as const));
  const keys = [...new Set([...KEY_ORDER, ...Object.keys(DERIVED_KEYS)])];
  const codex: DecodingData['codex'] = new Map(keys.map((k) => [k, { nodes: {}, relations: {}, events: {}, terminal: {} }]));
  const bundle = (key: string) => codex.get(key)!;
  for (const original of nodes) {
    const n = original.id === 'b06' ? { ...original, title: 'Calle y pantallas de Medallo City', subtitle: 'Virtual Machine v3.0' } : present.get(original.id) ?? original;
    const c = commit.get(n.id);
    bundle(home.get(n.id)!).nodes[n.id] = {
      t: consolePieceTitle(n.id, n.title), u: n.subtitle || undefined, s: n.summary || undefined, i: n.limits || undefined, m: commitMessage(n.summary).length, k: kindLabel(kindTag(n.id, n.kind)), g: n.id === 'b06' ? undefined : WORLD_VERSION_TAG[n.id],
      h: hrefOf(n.id), a: n.aliases?.length ? n.aliases : undefined, r: c?.refs.length ? c.refs : undefined, d: c?.date
    };
  }
  const sourceFile = sourceHrefs(repo);
  for (const r of relations) {
    const passages = new Map<string, string[]>(r.sourceIds.map((id) => [id, []]));
    for (const e of repo.getClaimsForIds(r.claimIds).flatMap((c) => c.evidence)) {
      const at = passages.get(e.sourceId) ?? [];
      if (e.locator && !at.includes(e.locator)) at.push(e.locator);
      passages.set(e.sourceId, at);
    }
    const f = [...passages].map(([id, at]): [string, string] => [[sourceShortCitation(repo.getSource(id)), ...at].join(' · '), sourceFile.get(id)!]);
    bundle(home.get(r.sourceId)!).relations[r.id] = { l: r.label || undefined, x: r.explanation || undefined, f: f.length ? f : undefined };
  }
  const eventHome = (e: (typeof events)[number]) => {
    const first = e.nodeIds.find((id) => home.has(id)) ?? relations.find((r) => e.relationIds.includes(r.id))?.sourceId;
    return first ? home.get(first)! : 'codigo';
  };
  for (const e of events) {
    const c = commit.get(e.id);
    bundle(eventHome(e)).events[e.id] = { t: e.title, n: e.scopeNote || undefined, d: c?.date, r: c?.refs.length ? c.refs : undefined };
  }
  // Cada archivo de la terminal va en el códice de cada pieza que lo abre; los del Método, en uno propio, porque no
  // los abre una pieza sino una versión completa
  codex.set(METHOD_BUNDLE, { nodes: {}, relations: {}, events: {}, terminal: {} });
  for (const entry of terminalEntries(repo, methodMarkdown) as TerminalEntry[]) {
    if (entry.decode?.version || entry.decode?.open) {
      bundle(METHOD_BUNDLE).terminal[entry.anchor] = { n: entry.name, t: entry.title, q: entry.search };
      continue;
    }
    const ids = entry.decode?.all ?? entry.decode?.any ?? [];
    const homes = new Set((entry.decode?.all ? ids.slice(0, 1) : ids).map((id) => home.get(id) ?? 'codigo'));
    for (const h of homes) bundle(h).terminal[entry.anchor] = { n: entry.name, t: entry.title, q: entry.search };
  }
  const fileOf = new Map(terminalEntries(repo, methodMarkdown).filter((e) => e.anchor.startsWith('n-')).map((e) => [e.name, e.href] as const));
  const objectOf = nodeObjects(repo);
  const sourceOf = new Map(LISTENING_SOURCES.map((s) => [s.key, s.id] as const));
  for (const key of VERSION_KEYS) VERSION_TRACKS[key].forEach((track, stage) => sourceOf.set(versionStageKey(key, stage), track.id));
  return {
    map: {
      version: 1,
      keys: keys.map((id) => ({ id, ...(sourceOf.has(id) ? { source: sourceOf.get(id) } : {}), ...(DERIVED_KEYS[id] ? { derived: DERIVED_KEYS[id] } : {}) })),
      nodes: decodings.map((d) => [d.id, d.home, d.rules, d.neighbours ? 1 : 0, hrefOf(d.id), fileOf.get(d.id) ?? '', objectOf(d.id)]),
      relations: relations.map((r) => [r.id, r.sourceId, r.targetId, r.kind]),
      objects: MACHINE_OBJECTS,
      ties: RELATION_LINES,
      stageKeys: Object.fromEntries(Object.keys(WORLD_KEYS).map(key => [key, versionStageKey(key, 1)])),
      elements: CODE_ELEMENTS.map((e) => [e.id, e.name, e.flow, e.key]),
      fragments: elementFragments(layout),
      events: events.map((e) => [e.id, e.nodeIds.filter((id) => home.has(id)).length ? e.nodeIds.filter((id) => home.has(id)) : [...new Set(relations.filter((r) => e.relationIds.includes(r.id)).flatMap((r) => [r.sourceId, r.targetId]))], eventNumber.get(e.id)!])
    },
    codex
  };
}
