// Lo que la plantilla sabe de un grafo de ciudad. No toca la página ni el disco: lo usan el navegador, el servidor y
// las pruebas. El formato es «grafo-de-ciudad/1», el mismo del grafo de Medallo City.

export const FORMATO = 'grafo-de-ciudad/1';
export const ESTATUTOS = {
  documentada: 'Una fuente con su pasaje la sostiene entera.',
  lectura: 'Dice lo que se oye al juntar varias cosas. No es un hecho.',
  arquitectura: 'Ordena el modelo y no afirma nada de la ciudad.',
  pregunta: 'Queda abierta: las fuentes reunidas no la responden.',
  'en-disputa': 'Sus fuentes no coinciden.'
};
const LISTAS = ['versiones', 'senales', 'piezas', 'conexiones', 'afirmaciones', 'fuentes', 'acontecimientos', 'glosario'];
const OBLIGATORIOS = {
  versiones: ['id', 'rotulo', 'titulo'], senales: ['id', 'titulo', 'segundos'], piezas: ['id', 'titulo', 'resumen', 'estatuto', 'abre_con'],
  conexiones: ['id', 'desde', 'hacia', 'rotulo', 'explicacion', 'estatuto'], afirmaciones: ['id', 'texto', 'clase', 'estatuto'],
  fuentes: ['id', 'titulo'], acontecimientos: ['id', 'titulo'], glosario: ['id', 'termino', 'definicion']
};
const lista = (x) => (Array.isArray(x) ? x : []);

/** Las listas por identificador, y las conexiones y acontecimientos de cada pieza. */
export function indexar(g) {
  const por = Object.fromEntries(LISTAS.map((l) => [l, new Map(lista(g[l]).map((x) => [x.id, x]))]));
  const conexionesDe = new Map(), acontecimientosDe = new Map();
  const suma = (mapa, id, x) => mapa.set(id, [...(mapa.get(id) ?? []), x]);
  for (const c of lista(g.conexiones)) { suma(conexionesDe, c.desde, c); if (c.hacia !== c.desde) suma(conexionesDe, c.hacia, c); }
  for (const a of lista(g.acontecimientos)) for (const id of lista(a.piezas)) suma(acontecimientosDe, id, a);
  return { ...por, conexionesDe, acontecimientosDe };
}

/** Una pieza se abre cuando se cumple una de sus reglas. Sin reglas, está abierta desde el principio. */
export const abierta = (pieza, oidas) => !lista(pieza.abre_con).length || pieza.abre_con.some((r) => r.senales.filter((s) => oidas.has(s)).length >= r.cuantas);
/** La versión en que se dibuja una pieza: la suya si es una versión, o la primera en que está. */
export const versionDe = (g, pieza) => (g.versiones.some((v) => v.id === pieza.id) ? pieza.id : lista(pieza.versiones)[0] ?? '');

/** La cifra: el mismo largo y los mismos espacios, con signos que no se leen. Siempre igual para el mismo texto. */
export function cifrar(texto) {
  const signos = '▖▗▘▙▚▛▜▝▞▟'; let n = 7;
  return [...texto].map((c) => { n = (n * 31 + c.codePointAt(0)) % 9973; return /\s/.test(c) ? c : signos[n % signos.length]; }).join('');
}

/** Qué le falta a un grafo para poder abrirse. Los errores impiden publicarlo; los avisos se pueden dejar. */
export function validar(g) {
  const errores = [], avisos = [];
  if (!g || typeof g !== 'object' || Array.isArray(g)) return { errores: ['El archivo no trae un grafo.'], avisos };
  if (g.formato !== FORMATO) errores.push(`«formato» tiene que decir ${FORMATO}.`);
  for (const campo of ['titulo', 'lugar', 'autoria']) if (!g[campo]) errores.push(`Falta «${campo}».`);
  if (!g.licencia?.nombre) avisos.push('Sin licencia, nadie sabe si puede usarlo: escribe «licencia».');
  for (const l of LISTAS) {
    if (!Array.isArray(g[l])) { errores.push(`Falta la lista «${l}», aunque esté vacía.`); continue; }
    const vistos = new Set();
    g[l].forEach((x, i) => {
      const nombre = `${l} ${x?.id || `n.º ${i + 1}`}`;
      if (!x || typeof x !== 'object') { errores.push(`${nombre}: no es un registro.`); return; }
      for (const campo of OBLIGATORIOS[l]) if (x[campo] === undefined || x[campo] === null || x[campo] === '') errores.push(`${nombre}: falta «${campo}».`);
      if (vistos.has(x.id)) errores.push(`${nombre}: el identificador está repetido.`);
      vistos.add(x.id);
    });
  }
  if (errores.length) return { errores, avisos };
  const ix = indexar(g);
  const existe = (de, ids, l) => { for (const id of lista(ids)) if (!ix[l].has(id)) errores.push(`${de}: nombra «${id}», que no está en ${l}.`); };
  for (const v of g.versiones) existe(`versiones ${v.id}`, [v.id], 'piezas');
  for (const s of g.senales) {
    if (s.version) existe(`senales ${s.id}`, [s.version], 'versiones');
    if (!s.archivo && !s.tono && !s.pagina) errores.push(`senales ${s.id}: no hay dónde oírla. Pon «archivo», «tono» o «pagina».`);
    if (!(s.segundos > 0)) errores.push(`senales ${s.id}: «segundos» tiene que ser mayor que cero.`);
    if (s.archivo && !s.autoria) errores.push(`senales ${s.id}: un sonido que se publica lleva «autoria».`);
  }
  for (const p of g.piezas) {
    const de = `piezas ${p.id}`;
    existe(de, p.versiones, 'versiones'); existe(de, p.afirmaciones, 'afirmaciones'); existe(de, p.fuentes, 'fuentes');
    if (p.parte_de) existe(de, [p.parte_de], 'piezas');
    if (!ESTATUTOS[p.estatuto]) errores.push(`${de}: el estatuto «${p.estatuto}» no existe.`);
    for (const r of lista(p.abre_con)) { existe(de, r.senales, 'senales'); if (!(r.cuantas >= 1 && r.cuantas <= lista(r.senales).length)) errores.push(`${de}: pide ${r.cuantas} señales de ${lista(r.senales).length}.`); }
    if (p.estatuto === 'documentada' && !lista(p.fuentes).length) errores.push(`${de}: dice «documentada» y no cita ninguna fuente.`);
    if (!ix.conexionesDe.has(p.id)) avisos.push(`${de}: no se conecta con nada.`);
  }
  for (const c of g.conexiones) {
    const de = `conexiones ${c.id}`;
    existe(de, [c.desde, c.hacia], 'piezas'); existe(de, c.afirmaciones, 'afirmaciones'); existe(de, c.fuentes, 'fuentes');
    if (!ESTATUTOS[c.estatuto]) errores.push(`${de}: el estatuto «${c.estatuto}» no existe.`);
  }
  for (const a of g.afirmaciones) {
    const de = `afirmaciones ${a.id}`, apoyos = lista(a.apoyos);
    existe(de, apoyos.map((x) => x.fuente), 'fuentes');
    if (a.clase === 'hecho' && a.estatuto === 'apoyada' && !apoyos.some((x) => x.sentido === 'sostiene' && x.localizador)) errores.push(`${de}: es un hecho y le falta un pasaje que lo sostenga, con su página o su minuto.`);
  }
  for (const a of g.acontecimientos) { const de = `acontecimientos ${a.id}`; existe(de, a.piezas, 'piezas'); existe(de, a.conexiones, 'conexiones'); existe(de, a.afirmaciones, 'afirmaciones'); }
  return { errores, avisos };
}

export const escapar = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
/** Solo direcciones web: un grafo ajeno no puede meter código por un enlace. */
export const web = (url) => (/^https?:\/\//i.test(url ?? '') ? url : '');
export const enlace = (url, texto) => (web(url) ? `<a href="${escapar(url)}" rel="noopener">${escapar(texto)}</a>` : escapar(texto));
const minuscula = (t) => t.charAt(0).toLowerCase() + t.slice(1);

/** La ficha de una pieza, en HTML. `ir` dice cómo se llama la dirección de otra pieza. */
export function ficha(ix, p, { ir, h = 2, visible = () => true }) {
  const e = escapar, H = `h${h}`, S = `h${h + 1}`, bloque = (titulo, cuerpo) => (cuerpo ? `<${S}>${titulo}</${S}>${cuerpo}` : ''), ul = (xs) => (xs.length ? `<ul>${xs.map((x) => `<li>${x}</li>`).join('')}</ul>` : '');
  const cita = (a) => { const f = ix.fuentes.get(a.fuente); return `${e([f.autoria, f.anio].filter(Boolean).join(', '))}, ${enlace(f.url, f.titulo)}, ${e(a.localizador)}${a.sentido === 'sostiene' ? '' : ` (${e(a.sentido)})`}`; };
  const afirmaciones = lista(p.afirmaciones).map((id) => ix.afirmaciones.get(id)).map((a) => `${e(a.texto)} <small>${e(a.clase)}${a.estatuto === 'apoyada' ? '' : `, ${e(a.estatuto)}`}</small>${ul(lista(a.apoyos).map(cita))}`);
  const conexiones = (ix.conexionesDe.get(p.id) ?? []).map((c) => { const otra = ix.piezas.get(c.desde === p.id ? c.hacia : c.desde); return `<a href="${e(ir(otra.id))}">${e(visible(otra) ? otra.titulo : cifrar(otra.titulo))}</a>: ${visible(otra) ? `${e(c.rotulo)}. ${e(c.explicacion)} <small>${e(c.estatuto)}</small>` : 'sin abrir'}`; });
  const fuentes = lista(p.fuentes).map((id) => ix.fuentes.get(id)).map((f) => `${e([f.autoria, f.anio].filter(Boolean).join(', '))}, ${enlace(f.url, f.titulo)}${f.repositorio ? `. ${e(f.repositorio)}` : ''}`);
  return `<${H} tabindex="-1">${e(p.titulo)}</${H}>${p.subtitulo ? `<p class="suave">${e(p.subtitulo)}</p>` : ''}<p>${e(p.resumen)}</p>
<p class="suave">Estatuto: ${e(p.estatuto)}. ${e(ESTATUTOS[p.estatuto])}</p>
${bloque('Afirmaciones', ul(afirmaciones))}${bloque('Conexiones', ul(conexiones))}${bloque('Acontecimientos', ul((ix.acontecimientosDe.get(p.id) ?? []).map((a) => `${e(a.fecha || a.desde)}: ${e(a.titulo)}`)))}${bloque('Fuentes', ul(fuentes))}${p.alcance ? bloque('Hasta dónde llega', `<p>${e(p.alcance)}</p>`) : ''}`;
}

/** Los acontecimientos en orden. Los años anteriores a nuestra era llevan un menos; los que no tienen fecha van al final. */
export function porFecha(g) {
  const clave = (a) => { const m = /^(-?)(\d+)(?:-(\d\d))?(?:-(\d\d))?/.exec(a.desde ?? ''); return m ? (m[1] ? -1 : 1) * Number(m[2]) + (Number(m[3] ?? 0) * 31 + Number(m[4] ?? 0)) / 1000 : Infinity; };
  return [...g.acontecimientos].sort((a, b) => { const x = clave(a), y = clave(b); return x === y ? 0 : x - y; });
}

/** La ciudad entera como texto, para leerla sin escuchar y sin JavaScript. */
export function lectura(g) {
  const e = escapar, ix = indexar(g), ir = (id) => `#p-${id}`;
  const grupos = [...g.versiones.map((v) => [v, g.piezas.filter((p) => versionDe(g, p) === v.id)]), [{ id: 'comun', rotulo: '', titulo: 'De toda la ciudad' }, g.piezas.filter((p) => !versionDe(g, p))]].filter(([, ps]) => ps.length);
  return `<!doctype html>
<html lang="${e(g.lengua || 'es')}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${e(g.titulo)}: lectura completa</title><link rel="stylesheet" href="estilo.css"></head>
<body class="lectura"><header><h1>${e(g.titulo)}</h1><p>${e(g.lugar)}. Todo el texto, sin escuchar y sin JavaScript. <a href="./">Volver a la escucha</a></p>${g.ejemplo ? `<p class="ejemplo">${e(g.ejemplo)}</p>` : ''}
<nav aria-label="Contenido"><ul>${grupos.map(([v]) => `<li><a href="#v-${e(v.id)}">${e([v.rotulo, v.titulo].filter(Boolean).join(' · '))}</a></li>`).join('')}<li><a href="#fechas">Acontecimientos</a></li><li><a href="#palabras">Palabras</a></li></ul></nav></header>
<main>${grupos.map(([v, ps]) => `<section id="v-${e(v.id)}"><h2>${e([v.rotulo, v.titulo].filter(Boolean).join(' · '))}</h2>${v.marco ? `<p class="suave">${e(v.marco)}</p>` : ''}${ps.map((p) => `<article id="p-${e(p.id)}">${ficha(ix, p, { ir, h: 3 }).replace(' tabindex="-1"', '')}</article>`).join('\n')}</section>`).join('\n')}
<section id="fechas"><h2>Acontecimientos</h2><ul>${porFecha(g).map((a) => `<li>${e(a.fecha || a.desde)}: ${e(a.titulo)}</li>`).join('')}</ul></section>
<section id="palabras"><h2>Palabras</h2><dl>${g.glosario.map((w) => `<dt>${e(w.termino)}</dt><dd>${e(w.definicion)}${w.aqui ? ` Aquí, ${e(minuscula(w.aqui))}` : ''}</dd>`).join('')}</dl></section></main>
<footer><p>${e(g.autoria)}${g.licencia?.nombre ? `. ${enlace(g.licencia.url, g.licencia.nombre)}` : ''}</p></footer></body></html>
`;
}
