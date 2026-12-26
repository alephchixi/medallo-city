import { reciprocal } from '../domain/relation-direction.mjs';
/* La terminal: todo el modelo de Medallo City Stack en texto, sin capítulos. Cada pieza, acontecimiento, fuente y
 * entrada del log de método es un archivo con sus conexiones, afirmaciones y referencias, enlazado a los demás
 * por anclas de la misma página. Reúne lo que leen la reversa, la Pachaboard (/kernel/), el chasis (/territorio/)
 * y el método (/metodo/). Cada grupo vive en su página, /terminal/<grupo>/, para que ninguna pase de la cota de
 * lectura; todas llevan el índice completo, y con JavaScript la terminal trae los demás grupos sin cambiar de
 * página. Lectura de la semilla, no escritura: no añade nodos, relaciones ni fuentes. Las fuentes se nombran por
 * autoría, año y título, nunca por su ID; sus anclas son un número de orden. */
import type { ContentRepository } from './repository';
import type { NodeRecord } from '../domain/types';
import { CLAIM_STATUS_LABEL, RELATION_KIND_LABEL, SOURCE_KIND_LABEL, SUPPORT_LABEL, claimTag, kindLabel, sourceAdditionalNotes, sourceCitation, sourceHref, sourceShortCitation } from '../domain/editorial';
import { KERNEL_LAYER_PRESENTATION, STATUS_LABEL, WORLD_VERSION_TAG, consolePieceTitle, kindTag } from '../domain/presentation';
import { boundSortKey, historicalTimeLabel } from '../domain/time-bounds';
import { eventTimeLabel } from '../domain/event-time';
import { ARCHITECTURE_PATH, GIT_PATH, TERMINAL_PATH } from '../domain/paths';

import { GIT_MAIN } from '../domain/git-main';
import { cityReadingNotes, versionFiche, versionNodes, versionRelations } from './version-view';
import { versionId } from '../domain/console-address.mjs';
import { cleanTags } from '../domain/public-meta';
import { TERMINAL_GROUPS, type TerminalGroup } from '../domain/terminal-groups';
import { appendixEntries } from './terminal-appendix';
import { METHOD_NODES, METHOD_TRANCHES } from '../domain/method-tranches';
import { MACHINE_OBJECTS, objectKey } from '../domain/machine-object';
import { RETIRED_EVENTS, RETIRED_SOURCES } from '../data/seed/retired';
export { TERMINAL_GROUPS, type TerminalGroup };
/* Qué objeto técnico es cada pieza, según su tipo, su capa y su clasificación en la semilla. */
export function nodeObjects(repo: ContentRepository) {
  const facets = new Map((repo.getISCExtension()?.nodeExtensions ?? []).map((x) => [x.nodeId as string, x.facets.filter((f) => f.dimension === 'classification').map((f) => String(f.value))] as const));
  const keys = new Map(repo.getAllNodes().map((n) => [n.id, objectKey(n, facets.get(n.id))] as const));
  return (id: string) => keys.get(id)!;
}
/** Dirección de un archivo: la página de su grupo y su ancla. */
export const terminalHref = (group: TerminalGroup, anchor: string) => `${TERMINAL_PATH}${group}/#${anchor}`;

/** Una línea dentro de un archivo: texto, con un enlace opcional y una nota. */
export interface TerminalLine { figure?: string[][]; inline?: { text: string; href?: string; italic?: boolean }[]; mark?: string; text: string; href?: string; after?: string; note?: string }
/** `group`: el grupo al que pertenece la sección, cuando el archivo reúne muchas (las familias del glosario). */
export interface TerminalSection { title: string; group?: string; lines: TerminalLine[] }
export interface TerminalDecode { all?: string[]; any?: string[]; version?: string; open?: true }
export interface TerminalEntry {
  /** Ancla en la página. */
  anchor: string;
  /** Dirección del archivo: su grupo y su ancla. */
  href: string;
  /** Nombre que acepta `cat`. */
  name: string;
  group: TerminalGroup;
  kind: string;
  title: string;
  subtitle?: string;
  meta: TerminalLine[];
  body?: string;
  /** Notas de trabajo: solo en modo consola, como en las fichas. */
  note?: string;
  sections: TerminalSection[];
  links: { label: string; href: string }[];
  /** Texto en minúsculas para buscar en el índice: nombre, título y alias. */
  search: string;
  /* El archivo se decodifica con todas (`all`) o con alguna (`any`) de estas piezas. Una entrada del Método se abre
   * con su versión completa (`version`), y el estatuto, los créditos y el glosario están abiertos (`open`); en esos
   * casos `any` solo las ubica en las capas. */
  decode?: TerminalDecode;
}

/* El estatuto de una pieza, dicho como lo dice el estatuto de la consola. */
const OIDA_STATUS: Record<string, string> = {
  interpretation: 'una lectura, no un hecho',
  'project-decision': 'parte de la arquitectura de la consola',
  'pending-verification': 'una lectura con preguntas abiertas',
  documented: 'una pieza documentada, con fuente y localizador'
};
const CIRCUIT = `${ARCHITECTURE_PATH}?rg=1&at=pachaboard&explorar=1`;
/* Fuentes en el orden de la terminal, por su cita, con el número de cada una. Las que se unieron a otra guardan
 * su lugar en la cuenta, para que ninguna dirección se corra. */
function sourceNumbers(repo: ContentRepository): Map<string, number> {
  const all: { id: string; title: string; author?: string; year?: number | string }[] = [...repo.getAllSources(), ...RETIRED_SOURCES];
  return new Map(all.sort((a, b) => sourceCitation(a).localeCompare(sourceCitation(b), 'es')).map((s, i) => [s.id, i + 1] as const));
}
/* Dirección de cada fuente en la terminal, por su ID: la usan las lecturas y el reenvío de Acerca. */
export const sourceHrefs = (repo: ContentRepository) => new Map([...sourceNumbers(repo)].map(([id, n]) => [id, terminalHref('fuentes', `f-${n}`)] as const));
/** Lo que se unió a otro registro sigue respondiendo por su número: su ancla lleva a la del que queda. */
export function movedAnchors(repo: ContentRepository): [from: string, to: string][] {
  const f = sourceNumbers(repo), e = eventNumbers(repo.getISCExtension()?.events ?? []);
  return [...RETIRED_SOURCES.map((s): [string, string] => [`f-${f.get(s.id)}`, `f-${f.get(s.into)}`]), ...RETIRED_EVENTS.map((x): [string, string] => [`e-${e.get(x.id)}`, `e-${e.get(x.into)}`])];
}
const fold = (text: string) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const groupOf = (kind: string): TerminalGroup => TERMINAL_GROUPS.find((g) => (g.kinds as readonly string[]).includes(kind))?.key ?? 'entradas';
/* Número de cada acontecimiento en la terminal: su orden cronológico, desde 1, contando los que se unieron a
 * otro. */
export function eventNumbers(events: readonly { id: string; title: string; time: { kind: string; from?: unknown } }[]): Map<string, number> {
  const key = (e: (typeof events)[number]) => (e.time.kind === 'calendar' && e.time.from ? boundSortKey(e.time.from as Parameters<typeof boundSortKey>[0]) : Number.POSITIVE_INFINITY);
  return new Map([...events, ...RETIRED_EVENTS].sort((a, b) => key(a) - key(b) || a.title.localeCompare(b.title, 'es')).map((e, i) => [e.id, i + 1] as const));
}

/** Las secciones de la ficha que hablan de las piezas vecinas. */
const NEAR = /^(entradas, salidas|dependencias e)/i;
/* Esas secciones encadenaban «Pieza: por qué», la misma razón que ya dice cada conexión. Queda lo que no era de
 * una conexión: lo que va antes de la primera. */
export function withoutTies(text: string, names: string[]): string {
  const at = names.flatMap((name) => [text.startsWith(name + ': ') ? 0 : -1, text.indexOf('. ' + name + ': ')]).filter((i) => i >= 0);
  return at.length ? text.slice(0, Math.min(...at) + (Math.min(...at) ? 1 : 0)).trim() : text;
}

/** Del Markdown del log a texto plano. */
function plain(md: string): string {
  // Las direcciones son opacas. Los guiones bajos de un URL forman parte de la cita.
  return md.split(/(https?:\/\/\S+)/g).map((part, i) => i % 2 ? part : part
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\[\^[^\]]+\]/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/[*_`]/g, '')).join('')
    .replace(/\s+/g, ' ')
    .trim();
}

/* Las entradas del log de método: una por sección. Cada log viaja entero, párrafo por párrafo, y se lee completo
 * en Lectura, sin remitir a /metodo/. */
export function methodEntries(markdown: string): TerminalEntry[] {
  const parts = markdown.split(/^## /m).slice(1);
  return parts.map((part, index) => {
    const [heading, ...rest] = part.split('\n');
    const title = plain(heading);
    const blocks = rest.join('\n').split(/\n\s*\n/);
    let pendingFigure: string | undefined;
    const lines: TerminalLine[] = [];
    for (const block of blocks) {
      const img = block.trim().match(/^!\[[^\]]*\]\(([^)]+)\)$/);
      if (img) { pendingFigure = img[1]; continue; }
      const text = plain(block).replace(/^>\s*/, '');
      if (!text || text.startsWith('|')) continue;
      const line: TerminalLine = { text };
      if (pendingFigure) {
        line.href = pendingFigure;
        line.figure = [
          ['Lo oído · obra, nombre o documento', 'Fuente y localizador', 'Afirmación · tipo y apoyo', 'Pieza · lo oído, límites y registro completo', 'Conexión declarada', 'Visaje Decoder · Terminal, Circuito, Historial y Maquinaria'],
          ['Señales · 12 s por etapa, audio continuo', 'Monitor y Bitácora · 50 / 25 / 25 % de cada versión', 'Terminal y Visor · relato, circulaciones y piezas abiertas'],
          ['Corrección y nueva lectura de la afirmación'],
        ];
      }
      if (/^Referencias$|^Grabaciones citadas$/.test(title)) {
        line.inline = block.split(/(https?:\/\/\S+|\*[^*\n]+\*)/g).filter(Boolean).map(chunk =>
          /^https?:/.test(chunk) ? { text: chunk, href: chunk } :
          chunk.startsWith('*') ? { text: chunk.slice(1, -1), italic: true } : { text: chunk });
      }
      lines.push(line);
      pendingFigure = undefined;
    }
    const first = lines[0]?.text ?? '';
    // El nombre dice el log (log-00 es «log 00»; el resumen y las referencias, por su nombre); el ancla conserva la
    // numeración anterior para que los enlaces sigan valiendo
    const anchor = `t-log-${String(index).padStart(2, '0')}`, version = METHOD_TRANCHES.find((t) => t.anchors.includes(anchor))?.version;
    if (!version) throw Error(`La entrada ${anchor} del Método no tiene versión que la abra`);
    const n = title.match(/^log (\d\d)/)?.[1], name = n ? `log-${n}` : title.toLowerCase();
    return {
      anchor, href: terminalHref('metodo', anchor), name, group: 'metodo' as const, kind: 'log de método', title,
      meta: [{ mark: 'edición', text: 'Log de reversa v0.39' }, { mark: 'párrafos', text: String(lines.length) }],
      subtitle: first.length > 160 ? `${first.slice(0, 160).replace(/\s+\S*$/, '')}…` : first,
      body: '',
      sections: [{ title: '', lines }],
      links: [],
      search: fold(`${name} ${title}`),
      decode: { version, any: METHOD_NODES }
    };
  });
}

/* Todos los archivos de la terminal, en el orden del índice. Se calcula una vez por repositorio y método. */
const ENTRY_CACHE = new WeakMap<ContentRepository, Map<string, TerminalEntry[]>>();
export function terminalEntries(repo: ContentRepository, methodMarkdown: string): TerminalEntry[] {
  let byMethod = ENTRY_CACHE.get(repo);
  if (!byMethod) ENTRY_CACHE.set(repo, (byMethod = new Map()));
  const hit = byMethod.get(methodMarkdown);
  if (hit) return hit;
  const entries = buildTerminalEntries(repo, methodMarkdown);
  byMethod.set(methodMarkdown, entries);
  return entries;
}

function buildTerminalEntries(repo: ContentRepository, methodMarkdown: string): TerminalEntry[] {
  const nodes = versionNodes(repo.getAllNodes()), relations = versionRelations(repo.getAllRelations()), ext = repo.getISCExtension();
  const events = (ext?.events ?? []).map(event => ({ ...event, nodeIds: [...new Set(event.nodeIds.map(versionId))] }));
  const nodeMap = new Map(nodes.map((n) => [n.id, n] as const));
  const title = (id: string) => consolePieceTitle(id, nodeMap.get(id)?.title ?? id);
  const nodeHref = (id: string) => terminalHref(groupOf(nodeMap.get(id)?.kind ?? ''), `n-${id}`);
  const nodeRef = (id: string): TerminalLine => ({ text: title(id), href: nodeHref(id) });

  // fuentes: ancla por número de orden, nunca por su ID
  const sourceNumber = sourceNumbers(repo);
  const sources = [...repo.getAllSources()].sort((a, b) => sourceNumber.get(a.id)! - sourceNumber.get(b.id)!);
  const sourceAnchor = new Map(sources.map((s) => [s.id, `f-${sourceNumber.get(s.id)}`] as const));
  const sourceRef = (id: string, short = false): TerminalLine => {
    const s = repo.getSource(id);
    return { text: short ? sourceShortCitation(s) : sourceCitation(s), href: sourceAnchor.has(id) ? terminalHref('fuentes', sourceAnchor.get(id)!) : undefined };
  };
  // acontecimientos: en orden cronológico, numerados como las fuentes
  const eventNumber = eventNumbers(events);
  const chrono = [...events].sort((a, b) => eventNumber.get(a.id)! - eventNumber.get(b.id)!);
  const eventAnchor = (id: string) => `e-${eventNumber.get(id)}`;
  const eventTitles = new Map(events.map((e) => [e.id, e.title] as const));

  // quién cita cada fuente: piezas y conexiones, directamente o por sus afirmaciones
  const citedBy = new Map<string, Set<string>>();
  const cite = (sourceId: string, nodeId: string) => { if (!citedBy.has(sourceId)) citedBy.set(sourceId, new Set()); citedBy.get(sourceId)!.add(nodeId); };
  for (const n of nodes) {
    n.sourceIds.forEach((s) => cite(s, n.id));
    repo.getClaimsForIds(n.claimIds).forEach((c) => c.evidence.forEach((e) => cite(e.sourceId, n.id)));
  }
  for (const r of relations) {
    r.sourceIds.forEach((s) => cite(s, r.sourceId));
    repo.getClaimsForIds(r.claimIds).forEach((c) => c.evidence.forEach((e) => cite(e.sourceId, r.sourceId)));
  }

  const claimLines = (ids: readonly string[]): TerminalLine[] => repo.getClaimsForIds(ids).flatMap((c) => {
    const tag = claimTag(c.kind, c.status) || CLAIM_STATUS_LABEL[c.status] || '';
    const head: TerminalLine = { mark: tag || 'afirmación', text: c.text };
    const evidence = c.evidence.map((e): TerminalLine => ({
      mark: '  ↳', ...sourceRef(e.sourceId, true),
      after: `${e.locator}${e.support !== 'supports' ? ` · ${SUPPORT_LABEL[e.support] ?? e.support}` : ''}`
    }));
    return [head, ...evidence];
  });

  const objectOf = nodeObjects(repo);
  const nodeEntry = (n: NodeRecord): TerminalEntry => {
    const tag = kindTag(n.id, n.kind);
    const out = relations.filter((r) => r.sourceId === n.id), inn = relations.filter((r) => r.targetId === n.id);
    // Qué objeto técnico es la pieza y qué hace
    const [term, does] = MACHINE_OBJECTS[objectOf(n.id)];
    const meta: TerminalLine[] = [{ mark: 'qué es', text: `${term}: ${does}` }];
    if (WORLD_VERSION_TAG[n.id]) meta.push({ mark: 'versión', text: WORLD_VERSION_TAG[n.id] });
    if (n.aliases.length) meta.push({ mark: 'alias', text: n.aliases.join(' · ') });
    if (n.parentId && nodeMap.has(n.parentId)) meta.push({ mark: 'dentro de', ...nodeRef(n.parentId) });
    if (n.worldIds.length) meta.push({ mark: 'mundos', text: n.worldIds.map(title).join(' · ') });
    if (n.kernelLayer && n.kernelLayer in KERNEL_LAYER_PRESENTATION) meta.push({ mark: 'capa', text: KERNEL_LAYER_PRESENTATION[n.kernelLayer as keyof typeof KERNEL_LAYER_PRESENTATION].name });
    if (n.elements?.length) meta.push({ mark: 'elementos', text: n.elements.join(' · ') });
    if (n.historicalTime && (n.historicalTime.start || n.historicalTime.end)) meta.push({ mark: "tiempo", text: historicalTimeLabel(n.historicalTime) });
    // Las cuatro operaciones de la oída, dichas sobre la pieza con lo que la semilla ya tiene. `declarar` dice desde
    // dónde se oye y con qué estatuto; `separar`, qué es hecho, qué lectura y qué sigue abierto; `sostener` es la
    // línea de límites: lo que se deja sin llenar; `documentar`, por dónde llegó.
    const claims = repo.getClaimsForIds(n.claimIds), count = (k: string, s: string) => claims.filter((c) => c.kind === k && c.status === s).length;
    const open = claims.filter((c) => c.status !== 'supported').length, plural = (x: number, one: string, many: string) => `${x} ${x === 1 ? one : many}`;
    const list = (parts: (string | false)[]) => { const p = parts.filter(Boolean) as string[]; return p.length > 1 ? `${p.slice(0, -1).join(', ')} y ${p.at(-1)}` : p[0] ?? ''; };
    const short = (id: string) => (id === 'b01' ? 'la Villa' : title(id));
    const place = n.worldIds.length ? list(n.worldIds.map(short)) : n.parentId && nodeMap.has(n.parentId) ? short(n.parentId) : 'el código';
    meta.push({ mark: 'declarar', text: `Se oye desde ${place}. Es ${OIDA_STATUS[n.status] ?? n.status}.` });
    const rels = [...out, ...inn], decided = rels.filter((r) => r.status === 'project-decision').length;
    const h = count('historical', 'supported'), l = count('interpretive', 'supported');
    meta.push({
      mark: 'separar',
      text: [
        claims.length ? `De ${plural(claims.length, 'afirmación', 'afirmaciones')}: ${list([h > 0 && plural(h, 'hecho con apoyo', 'hechos con apoyo'), l > 0 && plural(l, 'lectura con apoyo', 'lecturas con apoyo'), open > 0 && plural(open, 'abierta', 'abiertas')])}.` : 'Sin afirmaciones propias.',
        rels.length ? `De ${plural(rels.length, 'conexión', 'conexiones')}: ${list([decided > 0 && plural(decided, 'convención de la arquitectura', 'convenciones de la arquitectura'), rels.length > decided && plural(rels.length - decided, 'lectura', 'lecturas')])}.` : 'Sin conexiones propias.'
      ].join(' ')
    });
    // Los límites de la pieza se leen aquí, en la Terminal, no en la Máquina, el Circuito ni el Git
    if (n.limits) meta.push({ mark: 'límites', text: n.limits });
    const example = claims.flatMap(c => c.evidence).find(e => e.locator);
    const cited = [...new Set([...n.sourceIds, ...claims.flatMap((c) => c.evidence.map((e) => e.sourceId))])], locators = claims.reduce((sum, c) => sum + c.evidence.length, 0);
    meta.push({
      mark: 'documentar',
      text: cited.length ? `Llega por ${plural(cited.length, 'fuente', 'fuentes')} y ${plural(locators, 'localizador', 'localizadores')}: ${cited.slice(0, 3).map((s) => sourceShortCitation(repo.getSource(s))).join('; ')}${cited.length > 3 ? ` y ${cited.length - 3} más` : ''}.` + (example ? ' ' + sourceShortCitation(repo.getSource(example.sourceId)) + ' · ' + example.locator : '') : 'Decisión de arquitectura.'
    });
    const nodeEvents = events.filter((e) => e.nodeIds.includes(n.id));
    // La ficha larga de la pieza, sección por sección, como la publica la capa pública: el tercer texto de la pieza,
    // después del resumen y los límites. Sus afirmaciones se leen abajo cuando la pieza ya las lleva.
    const original = repo.getFicheForNode(n.id);
    const fiche = n.id === 'b07' ? versionFiche(original, repo.getFicheForNode('b06')) : original, own = new Set(n.claimIds), refs = new Map((fiche?.culturalRefs ?? []).map((c) => [c.id, c] as const));
    const tied = [...new Set([...out.map((r) => r.targetId), ...inn.map((r) => r.sourceId)])].flatMap((id) => { const x = nodeMap.get(id); return x ? [title(id), x.title, ...x.aliases] : []; });
    const said = (sec: { title: string; text?: string | null; absenceReason?: string | null }) => { const text = sec.text || sec.absenceReason || ''; return NEAR.test(sec.title) ? withoutTies(text, tied) : text; };
    const ficheSections: TerminalSection[] = (fiche?.sections ?? []).map((sec): TerminalSection => ({
      title: sec.title,
      lines: [
        ...(said(sec) ? [{ text: said(sec) }] : []),
        ...sec.nodeIds.filter((id) => nodeMap.has(id)).map((id) => ({ mark: 'pieza', ...nodeRef(id) })),
        ...sec.eventIds.filter((id) => eventNumber.has(id)).map((id) => ({ mark: 'acontecimiento', text: eventTitles.get(id)!, href: terminalHref('acontecimientos', eventAnchor(id)) })),
        ...sec.culturalRefIds.flatMap((id) => { const c = refs.get(id); return c ? [{ mark: 'obra', text: c.reference, ...(c.locator ? { after: c.locator } : {}), ...(c.scopeNote ? { note: c.scopeNote } : {}) }] : []; }),
        ...claimLines(sec.claimIds.filter((c) => !own.has(c)))
      ]
    })).filter((s) => s.lines.length);
    const citySections: TerminalSection[] = n.id === 'b07' ? [
      { title: 'Piezas de Medallo City', lines: nodes.filter(part => part.parentId === n.id).map(part => nodeRef(part.id)) },
      { title: 'Notas de lectura', lines: cityReadingNotes.map(note => ({ text: note.title, note: cleanTags(note.text) })) },
    ] : [];
    const sections: TerminalSection[] = [
      ...ficheSections, ...citySections,
      {
        title: `conexiones de salida (${out.length})`,
        lines: out.map((r) => ({ mark: `${reciprocal(r.kind) ? "↔" : "→"} ${RELATION_KIND_LABEL[r.kind] ?? r.kind}`, ...nodeRef(r.targetId), after: r.label, note: r.explanation }))
      },
      {
        title: `conexiones de entrada (${inn.length})`,
        lines: inn.map((r) => ({ mark: `${reciprocal(r.kind) ? "↔" : "←"} ${RELATION_KIND_LABEL[r.kind] ?? r.kind}`, ...nodeRef(r.sourceId), after: r.label, note: r.explanation }))
      },
      { title: `afirmaciones (${n.claimIds.length})`, lines: claimLines(n.claimIds) },
      { title: `fuentes (${n.sourceIds.length})`, lines: n.sourceIds.map((s) => sourceRef(s)) },
      {
        title: `acontecimientos (${nodeEvents.length})`,
        lines: nodeEvents.map((e) => ({ text: e.title, href: terminalHref('acontecimientos', eventAnchor(e.id)), after: eventTimeLabel(e.time, eventTitles) }))
      }
    ].filter((s) => s.lines.length);

    const links = [{ label: 'ver en el circuito', href: `${CIRCUIT}&node=${encodeURIComponent(n.id)}` }, { label: 'ver en el historial', href: `${GIT_PATH}#c-${n.id}` }];
    return {
      anchor: `n-${n.id}`, href: nodeHref(n.id), name: n.id, group: groupOf(n.kind), kind: kindLabel(tag), title: title(n.id), subtitle: n.subtitle, decode: { all: [n.id] },
      meta, body: n.summary, sections, links,
      search: fold(`${n.id} ${title(n.id)} ${n.aliases.join(' ')}`)
    };
  };

  const groupRank = (g: TerminalGroup) => TERMINAL_GROUPS.findIndex((x) => x.key === g);
  // por grupo; dentro de cada uno, por tipo en el orden del grupo, por orden de lectura y por título
  const kindRank = (e: TerminalEntry) => (TERMINAL_GROUPS[groupRank(e.group)].kinds as readonly string[]).indexOf(nodeMap.get(e.name)!.kind);
  const nodeEntries = nodes.map(nodeEntry).sort((a, b) => groupRank(a.group) - groupRank(b.group) || kindRank(a) - kindRank(b) || (nodeMap.get(a.name)!.readingOrder ?? 999) - (nodeMap.get(b.name)!.readingOrder ?? 999) || a.name.localeCompare(b.name, 'es'));

  const eventEntries: TerminalEntry[] = chrono.map((e) => {
    const status = STATUS_LABEL[e.status];
    return {
      anchor: eventAnchor(e.id), href: terminalHref('acontecimientos', eventAnchor(e.id)), name: `e${eventNumber.get(e.id)}`, group: 'acontecimientos' as const, kind: 'acontecimiento', title: e.title,
      meta: [{ mark: 'cuándo', text: eventTimeLabel(e.time, eventTitles) }, ...(status ? [{ mark: 'estado', text: status }] : [])],
      body: e.scopeNote,
      sections: [
        { title: `piezas (${e.nodeIds.length})`, lines: e.nodeIds.filter((id) => nodeMap.has(id)).map(nodeRef) },
        {
          title: `conexiones (${e.relationIds.length})`,
          lines: e.relationIds.map((id) => relations.find((r) => r.id === id)).filter((r) => !!r).map((r) => ({ mark: RELATION_KIND_LABEL[r!.kind] ?? r!.kind, ...nodeRef(r!.sourceId), after: `→ ${title(r!.targetId)} · ${r!.label}` }))
        },
        { title: `afirmaciones (${new Set([...e.timeClaimIds, ...e.claimIds]).size})`, lines: claimLines([...new Set([...e.timeClaimIds, ...e.claimIds])]) }
      ].filter((s) => s.lines.length),
      links: [{ label: 'ver en el circuito', href: `${CIRCUIT}&evt=${encodeURIComponent(e.id)}` }, { label: 'ver en el historial', href: `${GIT_PATH}#c-${e.id}` }],
      search: fold(`e${eventNumber.get(e.id)} ${e.title}`),
      decode: e.nodeIds.some((id) => nodeMap.has(id)) ? { all: e.nodeIds.filter((id) => nodeMap.has(id)) } : { all: [...new Set(e.relationIds.flatMap((id) => { const r = relations.find((x) => x.id === id); return r ? [r.sourceId, r.targetId] : []; }))] }
    };
  });

  const sourceEntries: TerminalEntry[] = sources.map((s) => {
    const n = sourceNumber.get(s.id)!;
    const href = sourceHref(s), notes = sourceAdditionalNotes(s), by = [...(citedBy.get(s.id) ?? [])].filter((id) => nodeMap.has(id));
    const meta: TerminalLine[] = [{ mark: 'clase', text: SOURCE_KIND_LABEL[s.kind] ?? s.kind }];
    if (s.repository) meta.push({ mark: 'repositorio', text: s.repository });
    if (s.locator) meta.push({ mark: 'localizador', text: s.locator });
    if (href) meta.push({ mark: 'en línea', text: href, href });
    return {
      anchor: `f-${n}`, href: terminalHref('fuentes', `f-${n}`), name: `f${n}`, group: 'fuentes' as const, kind: 'fuente', title: sourceCitation(s),
      meta, note: notes,
      sections: by.length ? [{ title: `citada en (${by.length})`, lines: by.sort((a, b) => title(a).localeCompare(title(b), 'es')).map(nodeRef) }] : [],
      links: [],
      search: fold(`f${n} ${sourceCitation(s)}`),
      decode: { any: by.length ? by : ['acerca'] }
    };
  });

  // El diff entre dos versiones seguidas de la línea principal, calculado aquí: qué piezas entran, cuáles salen y
  // cuáles siguen. Una pieza pertenece a una versión por sus `worldIds`; no se añade nada a la semilla.
  const inWorld = (w: string) => nodes.filter((n) => n.id !== w && (n.worldIds as readonly string[]).includes(w));
  const short = (id: string) => (id === 'b01' ? 'la Villa' : title(id));
  const diffEntries: TerminalEntry[] = GIT_MAIN.slice(1).map((b, i) => {
    const a = GIT_MAIN[i], before = inWorld(a), after = inWorld(b), had = new Set(before.map((n) => n.id)), has = new Set(after.map((n) => n.id));
    const enter = after.filter((n) => !had.has(n.id)), leave = before.filter((n) => !has.has(n.id)), stay = after.filter((n) => had.has(n.id));
    const name = `diff-${a === 'init-ana-metellinum' ? 'init' : a}-${b}`, lines = (list: NodeRecord[], mark: string) => list.map((n) => ({ mark, ...nodeRef(n.id) }));
    return {
      anchor: `d-${a}-${b}`, href: terminalHref('git', `d-${a}-${b}`), name, group: 'git' as const, kind: 'diff', title: `diff · ${short(a)} → ${short(b)}`,
      meta: [{ mark: 'de', ...nodeRef(a) }, { mark: 'a', ...nodeRef(b) }],
      body: `De ${short(a)} a ${short(b)}: ${enter.length} piezas entran, ${leave.length} salen y ${stay.length} siguen. Es la diferencia entre dos configuraciones de lectura, no un inventario de lo que la ciudad ganó o perdió.`,
      sections: [
        { title: `entran (${enter.length})`, lines: lines(enter, '+') },
        { title: `salen (${leave.length})`, lines: lines(leave, '−') },
        { title: `siguen (${stay.length})`, lines: lines(stay, '=') }
      ].filter((s) => s.lines.length),
      links: [{ label: 'ver en el historial', href: `${GIT_PATH}#c-${b}` }],
      search: fold(`${name} diff ${title(a)} ${title(b)}`),
      decode: { all: [a, b] }
    };
  });

  // El estatuto, los créditos del sonido y el glosario, como archivos del método
  const appendix = appendixEntries(repo, (id) => (sourceAnchor.has(id) ? terminalHref('fuentes', sourceAnchor.get(id)!) : undefined), (id) => (nodeMap.has(id) ? nodeRef(id) : null), claimLines);
  return [...nodeEntries, ...diffEntries, ...eventEntries, ...sourceEntries, ...methodEntries(methodMarkdown), ...appendix];
}
