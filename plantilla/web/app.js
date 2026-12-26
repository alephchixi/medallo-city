// La página: cuatro vistas del mismo grafo. Lo que se oye abre piezas; «Leer todo» las muestra sin contarlas como oídas.
import { abierta, cifrar, ESTATUTOS, escapar as e, ficha, indexar, porFecha, validar, versionDe, web } from './grafo.js';

const $ = (id) => document.getElementById(id), vista = $('vista'), panel = $('ficha');
const g = await (await fetch('ciudad.json')).json(), { errores } = validar(g);
if (errores.length) { vista.innerHTML = `<h2>Este grafo no se puede abrir todavía</h2><ul>${errores.map((x) => `<li>${e(x)}</li>`).join('')}</ul>`; throw new Error(errores[0]); }
const ix = indexar(g), clave = `grafo-de-ciudad:${g.titulo}`;
let oidas = new Set(), avance = {}, todo = false, elegida = '', sonando = null;
try { const x = JSON.parse(localStorage.getItem(clave) ?? '{}'); oidas = new Set((x.oidas ?? []).filter((s) => ix.senales.has(s))); avance = x.avance ?? {}; } catch { /* sin memoria se puede escuchar igual */ }
const guardar = () => { try { localStorage.setItem(clave, JSON.stringify({ oidas: [...oidas], avance })); } catch { /* ídem */ } };
const visible = (p) => todo || abierta(p, oidas);
const nombre = (p) => (visible(p) ? e(p.titulo) : `<span aria-label="Pieza sin abrir">${cifrar(p.titulo)}</span>`);
const decir = (t) => { $('aviso').textContent = t; };

document.title = g.titulo; document.documentElement.lang = g.lengua || 'es';
$('titulo').textContent = g.titulo; $('lugar').textContent = g.lugar;
$('credito').innerHTML = `${e(g.autoria)}${g.licencia?.nombre ? `, ${web(g.licencia.url) ? `<a href="${e(g.licencia.url)}">${e(g.licencia.nombre)}</a>` : e(g.licencia.nombre)}` : ''}`;
if (g.ejemplo) { $('ejemplo').hidden = false; $('ejemplo').textContent = g.ejemplo; }

/* Escuchar */
function oida(s) {
  if (oidas.has(s.id)) return;
  const antes = new Set(g.piezas.filter((p) => abierta(p, oidas)).map((p) => p.id));
  oidas.add(s.id); guardar();
  const nuevas = g.piezas.filter((p) => abierta(p, oidas) && !antes.has(p.id));
  pintar(); decir(nuevas.length ? `«${s.titulo}» abrió: ${nuevas.map((p) => p.titulo).join(', ')}.` : `Oíste «${s.titulo}».`);
}
function callar() { if (!sonando) return; clearInterval(sonando.reloj); sonando.parar(); sonando = null; guardar(); }
/** Un sonido hecho aquí mismo: una lista de alturas, en hercios, y su duración, en segundos. Se repite hasta que se calla. */
function tocarTono(tono) {
  const ctx = new AudioContext(), salida = ctx.createGain(); salida.gain.value = 0.15; salida.connect(ctx.destination);
  let t = ctx.currentTime + 0.05;
  const vuelta = () => { while (t < ctx.currentTime + 2) for (const { hz, s } of tono) {
    if (hz > 0) { const o = ctx.createOscillator(), v = ctx.createGain(); o.type = 'triangle'; o.frequency.value = hz; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(1, t + 0.02); v.gain.linearRampToValueAtTime(0, t + s); o.connect(v).connect(salida); o.start(t); o.stop(t + s); }
    t += s;
  } };
  vuelta(); const reloj = setInterval(vuelta, 500);
  return { avanza: () => ctx.state === 'running', parar: () => { clearInterval(reloj); ctx.close(); } };
}
function tocarArchivo(s) {
  const a = new Audio('sonido/' + s.archivo.split('/').map(encodeURIComponent).join('/')); a.loop = true;
  a.play().catch(() => { decir(`No se pudo abrir «${s.titulo}».`); callar(); pintar(); });
  return { avanza: () => !a.paused && a.readyState > 2, parar: () => a.pause() };
}
function tocar(s) {
  const misma = sonando?.id === s.id; callar();
  if (!misma) {
    const fuente = s.archivo ? tocarArchivo(s) : tocarTono(s.tono);
    let antes = performance.now();
    sonando = { id: s.id, parar: fuente.parar, reloj: setInterval(() => {
      const ahora = performance.now(), paso = (ahora - antes) / 1000; antes = ahora;
      if (!fuente.avanza()) return; // solo cuenta lo que de verdad suena
      avance[s.id] = Math.min(s.segundos, (avance[s.id] ?? 0) + paso);
      const barra = document.querySelector(`[data-avance="${CSS.escape(s.id)}"]`); if (barra) barra.value = avance[s.id];
      if (avance[s.id] >= s.segundos) oida(s);
    }, 200) };
  }
  pintar();
}
const vistas = {
  escuchar() {
    const fila = (s) => { const suena = sonando?.id === s.id, aqui = s.archivo || s.tono;
      return `<li class="senal"><p><strong>${e(s.titulo)}</strong>${s.autoria ? `, ${e(s.autoria)}` : ''}${s.anio ? `, ${e(s.anio)}` : ''}<br><small>${oidas.has(s.id) ? 'Oída' : `${e(s.segundos)} segundos la abren`}${web(s.pagina) ? `. <a href="${e(s.pagina)}" target="_blank" rel="noopener">Dónde se oye</a>` : ''}</small></p>
        <button type="button" data-${aqui ? 'tocar' : 'ya'}="${e(s.id)}" ${aqui ? `aria-pressed="${suena}"` : oidas.has(s.id) ? 'disabled' : ''}>${aqui ? (suena ? 'Callar' : 'Escuchar') : 'Ya la escuché'}<span class="oculto"> ${e(s.titulo)}</span></button>
        ${aqui ? `<progress data-avance="${e(s.id)}" max="${e(s.segundos)}" value="${avance[s.id] ?? 0}" aria-label="Lo que llevas de ${e(s.titulo)}"></progress>` : ''}</li>`; };
    const grupo = (titulo, ss) => (ss.length ? `<section><h2>${titulo}</h2><ul class="lista">${ss.map(fila).join('')}</ul></section>` : '');
    return `<p>${oidas.size} de ${g.senales.length} señales oídas, ${g.piezas.filter((p) => abierta(p, oidas)).length} de ${g.piezas.length} piezas abiertas.</p>`
      + g.versiones.map((v) => grupo(`${e(v.rotulo)} · ${nombre(ix.piezas.get(v.id))}`, g.senales.filter((s) => s.version === v.id).sort((a, b) => a.orden - b.orden))).join('') + grupo('De toda la ciudad', g.senales.filter((s) => !s.version));
  },
  circuito() {
    const columnas = [...g.versiones, { id: '', rotulo: '', titulo: 'De toda la ciudad' }].map((v) => [v, g.piezas.filter((p) => versionDe(g, p) === v.id)]).filter(([, ps]) => ps.length);
    const ANCHO = 210, PASO = 290, ALTO = 34, lugar = new Map(), corto = (t) => ([...t].length > 27 ? [...t].slice(0, 26).join('') + '…' : t);
    columnas.forEach(([, ps], x) => ps.forEach((p, y) => lugar.set(p.id, [20 + x * PASO, 50 + y * (ALTO + 14)])));
    const w = columnas.length * PASO - 40, h = 70 + Math.max(...columnas.map(([, ps]) => ps.length)) * (ALTO + 14);
    const hilo = (c) => { const [x1, y1] = lugar.get(c.desde), [x2, y2] = lugar.get(c.hacia), a = [x1 + (x2 >= x1 ? ANCHO : 0), y1 + ALTO / 2], b = [x2 + (x2 > x1 ? 0 : ANCHO), y2 + ALTO / 2], k = x1 === x2 ? 45 : (b[0] - a[0]) / 2;
      return `<path class="${elegida && (c.desde === elegida || c.hacia === elegida) ? 'viva' : ''}" d="M${a} C${a[0] + k},${a[1]} ${b[0] + (x1 === x2 ? k : -k)},${b[1]} ${b}"><title>${e(c.rotulo)}</title></path>`; };
    return `<h2>Circuito</h2><p>Cada columna es una versión. Toca una pieza para leerla y ver con qué se une.</p><div class="plano" tabindex="0" role="region" aria-label="Circuito, se desplaza"><svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="group" aria-label="${g.piezas.length} piezas y ${g.conexiones.length} conexiones">
      ${g.conexiones.map(hilo).sort((a, b) => a.includes('"viva"') - b.includes('"viva"')).join('')}
      ${columnas.map(([v], x) => `<text class="columna" x="${20 + x * PASO}" y="28">${e([v.rotulo, v.id && !visible(ix.piezas.get(v.id)) ? '' : v.titulo].filter(Boolean).join(' · '))}</text>`).join('')}
      ${g.piezas.map((p) => { const [x, y] = lugar.get(p.id), ve = visible(p); return `<a href="#pieza/${encodeURIComponent(p.id)}" class="${ve ? '' : 'cerrada'} ${p.id === elegida ? 'elegida' : ''}" aria-label="${ve ? e(p.titulo) : 'Pieza sin abrir'}"><rect x="${x}" y="${y}" width="${ANCHO}" height="${ALTO}" rx="4"/><text x="${x + 10}" y="${y + 22}" aria-hidden="true">${e(corto(ve ? p.titulo : cifrar(p.titulo)))}</text></a>`; }).join('')}</svg></div>`;
  },
  historial() {
    return `<h2>Historial</h2><p>Lo que tiene fecha, en orden.</p><ol class="lista">${porFecha(g).map((a) => { const ps = (a.piezas ?? []).map((id) => ix.piezas.get(id)), ve = !ps.length || ps.some(visible);
      return `<li><small>${e(a.fecha || a.desde || 'Sin fecha')}</small><br>${ve ? e(a.titulo) : `<span aria-label="Acontecimiento sin abrir">${cifrar(a.titulo)}</span>`}${ps.length ? `<br>${ps.map((p) => `<a href="#pieza/${encodeURIComponent(p.id)}">${nombre(p)}</a>`).join(', ')}` : ''}</li>`; }).join('')}</ol>`;
  },
  archivo() {
    return `<h2>Archivo</h2><p><label for="busca">Buscar en lo que está abierto</label><br><input id="busca" type="search" autocomplete="off"></p><ul class="lista" id="hallazgos"></ul>
      <h2>Palabras</h2><dl>${g.glosario.map((w) => `<dt>${e(w.termino)}</dt><dd>${e(w.definicion)}${w.aqui ? ` <span class="suave">${e(w.aqui)}</span>` : ''}</dd>`).join('')}</dl>
      <h2>Estatutos</h2><dl>${Object.entries(ESTATUTOS).map(([k, v]) => `<dt>${e(k)}</dt><dd>${e(v)}</dd>`).join('')}</dl>`;
  }
};
const llano = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function buscar(texto) {
  const q = llano(texto.trim()), hallo = g.piezas.filter((p) => (!q ? true : visible(p) && llano(`${p.titulo} ${p.subtitulo ?? ''} ${p.resumen} ${(p.alias ?? []).join(' ')}`).includes(q)));
  $('hallazgos').innerHTML = hallo.map((p) => `<li><a href="#pieza/${encodeURIComponent(p.id)}">${nombre(p)}</a>${visible(p) && p.subtitulo ? `<br><small>${e(p.subtitulo)}</small>` : ''}</li>`).join('') || '<li>Nada con ese nombre en lo que está abierto.</li>';
}

/* Direcciones: #escuchar, #circuito, #historial, #archivo y #pieza/<id> */
let actual = 'escuchar';
function pintar() {
  const foco = document.activeElement?.dataset?.tocar, donde = vista.querySelector('.plano'), queda = donde && [donde.scrollLeft, donde.scrollTop], q = $('busca')?.value ?? '';
  vista.innerHTML = vistas[actual]();
  if (actual === 'archivo') { $('busca').value = q; buscar(q); }
  if (queda && vista.querySelector('.plano')) [vista.querySelector('.plano').scrollLeft, vista.querySelector('.plano').scrollTop] = queda;
  if (foco) vista.querySelector(`[data-tocar="${CSS.escape(foco)}"]`)?.focus();
  for (const a of document.querySelectorAll('header nav a')) a.toggleAttribute('aria-current', a.hash === '#' + actual), a.hash === '#' + actual && a.setAttribute('aria-current', 'page');
  $('todo').setAttribute('aria-pressed', String(todo));
  const p = ix.piezas.get(elegida); panel.hidden = !p;
  if (p) panel.innerHTML = '<button type="button" data-cerrar>Cerrar la ficha</button>' + (visible(p) ? ficha(ix, p, { ir: (id) => '#pieza/' + encodeURIComponent(id), visible })
    : `<h2 tabindex="-1">Sin abrir</h2><p aria-hidden="true">${cifrar(p.resumen)}</p><p>La abre${p.abre_con.length > 1 ? ' cualquiera de estas escuchas' : ''}:</p><ul>${p.abre_con.map((r) => `<li>${r.cuantas < r.senales.length ? `${r.cuantas} de estas: ` : ''}${r.senales.map((s) => e(ix.senales.get(s).titulo)).join(', ')}</li>`).join('')}</ul><p><a href="#escuchar">Ir a escuchar</a></p>`);
}
function ir() {
  const [que, id] = location.hash.slice(1).split('/');
  if (que === 'pieza' && ix.piezas.has(decodeURIComponent(id ?? ''))) { elegida = decodeURIComponent(id); pintar(); panel.querySelector('h2').focus({ preventScroll: matchMedia('(min-width: 60rem)').matches }); return; }
  if (vistas[que]) { actual = que; elegida = ''; pintar(); vista.focus({ preventScroll: true }); return; }
  pintar();
}
addEventListener('hashchange', ir);
document.addEventListener('click', (ev) => {
  const b = ev.target.closest('button'); if (!b) return;
  if (b.dataset.tocar) tocar(ix.senales.get(b.dataset.tocar));
  else if (b.dataset.ya) oida(ix.senales.get(b.dataset.ya));
  else if ('cerrar' in b.dataset) location.hash = actual;
  else if (b.id === 'todo') { todo = !todo; pintar(); decir(todo ? 'Todo a la vista. Tu escucha no cambia.' : 'De vuelta a lo que has oído.'); }
});
document.addEventListener('input', (ev) => { if (ev.target.id === 'busca') buscar(ev.target.value); });
addEventListener('pagehide', guardar);
ir();
