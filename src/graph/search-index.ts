/* El texto completo de la consola, para buscar en él. Va en un archivo aparte (/data/buscar.json) que se pide al
 * buscar. Cada frase viaja una vez: los archivos y las conexiones nombran las suyas por su número. Lectura de lo
 * que la Terminal ya publica; no escribe nada en la semilla. */
import type { ContentRepository } from './repository';
import { eventNumbers, terminalEntries, type TerminalLine } from './terminal';
import { versionRelations } from './version-view';

export interface SearchIndex {
  lines: string[];
  /** ancla, nombre, título, alias y lo que se lee en él */
  files: [anchor: string, name: string, title: string, aliases: string, lines: number[]][];
  /** identidad, rótulo y explicación */
  relations: [id: string, label: string, lines: number[]][];
  /** el archivo de cada acontecimiento, que el Historial nombra por su identidad */
  events: Record<string, string>;
}

/** Lo que un archivo repite de otro (la lista de sus vecinos) se busca en el otro. */
const BORROWED = /^(conexiones|citada en|piezas|acontecimientos|entran|salen|siguen)\b/i;
const META = new Set(['límites', 'elementos', 'capa', 'tiempo', 'cuándo', 'repositorio', 'localizador', 'edición']);

export function searchIndex(repo: ContentRepository, methodMarkdown: string): SearchIndex {
  const lines: string[] = [], at = new Map<string, number>();
  const line = (text: string) => {
    // una letra por letra: así la frase plegada y la publicada miden lo mismo
    const clean = text.normalize('NFC').replace(/\s+/g, ' ').trim();
    if (!at.has(clean)) { at.set(clean, lines.length); lines.push(clean); }
    return at.get(clean)!;
  };
  const collect = (texts: (string | undefined)[]) => [...new Set(texts.filter((t): t is string => !!t?.trim()).map(line))];
  const spoken = (l: TerminalLine) => l.mark === 'pieza' || l.mark === 'acontecimiento' ? [] : [[l.text, l.after].filter(Boolean).join(' · '), l.note];
  const files = terminalEntries(repo, methodMarkdown).map((e): SearchIndex['files'][number] => [
    e.anchor, e.name, e.title.normalize('NFC'), e.meta.find((m) => m.mark === 'alias')?.text.normalize('NFC') ?? '',
    collect([
      e.subtitle !== e.title && !e.anchor.startsWith('t-') ? e.subtitle : undefined, e.body, e.note,
      ...e.meta.filter((m) => m.mark && META.has(m.mark)).map((m) => m.text),
      ...e.sections.filter((s) => !BORROWED.test(s.title)).flatMap((s) => s.lines.flatMap(spoken)),
    ]),
  ]);
  const relations = versionRelations(repo.getAllRelations()).map((r): SearchIndex['relations'][number] => [r.id, r.label.normalize('NFC'), collect([r.explanation])]);
  const events = Object.fromEntries([...eventNumbers(repo.getISCExtension()?.events ?? [])].map(([id, n]) => [id, `e-${n}`]));
  return { lines, files, relations, events };
}
