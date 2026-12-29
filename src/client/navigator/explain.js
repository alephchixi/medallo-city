// «Explicar». Un botón que se enciende y dice qué es cada palabra de la máquina y qué hace cada mando, donde
// está. Con ratón o teclado se lee al pasar y el clic sigue actuando; con el dedo, el primer toque explica y el
// segundo usa. Las palabras salen del glosario y los mandos, de domain/explain.ts, en /data/explicar.json: aquí
// no hay ninguna definición.
import * as codex from './codex.js';
import { retry } from './net.js';
import { compactConsole } from './layout';
import { say } from './say.js';

const READING = '.sp-reading-scroll, #mc-method-body';
/** Donde no se marca: lo que ya se toca, los títulos, las citas y los nombres de las fuentes. */
const PLAIN = 'a, button, select, input, textarea, h1, h2, h3, h4, h5, h6, svg, code, small, figcaption, blockquote, .sr-only, .sp-object, .sp-next, .sp-kit, .sp-notice, .sp-first-listen, .fi-index, .fi-cite, .vm-credits, .ex-word';
const PART = 'section, .vm-page, #summary, #vm-context, #sp-article, #mc-method-body';
/** Lo que se toca para usarlo, y las piezas, que con el dedo se eligen de una vez. */
const KEYS = 'button, a, summary, label, [role="button"]', PIECES = '[data-record], [data-file], [data-cluster], [data-wire]';
const capital = text => text[0].toUpperCase() + text.slice(1);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

export async function installExplain(root) {
  const { terms, controls, guards, copy } = await retry('/data/explicar.json');
  const phone = matchMedia(compactConsole);

  // Las formas de cada palabra, de la más larga a la más corta. Una sigla o un nombre se reconoce solo con sus mayúsculas.
  const forms = new Map(), kinds = new Map();
  terms.forEach((t, i) => {
    for (const form of t.match ?? []) forms.set(form.toLowerCase(), { i, exact: form !== form.toLowerCase() && form });
    for (const kind of t.kinds ?? []) if (!kinds.has(kind.toLowerCase())) kinds.set(kind.toLowerCase(), t);
  });
  const words = [...guards, ...forms.keys()].sort((a, b) => b.length - a.length).map(w => w.replace(/[/.*+?^${}()|[\]\\]/g, '\\$&'));
  const finder = new RegExp(`(?<![\\p{L}\\p{N}])(?:${words.join('|')})(?![\\p{L}\\p{N}])`, 'giu');

  const panel = el('div', 'mc-explain'), title = el('b'), text = el('span'), again = el('small', '', copy.again);
  const more = el('a', '', copy.glossary), close = el('button', 'mc-key');
  panel.id = 'mc-explain';
  panel.setAttribute('role', 'tooltip');
  panel.setAttribute('popover', 'manual');
  panel.hidden = true;
  more.href = copy.glossaryHref;
  close.type = 'button';
  close.setAttribute('aria-label', copy.close);
  close.append(document.querySelector('#mc-chip-close').content.cloneNode(true));
  const line = el('p');
  line.append(title, ' ', text);
  // qué es una palabra en general y, aparte, qué es en esta ciudad
  const situated = el('p', 'ex-here'), here = el('span');
  situated.append(el('b', '', copy.here), ' ', here);
  panel.append(line, situated, again, more, close);

  let on = false, active = null, described = null, leaving = 0, touch = false;
  /** Las superficies grandes se explican una vez; después se pueden usar sin que nada las tape. */
  const told = new Set();

  /** Qué se explica de lo que está debajo del puntero, del foco o del dedo: lo más cercano. */
  function explained(target) {
    if (!(target instanceof Element) || panel.contains(target)) return null;
    const word = target.closest('.ex-word');
    if (word) return { at: word, word: true, ...terms[word.dataset.term] };
    const kind = target.closest('.fi-tie small, .nav-file-meta small, .sp-object b'), named = kind && kinds.get(kind.textContent.replace(/^[^\p{L}]+|[^\p{L}\p{N}/)]+$/gu, '').toLowerCase());
    if (named) return { at: kind, word: true, ...named };
    let at = null, found = null;
    for (const c of controls) {
      const near = target.closest(c[0]);
      if (near && root.contains(near) && (!at || at !== near && at.contains(near))) { at = near; found = c; }
    }
    const piece = target.closest(PIECES + ', a[href^="/?node="]');
    if (piece && !piece.dataset.cluster && (!at || at.contains(piece))) {
      const id = piece.dataset.wire ?? piece.dataset.record ?? (piece.search && new URLSearchParams(piece.search).get('node'));
      const isEvent = !!id && (id.startsWith('event-') || id.startsWith('e-') || piece.dataset.recordKind === 'event');
      const object = id && (codex.objectOf('node', id) ?? codex.objectOf('relation', id) ?? (isEvent ? codex.objectOf('acontecimiento') : null));
      if (object) return { at: piece, term: capital(object[0]), text: capital(object[1]) };
    }
    return at && { at, term: found[1], text: found[2], surface: !at.closest(KEYS + ', ' + PIECES + ', input, select, [role="separator"]') && at.getBoundingClientRect().height > 160 };
  }

  let shown = null;
  function show(found, at) {
    clearTimeout(leaving);
    if (!found) return leave();
    if (active === found.at) return;
    hide();
    if (found.surface) {
      if (told.has(found.at)) return;
      told.add(found.at);
    }
    active = found.at;
    shown = [found, at];
    title.textContent = found.term;
    text.textContent = found.text;
    here.textContent = found.here ?? '';
    situated.hidden = !found.here;
    again.hidden = !(touch && !found.word && found.at.closest(KEYS));
    more.hidden = !found.word;
    close.hidden = !touch;
    // dentro de un diálogo abierto, el panel va con él: afuera no se podría tocar
    const host = found.at.closest('dialog') ?? root;
    if (panel.parentElement !== host) host.append(panel);
    panel.hidden = false;
    if (panel.showPopover) {
      try { if (!panel.matches(':popover-open')) panel.showPopover(); } catch { panel.showPopover(); }
    }
    place(found, at);
    active.toggleAttribute('data-explained', true);
    if (!touch && active.matches(':focus')) {
      described = active.getAttribute('aria-describedby');
      active.setAttribute('aria-describedby', described ? described + ' mc-explain' : 'mc-explain');
    }
  }
  const tell = () => say([title.textContent + ':', text.textContent, situated.hidden ? '' : copy.here + ': ' + here.textContent].join(' ').trim());
  /** En escritorio ancla en la zona de la Terminal para no tapar pestañas ni Play del Visor; en el teléfono va a lo ancho. */
  function place(found, at) {
    const box = found.surface && at ? { left: at.x + 14, top: at.y, bottom: at.y + 18 } : found.at.getClientRects()[0] ?? found.at.getBoundingClientRect();
    panel.style.cssText = '';
    if (phone.matches) {
      delete panel.dataset.dock;
      panel.dataset.side = 'bottom';
      if (box.bottom > panel.getBoundingClientRect().top - 8) panel.dataset.side = 'top';
      // arriba, deja a la vista la línea que apaga (con el teléfono acostado esa línea va abajo)
      const off = root.querySelector('.mc-explain-on').getBoundingClientRect();
      if (panel.dataset.side === 'top' && off.height && off.bottom < innerHeight / 2) panel.style.top = off.bottom + 6 + 'px';
      return;
    }
    delete panel.dataset.side;
    const { width, height } = panel.getBoundingClientRect();
    const inDialog = !!found.at.closest('dialog');
    const reader = !inDialog && !root.classList.contains('scene-expanded') ? root.querySelector('#sp-reader') : null;
    const rr = reader?.getBoundingClientRect();
    if (rr && rr.width > 220 && rr.height > 120) {
      panel.dataset.dock = 'terminal';
      const bar = reader.querySelector('.sp-term-bar')?.getBoundingClientRect();
      const minLeft = Math.max(8, rr.left + 8);
      const maxLeft = Math.max(minLeft, Math.min(innerWidth - width - 8, rr.right - width - 8));
      const minTop = Math.max(8, bar ? bar.bottom + 6 : rr.top + 8);
      const maxTop = Math.max(minTop, Math.min(innerHeight - height - 8, rr.bottom - height - 8));
      if (found.word || reader.contains(found.at)) {
        const below = box.bottom + 8, above = box.top - height - 8;
        const top = below <= maxTop ? Math.max(minTop, below) : above >= minTop ? Math.min(maxTop, above) : maxTop;
        panel.style.left = Math.max(minLeft, Math.min(maxLeft, box.left)) + 'px';
        panel.style.top = top + 'px';
      } else {
        panel.style.left = maxLeft + 'px';
        panel.style.top = maxTop + 'px';
      }
      return;
    }
    delete panel.dataset.dock;
    const visorBar = root.querySelector('.mc-visor-bar')?.getBoundingClientRect();
    const minTop = !inDialog && visorBar && visorBar.height ? visorBar.bottom + 8 : 8;
    const below = Math.max(minTop, box.bottom + 8);
    panel.style.left = Math.max(8, Math.min(innerWidth - width - 8, box.left)) + 'px';
    panel.style.top = (below + height > innerHeight - 8 && box.top - height - 8 >= minTop ? box.top - height - 8 : Math.min(below, innerHeight - height - 8)) + 'px';
  }
  function hide() {
    clearTimeout(leaving);
    if (panel.hidePopover) {
      try { if (panel.matches(':popover-open')) panel.hidePopover(); } catch { /* navegador sin :popover-open */ }
    }
    panel.hidden = true;
    delete panel.dataset.dock;
    if (!active) return;
    active.removeAttribute('data-explained');
    if (active.getAttribute('aria-describedby')?.endsWith('mc-explain'))
      described ? active.setAttribute('aria-describedby', described) : active.removeAttribute('aria-describedby');
    active = described = null;
  }
  /** Al salir se espera un momento, para poder llegar al panel con el puntero. */
  function leave() {
    clearTimeout(leaving);
    leaving = setTimeout(hide, 220);
  }

  const doc = (type, act) => document.addEventListener(type, e => { if (on) act(e); }, true);
  doc('pointerdown', e => {
    touch = e.pointerType === 'touch';
    if (!touch && active && !panel.contains(e.target)) hide();
  });
  doc('pointerover', e => {
    if (e.pointerType === 'touch') return;
    touch = false;
    if (panel.contains(e.target)) return clearTimeout(leaving);
    show(explained(e.target), { x: e.clientX, y: e.clientY });
  });
  doc('focusin', e => { if (!touch && e.target.matches(':focus-visible') && !panel.contains(e.target)) show(explained(e.target)); });
  doc('focusout', e => { if (!touch && !panel.contains(e.relatedTarget)) leave(); });
  doc('keydown', e => {
    if (e.key === 'Escape' && active) {
      e.preventDefault();
      e.stopImmediatePropagation();
      hide();
    } else if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.ex-word')) {
      e.preventDefault();
      show(explained(e.target));
    }
  });
  doc('click', e => {
    if (panel.contains(e.target)) return;
    const word = e.target.closest?.('.ex-word');
    if (!touch) {
      // un lector de pantalla activa la palabra sin pasar por ella
      if (word) { show(explained(word)); tell(); }
      return;
    }
    if (e.target.closest?.('[data-explain]') || !word && e.target.closest?.(PIECES)) return hide();
    const found = explained(e.target);
    if (!found) return hide();
    const key = !found.word && found.at.closest(KEYS);
    // el segundo toque sobre lo mismo lo usa
    if (key && active === found.at) return hide();
    if (key) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
    show(found, { x: e.clientX, y: e.clientY });
    if (active) tell();
  });
  // al desplazar la lectura, el panel sigue a lo que explica mientras el puntero o el foco estén ahí
  addEventListener('scroll', e => {
    if (!on || !active || phone.matches || panel.contains(e.target)) return;
    active.matches(':hover, :focus-visible') && !shown[0].surface ? place(...shown) : hide();
  }, true);
  addEventListener('resize', hide);
  close.onclick = hide;
  more.onclick = hide;

  // Las palabras: la primera vez que sale cada una en cada parte de la lectura
  function mark() {
    const seen = new Map(), used = node => {
      const part = node.parentElement.closest(PART);
      if (!seen.has(part)) seen.set(part, new Set([...part?.querySelectorAll('.ex-word') ?? []].filter(w => w.parentElement.closest(PART) === part).map(w => +w.dataset.term)));
      return seen.get(part);
    };
    for (const host of root.querySelectorAll(READING)) {
      if (host.matches('.sp-reading-scroll') && host.closest('.sp-reading').dataset.file?.endsWith('#glosario')) continue;
      const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT, node => node.data.trim() && !node.parentElement.closest(PLAIN) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT);
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      for (const node of nodes) {
        const data = node.data, taken = used(node), bits = [];
        let from = 0;
        for (const m of data.matchAll(finder)) {
          const form = forms.get(m[0].toLowerCase());
          if (!form || form.exact && form.exact !== m[0] || taken.has(form.i)) continue;
          // lo que va entre comillas lo dijo otra voz
          const before = data.slice(0, m.index);
          if (before.lastIndexOf('«') > before.lastIndexOf('»')) continue;
          taken.add(form.i);
          const word = el('span', 'ex-word', m[0]);
          word.dataset.term = form.i;
          word.setAttribute('role', 'button');
          word.tabIndex = 0;
          bits.push(data.slice(from, m.index), word);
          from = m.index + m[0].length;
        }
        if (bits.length) node.replaceWith(...bits, data.slice(from));
      }
    }
    watch.takeRecords();
  }
  function unmark() {
    for (const word of root.querySelectorAll('.ex-word')) {
      const host = word.parentNode;
      word.replaceWith(word.textContent);
      host.normalize();
    }
  }
  let due = 0;
  const watch = new MutationObserver(() => {
    if (active && !active.isConnected) hide();
    due ||= requestAnimationFrame(() => { due = 0; if (on) mark(); });
  });

  return {
    set(next, from) {
      if (on === next) return;
      on = next;
      hide();
      told.clear();
      if (!on) { watch.disconnect(); unmark(); return; }
      for (const host of root.querySelectorAll(READING)) watch.observe(host, { childList: true, characterData: true, subtree: true });
      mark();
      const finger = matchMedia('(hover: none)').matches, how = finger ? copy.touch : copy.hover;
      say(how);
      // lo primero que explica es a sí mismo, si el puntero sigue ahí; en el teléfono lo dice su línea
      if (from && !phone.matches && (finger || from.matches(':hover, :focus-visible'))) show({ at: from, term: copy.name, text: how });
    },
  };
}
