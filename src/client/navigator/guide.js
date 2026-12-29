// «Sigue», al final de cada lectura, en Inicio y como comando de la Terminal. La regla está en
// domain/next-step.mjs; aquí se junta lo que este navegador ya sabe, se dice el paso y se da. Lo leído se guarda
// en local.
import { nextSteps } from '../../domain/next-step.mjs';
import { worldKey } from '../../domain/console-address.mjs';
import { readSession } from './reader-clock.js';
import { signals, keyOf, songName } from './opens-with.js';
import { foreground } from './foreground';
import * as codex from './codex.js';
import { kept } from './saved-state.js';

const STORE = 'mcs-leido', REST = 4000;
const $ = id => document.getElementById(id);
const fire = (name, detail) => document.dispatchEvent(new CustomEvent(name, { detail }));
/** Se escribe solo si cambia: escribir lo mismo también avisa a quien observa. */
const hide = (e, off) => { if (e.hidden !== off) e.hidden = off; };
const fill = (line, values) => line.replace(/\{(\d)\}/g, (_, i) => values[i] ?? '');

function install() {
  const box = $('sp-next'), [line] = box.querySelectorAll('p'), go = box.querySelector('[data-next-do]'), other = box.querySelector('[data-next-other]');
  const icon = go.querySelector('use'), label = go.querySelector('span');
  const copy = JSON.parse(box.dataset.copy);
  const reader = document.querySelector('.sp-reading'), article = $('sp-article'), scroll = document.querySelector('.sp-reading-scroll');
  const versionNodes = Object.fromEntries([...document.querySelectorAll('#experience-dec-worlds [data-node]')].map(row => [row.dataset.version, row.dataset.node]));
  let view = null, turn = 0, step = null, saved = {};
  // la lectura completa no se guarda, y lo leído en ella tampoco
  if (!codex.isAll()) saved = kept(STORE);
  const [read, seen] = ['read', 'seen'].map(key => new Set(Array.isArray(saved[key]) ? saved[key] : []));
  function keep() {
    if (codex.isAll()) return;
    try { localStorage.setItem(STORE, JSON.stringify({ read: [...read], seen: [...seen] })); } catch { /* sin memoria */ }
  }

  const row = id => signals().find(x => (x.dataset.trackId ?? x.dataset.readerVideo) === id);
  const pad = version => view.rules.versions[version], named = version => codex.isAll() || view.rules.fragments.some(f => f.version === version && view.state.granted.includes(f.id)) ? view.rules.versionNames[version] : pad(version);
  const shown = () => [...article.querySelectorAll('.vm-page[data-fragment]:not([hidden])')].map(p => p.dataset.fragment);
  /** Lo que se lee: la pieza, y la versión a la que pertenece. */
  function here() {
    const anchor = reader.dataset.file?.split('#')[1] ?? '';
    const piece = anchor.startsWith('n-') ? anchor.slice(2) : reader.dataset.file || reader.hasAttribute('data-home') ? null : reader.dataset.nodeId ?? null;
    // lo que abre cualquier versión, como la placa y sus reglas, no es de ninguna
    const shared = piece && codex.rulesOf(piece)[0]?.[0].length > 1, home = piece && !shared && codex.homeOf(piece)?.split(':')[0];
    const own = home ? worldKey(home) : home;
    return { piece, version: view.rules.targets?.[piece] ?? (view.rules.versions[own] ? own : null), shown: shown() };
  }
  /** Las piezas abiertas y sin leer: primero las unidas a la que se lee y después las de su misma versión. */
  function pieces({ piece, version }) {
    if (!piece || view.rules.targets?.[piece] || codex.nodeState(piece) !== 2) return [];
    const ties = new Set(codex.tiesOf(piece));
    return [...new Set([...ties, ...version ? codex.piecesOf(version) : []])]
      .filter(id => id !== piece && !read.has(id) && !view.rules.targets?.[id] && codex.nodeText(id)).map(id => ({ id, tied: ties.has(id) }));
  }
  function steps() {
    const place = here();
    return nextSteps({
      fragments: view.rules.fragments, granted: view.state.granted, latest: view.state.grants.at(-1)?.id, read, seen, here: place, pieces: pieces(place),
      voices: signals().map(x => x.dataset.trackId ?? x.dataset.readerVideo).filter(id => !view.rules.fragments.some(f => f.version && f.source === id) && !codex.hasKey(keyOf(row(id)))),
    });
  }
  /** La frase, el botón y lo que hace. */
  function tell(s) {
    const song = ['first', 'signal', 'next', 'voice'].includes(s.do) ? row(s.id) : null, name = song ? songName(song) : '';
    const play = () => foreground.playHere(song);
    if (song?.hasAttribute('data-playing')) return { text: fill(copy.stay, [name]) };
    const said = (values, act, glyph) => ({ text: fill(copy[s.do][0], values), label: fill(copy[s.do][1], values), act, glyph });
    const select = (kind, id) => { fire('mcs-reader-select', { target: { kind, id } }); article.focus({ preventScroll: true }); };
    if (s.do === 'piece') {
      const title = codex.title(s.id);
      return { text: fill(copy[s.tied ? 'tied' : 'mate'], [title]), label: fill(copy.open, [title]), glyph: 'book', act: () => select('node', s.id) };
    }
    if (s.do === 'read') return said([copy.parts[s.stage], named(s.version)], () => fire('mcs-read-opened', s.id), 'book');
    if (s.do === 'see') return said([named(s.version)], () => { seen.add(s.version); keep(); fire('mcs-isolate', { group: versionNodes[s.version] }); }, 'eye');
    if (s.do === 'route') {
      const ends = s.ends.map(v => versionNodes[v]);
      return said(s.ends.map(named), () => command('ruta ' + ends.join(' ')), 'link');
    }
    if (s.do === 'method') return said([], () => fire('mcs-method'), 'book');
    if (s.do === 'search') return said([], () => { fire('mcs-terminal-focus', {}); $('sp-terminal-input').focus(); }, 'list');
    return song ? said([name, named(s.version), copy.parts[s.stage]], play, 'play') : null;
  }
  function command(text) {
    const input = $('sp-terminal-input');
    fire('mcs-terminal-focus', {});
    input.value = text;
    input.form.requestSubmit();
  }
  const proposals = () => view ? steps().map(tell).filter(Boolean) : [];

  function paint() {
    const list = proposals(), home = reader.hasAttribute('data-home') && !reader.dataset.file;
    // en cifra, la ficha ya dice qué señal la abre
    hide(box, !list.length || !home && !reader.dataset.file && reader.dataset.decoded !== '2' || reader.hasAttribute('data-parts'));
    const place = home ? $('sp-home') : article.parentElement;
    if (box.parentElement !== place) home ? place.prepend(box) : article.after(box);
    if (!list.length) return;
    step = list[turn % list.length];
    if (line.textContent !== step.text) line.textContent = step.text;
    hide(go, !step.act);
    if (step.act) {
      icon.setAttribute('href', '#i-' + step.glyph);
      if (label.textContent !== step.label) label.textContent = step.label;
    }
    hide(other, list.length < 2);
  }
  go.onclick = () => { const act = step?.act; turn = 0; act?.(); paint(); };
  other.onclick = () => { turn++; paint(); };

  // Leído es lo que se quedó quieto a la vista unos segundos
  let rest = 0;
  function settle() {
    clearTimeout(rest);
    rest = setTimeout(() => {
      if (!view || document.hidden || !(scroll.checkVisibility?.() ?? scroll.offsetParent !== null)) return;
      const pane = scroll.getBoundingClientRect(), before = read.size;
      for (const page of article.querySelectorAll('.vm-page[data-fragment]:not([hidden])')) {
        const r = page.getBoundingClientRect();
        if (Math.min(r.bottom, pane.bottom) - Math.max(r.top, pane.top) > 60) read.add(page.dataset.fragment);
      }
      const { piece } = here();
      if (piece && codex.nodeState(piece) === 2) read.add(piece);
      if (read.size !== before) { keep(); paint(); }
    }, REST);
  }
  scroll.addEventListener('scroll', settle, { passive: true });
  const moved = () => { turn = 0; paint(); settle(); };
  new MutationObserver(moved).observe(reader, { attributes: true, attributeFilter: ['data-reading', 'data-file', 'data-decoded', 'data-home', 'data-parts'] });
  // en Inicio «Sigue» está dentro de lo que se observa: lo que ella misma cambia no la vuelve a llamar
  new MutationObserver(records => { if (records.some(r => !box.contains(r.target))) { paint(); settle(); } }).observe(article, { subtree: true, attributes: true, attributeFilter: ['data-fragment', 'hidden'] });
  document.addEventListener('mcs-version-progress', ({ detail }) => { view = detail; paint(); });
  document.addEventListener('mcs-lector-avance', ({ detail }) => {
    const changed = view?.state.granted.length !== detail.state.granted.length;
    view = detail;
    if (changed) moved();
  });
  document.addEventListener('mcs-lector', ({ detail }) => {
    if (detail.kind !== 'reinicio') return;
    read.clear();
    seen.clear();
    turn = 0;
    try { localStorage.removeItem(STORE); } catch { /* sin memoria */ }
  });
  document.addEventListener('mcs-signal-state', paint);
  document.addEventListener('mcs-isolated', ({ detail }) => {
    const version = Object.keys(versionNodes).find(v => versionNodes[v] === detail?.group);
    if (version && !seen.has(version)) { seen.add(version); keep(); }
  });
  codex.on(paint);
  const ready = readSession().then(r => { view ??= r; moved(); });
  return { ready, proposals };
}

let guide;
/** La guía de la página: se monta una vez. */
export const installGuide = () => (guide ??= install());
