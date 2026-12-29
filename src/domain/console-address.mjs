/* Public addresses belong to the console at /. Legacy paths are aliases. */
export function consoleAddress(input, origin = 'https://medallo.city') {
  const u = new URL(input, origin);
  if (u.origin !== origin) return null;
  const p = u.pathname.replace(/\/?$/, '/'), q = u.searchParams;
  if (p === '/' || p.startsWith('/data/') || p === '/404.html/') return null;
  const out = new URL('/', origin), a = out.searchParams;
  const h = legacyAnchor(u);
  const node = (id) => { if (id) a.set('node', id); };
  const sections = { '/kernel/': 'kernel', '/territorio/': 'territorio', '/modelos/': 'modelos', '/cosmograma/': 'cosmograma', '/elementos/': 'elementos' };
  if (p === '/experiencia/' || p === '/objeto/') {
    for (const [k, v] of q) if (!['pagina', 'intro', 'desde'].includes(k)) a.set(k, v);
  } else if (p.startsWith('/experiencia/')) {
    const id = worldNodeId(p.split('/')[2]);
    if (!id) return null;
    a.set('aislar', id);
  } else if (p === '/arquitectura/' || p === '/circuito/') {
    circuitParams(q, h, a);
  } else if (p === '/historial/' || p === '/git/') {
    a.set('mode', 'git');
    const id = h.replace(/^c-/, '') || q.get('node');
    if (id?.startsWith('event-')) a.set('event', id); else node(id);
  } else if (p.startsWith('/terminal/')) {
    a.set('mode', 'terminal');
    a.set('file', p + (h ? '#' + h : ''));
  } else if (p === '/metodo/' || p === '/acerca/') {
    methodParams(h, a, p === '/metodo/');
  } else if (p === '/maquinaria/') { a.set('mode', 'machine'); node(q.get('node')); }
  else if (sections[p] || p === '/origen/' || p.startsWith('/mundos/')) {
    const aliases = {
      "/elementos/#visaje": "k03",
      "/territorio/#rio-medellin": "territorio-rio-medellin",
      "/territorio/#quebrada-santa-elena": "territorio-quebrada-santa-elena",
      "/territorio/#valle-aburra": "territorio-valle-aburra",
      "/territorio/#montanas": "territorio-montanas",
      "/territorio/#aire": "territorio-aire",
      "/territorio/#filos-cerros": "territorio-filos-cerros",
      "/territorio/#calles-edificios": "territorio-calles-edificios",
      "/territorio/#cloacas-tuneles": "territorio-cloacas-tuneles",
      "/modelos/#metellinum": "ext-metellinum",
      "/modelos/#new-york": "ext-new-york",
      "/modelos/#detroit": "ext-detroit",
      "/modelos/#dependencia-miami": "ext-miami-dependency",
      "/modelos/#miami": "ext-miami",
      "/modelos/#medellificacion": "api-medellificacion",
      "/modelos/#rizoma-punk": "api-rizoma-punk",
      "/modelos/#ultrarresistencia": "api-ultrarresistencia",
      "/modelos/#silicon-valley": "ext-silicon-valley",
      "/cosmograma/#hanan": "cosmograma-hanan",
      "/cosmograma/#kay": "cosmograma-kay",
      "/cosmograma/#uku": "cosmograma-uku",
      "/elementos/#meridiano-psicotropico": "runtime-meridiano",
      "/territorio/#metro-medellin": "infra-metro-medellin"
};
    node(aliases[p + "#" + h] || h || sections[p] || worldNodeId(p === '/origen/' ? 'origen' : p.split('/')[2]));
    if (!a.has('node')) return null;
  } else if (!['/estilos/', '/recorridos/'].includes(p)) return null;
  for (const key of ['node', 'aislar']) if (a.has(key)) a.set(key, versionId(a.get(key)));
  if (a.has('file')) a.set('file', versionFile(a.get('file')));
  if (a.has('event')) a.set('event', eventId(a.get('event')));
  return out.pathname + out.search;
}

export function legacyAnchor(url) {
  const hash = url.hash.slice(1);
  try { return decodeURIComponent(hash); } catch { return hash; }
}

export function circuitParams(q, h, a) {
  a.set('mode', 'circuit');
  if (q.has('relation')) a.set('relation', q.get('relation'));
  else if (q.has('evt')) a.set('event', q.get('evt'));
  else {
    const node = q.get('node') || q.get('nodo') || (q.get('at') === 'pachaboard' ? 'kernel' : '') || h;
    if (node) a.set('node', node);
  }
}

export function methodParams(h, a, article) {
  // Las anclas del método y de Acerca llegan a su archivo del directorio método/
  const l = h.match(/^log-(\d\d)/), m = { resumen: 't-log-00', referencias: 't-log-10', 'grabaciones-citadas': 't-log-11', creditos: 'creditos' };
  const anchor = h && (/^t-log-\d\d$/.test(h) ? h : l ? 't-log-' + String(+l[1] + 1).padStart(2, '0') : m[h] ?? (/^glos/.test(h) ? 'glosario' : /creditos|experiencia|codifica|reproduc/.test(h) ? 'creditos' : 'estatuto'));
  a.set('mode', 'terminal'); a.set('file', '/terminal/metodo/' + (anchor ? '#' + anchor : ''));
  // El artículo se lee sin escuchar; el estatuto, los créditos y el glosario ya están abiertos
  if (anchor ? anchor.startsWith('t-log-') : article) a.set('metodo', 'completo');
}

// Las dos direcciones históricas de Medallo City abren la misma versión.
export function versionId(id) { return id === 'b06' ? 'b07' : id; }
export function worldKey(key) { return key === 'medallo-city' ? 'medellinnovation' : key; }
export function worldNodeId(key) {
  return {
    origen: 'init-ana-metellinum',
    'tacita-de-plata': 'b01',
    'capital-industrial': 'b02',
    'eterna-primavera': 'b03',
    'medellin-de-las-nieves': 'b04',
    'ciudad-podrida': 'b05',
    medellinnovation: 'b07',
  }[worldKey(key)] ?? null;
}

/* Dos hechos que estaban registrados dos veces: la dirección del que salió abre el que queda. */
const SAME_EVENT = { 'event-nn5-lira-antioquena-1910': 'event-u12-lira-ny-1910', 'event-nn5-provenza-2022': 'event-isc2-provenza-edicion' };
export function eventId(id) { return SAME_EVENT[id] ?? id; }

export function versionFile(file) {
  return file?.replace(/#n-b06$/, '#n-b07')
    .replace(/#d-(?:b05-b06|b06-b07)$/, '#d-b05-b07') ?? null;
}

/** Resolución única de parámetros de entrada de la consola (modo, pieza/conexión/acontecimiento, mundo, archivo y apertura). */
export function resolveConsoleParams(input) {
  const q = input instanceof URLSearchParams ? input : new URLSearchParams(input ?? '');
  const mode = q.get('mode');
  const kind = q.has('relation') ? 'relation' : q.has('event') ? 'event' : 'node';
  const rawId = q.get(kind) ?? (kind === 'node' ? q.get('nodo') : null);
  const rawWorld = q.get('mundo');
  const world = rawWorld ? worldKey(rawWorld) : null;
  const worldNode = world ? worldNodeId(world) : null;
  const id = kind === 'event' ? (rawId ? eventId(rawId) : null) : kind === 'node' ? (rawId ? versionId(rawId) : worldNode) : rawId;
  const rawFile = q.get('file');
  const file = versionFile(rawFile);
  const rawIsolate = q.get('aislar');
  const isolate = rawIsolate ? versionId(rawIsolate) : null;
  const opening = ['circuit', 'machine'].includes(mode ?? 'circuit') &&
    !['node', 'nodo', 'mundo', 'relation', 'event', 'file', 'aislar'].some((k) => q.has(k))
    ? 'init-ana-metellinum' : null;
  return {
    mode, kind, rawId, id,
    rawWorld, world, worldNode,
    rawFile, file,
    rawIsolate, isolate,
    opening,
  };
}
