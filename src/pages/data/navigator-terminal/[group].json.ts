import { defaultRepository as repo } from "../../../graph/repository";
import { terminalEntries, TERMINAL_GROUPS } from "../../../graph/terminal";
import { consoleAddress } from "../../../domain/console-address.mjs";
import LOG from "../../../texts/metodo/log-de-reversa.md?raw";
export const getStaticPaths = () =>
  TERMINAL_GROUPS.map((g) => ({ params: { group: g.key } }));
function toConsole<T extends { href?: string }>(line: T) {
  const consoleHref = line.href && consoleAddress(line.href);
  return consoleHref ? { ...line, consoleHref } : line;
}

export const GET = ({ params }: { params: { group?: string } }) =>
  new Response(
    JSON.stringify({
      entries: terminalEntries(repo, LOG).filter(e => e.group === params.group).map(e => ({
        ...e,
        meta: e.meta.map(toConsole),
        sections: e.sections.map(section => ({ ...section, lines: section.lines.map(toConsole) })),
        links: e.links.map(toConsole),
      })),
    }),
    { headers: { "Content-Type": "application/json" } },
  );
