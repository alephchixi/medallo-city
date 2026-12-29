// Los metadatos editoriales (título, registro, fecha y derechos) se sincronizan con SOUND_LOOPS.
import receipt from '../data/creditos-sonido.json';
import { SOUND_LOOPS } from './experience-sound';
import { VERSION_KEYS, VERSION_TRACKS } from './version-tracks';
import { versions } from '../data/lector/versiones';

export const audioCreditIntro = 'Cada versión tiene tres señales. La primera abre el nombre, el marco y la descripción (50 %). La segunda abre las circulaciones (25 %) y la tercera, las piezas en Historial, Circuito y Maquinaria (25 %).';
export const localCuts = VERSION_KEYS.flatMap(version => VERSION_TRACKS[version].flatMap(track => {
  const loop = 'cut' in track && receipt.loops.find(item => track.cut.endsWith(`/${item.world}.mp3`));
  if (!loop) return [];
  const live = SOUND_LOOPS.find(item => item.slug === loop.world);
  return [{
    ...loop,
    ...(live ? {
      title: live.title,
      artist: live.artist,
      release: live.release,
      year: live.year === '—' ? 'sin fecha' : live.year,
      page: live.page,
      license: live.license,
      rights: live.rights,
    } : {}),
    version: versions[version].title,
  }];
}));
