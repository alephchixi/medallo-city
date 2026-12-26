/* La lectura: /lectura/ da en texto corrido todo lo que la consola abre por escucha. Reúne el relato de las siete
 * versiones, el Método entero y los archivos de la Terminal, sin JavaScript ni sonido. Es otra salida de los
 * mismos datos: no añade textos a la semilla ni al Método, y no toca lo decodificado. Va por capítulos. La
 * portada es el índice y conserva las anclas de cuando todo iba en ella. */
import { defaultRepository as repo } from './repository';
import { groupOf, movedAnchors, terminalEntries, terminalHref, type TerminalEntry } from './terminal';
import { TERMINAL_GROUPS, type TerminalGroup } from '../domain/terminal-groups';
import LOG from '../texts/metodo/log-de-reversa.md?raw';

export const READING_PATH = '/lectura/';
/** El Método tiene su capítulo; los demás grupos de la Terminal, cada uno el suyo. */
export const readingGroups = TERMINAL_GROUPS.filter((g) => g.key !== 'metodo');
export const entriesOf = (group: TerminalGroup): TerminalEntry[] => terminalEntries(repo, LOG).filter((e) => e.group === group);
/** Las entradas del Método que no son el artículo: el estatuto, los créditos del sonido y el glosario. */
export const appendix = entriesOf('metodo').filter((e) => !e.anchor.startsWith('t-log-'));
const cap = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
/** Los capítulos, en el orden en que se leen. */
export const chapters: { path: string; title: string }[] = [
  { key: 'relato', title: 'Las siete versiones' },
  { key: 'metodo', title: 'El Método' },
  ...readingGroups.map((g) => ({ key: g.key as string, title: cap(g.label) })),
  ...appendix.map((e) => ({ key: e.anchor, title: e.title })),
  { key: 'como-se-hizo', title: 'Cómo se hizo' },
].map(({ key, title }) => ({ path: `${READING_PATH}${key}/`, title }));
export const logAnchors = entriesOf('metodo').filter((e) => e.anchor.startsWith('t-log-')).map((e) => e.anchor);

/** La dirección de un archivo de la Terminal dentro de la lectura; las demás direcciones quedan como están. */
export function readingHref(href: string): string {
  const [, group, anchor] = href.match(/^\/terminal\/([a-z]+)\/#(.+)$/) ?? [];
  if (!group) return href;
  const chapter = group === 'metodo' && !anchor.startsWith('t-log-') ? anchor : group;
  return `${READING_PATH}${chapter}/#${anchor}`;
}
/* Las anclas de los registros que se unieron a este: sin JavaScript no hay quien reenvíe, así que responden aquí. */
const moved = movedAnchors(repo);
export const formerAnchors = (anchor: string) => moved.filter(([, to]) => to === anchor).map(([from]) => from);
export const pieceHref = (id: string) => readingHref(terminalHref(groupOf(repo.getNode(id)?.kind ?? ''), `n-${id}`));
export const pieceTitle = (id: string) => entriesOf(groupOf(repo.getNode(id)?.kind ?? '')).find((e) => e.name === id)?.title ?? repo.getNode(id)?.title ?? id;
