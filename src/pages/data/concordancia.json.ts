import catalog from '../../data/lector/piloto.json';
import { activePilot } from '../../data/lector/manifest';
import { concordanceRows } from '../../domain/reader-model.mjs';
import { versions, versionFolios } from '../../data/lector/versiones';

export function GET() {
  const active = new Set(activePilot.map(f => f.id));
  const readings = versionFolios.flatMap(({ id, stage, version, track, section }) => {
    const fields = [
      ['título', track.title],
      ['nota', section.title + '. ' + section.prose.join(' ')],
    ];
    if (stage === 0) fields.push(['versión', versions[version].title], ['framework', versions[version].framework]);
    return fields.map(([field, text], index) => ({
      id: id + '-' + index,
      fragment: id,
      voice: track.id,
      edition: track.id,
      title: track.title,
      artist: track.artist,
      author: field === 'título' ? track.artist : 'Visaje Decoder',
      attribution: field === 'título' ? 'Crédito de la grabación' : 'Lectura de la versión',
      release: track.release,
      locator: 'locator' in track && track.locator ? track.locator : 'Pista enlazada',
      source: track.page,
      field, text, fixed: false,
    }));
  });
  return Response.json({
    // La capa pública no lleva códigos de fase de la mesa editorial.
    passages: [...concordanceRows(catalog, 'public').filter(row => active.has(row.fragment)).map(row => ({
      ...row,
      author: String(row.author).replace(/^Redacción de /, '').replace(/, VM\d+$/, '').replace(/^Visaje Machine$/, 'Visaje Decoder'),
      attribution: String(row.attribution).replace(/ de Visaje Machine, VM\d+$/, ''),
    })), ...readings],
  });
}
