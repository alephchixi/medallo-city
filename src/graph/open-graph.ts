/* El grafo abierto. Las piezas, las conexiones, las afirmaciones, las fuentes, los acontecimientos y las palabras
 * de la consola en archivos que se bajan y se abren con otra herramienta: JSON, GraphML y CSV. Sale de la capa
 * pública, la misma que lee la Terminal: no añade ni quita nada y no cuenta el trabajo que lo hizo. El JSON es
 * también el formato que lee la plantilla para otra ciudad. Cada campo está en `FIELDS`, y una prueba exige que
 * los archivos y el diccionario digan lo mismo. */
import type { ContentRepository } from './repository';
import { eventTimeLabel } from '../domain/event-time';
import { FACET_DIMENSION_LABEL, FACET_VALUE_LABEL, GIT_OPERATION_LABEL, KIND_LABEL, SOURCE_KIND_LABEL } from '../domain/editorial';
import { GLOSSARY_FAMILIES, glossaryFamilies } from '../domain/glossary';
import { cleanTags } from '../domain/public-meta';
import { RELATION_LINES } from '../domain/machine-object';
import { EMBED_SOURCES } from '../domain/listening';
import { nodeDecodings } from '../domain/decoding-map';
import { VERSION_KEYS, VERSION_SECONDS, VERSION_TRACKS, versionStageKey } from '../domain/version-tracks';
import { versions } from '../data/lector/versiones';
import { WORLD_KEYS } from '../domain/listening';
import { nodeObjects } from './terminal';
import { MACHINE_OBJECTS } from '../domain/machine-object';

export const GRAPH_PATH = '/grafo/';
export const GRAPH_FORMAT = 'grafo-de-ciudad/1';
export const GRAPH_EDITION = '2026-12-26';
export const REPOSITORY_URL = 'https://github.com/alephchixi/medallo-city';
export const GRAPH_LICENSE = { nombre: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/deed.es' };
const SITE = 'https://medallo.city';

/** Los estatutos, con el nombre que se entiende fuera de la consola. */
export const STATUS: Record<string, string> = { documented: 'documentada', interpretation: 'lectura', 'project-decision': 'arquitectura', 'pending-verification': 'pregunta', disputed: 'en-disputa' };
const CLAIM_KIND: Record<string, string> = { historical: 'hecho', interpretive: 'lectura', 'project-decision': 'arquitectura' };
const CLAIM_STATUS: Record<string, string> = { supported: 'apoyada', pending: 'pregunta', disputed: 'en-disputa' };
const SUPPORT: Record<string, string> = { supports: 'sostiene', qualifies: 'matiza', contradicts: 'contradice' };
const DIMENSION: Record<string, string> = { classification: 'clase', computationalRole: 'funcion', stackLayer: 'capa_del_stack', scale: 'escala', gitRole: 'papel_en_git', codeProvenance: 'procedencia_del_codigo' };
const EVENT_KIND: Record<string, string> = { occurrence: 'suceso', 'name-use': 'uso-de-un-nombre', work: 'obra', policy: 'politica', relation: 'relacion', infrastructure: 'infraestructura' };

/** El diccionario: archivo, campo, qué trae y, si es una lista cerrada, sus valores. */
export const FIELDS: readonly { archivo: string; campo: string; que: string; valores?: string }[] = [
  { archivo: 'versiones', campo: 'id', que: 'La pieza que representa la versión. La v3.0 corre con dos marcos y por eso tiene dos.' },
  { archivo: 'versiones', campo: 'rotulo', que: 'Su número, como en un programa.' },
  { archivo: 'versiones', campo: 'titulo', que: 'Su nombre.' },
  { archivo: 'versiones', campo: 'marco', que: 'El lema con que se organiza y se presenta.' },
  { archivo: 'senales', campo: 'id', que: 'Identificador de la señal.' },
  { archivo: 'senales', campo: 'version', que: 'La versión a la que pertenece. Vacío en las que son de toda la ciudad.' },
  { archivo: 'senales', campo: 'orden', que: 'Su lugar entre las señales de la versión: 1, 2 o 3. Vacío en las que son de toda la ciudad.' },
  { archivo: 'senales', campo: 'titulo', que: 'Título de la grabación.' },
  { archivo: 'senales', campo: 'autoria', que: 'Quién la hizo.' },
  { archivo: 'senales', campo: 'publicacion', que: 'Disco, sello, canal o registro del que sale.' },
  { archivo: 'senales', campo: 'anio', que: 'Año, como lo da su publicación.' },
  { archivo: 'senales', campo: 'segundos', que: 'Cuánto tiene que sonar para abrir su texto.' },
  { archivo: 'senales', campo: 'pagina', que: 'Dónde se oye. El grafo no trae ningún audio.' },
  { archivo: 'piezas', campo: 'id', que: 'Identificador. No cambia nunca.' },
  { archivo: 'piezas', campo: 'titulo', que: 'Nombre de la pieza.' },
  { archivo: 'piezas', campo: 'subtitulo', que: 'Una línea que la presenta.' },
  { archivo: 'piezas', campo: 'alias', que: 'Otros nombres con que se la conoce o se la conoció aquí.' },
  { archivo: 'piezas', campo: 'tipo', que: 'Qué clase de pieza es en el modelo.', valores: 'tipos-de-pieza' },
  { archivo: 'piezas', campo: 'objeto', que: 'Qué objeto técnico es: versión, kernel, regla, zero-day bug, dependencia, mod.' },
  { archivo: 'piezas', campo: 'versiones', que: 'Las versiones de la ciudad en que está.' },
  { archivo: 'piezas', campo: 'parte_de', que: 'La pieza que la contiene, si la hay.' },
  { archivo: 'piezas', campo: 'resumen', que: 'Lo que se oye o lo que hace.' },
  { archivo: 'piezas', campo: 'alcance', que: 'Hasta dónde llega lo que dice.' },
  { archivo: 'piezas', campo: 'estatuto', que: 'Qué clase de cosa es lo que dice la pieza.', valores: 'estatutos' },
  { archivo: 'piezas', campo: 'facetas', que: 'Seis maneras de clasificarla: clase, función, capa del Stack, escala, papel en Git y procedencia del código. Una pieza puede llevar varias o ninguna.', valores: 'facetas' },
  { archivo: 'piezas', campo: 'abre_con', que: 'Qué señales la abren: basta una regla, y cada regla dice cuántas de sus señales hacen falta.' },
  { archivo: 'piezas', campo: 'afirmaciones', que: 'Las afirmaciones en que se apoya.' },
  { archivo: 'piezas', campo: 'fuentes', que: 'Las fuentes que cita.' },
  { archivo: 'piezas', campo: 'direccion', que: 'Dónde se lee en la consola.' },
  { archivo: 'conexiones', campo: 'id', que: 'Identificador. No cambia nunca.' },
  { archivo: 'conexiones', campo: 'desde', que: 'La pieza de la que sale.' },
  { archivo: 'conexiones', campo: 'hacia', que: 'La pieza a la que llega.' },
  { archivo: 'conexiones', campo: 'tipo', que: 'Qué une.', valores: 'tipos-de-conexion' },
  { archivo: 'conexiones', campo: 'rotulo', que: 'Su nombre.' },
  { archivo: 'conexiones', campo: 'explicacion', que: 'Por qué se unen.' },
  { archivo: 'conexiones', campo: 'estatuto', que: 'Qué clase de cosa es lo que dice la conexión.', valores: 'estatutos' },
  { archivo: 'conexiones', campo: 'operacion_git', que: 'La operación de Git con que se lee, si tiene una.', valores: 'operaciones-git' },
  { archivo: 'conexiones', campo: 'afirmaciones', que: 'Las afirmaciones en que se apoya.' },
  { archivo: 'conexiones', campo: 'fuentes', que: 'Las fuentes que cita.' },
  { archivo: 'afirmaciones', campo: 'id', que: 'Identificador. No cambia nunca.' },
  { archivo: 'afirmaciones', campo: 'texto', que: 'Lo que se afirma, y nada más de lo que sostiene su apoyo.' },
  { archivo: 'afirmaciones', campo: 'clase', que: 'Si es un hecho, una lectura o una decisión de arquitectura.', valores: 'clases-de-afirmacion' },
  { archivo: 'afirmaciones', campo: 'estatuto', que: 'Si tiene apoyo, sigue siendo una pregunta o sus fuentes no coinciden.', valores: 'estatutos-de-afirmacion' },
  { archivo: 'afirmaciones', campo: 'apoyos', que: 'En JSON, los pasajes que la sostienen. En CSV van en su propio archivo.' },
  { archivo: 'apoyos', campo: 'afirmacion', que: 'La afirmación. En JSON, el apoyo ya va dentro de ella.' },
  { archivo: 'apoyos', campo: 'fuente', que: 'La fuente.' },
  { archivo: 'apoyos', campo: 'localizador', que: 'La página, el minuto o el apartado exactos.' },
  { archivo: 'apoyos', campo: 'sentido', que: 'Si el pasaje la sostiene, la matiza o la contradice.', valores: 'sentidos' },
  { archivo: 'fuentes', campo: 'id', que: 'Identificador. No cambia nunca.' },
  { archivo: 'fuentes', campo: 'tipo', que: 'Qué clase de documento es.', valores: 'tipos-de-fuente' },
  { archivo: 'fuentes', campo: 'titulo', que: 'Título.' },
  { archivo: 'fuentes', campo: 'autoria', que: 'Quién la firma.' },
  { archivo: 'fuentes', campo: 'anio', que: 'Año de la edición que se leyó.' },
  { archivo: 'fuentes', campo: 'repositorio', que: 'Editorial, archivo o sitio que la guarda.' },
  { archivo: 'fuentes', campo: 'localizador', que: 'Dónde está dentro de ese archivo.' },
  { archivo: 'fuentes', campo: 'url', que: 'Dirección, o su captura en un archivo web si la original ya no responde.' },
  { archivo: 'fuentes', campo: 'nota', que: 'Lo que hay que saber para usarla bien.' },
  { archivo: 'acontecimientos', campo: 'id', que: 'Identificador. No cambia nunca.' },
  { archivo: 'acontecimientos', campo: 'titulo', que: 'Qué pasó.' },
  { archivo: 'acontecimientos', campo: 'tipo', que: 'Qué clase de acontecimiento es.', valores: 'tipos-de-acontecimiento' },
  { archivo: 'acontecimientos', campo: 'desde', que: 'Fecha o inicio: AAAA, AAAA-MM o AAAA-MM-DD. Con un menos delante, años antes de nuestra era.' },
  { archivo: 'acontecimientos', campo: 'hasta', que: 'Fin, si lo tiene, en el mismo formato.' },
  { archivo: 'acontecimientos', campo: 'fecha', que: 'La fecha como se lee en la consola, con su duda y su método.' },
  { archivo: 'acontecimientos', campo: 'alcance', que: 'Hasta dónde llega el dato.' },
  { archivo: 'acontecimientos', campo: 'piezas', que: 'Las piezas que toca.' },
  { archivo: 'acontecimientos', campo: 'conexiones', que: 'Las conexiones que toca.' },
  { archivo: 'acontecimientos', campo: 'afirmaciones', que: 'Las afirmaciones en que se apoya.' },
  { archivo: 'glosario', campo: 'id', que: 'Identificador.' },
  { archivo: 'glosario', campo: 'termino', que: 'La palabra.' },
  { archivo: 'glosario', campo: 'familia', que: 'El grupo en que se lee.' },
  { archivo: 'glosario', campo: 'definicion', que: 'Qué es.' },
  { archivo: 'glosario', campo: 'aqui', que: 'Qué es en esta consola.' },
  { archivo: 'glosario', campo: 'alias', que: 'Otras formas.' }
];

/** Los valores de cada lista cerrada, con lo que quieren decir. */
export const VALUES: Record<string, Record<string, string>> = {
  estatutos: {
    documentada: 'Una fuente con su pasaje la sostiene entera.',
    lectura: 'Dice lo que se oye al juntar varias cosas. No es un hecho.',
    arquitectura: 'Ordena la máquina y no afirma nada de la ciudad.',
    pregunta: 'Queda abierta: las fuentes reunidas no la responden.',
    'en-disputa': 'Sus fuentes no coinciden.'
  },
  'clases-de-afirmacion': { hecho: 'Algo que pasó o que existe.', lectura: 'Una interpretación, con su autoría.', arquitectura: 'Una decisión del modelo.' },
  'estatutos-de-afirmacion': { apoyada: 'Tiene al menos un pasaje que la sostiene.', pregunta: 'Las fuentes reunidas no la responden.', 'en-disputa': 'Sus fuentes no coinciden.' },
  sentidos: { sostiene: 'El pasaje dice lo que la afirmación dice.', matiza: 'La limita o la precisa.', contradice: 'Dice otra cosa.' },
  'tipos-de-conexion': Object.fromEntries(Object.entries(RELATION_LINES).map(([k, [name, text]]) => [k, `${name}: ${text}`])),
  'tipos-de-pieza': KIND_LABEL,
  'tipos-de-fuente': SOURCE_KIND_LABEL,
  'tipos-de-acontecimiento': { suceso: 'algo que pasó', 'uso-de-un-nombre': 'una palabra o un nombre en uso', obra: 'una obra', politica: 'una política o una norma', relacion: 'una relación entre piezas', infraestructura: 'algo construido' },
  'operaciones-git': GIT_OPERATION_LABEL,
  facetas: Object.fromEntries(Object.entries(DIMENSION).map(([k, name]) => [name, FACET_DIMENSION_LABEL[k]]))
};

const ids = (list: readonly string[] | undefined) => [...(list ?? [])];

export function openGraph(repo: ContentRepository) {
  const ext = repo.getISCExtension()!, objectOf = nodeObjects(repo), facets = new Map(ext.nodeExtensions.map((n) => [n.nodeId, n.facets] as const));
  const git = new Map(ext.relationExtensions.map((r) => [r.relationId, r.gitOperation] as const)), rules = new Map(nodeDecodings(repo).map((d) => [d.id, d] as const));
  const eventTitles = new Map(ext.events.map((e) => [e.id, e.title] as const));
  const signalOf = new Map<string, string>(), senales: { id: string; version: string; orden: number | null; titulo: string; autoria: string; publicacion: string; anio: string; segundos: number; pagina: string }[] = [];
  const year = (y: string) => (y === '—' ? '' : y);
  for (const key of VERSION_KEYS) VERSION_TRACKS[key].forEach((t, i) => {
    signalOf.set(versionStageKey(key, i), t.id);
    senales.push({ id: t.id, version: WORLD_KEYS[key], orden: i + 1, titulo: t.title, autoria: t.artist, publicacion: t.release, anio: year(t.year), segundos: VERSION_SECONDS, pagina: t.page });
  });
  for (const s of EMBED_SOURCES.filter((e) => !e.key.startsWith('pista:'))) {
    signalOf.set(s.key, s.id);
    senales.push({ id: s.id, version: '', orden: null, titulo: s.title, autoria: s.artist, publicacion: s.release, anio: year(s.year), segundos: Math.round(s.threshold ?? 0), pagina: s.page });
  }
  const opens = (id: string) => rules.get(id)!.rules.map(([keys, min]) => ({ senales: keys.map((k) => { const s = signalOf.get(versionStageKey(k.split(':')[0], k.endsWith(':flujos') ? 1 : k.endsWith(':partes') ? 2 : 0)); if (!s) throw new Error(`Llave sin señal: ${k}`); return s; }), cuantas: min }))
    .map((r) => ({ senales: [...new Set(r.senales)], cuantas: Math.min(r.cuantas, new Set(r.senales).size) }));
  return {
    formato: GRAPH_FORMAT, edicion: GRAPH_EDITION, titulo: 'Medallo City', lugar: 'Medellín, Colombia', autoria: 'aleph::ch’ixi', sitio: SITE + '/', codigo: REPOSITORY_URL,
    licencia: GRAPH_LICENSE, diccionario: SITE + GRAPH_PATH + 'diccionario.csv',
    // La v3.0 corre con dos marcos, y cada uno es una entrada del modelo: sus piezas nombran una u otra
    versiones: VERSION_KEYS.flatMap((key) => {
      const row = (id: string, marco: string) => ({ id, rotulo: versions[key].label, titulo: versions[key].title, marco });
      if (key !== 'medellinnovation') return [row(WORLD_KEYS[key], versions[key].framework)];
      return ['medallo-city', key].map((k) => row(WORLD_KEYS[k], repo.getNode(WORLD_KEYS[k])!.subtitle!.split('Framework: ')[1]));
    }),
    senales,
    piezas: repo.getAllNodes().map((n) => ({
      id: n.id, titulo: n.title, subtitulo: n.subtitle ?? '', alias: ids(n.aliases), tipo: n.kind, objeto: MACHINE_OBJECTS[objectOf(n.id)][0], versiones: ids(n.worldIds), parte_de: n.parentId ?? '',
      resumen: n.summary, alcance: n.limits ?? '', estatuto: STATUS[n.status],
      facetas: Object.fromEntries(Object.entries(DIMENSION).map(([k, name]) => [name, (facets.get(n.id) ?? []).filter((f) => f.dimension === k).map((f) => FACET_VALUE_LABEL[f.value] ?? f.value)] as const).filter(([, v]) => v.length)) as Record<string, string[]>,
      abre_con: opens(n.id), afirmaciones: ids(n.claimIds), fuentes: ids(n.sourceIds), direccion: `${SITE}/?node=${n.id}`
    })),
    conexiones: repo.getAllRelations().map((r) => ({ id: r.id, desde: r.sourceId, hacia: r.targetId, tipo: r.kind, rotulo: r.label, explicacion: r.explanation, estatuto: STATUS[r.status], operacion_git: git.get(r.id) ?? '', afirmaciones: ids(r.claimIds), fuentes: ids(r.sourceIds) })),
    afirmaciones: repo.getAllClaims().map((c) => ({ id: c.id, texto: c.text, clase: CLAIM_KIND[c.kind], estatuto: CLAIM_STATUS[c.status], apoyos: c.evidence.map((e) => ({ fuente: e.sourceId, localizador: e.locator, sentido: SUPPORT[e.support] })) })),
    fuentes: repo.getAllSources().map((s) => ({ id: s.id, tipo: s.kind, titulo: s.title, autoria: s.author ?? '', anio: s.year === undefined ? '' : String(s.year), repositorio: s.repository ?? '', localizador: s.locator ?? '', url: s.url ?? '', nota: s.notes ?? '' })),
    acontecimientos: ext.events.map((e) => ({
      id: e.id, titulo: e.title, tipo: EVENT_KIND[e.kind], desde: e.time.kind === 'calendar' ? e.time.from?.value ?? '' : '', hasta: e.time.kind === 'calendar' ? e.time.to?.value ?? '' : '', fecha: eventTimeLabel(e.time, eventTitles),
      alcance: e.scopeNote, piezas: ids(e.nodeIds), conexiones: ids(e.relationIds), afirmaciones: [...new Set([...e.claimIds, ...e.timeClaimIds])]
    })),
    glosario: glossaryFamilies.flatMap(({ key, entries }) => entries.map((g) => ({ id: g.id, termino: g.term, familia: GLOSSARY_FAMILIES.find(([k]) => k === key)![1], definicion: cleanTags(g.technicalOrSituatedMeaning), aqui: cleanTags(g.projectUse), alias: ids(g.aliases) })))
  };
}
export type OpenGraph = ReturnType<typeof openGraph>;

/** Lo que va en una celda: las listas, separadas por « | »; las facetas y las reglas, en una línea que se lee. */
export function cell(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (Array.isArray(value)) return value.map((v) => (v && typeof v === 'object' && 'senales' in v ? `${v.cuantas} de: ${v.senales.join(', ')}` : cell(v))).join(' | ');
  if (typeof value === 'object') return Object.entries(value).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : cell(v)}`).join(' | ');
  return String(value);
}
const quote = (s: string) => (/[",\r\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s);
/** CSV de RFC 4180, con la marca de UTF-8 que las hojas de cálculo necesitan para leer las tildes. */
export function csv(rows: readonly Record<string, unknown>[], columns: readonly string[]): string {
  return '\uFEFF' + [columns.join(','), ...rows.map((r) => columns.map((c) => quote(cell(r[c]))).join(','))].join('\r\n') + '\r\n';
}
export const TABLES = ['versiones', 'senales', 'piezas', 'conexiones', 'afirmaciones', 'apoyos', 'fuentes', 'acontecimientos', 'glosario'] as const;
export const columnsOf = (table: string) => FIELDS.filter((f) => f.archivo === table && !(table === 'afirmaciones' && f.campo === 'apoyos')).map((f) => f.campo);

const xml = (s: string) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
export function graphml(g: OpenGraph): string {
  const node = columnsOf('piezas').filter((c) => c !== 'id'), edge = columnsOf('conexiones').filter((c) => !['id', 'desde', 'hacia'].includes(c));
  const data = (prefix: string, columns: string[], row: Record<string, unknown>) => columns.map((c) => [c, cell(row[c])]).filter(([, v]) => v).map(([c, v]) => `<data key="${prefix}_${c}">${xml(v)}</data>`).join('');
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<!-- ${g.titulo}, edición ${g.edicion}. ${g.autoria}. ${g.licencia.nombre}. ${g.sitio} -->`,
    '<graphml xmlns="http://graphml.graphdrawing.org/xmlns" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://graphml.graphdrawing.org/xmlns http://graphml.graphdrawing.org/xmlns/1.0/graphml.xsd">',
    // Gephi y Cytoscape ponen el rótulo que viene en `label`
    '<key id="label" for="node" attr.name="label" attr.type="string"/>',
    ...node.map((c) => `<key id="p_${c}" for="node" attr.name="${c}" attr.type="string"/>`), ...edge.map((c) => `<key id="c_${c}" for="edge" attr.name="${c}" attr.type="string"/>`),
    '<graph id="medallo-city" edgedefault="directed">',
    ...g.piezas.map((p) => `<node id="${xml(p.id)}"><data key="label">${xml(p.titulo)}</data>${data('p', node, p)}</node>`),
    ...g.conexiones.map((c) => `<edge id="${xml(c.id)}" source="${xml(c.desde)}" target="${xml(c.hacia)}">${data('c', edge, c)}</edge>`),
    '</graph>', '</graphml>', ''
  ].join('\n');
}

const readme = (g: OpenGraph) => `Medallo City, el grafo
Edición ${g.edicion}

Medellín leída como una computadora: siete versiones de la ciudad, ${g.piezas.length} piezas, ${g.conexiones.length} conexiones, ${g.afirmaciones.length} afirmaciones,
${g.fuentes.length} fuentes, ${g.acontecimientos.length} acontecimientos, ${g.senales.length} señales y ${g.glosario.length} palabras.

medallo-city.json      todo, en un archivo
medallo-city.graphml   piezas y conexiones, para Gephi, Cytoscape, yEd o NetworkX
*.csv                  una tabla por archivo; las listas van separadas por « | »
diccionario.csv        qué trae cada campo y qué quiere decir cada valor

La computadora es ficción. Las grabaciones, las fechas y las fuentes son de la ciudad. El campo «estatuto» dice qué es
lectura, qué es arquitectura y qué está documentado: quien use estos datos sin él los estará leyendo mal.

Licencia: Creative Commons Atribución-CompartirIgual 4.0 (CC BY-SA 4.0).
${g.licencia.url}
Las citas textuales siguen siendo de quienes las escribieron. No hay audios, carátulas ni logos.

Cómo citar: ${g.autoria}. (2026). Medallo City: el grafo (edición ${g.edicion}) [Conjunto de datos]. ${SITE}${GRAPH_PATH}medallo-city.json

El código y la guía para hacer el de otra ciudad: ${g.codigo}
`;

/** Los archivos, con su nombre y su contenido. */
export function graphFiles(repo: ContentRepository): Map<string, { type: string; body: string }> {
  const g = openGraph(repo), text = (type: string) => `${type}; charset=utf-8`;
  const rows: Record<string, readonly Record<string, unknown>[]> = { ...g, apoyos: g.afirmaciones.flatMap((c) => c.apoyos.map((a) => ({ afirmacion: c.id, ...a }))) } as never;
  const dictionary = [
    ...FIELDS.map((f) => ({ archivo: f.archivo, campo: f.campo, valor: '', que: f.que })),
    ...FIELDS.filter((f) => f.valores).flatMap((f) => { const used = new Set(rows[f.archivo].flatMap((r) => { const v = r[f.campo]; return v && typeof v === 'object' ? Object.keys(v) : [v]; })); return Object.entries(VALUES[f.valores!]).filter(([v]) => used.has(v)).map(([valor, que]) => ({ archivo: f.archivo, campo: f.campo, valor, que })); })
  ];
  return new Map([
    ['medallo-city.json', { type: text('application/json'), body: JSON.stringify(g, null, 1) + '\n' }],
    ['medallo-city.graphml', { type: text('application/xml'), body: graphml(g) }],
    ...TABLES.map((t) => [t + '.csv', { type: text('text/csv'), body: csv(rows[t], columnsOf(t)) }] as const),
    ['diccionario.csv', { type: text('text/csv'), body: csv(dictionary, ['archivo', 'campo', 'valor', 'que']) }],
    ['LEEME.txt', { type: text('text/plain'), body: readme(g) }]
  ]);
}
