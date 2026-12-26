/* Capa editorial en español. Los valores técnicos (IDs, estados, tipos) se conservan y se muestran en el modo
 * consola. */
// «pendiente» es una etiqueta del trabajo y no se publica (src/domain/public-meta.ts)
export const CLAIM_STATUS_LABEL: Record<string, string> = { supported: 'con apoyo', pending: '', disputed: 'en disputa' };
export const CLAIM_KIND_LABEL: Record<string, string> = { historical: 'hecho', interpretive: 'lectura', 'project-decision': '' };
/* Tipo y estado de una afirmación, sin separador cuando el tipo no lleva rótulo. */
export function claimTag(kind: string, status: string): string {
  const k = CLAIM_KIND_LABEL[kind] ?? kind, s = CLAIM_STATUS_LABEL[status] ?? status;
  return k && s ? `${k} · ${s}` : k || s;
}
export const SUPPORT_LABEL: Record<string, string> = { supports: 'sostiene', qualifies: 'matiza', contradicts: 'contradice' };

/* Modo de apoyo de una relación, en español. */
export const SUPPORT_MODE_LABEL: Record<string, string> = { material: 'apoyo material', symbolic: 'apoyo simbólico', institutional: 'apoyo institucional', interpretive: 'apoyo interpretativo', unknown: 'apoyo por investigar' };

export const RELATION_KIND_LABEL: Record<string, string> = {
  'reading-sequence': 'secuencia de lectura', lineage: 'genealogía', fork: 'fork', 'fork-proposed': 'fork propuesto',
  analogy: 'analogía', reactivates: 'reactiva', tension: 'tensión', sustains: 'sostiene', transforms: 'transforma',
  manifests: 'manifiesta', configures: 'configura', documents: 'documenta', 'opens-to': 'abre', situates: 'sitúa',
  imbues: 'afinidad elemental', executes: 'ejecuta', leaks: 'fuga', interfaces: 'interfaz', circulates: 'circula',
  represents: 'representa'
};

export const SOURCE_KIND_LABEL: Record<string, string> = {
  archive: 'archivo', 'historical-archive': 'archivo histórico', 'archive-document': 'documento de archivo', book: 'libro',
  academic: 'texto académico', 'academic-paper': 'artículo académico', document: 'documento', phonogram: 'fonograma',
  press: 'prensa', audiovisual: 'audiovisual', oral: 'fuente oral', 'oral-testimony': 'testimonio oral', 'sound-archive': 'archivo sonoro'
};

/** Nombre en español de la clase técnica que devuelve `kindTag`. */
export const KIND_LABEL: Record<string, string> = {
  world: 'versión', framework: 'framework', 'user-layer': 'usuarios', profiling: 'perfilamiento', 'user-profile': 'perfil',
  'profile-tag': 'etiqueta', permissions: 'permisos', origin: 'origen', kernel: 'placa madre', 'kernel-pattern': 'patrón del kernel',
  concept: 'entrada', commit: 'commit', state: 'estado', distribution: 'distribución', territory: 'territorio',
  'external-model': 'dependencia', api: 'API', 'api-gateway': 'API Gateway', 'external-kernel': 'kernel externo',
  element: 'elemento', 'kernel-component': 'componente del Pachaboard', glitch: 'glitch', runtime: 'runtime', hardware: 'hardware',
  mod: 'mod', io: 'I/O', gui: 'interfaz gráfica', reference: 'referencia', material: 'material', manuscript: 'manuscrito', 'cosmogram-plane': 'plano del cosmograma',
  composition: 'composición', method: 'método', 'external-api': 'API externa', 'internal-api': 'API interna',
  chasis: 'chasis', 'pieza del chasis': 'pieza del chasis', usuarios: 'usuarios', perfilamiento: 'perfilamiento', perfiles: 'perfiles',
  rol: 'rol', etiqueta: 'etiqueta', permisos: 'permisos'
};
export function kindLabel(tag: string): string { return KIND_LABEL[tag] ?? tag; }

export const FACET_DIMENSION_LABEL: Record<string, string> = { classification: 'Clasificación', computationalRole: 'Función', stackLayer: 'Capa del Stack', scale: 'Escala', gitRole: 'Git urbano', codeProvenance: 'Procedencia del código' };
export const FACET_VALUE_LABEL: Record<string, string> = {
  earth: 'Tierra (Earth)', cloud: 'Nube (Cloud)', city: 'Ciudad (City)', address: 'Dirección (Address)', interface: 'Interfaz (Interface)', user: 'Usuario (User)',
  git: 'Git urbano', algorithm: 'Algoritmo', infrastructure: 'Infraestructura', cultural: 'Corpus cultural', method: 'Método',
  hardware: 'Hardware', software: 'Software', firmware: 'Firmware', 'input-output': 'Entrada y salida', gateway: 'Pasarela', runtime: 'Runtime',
  configuration: 'Configuración', operation: 'Operación', fault: 'Fallo', 'user-position': 'Posición de usuario',
  body: 'Cuerpo', street: 'Calle', neighborhood: 'Barrio', commune: 'Comuna', valley: 'Valle', regional: 'Región', planetary: 'Planeta',
  origin: 'INIT', version: 'Versión', commit: 'Commit', branch: 'Rama', fork: 'Fork', crash: 'Crash', reboot: 'Reboot', distribution: 'Distribución',
  // Procedencias del código.
  indigenous: 'Indígena', colonial: 'Colonial', enslaved: 'Esclavizada', republican: 'Republicana', industrial: 'Industrial', narco: 'Narco', global: 'Global'
};

/* Operación del Git urbano anotada en la extensión de una relación. */
export const GIT_OPERATION_LABEL: Record<string, string> = {
  commit: 'commit', import: 'importación', branch: 'rama', mod: 'mod', merge: 'merge',
  patch: 'parche', refactor: 'refactorización', crash: 'crash', reboot: 'reboot'
};

/* Auditoría fresca: un título que ya trae la forma APA no se vuelve a envolver con autor y año. */
export function isApaTitle(title: string): boolean {
  return /^[^()]{2,200}\((?:\d{4}|s\. f\.)[^)]*\)\./.test(title);
}
export function sourceCitation(s?: { title: string; author?: string; year?: number | string } | null): string {
  if (!s) return 'Fuente por localizar';
  const norm = (t: string) => t.replace(/\b(\d{4})-(\d{4})\b/g, '$1–$2');
  if (isApaTitle(s.title)) return norm(s.title.replace(/\.$/, ''));
  const author = s.author ? `${s.author.replace(/\.$/, '')}. ` : '';
  const title = norm(s.title);
  const year = s.year ?? 's. f.';
  const hasYear = s.year != null && new RegExp(`\\([^)]*\\b${String(s.year).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b[^)]*\\)\\s*$`).test(title);
  return hasYear ? `${author}${title}` : `${author}${title} (${year})`;
}

/** Cita repetida dentro de un apoyo; la ficha conserva la referencia bibliográfica completa. */
export function sourceShortCitation(s?:{title:string;author?:string;year?:number|string}|null):string {
  return s?.author?`${s.author} (${s.year??'s. f.'})`:sourceCitation(s);
}

/** Notas que quedan por mostrar después del localizador visible de la misma fuente. */
export function sourceAdditionalNotes(source: { notes?: string; locator?: string }): string | undefined {
  const notes = source.notes?.trim();
  const locator = source.locator?.trim();
  if (!notes || !locator) return notes;
  if (notes === locator) return undefined;
  if (notes.endsWith(` ${locator}`)) return notes.slice(0, -locator.length).trim() || undefined;
  // Se muestra una vez; las advertencias se conservan.
  const prefix = notes.match(/^(?:Recepción E0–E8, |R1–R10, cotejo de )\d{2}-\d{2}-\d{4}\. /)?.[0];
  if (prefix && notes.startsWith(`${prefix}${locator}. `)) {
    return prefix + notes.slice(prefix.length + locator.length + 2);
  }
  return notes;
}

/** Solo destinos web públicos declarados; una ruta de trabajo nunca se publica como fuente. */
export function sourceHref(source?: { url?: string } | null): string | undefined {
  if (!source?.url) return undefined;
  try {
    const url = new URL(source.url);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : undefined;
  } catch { return undefined; }
}

/** Shared by native relation readings and the asynchronous inspector. */
export const CRITERION_LABEL: Record<string,string> = {'persistent-difference':'Diferencia persistente','transformation-without-forced-synthesis':'Transformación sin síntesis forzada',asymmetry:'Asimetría',temporality:'Temporalidad','situated-enunciation-listening':'Enunciación y escucha situadas',opacity:'Opacidad'};
export const CRITERION_STATE: Record<string,string> = {described:'descrito',unknown:'por investigar','not-applicable':'no aplica'};
export const GLITCH_LABEL: Record<string,string> = {failure:'fallo','structural-reproduction':'reproducción estructural',capture:'captura',interruption:'interrupción',escape:'fuga'};
