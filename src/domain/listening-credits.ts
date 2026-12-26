import receipt from '../data/creditos-sonido.json';
import { VERSION_KEYS, VERSION_TRACKS } from './version-tracks';
import { versions } from '../data/lector/versiones';

export const audioCreditIntro = 'Cada versión tiene tres señales. La primera abre el nombre, el marco y la descripción (50 %). La segunda abre las circulaciones (25 %) y la tercera, las piezas en Historial, Circuito y Maquinaria (25 %).';
export const localCuts = VERSION_KEYS.flatMap(version => VERSION_TRACKS[version].flatMap(track => {
  const loop = 'cut' in track && receipt.loops.find(item => track.cut.endsWith(`/${item.world}.mp3`));
  return loop ? [{ ...loop, version: versions[version].title }] : [];
}));
