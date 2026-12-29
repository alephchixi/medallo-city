import { playbackCutTrim, playbackTrim } from './playback-levels';
import { EXPERIENCE_LOOPS, MACHINE_LOOP, loopFile } from './experience-sound';

const youtube = (id: string, ref: string, title: string, artist: string, release: string, year: string, start?: number, end?: number) => ({
  id, provider: 'youtube' as const, ref: ref + (start ? '?start=' + start + (end ? '&end=' + end : '') : ''), title, artist, release, year,
  page: 'https://www.youtube.com/watch?v=' + ref + (start ? '&t=' + start + 's' : ''),
  locator: start === undefined ? undefined : `${Math.floor(start / 60)}:${String(start % 60).padStart(2, '0')}`,
});
const recording = (id: string, title: string, artist: string, release: string, page: string, year: string, rights: string) => ({
  id, provider: 'media' as const, ref: '/experiencia/pistas/' + id + '.mp3',
  title, artist, release, page, year, rights, trim: playbackTrim[id], art: '/experiencia/caratulas/' + id + '.webp',
});
const nanay = (id: string, title: string, release: string, path: string, year: string) =>
  recording(id, title, 'NANAY', release + ' · aleph::ch’ixi', 'https://alephchixi.bandcamp.com/' + path, year, 'Audio suministrado por NANAY para el Navigator.');
const fullRecording = (id: string, slug: string) => {
  const loop = [...EXPERIENCE_LOOPS, MACHINE_LOOP].find(item => item.slug === slug)!;
  return { id, provider: 'media' as const, ref: loop.source, cut: loopFile(slug), cutFrom: loop.start, title: loop.title, artist: loop.artist, release: loop.release,
    page: loop.page, year: loop.year, rights: loop.license ? 'Grabación distribuida con licencia CC BY-NC-SA 3.0.' : loop.rights,
    trim: playbackTrim[slug], cutTrim: playbackCutTrim[slug], art: '/experiencia/caratulas/' + slug + '.webp' };
};
export const VERSION_TRACKS = {
  origen: [
    { ...youtube('elena-canta', 'Rn6S8QCoBMM', 'Elena Canta', 'Leonel Vásquez', 'Sublime y Repulsiva · éter', '2019'), edition: 'https://eterlab.bandcamp.com/track/elena-canta', art: '/experiencia/caratulas/elena-canta.webp' },
    fullRecording('hidrofonia-aburra', 'codigo'),
    fullRecording('uray', 'eterna-primavera'),
  ],
  'tacita-de-plata': [
    fullRecording('tacita-de-plata', 'tacita-de-plata'),
    youtube('crew-medayork', 'LXtcRBDZ4fY', 'MedaYork', 'Crew Peligrosos', 'Video de Crew Peligrosos', '2011 (video)'),
    nanay('aputeria', 'aputería', 'aputería · CH’IXI001', 'track/aputer-a', '2024'),
  ],
  'capital-industrial': [
    { ...youtube('arango-a-solas', 'Cywn1mepu58', 'Medellín a solas contigo', 'Gonzalo Arango', 'Lectura en su voz · canal Edwin Ciro', '1963 (según el video)'),
      edition: 'https://www.elprofetagonzaloarango.com/Medellin_a_Solas_Contigo.html', editionLabel: 'Otra grabación, del archivo de Michael Smith',
      art: '/experiencia/intro/gonzalo-arango.webp' },
    youtube('stingray-medetroit', 'Ez1azR6zQBY', 'DJ Stingray en Medellín', 'DJ Stingray', 'Registro del toque · CopeLtda2', '2016 (video)'),
    recording('dsum-ciudad-futura', 'Ciudad Futura', 'Dsum', 'Ciudad Futura · Monofónicos Netlabel · MNF 013',
      'https://monofonicos.net/albums/mnf013-dsum-ciudad-futura/', '2013', 'CC BY-NC-SA 3.0'),
  ],
  'eterna-primavera': [
    youtube('combo-cuando-me-vaya', 'Z1iy9ScLLrA', 'Cuando me vaya', 'El Combo de las Estrellas', '30 Mejores · Codiscos', '2013 (publicación en video)'),
    // El resumen oficial y el disco entero no se dejan reproducir aquí; suenan el registro del mismo concierto y la
    // edición suelta de la misma pista
    { ...youtube('balvin-primavera', 'e_pcHUEIyF8', 'Ciudad Primavera · Medellín', 'J Balvin', 'Registro del concierto · Noticias Telemedellín', '2025 (video)'),
      edition: 'https://www.youtube.com/watch?v=cAoTXK26R40', editionLabel: 'Resumen oficial del concierto' },
    { ...youtube('espejismo', 'D3k1ZDRCzTI', 'Espejismo', 'La montaña adentro', 'Santa · Ediciones Éter', '2023'), edition: 'https://eterlab.bandcamp.com/track/espejismo' },
  ],
  'medellin-de-las-nieves': [
    youtube('fruko-el-preso', 'FN5oLBXiNvM', 'El preso', 'Fruko y sus Tesos · voz de Wilson «Saoko» Manyoma', 'Video oficial · Discos Fuentes', 'década de 1970 (versión original)'),
    { ...youtube('parabellum-madre-muerte', 'wSyzklFX7RI', 'Madre Muerte', 'Parabellum',
      'Video · remaster de Mr.ROKKO. Sacrilegio · Discos Fuentes, Especial-001, cara A', '1987 (grabación rotulada) · 1984 (material original)'),
      edition: 'https://www.discogs.com/release/3081973', editionLabel: 'Etiquetas de Sacrilegio' },
    nanay('bala-polvora', 'bala-pólvora eterna', '¿Es bala o pólvora? · CH’IXI007', 'track/bala-p-lvora-eterna', '2025'),
  ],
  'ciudad-podrida': [
    { ...fullRecording('ciudad-podrida', 'medellin-de-las-nieves'), edition: 'https://fertilmiseria.bandcamp.com/album/desplazados' },
    youtube('vagabundo-soy', 'LFMq0cV107A', 'Vagabundo soy', 'Rodolfo Aicardi', 'Video con letra · Discos Fuentes', '2022 (video)'),
    recording('nanay-mierdallo', 'Mierdallo City™', 'NANAY', 'La furia de las flores · F.S.U.',
      'https://ffssuu.bandcamp.com/track/mierdallo-city', '2024', 'Audio suministrado por NANAY para el Navigator.'),
  ],
  'medellinnovation': [
    youtube('maluma-medallo-city', 'C9ZYquB3zq0', 'Medallo City', 'Maluma', 'Papi Juancho · video oficial', '2020'),
    youtube('az-medellificacion', 'TE1qzHz7goU', 'Medellificación', 'AlcolirykoZ con Jerónimo', 'Video oficial · producción de El Arkeólogo', '2023 (video)'),
    nanay('nanay-hiperb', 'hiperb', '¿sueñan las bichotas con ovejas sintéticas? · CH’IXI005', 'track/hiperb', '2025'),
  ],
};

export const VERSION_KEYS = Object.keys(VERSION_TRACKS) as (keyof typeof VERSION_TRACKS)[];
export const VERSION_SECTIONS = ['Versión, framework y descripción', 'Circulaciones', 'Piezas'];
export const VERSION_WEIGHTS = [50, 25, 25];
export { VERSION_SECONDS } from './listening-thresholds';
export const versionKey = (key: string) => key === 'medallo-city' ? 'medellinnovation' : key;
export const versionStageKey = (key: string, stage: number) => stage ? `${versionKey(key)}:${stage === 1 ? 'flujos' : 'partes'}` : versionKey(key);
