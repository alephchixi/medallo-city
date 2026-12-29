/* El catálogo de escucha: cada fuente sonora de la consola y la llave que abre al escucharla. Qué abre cada llave
 * lo calcula `decoding-map.ts`; aquí solo se dice qué fuente da qué llave. Para sumar un audio a piezas sueltas,
 * se añade una fuente con su llave y la llave en `KEY_NODES`. */
import { EXPERIENCE_LOOPS, MACHINE_LOOP, loopFile, type WorldLoop } from './experience-sound';

import { VERSION_TRACKS, VERSION_KEYS } from './version-tracks';
import { CLIP_SHARE, LOOP_TURNS } from './listening-thresholds';
import { playbackCutTrim, playbackTrim } from './playback-levels';

export type Provider = 'local' | 'media' | 'youtube';

export interface ListeningSource {
  id: string;
  /** Llave que abre. */
  key: string;
  /** `loop`: bucle local del campo sonoro; `clip`: grabación local que suena una vez; `embed`: reproductor de terceros. */
  kind: 'loop' | 'clip' | 'embed';
  provider: Provider;
  /** Archivo local, o identificador del proveedor. */
  ref: string;
  title: string;
  artist: string;
  release: string;
  year: string;
  cover?: string;
  trim?: number;
  cutTrim?: number;
  version?: string;
  /** Página de origen, para los créditos. */
  page: string;
  edition?: string;
  editionLabel?: string;
  rights: string;
  /** Duración conocida en segundos (clips y embeds); los loops la leen de su archivo. */
  seconds?: number;
  /* Los segundos de la misma grabación que sirve el sitio: suenan si el archivo entero no llega. */
  cut?: string;
  /* Segundo de la grabación en que empieza el corte: con él, la entera sigue donde va el corte. */
  cutFrom?: number;
  /** Umbral del recorte original, conservado al reproducir la grabación completa. */
  threshold?: number;
}

export { LOOP_TURNS, CLIP_SHARE, EMBED_SHARE, EMBED_MAX_SECONDS } from './listening-thresholds';

const fromLoop = (l: WorldLoop): ListeningSource => ({
  id: l.slug, key: l.slug, kind: 'loop', provider: 'local', ref: loopFile(l.slug), title: l.title, artist: l.artist,
  release: l.release, year: l.year, cover: `/experiencia/caratulas/${l.slug}.webp`, page: l.page, rights: l.rights
});

/* Las voces de la intro retirada son los primeros audios de la decodificación. */
export const VOICE_SOURCES: ListeningSource[] = [
  {
    id: 'debora', key: 'debora', kind: 'clip', provider: 'local', ref: '/experiencia/intro/debora-arango.mp3', title: 'Voz de Débora Arango',
    artist: 'Débora Arango', release: 'Entrevista de Darío Arizmendi en «Cara a Cara», canal del Museo de Arte Moderno de Medellín', year: '—',
    page: '/metodo/#estatuto', rights: 'Sin licencia declarada.', seconds: 21.7
  },
  {
    id: 'gonzalo', key: 'gonzalo', kind: 'clip', provider: 'youtube', ref: 'HMj7VAzPhcU', title: 'Voz de Gonzalo Arango: «Mi vida»',
    artist: 'Gonzalo Arango', release: 'Grabación de la HJCK publicada por Blu Radio', year: '—', cover: '/experiencia/intro/gonzalo-arango.webp',
    page: 'https://www.youtube.com/watch?v=HMj7VAzPhcU', rights: 'Reproductor oficial de la plataforma; la reproducción la sirve ella, con sus condiciones.', seconds: 19.8
  },
  {
    id: 'maluma-aviso', key: 'maluma-aviso', kind: 'clip', provider: 'local', ref: '/experiencia/intro/maluma-billboard.mp3', title: 'Info Music, FM Okey',
    artist: 'FM Okey', release: '«Maluma recibirá el Premio Billboard Espíritu de la Esperanza»', year: '—',
    page: 'https://archive.org/details/MALUMABILLBOARD', rights: 'Sin licencia declarada.', seconds: 20.6
  }
];

// Los medios externos de la playlist se crean bajo demanda. El Lector da la condición de cada pista.
const OFFICIAL = 'Reproductor oficial de la plataforma; la reproducción la sirve ella, con sus condiciones.';
export const LEGACY_EMBED_REFS: Record<string, string[]> = {
  'debora-cara-a-cara': ['HkA4HjTWGmc?start=943'],
  'gonzalo-mi-vida': ['HMj7VAzPhcU'],
  'balvin-primavera': ['cAoTXK26R40'],
  espejismo: ['fsjGwixoFhw?start=585', 'fsjGwixoFhw?start=327', 'fsjGwixoFhw?start=327&end=569'],
};
export const EMBED_SOURCES: ListeningSource[] = [
  ...VERSION_KEYS.flatMap(version => VERSION_TRACKS[version]
    .map(track => ({ cover: 'art' in track ? track.art : undefined, key: 'pista:' + track.id, kind: 'embed' as const, version, rights: OFFICIAL, ...track }))),
  { ...fromLoop(MACHINE_LOOP), provider: 'media', ref: MACHINE_LOOP.source, cut: loopFile(MACHINE_LOOP.slug), cutFrom: MACHINE_LOOP.start, trim: playbackTrim.codigo, cutTrim: playbackCutTrim.codigo, threshold: MACHINE_LOOP.seconds * LOOP_TURNS },
  { ...VOICE_SOURCES[2], provider: 'media', ref: 'https://archive.org/download/MALUMABILLBOARD/MALUMABILLBOARD.mp3', cut: VOICE_SOURCES[2].ref, cutFrom: 11.8, trim: playbackTrim['maluma-aviso'], cutTrim: playbackCutTrim['maluma-aviso'], threshold: VOICE_SOURCES[2].seconds! * CLIP_SHARE },
  // YouTube no deja reproducir la entrevista fuera de su sitio; suena el mismo pasaje, que ya se servía aquí
  {
    ...VOICE_SOURCES[0], id: 'debora-cara-a-cara', kind: 'embed', provider: 'media', title: 'Débora Arango en «Cara a Cara»', artist: 'Darío Arizmendi; Débora Arango',
    page: 'https://www.youtube.com/watch?v=HkA4HjTWGmc&t=943s', trim: playbackTrim.debora, threshold: VOICE_SOURCES[0].seconds! * CLIP_SHARE,
  },
  {
    id: 'gonzalo-mi-vida', key: 'gonzalo', kind: 'embed', provider: 'youtube', ref: 'HMj7VAzPhcU', title: 'Gonzalo Arango: «Mi vida»', artist: 'Gonzalo Arango',
    release: 'Grabación de la HJCK publicada por Blu Radio', year: '—', page: 'https://www.youtube.com/watch?v=HMj7VAzPhcU', rights: OFFICIAL,
    cover: VOICE_SOURCES[1].cover, threshold: VOICE_SOURCES[1].seconds! * CLIP_SHARE,
  }
];

/* Los audios de cada parte, por asignar. Cada fuente abre una llave de parte: `elemento:<id>` (el elemento
 * entero), `tramo:<elemento>:<llave de zona>` (un tramo) o la de una pieza, que se suma también a `KEY_NODES`.
 * Mientras esté vacío, los elementos se abren con la canción de su versión y los tramos con la de cada mundo. */
export const PART_SOURCES: ListeningSource[] = [];

export const LISTENING_SOURCES: ListeningSource[] = [
  ...EXPERIENCE_LOOPS.filter(l => l.slug === 'tacita-de-plata').map(fromLoop),
  { ...fromLoop(EXPERIENCE_LOOPS.find(l => l.slug === 'medellin-de-las-nieves')!), id: 'ciudad-podrida', key: 'ciudad-podrida' },
  { ...fromLoop(MACHINE_LOOP), id: 'codigo', key: 'codigo' },
  ...VOICE_SOURCES,
  ...PART_SOURCES
];

/** Llaves de mundo: el nodo de la semilla que abre cada una. */
export const WORLD_KEYS: Record<string, string> = {
  origen: 'init-ana-metellinum', 'tacita-de-plata': 'b01', 'capital-industrial': 'b02', 'eterna-primavera': 'b03',
  'medellin-de-las-nieves': 'b04', 'ciudad-podrida': 'b05', 'medallo-city': 'b06', medellinnovation: 'b07'
};

/* La entrada B06 comparte la apertura de B07, Virtual Machine v3.0. */
export const DERIVED_KEYS: Record<string, { keys: string[]; min: number }> = {
  'medallo-city': { keys: ['medellinnovation'], min: 1 },
};

/* Llaves que abren piezas sueltas, además de su regla general. */
export const KEY_NODES: Record<string, string[]> = {
  debora: ['metodo-escucha', 'acerca'],
  gonzalo: ['kernel', 'programa-medellin', 'cpu', 'zero-day-bugs'],
  'maluma-aviso': []
};

/* Elementos del código general: las circulaciones de la máquina, cada una asignada a la versión que la abre. Por
 * ahora se abren con la llave de su versión (su canción principal); después cada elemento podrá tener su propio
 * audio, con una llave nueva aquí. La asignación es interpretación de presentación: no añade relaciones ni
 * hechos. `flow` es el nombre de la circulación en la escena de la espina. */
export interface CodeElement { id: string; name: string; flow: string; key: string }
export const CODE_ELEMENTS: CodeElement[] = [
  { id: 'agua', name: 'agua', flow: 'water', key: 'origen' },
  { id: 'dinero', name: 'dinero', flow: 'money', key: 'tacita-de-plata' },
  { id: 'oro', name: 'oro', flow: 'gold', key: 'tacita-de-plata' },
  { id: 'ferrocarril', name: 'ferrocarril', flow: 'rail', key: 'capital-industrial' },
  { id: 'fuego', name: 'fuego', flow: 'fire', key: 'capital-industrial' },
  { id: 'energia', name: 'energía', flow: 'energy', key: 'eterna-primavera' },
  { id: 'sangre', name: 'sangre', flow: 'blood', key: 'medellin-de-las-nieves' },
  { id: 'humo', name: 'humo', flow: 'smoke', key: 'ciudad-podrida' },
  { id: 'carretera', name: 'carretera', flow: 'road', key: 'medallo-city' },
  { id: 'datos', name: 'datos', flow: 'signal', key: 'medellinnovation' },
  // La arriería de la Villa (mulas y arrieros por toda la máquina) y el metro de Medellinnovation
  { id: 'arrieria', name: 'arriería', flow: 'mule', key: 'tacita-de-plata' },
  { id: 'metro', name: 'metro', flow: 'metro', key: 'medellinnovation' },
  { id: 'petroleo', name: 'petróleo', flow: 'oil', key: 'capital-industrial' },
  { id: 'nieve', name: 'nieve', flow: 'snow', key: 'medellin-de-las-nieves' }
];
