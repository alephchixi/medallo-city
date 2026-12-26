import { el } from './mode-dom.js';
import { readerRecord } from '../../domain/reader-record';
import { once } from './net.js';

// La Terminal y la expansión comparten la misma descarga y el mismo archivo por ancla.
export const terminalGroup = key => once('/data/navigator-terminal/' + encodeURIComponent(key) + '.json',
  data => new Map(data.entries.map(e => [e.anchor, e])));

/* La ficha. Cada enlace lleva el nombre de lo que abre; las citas de una afirmación se consultan sin dejar la
 * lectura. `expanded` es la misma ficha en el diálogo de un documento, con sus enlaces en otra pestaña. */
export function terminalBody(host, entry, expanded = false) {
  const record = readerRecord(entry), box = [];
  function link(line, text, cite) {
    const a = el('a', text);
    a.href = expanded ? line.href : line.consoleHref ?? line.href;
    if (expanded || /^https?:/.test(line.href)) { a.target = '_blank'; a.rel = 'noopener'; }
    else if (cite && line.href.startsWith('/terminal/fuentes/#')) a.dataset.doc = line.href;
    return a;
  }
  const small = text => el('small', text);
  const told = (...parts) => parts.filter(Boolean).join(' · ');
  function claim(l) {
    const div = el('div', undefined, 'fi-claim'), p = el('p', l.text), said = el('p', undefined, 'fi-cite');
    if (l.mark) p.prepend(small(l.mark), ' ');
    l.cites.forEach((c, i) => said.append(i ? '; ' : '', c.href ? link(c, c.text, true) : c.text, c.after ? ', ' + c.after : ''));
    div.append(p, ...(l.cites.length ? [said] : []));
    return [div];
  }
  function tie(l) {
    const div = el('div', undefined, 'fi-tie'), p = el('p');
    p.append(link(l, l.text), ...(l.mark ? [' ', small(l.mark)] : []), ...(l.after ? [' ', el('span', l.after)] : []));
    div.append(p, ...(l.note ? [el('p', l.note)] : []));
    return [div];
  }
  function line(l) {
    const p = el('p');
    if (l.figure) {
      const details = el('details', undefined, 'vm-figure');
      const image = link(l, 'Abrir Figura 1 ↗');
      image.target = '_blank';
      image.rel = 'noopener';
      p.append(l.text, ' ', image);
      details.append(el('summary', 'Seguir la figura paso a paso'));
      for (const items of l.figure.slice(0, 2)) {
        const list = el('ol');
        for (const text of items) list.append(el('li', text));
        details.append(list);
      }
      details.append(el('p', '↶ ' + l.figure[2][0]));
      return [p, details];
    }
    if (l.inline) {
      for (const part of l.inline) p.append(part.href ? link(part, part.text) : part.italic ? el('em', part.text) : part.text);
      return [p];
    }
    if (l.mark) p.append(small(l.mark), ' ');
    p.append(l.href ? link(l, l.text) : l.text, told(l.after, l.note) && ' · ' + told(l.after, l.note));
    return [p];
  }
  if (expanded) for (const text of [entry.subtitle, record.object, entry.body]) if (text) box.push(el('p', text));
  if (record.place.length) {
    const div = el('div', undefined, 'fi-place');
    div.append(...record.place.flatMap(line));
    box.push(div);
  }
  if (entry.note) {
    const details = el('details', undefined, 'consola-registro');
    details.open = document.documentElement.dataset.modo === 'consola';
    details.append(el('summary', 'Registro'), el('p', entry.note));
    box.push(details);
  }
  const index = el('nav', undefined, 'fi-index');
  index.setAttribute('aria-label', 'Partes de la ficha');
  // Donde las partes son muchas y van en grupos, como las palabras del glosario, el índice lleva a cada grupo
  const heading = (title, text, count) => {
    const h = el('h3', text), jump = el('button', title);
    h.tabIndex = -1;
    jump.type = 'button';
    if (count) jump.append(' ', small(count));
    jump.onclick = () => { h.focus({ preventScroll: true }); h.scrollIntoView({ block: 'start' }); };
    index.append(jump);
    return h;
  };
  let group;
  for (const section of record.sections) {
    const part = el('section');
    part.dataset.part = section.id;
    const name = section.title + (section.count ? ' (' + section.count + ')' : '');
    if (section.group && section.group !== group) part.append(heading(section.group, group = section.group));
    if (section.group) part.append(el('h4', name));
    else if (section.title) part.append(heading(section.title, name, section.count));
    if (section.note) part.append(el('p', section.note, 'fi-note'));
    for (const { title, lines } of section.parts) {
      if (title && section.parts.length > 1) part.append(el('h4', title));
      part.append(...lines.flatMap(l => l.cites ? claim(l) : section.id === 'conexiones' ? tie(l) : line(l)));
    }
    box.push(part);
  }
  if (index.childElementCount > 2) box.splice(box.findIndex(x => x.dataset?.part), 0, index);
  if (record.links.length) {
    const nav = el('nav', undefined, 'fi-links');
    nav.setAttribute('aria-label', 'La misma pieza en el Visor');
    nav.append(...record.links.map(l => link(l, l.label[0].toUpperCase() + l.label.slice(1))));
    box.push(nav);
  }
  host.replaceChildren(...box);
}
