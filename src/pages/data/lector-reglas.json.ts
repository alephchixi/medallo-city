import pilot from '../../data/lector/piloto.json';
import { activePilot, pilotRules } from '../../data/lector/manifest';
import { defaultRepository } from '../../graph/repository';
import { terminalEntries } from '../../graph/terminal';
import LOG from '../../texts/metodo/log-de-reversa.md?raw';
import { LISTENING_SOURCES, EMBED_SOURCES, LEGACY_EMBED_REFS } from '../../domain/listening';
import { VERSION_SECONDS } from '../../domain/version-tracks';

import { versionFolios, versionTargets, versions } from '../../data/lector/versiones';

export const GET = () => {
  const rules = pilotRules;
  const files = new Map(terminalEntries(defaultRepository, LOG).map(entry => [entry.href, entry]));
  function sourceFiles(href: string) {
    const entry = files.get(href);
    if (!entry) throw Error('Falta la ficha del Lector ' + href);
    return [...new Set(entry.sections.flatMap(section => section.lines.flatMap(line =>
      line.href?.startsWith('/terminal/fuentes/#') ? [line.href] : [])))];
  }
  return Response.json({
    ...rules,
    sources: { ...Object.fromEntries(Object.entries(rules.sources as Record<string, { recording: string; verified: boolean }>).filter(([, medium]) => !['r-uray', 'r-pensando', 'r-real-mundo', 'r-ciudad-futura', 'r-miseria'].includes(medium.recording))), ...Object.fromEntries(versionFolios.map(({ id, track }) =>
      [track.id, { recording: id, verified: true }])) },
    targets: versionTargets,
    versionNames: Object.fromEntries(Object.entries(versions).map(([id, v]) => [id, v.title])),
    versions: Object.fromEntries(Object.entries(versions).map(([id, version]) => [id, version.label.split(' · ')[0]])),
    fragments: [
      ...activePilot
        .map(f => ({ ...f, alternatives: f.alternatives.map((route: { recording: string; seconds: number }[]) =>
          route.map(r => r.recording === 'r-uray' ? { recording: 'version-balvin-primavera', seconds: VERSION_SECONDS } : r)),
          references: f.mode === 'data' ? sourceFiles(f.document) : undefined })),
      ...versionFolios.map(({ track, section, ...f }) => ({ ...f, source: track.id })),
    ],
    recordings: { ...Object.fromEntries(pilot.recordings.map((r) => {
      const edition = pilot.editions.find((e) => e.id === r.edition)!;
      const work = pilot.works.find((w) => w.id === edition.work)!;
      return [r.id, [work.title, work.artist, edition.title]];
    })), ...Object.fromEntries(versionFolios.map(({ id, track }) => [id, [track.title, track.artist, track.release]])) },
    legacySignals: Object.fromEntries([
      ...Object.values(LEGACY_EMBED_REFS).flat().map(ref => ['embed:' + ref, 'reproductor']),
      ...LISTENING_SOURCES.map((s) => [s.id, 'motor']),
      ...EMBED_SOURCES.map((s) => [
        'embed:' + s.ref,
        'reproductor',
      ]),
    ]),
  });
};
