import { compactConsole } from "./layout";
import { resolveConsoleParams } from "../../domain/console-address.mjs";
import { say } from "./say.js";

// Anterior, reproducir y siguiente suben a la barra fija de arriba; las pestañas de vistas del Visor (Circuito,
// Historial, Maquinaria) y sus controles permanecen dentro del Visor; Terminal · Lector, Visor y Decodificador
// comparten un módulo con tres pestañas espejo de escritorio.

// Qué señal suena y cuánto falta, desde cualquier pestaña. Un toque lleva al Decodificador.
function nowLine(show) {
  const line = document.getElementById('mc-now-line'), [name, rest] = line.querySelectorAll('b,span');
  const use = line.querySelector('use'), said = JSON.parse(line.dataset.copy);
  let signal = null, left = null, later = false, gap = 0;
  function paint() {
    line.hidden = !signal;
    if (!signal) return;
    const { phase, title, reason } = signal;
    line.dataset.phase = phase;
    use.setAttribute('href', phase === 'on' ? '#i-pause' : '#i-play');
    const text = gap ? said.gap : phase === 'tap' ? reason : phase === 'on' && left !== null ? left ? said.left.replace('{0}', left) : (later ? (said.later ?? 'oída · en espera') : said.done) : said[phase];
    if (name.textContent !== title) name.textContent = title;
    if (rest.textContent !== text) rest.textContent = text;
  }
  document.addEventListener('mcs-signal-state', ({ detail }) => {
    if (detail.phase === 'pass') return;
    if (signal?.id !== detail.id) { left = null; later = false; }
    signal = detail;
    paint();
  });
  document.addEventListener('mcs-listening', ({ detail: d }) => {
    if (d.done) { left = 0; later = false; }
    else if (d.later || (d.need && d.seconds >= d.need)) { left = 0; later = true; }
    else if (d.need) { left = Math.max(1, Math.ceil(d.need - d.seconds)); later = false; }
    paint();
  });
  document.addEventListener('mcs-listening-gap', () => {
    clearTimeout(gap);
    gap = setTimeout(() => { gap = 0; paint(); }, 6000);
    paint();
  });
  document.addEventListener('mcs-embed', ({ detail }) => { if (!detail.on) { signal = left = null; later = false; paint(); } });
  line.onclick = () => {
    show('decodificador');
    document.getElementById('mc-tab-decodificador').focus({ preventScroll: true });
  };
}

// Lo elegido en el Visor abre su ficha en una hoja, debajo del dibujo: qué es o qué la abre, su señal y el paso a
// la Terminal. La cabecera se arrastra: hacia arriba, a la Terminal; hacia abajo, se cierra.
function sheet(root, phone, show) {
  const head = document.getElementById('sp-peek'), [name, line] = head.querySelectorAll('b,span'), reader = document.getElementById('sp-reader');
  const box = root.querySelector('.sp-reading'), title = document.getElementById('name'), summary = document.getElementById('summary');
  // la pieza con que abre la consola no la ha tocado nadie: la hoja espera a que se elija algo
  let closed = resolveConsoleParams(location.search).opening, told = '';
  function paint() {
    const key = box.dataset.reading ?? '';
    if (closed !== null && key && closed !== key) closed = null;
    const off = !phone.matches || !key || box.hasAttribute('data-home') || !!box.dataset.file || closed === key;
    head.hidden = off;
    root.toggleAttribute('data-sheet', !off);
    if (off) { told = ''; return; }
    const open = box.dataset.decoded === '2', text = summary.textContent, first = open ? text.match(/^.*?[.:;](?=\s|$)/)?.[0] ?? text : text;
    if (name.textContent !== title.textContent) name.textContent = title.textContent;
    if (line.textContent !== first) line.textContent = first;
    head.dataset.open = String(open);
    if (first && told !== key && root.dataset.tab === 'visor') {
      told = key;
      root.querySelector('.sp-reading-scroll').scrollTop = 0;
      say(open ? `${title.textContent}. ${first}` : first);
    }
  }
  new MutationObserver(paint).observe(box, { attributes: true, attributeFilter: ['data-reading', 'data-decoded', 'data-home', 'data-file'] });
  for (const part of [title, summary]) new MutationObserver(paint).observe(part, { childList: true });
  phone.addEventListener('change', paint);
  const read = () => {
    show('lector');
    document.getElementById('sp-article').focus({ preventScroll: true });
  };
  const close = () => { closed = box.dataset.reading; paint(); };
  head.querySelector('[data-peek-read]').onclick = read;
  head.querySelector('[data-peek-close]').onclick = () => { close(); document.getElementById('scene-focus').focus({ preventScroll: true }); };
  reader.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.defaultPrevented || head.hidden || root.dataset.tab !== 'visor') return;
    e.preventDefault();
    e.stopPropagation();
    head.querySelector('[data-peek-close]').click();
  });
  let from = null;
  head.addEventListener('pointerdown', e => { if (!e.target.closest('button')) { from = e.clientY; head.setPointerCapture(e.pointerId); } });
  head.addEventListener('pointerup', e => {
    const by = from === null ? 0 : e.clientY - from;
    from = null;
    if (by < -36) read();
    else if (by > 36) close();
  });
  head.addEventListener('pointercancel', () => { from = null; });
  const touched = () => { closed = null; paint(); };
  document.addEventListener('mcs-machine-node', touched);
  root.querySelector('.sp-view').addEventListener('click', e => { if (e.target.closest('#navigator-mode-view [data-record], #navigator-mode-view [data-wire]')) touched(); });
  // una parte de la máquina pide el dibujo entero
  document.addEventListener('mcs-part', close);
  paint();
}

// Con el teclado del teléfono abierto, la consola ocupa lo que queda a la vista: el campo donde se escribe y lo
// que va encontrando. El encabezado, las pestañas y los mandos vuelven al cerrarlo.
function keyboard(root, phone) {
  const view = window.visualViewport;
  if (!view) return;
  const fit = () => {
    const field = document.activeElement;
    const on = phone.matches && root.contains(field) && field.matches('input:not([type=checkbox], [type=radio], [type=range])')
      && view.scale < 1.1 && document.documentElement.clientHeight - view.height > 120;
    if (on) {
      root.style.setProperty('--vvh', view.height + 'px');
      root.style.setProperty('--vvt', view.offsetTop + 'px');
    }
    root.toggleAttribute('data-keyboard', on);
  };
  for (const type of ['resize', 'scroll']) view.addEventListener(type, fit);
  for (const type of ['focusin', 'focusout']) root.addEventListener(type, () => setTimeout(fit));
}

export function mobile(page) {
  const root = page.querySelector('.machine-console');
  const bar = root.querySelector('.mc-bar-play'), keys = root.querySelector('.mc-transport-keys');
  const play = ['mc-prev', 'experience-sound', 'mc-next'].map(id => document.getElementById(id));
  const phone = matchMedia(compactConsole);
  function place() {
    if (phone.matches) {
      bar.append(...play);
    } else {
      keys.prepend(...play);
    }
  }
  const tabs = [...root.querySelectorAll('[data-tab-to]')], lector = root.querySelector('[data-tab-to="lector"]');
  const tabPanels = tabs.map(tab => {
    const panel = document.getElementById(tab.getAttribute('aria-controls'));
    return { tab, panel, label: panel.getAttribute('aria-labelledby') };
  });
  function layout() {
    place();
    for (const { tab, panel, label } of tabPanels) {
      if (phone.matches) {
        if (panel.getAttribute('role') !== 'dialog') panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('aria-labelledby', tab.id);
      } else {
        if (panel.getAttribute('role') !== 'dialog') panel.removeAttribute('role');
        if (label) panel.setAttribute('aria-labelledby', label);
        else panel.removeAttribute('aria-labelledby');
      }
    }
  }
  phone.addEventListener('change', layout);
  layout();
  function show(name) {
    root.dataset.tab = name;
    for (const tab of tabs) {
      const on = tab.dataset.tabTo === name;
      tab.setAttribute('aria-selected', on);
      tab.tabIndex = on ? 0 : -1;
      if (on) delete tab.dataset.new;
    }
  }
  for (const tab of tabs) {
    tab.onclick = () => show(tab.dataset.tabTo);
    tab.onkeydown = e => {
      const index = tabs.indexOf(tab), count = tabs.length;
      const next = tabs[{
        ArrowRight: (index + 1) % count, ArrowLeft: (index + count - 1) % count,
        Home: 0, End: count - 1,
      }[e.key]];
      if (!next) return;
      e.preventDefault();
      e.stopPropagation();
      show(next.dataset.tabTo);
      next.focus();
    };
  }
  // lo que cambia en el Lector mientras se mira otra pestaña deja una luz en la suya; lo que pide leer, la abre
  const inSheet = () => root.dataset.tab === 'visor' && root.hasAttribute('data-sheet');
  const mark = () => { if (root.dataset.tab !== 'lector' && !inSheet()) lector.dataset.new = ''; };
  new MutationObserver(mark).observe(root.querySelector('.sp-reading'), { attributes: true, attributeFilter: ['data-reading', 'data-file'] });
  document.addEventListener('mcs-lector', e => { if (e.detail.opened?.length) mark(); });
  const read = () => { if (phone.matches) show('lector'); };
  // desde la hoja, una conexión lleva a la otra pieza sin salir del Visor
  document.addEventListener('mcs-reader-select', ({ detail }) => { if (detail?.file || !inSheet()) read(); });
  document.addEventListener('mcs-terminal-focus', read);
  document.addEventListener('mcs-focus-element', e => { if (phone.matches && e.detail?.flow) show('visor'); });
  document.addEventListener('mcs-part', () => { if (phone.matches) show('visor'); });
  document.addEventListener('mcs-isolate', e => { if (phone.matches && e.detail?.group) show('visor'); });
  document.getElementById('sp-access').addEventListener('click', read);
  // Un video que espera su toque se pone a la vista, en el Decodificador o donde esté su reproductor
  document.addEventListener('mcs-tap-video', () => {
    const deck = document.getElementById('xp-external-controls');
    if (phone.matches) show(deck.closest('.sp-reader-module') ? 'lector' : 'decodificador');
    deck.scrollIntoView({ block: phone.matches ? 'start' : 'nearest' });
  });
  // En una pantalla baja, por qué no sonó y sus salidas quedan a la vista aunque se haya tocado la lista
  document.addEventListener('mcs-signal-state', ({ detail }) => {
    if (detail.phase !== 'fail' || !phone.matches || root.dataset.tab !== 'decodificador') return;
    requestAnimationFrame(() => document.getElementById('xp-failure').scrollIntoView({ block: 'nearest' }));
  });
  nowLine(show);
  keyboard(root, phone);
  sheet(root, phone, show);
  const q = new URLSearchParams(location.search);
  show(q.get('mode') === 'terminal' || q.has('file') ? 'lector' : 'visor');
}
