/* Recortes de Experiencia. Los archivos históricos proceden de archive.org. La playlist vigente y sus aperturas
 * se ordenan en version-tracks.ts. Es presentación, no semilla: no añade fuentes ni referentes sonoros al grafo. */
export interface WorldLoop {
  /** Mundo de Experiencia. */
  slug: string;
  title: string;
  artist: string;
  release: string;
  year: string;
  /** Página del ítem en archive.org. */
  page: string;
  /** Archivo original descargado. */
  source: string;
  /** Licencia declarada en el ítem; null si no declara ninguna. */
  license: string | null;
  rights: string;
  /** Segundo del original en que empieza el loop. */
  start: number;
  /** Largo pedido del loop en segundos; el script lo ajusta al punto en que la música vuelve a su comienzo. */
  seconds: number;
  /** Segundos del crossfade que cierra el loop sobre sí mismo. */
  fade: number;
}

export const LOOP_PATH = '/experiencia/sonido/';

export const archivedLoops = new Set(['capital-industrial', 'medellinnovation']);
export const loopStorage = (slug: string) => archivedLoops.has(slug) ? 'reserva' : 'public';
export const loopFile = (slug: string) => `${LOOP_PATH}${slug}.mp3`;

export const EXPERIENCE_LOOPS: WorldLoop[] = [
  {
    slug: 'tacita-de-plata', title: 'Compai Diodoro (paseo)', artist: 'Buitrago y sus Muchachos; compositor Toño Fuentes',
    release: 'Fuentes · 78 rpm, C 0078 B · Great 78 Project', year: '—',
    page: 'https://archive.org/details/78_compai-diodoro-my-pal-diodoro_buitrago-y-sus-muchachos-too-fuentes_gbia7036105b',
    source: 'https://archive.org/download/78_compai-diodoro-my-pal-diodoro_buitrago-y-sus-muchachos-too-fuentes_gbia7036105b/COMPAI%20DIODORO%20(My%20Pal%20Diodoro)%20-%20BUITRAGO%20Y%20SUS%20MUCHACHOS.mp3',
    license: null, rights: 'Sin licencia declarada: digitalización del Great 78 Project para preservación.',
    start: 24, seconds: 22, fade: 1.2
  },
  {

    slug: 'capital-industrial', title: 'Real Mundo', artist: 'Tribu Omerta',
    release: 'Camajanería', year: '1999',
    page: 'https://archive.org/details/1999-tribu-omerta-camajaneria',
    source: 'https://archive.org/download/1999-tribu-omerta-camajaneria/16%20-%20Tribu%20Omerta%20-%20Real%20Mundo.mp3',
    license: null, rights: 'Sin licencia declarada: subida comunitaria (colección hifidelity).',
    start: 123, seconds: 24, fade: 1
  },
  {
    slug: 'eterna-primavera', title: 'Uray', artist: 'Arpa',
    release: 'Llaves [MNE 004], Monofónicos Netlabel', year: '2013',
    page: 'https://archive.org/details/MNE004_Arpa_Llaves',
    source: 'https://archive.org/download/MNE004_Arpa_Llaves/01_Uray.mp3',
    license: 'http://creativecommons.org/licenses/by-nc-sa/3.0/', rights: 'CC BY-NC-SA 3.0: el loop se comparte con la misma licencia.',
    start: 340, seconds: 28, fade: 2.5
  },
  {
    slug: 'medellin-de-las-nieves', title: 'Miseria de Medallo', artist: 'Fértil Miseria',
    release: 'Desplazados', year: '2005',
    page: 'https://archive.org/details/fertil-miseria-desplazados',
    source: 'https://archive.org/download/fertil-miseria-desplazados/FertilMiseriaDesplazados/06.%20Fertil%20Miseria%20-%20Miseria%20de%20Medallo.mp3',
    license: null, rights: 'Sin licencia declarada: subida comunitaria (colección opensource_audio).',
    start: 10, seconds: 22, fade: 0.8
  },
  {
    slug: 'medellinnovation', title: 'Ciudad Futura', artist: 'Dsum',
    release: 'Ciudad Futura [MNF 013], Monofónicos Netlabel', year: '2013',
    page: 'https://archive.org/details/MNF013DsumCiudadFutura',
    source: 'https://archive.org/download/MNF013DsumCiudadFutura/05_Dsum_Ciudad_Futura.mp3',
    license: 'http://creativecommons.org/licenses/by-nc-sa/3.0/', rights: 'CC BY-NC-SA 3.0: el loop se comparte con la misma licencia.',
    start: 145, seconds: 24, fade: 1
  }
];

/* Con la máquina abierta suena su propio loop, que entra a medida que las placas se separan. */
export const MACHINE_LOOP: WorldLoop = {
  slug: 'codigo', title: 'Geofonía del río Aburrá · caminata sonora', artist: 'Jorge Barco',
  release: 'Río Medellín en su nacimiento, registrado con un Magma, y cantos de aves', year: '2024',
  page: 'https://archive.org/details/geofonia-del-ri-o-aburra-caminata-sonora-collage-jorge-barco',
  source: 'https://archive.org/download/geofonia-del-ri-o-aburra-caminata-sonora-collage-jorge-barco/GEOFONIA%20DEL%20R%C3%8DO%20ABURRA_CAMINATA%20SONORA_%20COLLAGE%20JORGE%20BARCO.mp3',
  license: null, rights: 'Sin licencia declarada: subida comunitaria (colección opensource_audio).',
  start: 40, seconds: 28, fade: 3
};
/** Recortes locales conservados y recorte de Geofonía para el núcleo. */
export const SOUND_LOOPS: WorldLoop[] = [...EXPERIENCE_LOOPS, MACHINE_LOOP];
/** Lo que se muestra mientras suena: título, autoría y año. */
export const trackLabel = (l: WorldLoop) => `«${l.title}» · ${l.artist}${l.year === '—' ? '' : ', ' + l.year}`;

