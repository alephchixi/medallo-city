import { phrase, fold } from '../../domain/concordance.mjs';
import { button, el } from './mode-dom.js';
import { once } from './net.js';
import { readSession } from './reader-clock.js';
import { entryText, ready, availableTexts } from './codex.js';

export async function concordance(argument, sources, current, messages) {
  const filters = {};
  const args = argument.replace(/(?:^|\s)(campo|edicion|voz)=(?:"([^"]+)"|(\S+))/g, (_, key, quoted, word) => {
    filters[key] = fold(quoted ?? word);
    return ' ';
  }).trim().split(/\s+/);
  const query = args.filter(t => !t.startsWith('--')).join(' ');
  const { head, matches } = phrase(query, { accents: !args.includes('--sin-acentos'), variants: args.includes('--variantes') });
  if (!head.length) return [messages.concordanceUsage];
  const [corpus, view] = await Promise.all([once('/data/concordancia.json'), readSession(), ready.then(availableTexts)]);
  if (!current() || !view) return [];
  const { state, rules } = view;
  const result = [];
  for (const row of corpus.passages) {
    if (!state.granted.includes(row.fragment) ||
        filters.campo && !fold(row.field).includes(filters.campo) ||
        filters.edicion && !fold(row.edition + ' ' + row.release).includes(filters.edicion) ||
        filters.voz && !fold(row.voice + ' ' + row.artist + ' ' + row.author).includes(filters.voz)) continue;
    const hit = matches(row.text, row.fixed).next().value;
    const fragment = rules.fragments.find(f => f.id === row.fragment);
    if (!hit || !fragment) continue;
    const record = el('div', undefined, 'vm-hit');
    const linked = /^https?:/.test(row.source);
    const cite = el(linked ? 'a' : 'p', row.release + ' · ' + row.locator);
    if (linked) {
      cite.href = row.source;
      cite.target = '_blank';
      cite.rel = 'noopener';
    }
    record.append(hitButton(row.title + ' · ' + row.artist, { ...fragment, voice: row.voice }), el('p', row.field + ' · «' + hit.match + '» · ' + hit.context),
    el('p', row.author + ' · ' + row.attribution), cite);
    result.push(record);
  }
  const passages = result.length;
  if ((!filters.campo || filters.campo === 'fuente') && !filters.edicion && !filters.voz) {
    for (const entry of sources) {
      const title = entryText(entry)?.t;
      if (title && !matches(title).next().done) {
        result.push(hitButton(title, { file: entry.href }, 'mc-key vm-hit'));
      }
    }
  }
  if (!result.length) return [messages.concordanceEmpty];
  const panel = el('div', undefined, 'vm-results');
  const count = el('p'), items = el('div');
  const prev = button('Anteriores', () => show(offset - 24), 'mc-key');
  const next = button('Siguientes', () => show(offset + 24), 'mc-key');
  let offset = 0;
  function show(start) {
    offset = start;
    const slice = result.slice(start, start + 24);
    count.textContent = (start + 1) + '–' + (start + slice.length) + ' de ' + result.length + ' · pasajes ' + passages + ' · fuentes ' + (result.length - passages);
    items.replaceChildren(...slice);
    prev.disabled = !start;
    next.disabled = start + slice.length === result.length;
    if (panel.isConnected) { count.tabIndex = -1; count.focus(); }
  }
  panel.append(count);
  if (result.length > 24) panel.append(prev, next);
  panel.append(items);
  show(0);
  return [panel];
}

function hitButton(label, detail, style = 'mc-key') {
  return button(label, ({ currentTarget }) => document.dispatchEvent(new CustomEvent('mcs-reader-select', {
    detail: { ...detail, opener: currentTarget },
  })), style);
}
