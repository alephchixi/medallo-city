import type { TerminalEntry, TerminalLine } from '../graph/terminal';

/** Una línea de la ficha: lo que nombra (con su dirección), lo que lo precede y lo que lo sigue. */
export interface RecordLine extends TerminalLine {
  consoleHref?: string;
  /** Las citas de una afirmación: una por fuente, con todos sus localizadores. */
  cites?: { text: string; href?: string; consoleHref?: string; after: string }[];
}
export interface RecordPart { title: string; lines: RecordLine[] }
export interface RecordSection { id: string; title: string; group?: string; count?: number; note?: string; parts: RecordPart[] }

const capital = (text: string) => text && text[0]!.toUpperCase() + text.slice(1);
const CITE = '  ↳';

/** Una afirmación y, debajo, sus fuentes; la misma fuente se dice una vez con sus localizadores. */
function claims(lines: RecordLine[]): RecordLine[] {
  const out: RecordLine[] = [];
  for (const l of lines) {
    if (l.mark !== CITE) { out.push({ ...l, cites: [] }); continue; }
    const cites = out.at(-1)!.cites!, same = cites.find((c) => c.href === l.href && c.text === l.text);
    if (same) same.after = [same.after, l.after].filter(Boolean).join('; ');
    else cites.push({ text: l.text, after: l.after ?? '', ...(l.href && { href: l.href }), ...(l.consoleHref && { consoleHref: l.consoleHref }) });
  }
  return out;
}

const SHARED: Record<string, string> = {
  'hecho · con apoyo': 'Cada una es un hecho, con apoyo en la fuente que cita.',
  'lectura · con apoyo': 'Cada una es una lectura, con apoyo en la fuente que cita.',
};
const COUNTED = /^(.*) \((\d+)\)$/;
const SCOPE = /^(alcance|apoyos|fuentes y|límites)/i;
const NEAR = /^(entradas, salidas|dependencias e)/i;
const DATED = /^acontecimientos (propios|y coex)/i;

/* La ficha de una pieza en el orden en que se lee: el resumen, qué se oye, el relato, las afirmaciones con su
 * cita, las conexiones con su nombre, los acontecimientos, las fuentes y, al final, el alcance. Es una lectura
 * del archivo de la Terminal: no añade ni quita datos, y lo que el archivo dice dos veces se dice una. `object`
 * es la línea que dice qué objeto técnico es, y el alcance reúne en un solo lugar con qué estatuto se lee la
 * pieza, lo que se deja sin llenar («límites») y hasta dónde llega su relato. */
export function readerRecord(entry: TerminalEntry) {
  const meta = (entry.meta ?? []) as RecordLine[], of = (mark: string) => meta.find((l) => l.mark === mark);
  const file = (entry.sections ?? []) as { title: string; group?: string; lines: RecordLine[] }[];
  if (!entry.anchor?.startsWith('n-')) {
    const sections: RecordSection[] = file.map((s, i) => {
      const [, name, n] = s.title.match(COUNTED) ?? [, s.title];
      return { id: 's' + i, title: capital(name!), ...(s.group && { group: s.group }), ...(n && { count: Number(n) }), parts: [{ title: '', lines: /^afirmaciones/i.test(s.title) ? claims(s.lines) : s.lines }] };
    }).filter((s) => s.parts[0]!.lines.length);
    return { title: entry.title, body: entry.body, place: meta, sections, links: entry.links ?? [] };
  }

  const counted = (name: string) => file.find((s) => s.title.startsWith(name + ' ('));
  const near = [...(counted('conexiones de salida')?.lines ?? []), ...(counted('conexiones de entrada')?.lines ?? [])].map((l) => ({ ...l }));
  const events = [...(counted('acontecimientos')?.lines ?? [])];
  const facts = claims(counted('afirmaciones')?.lines ?? []);
  const story: RecordPart[] = [], scope: RecordLine[] = [], works: RecordLine[] = [];

  for (const { title, lines } of file) {
    if (COUNTED.test(title)) continue;
    const text = lines.filter((l) => !l.mark && !l.href), rest: RecordLine[] = [];
    const extra: RecordLine[] = [];
    for (const l of lines) {
      if (l.mark === 'obra') works.push(l);
      else if (l.mark === 'acontecimiento') { if (!events.some((e) => e.href === l.href)) events.push({ ...l, mark: undefined }); }
      else if (l.mark === 'pieza' && NEAR.test(title)) { if (!near.some((n) => n.href === l.href)) near.push({ ...l, mark: undefined }); }
      else if (l.mark && l.mark !== 'pieza') extra.push(l);
      else if (l.href) rest.push(l.mark === 'pieza' ? { ...l, mark: undefined } : l);
    }
    facts.push(...claims(extra));
    if (NEAR.test(title)) { if (text.length) story.push({ title: '', lines: text }); }
    else if (DATED.test(title)) scope.push(...text);
    else if (SCOPE.test(title)) { if (/^alcance/i.test(title)) scope.push(...text); }
    // «Rutas para seguir» vuelve a nombrar las conexiones, y «Identidad y alias», el título y sus otros nombres
    else if (/^rutas para seguir/i.test(title) && rest.length) near.push(...rest.filter((l) => !near.some((n) => n.href === l.href)));
    else if (/^identidad y alias/i.test(title) && of('alias') && text.every((l) => l.text.includes(' También: '))) continue;
    else if (text.length || rest.length) story.push({ title: title.replace(/ y (límites|alcance)$/i, ''), lines: [...text, ...rest] });
  }

  // lo que la pieza declara se parte en dos: desde dónde se oye va arriba; con qué estatuto, al final
  const [, heard = '', status = ''] = of('declarar')?.text.match(/^(.*?\.) (Es .*)$/) ?? [];
  const oye: RecordLine[] = [
    ...(heard ? [{ text: heard }] : []),
    ...(of('elementos') ? [{ text: `Corren en ella: ${of('elementos')!.text}.` }] : []),
    ...works.map((l) => ({ ...l, mark: undefined })),
  ];
  const documented = of('documentar')?.text ?? '', arrived = documented.match(/^(Llega por [^:]+):/)?.[1];
  if (of('límites')) scope.unshift({ text: of('límites')!.text });
  scope.unshift({ text: [status, of('separar')?.text, arrived ? arrived + '.' : documented].filter(Boolean).join(' ') });

  const one = (id: string, title: string, lines: RecordLine[], more: Partial<RecordSection> = {}): RecordSection => ({ id, title, parts: [{ title: '', lines }], ...more });
  // el apoyo que comparten todas se dice una vez, junto al título
  const tags = new Set(facts.map((f) => f.mark)), shared = facts.length > 1 && tags.size === 1 ? [...tags][0] : undefined;
  const sources = counted('fuentes')?.lines ?? [];
  const sections: RecordSection[] = [
    one('oye', 'Qué se oye', oye),
    { id: 'relato', title: 'Relato', parts: story },
    one('afirmaciones', 'Afirmaciones', facts.map((f) => (shared ? { ...f, mark: undefined } : f)), { count: facts.length, ...(shared && { note: SHARED[shared] ?? shared }) }),
    one('conexiones', 'Conexiones', near, { count: near.length }),
    one('acontecimientos', 'Acontecimientos', events, { count: events.length }),
    one('fuentes', 'Fuentes', sources, { count: sources.length }),
    one('alcance', 'Alcance', scope),
  ].filter((s) => s.parts.some((p) => p.lines.length));
  const place = ['versión', 'dentro de', 'capa', 'tiempo', 'alias'].flatMap((mark) => of(mark) ?? []);
  return { title: entry.title, body: entry.body, object: of('qué es')?.text, place, sections, links: entry.links ?? [] };
}
export type ReaderRecord = ReturnType<typeof readerRecord>;
