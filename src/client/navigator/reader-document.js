import { once } from './net.js';
import { terminalBody, terminalGroup } from './terminal-document.js';
import { button, el } from './mode-dom.js';

// Un documento y sus fuentes se leen sin desmontar el Lector ni cambiar de transporte.
export function readerDocument(reader) {
  const dialog = document.getElementById('vm-document');
  const heading = dialog.querySelector('h2'), body = dialog.querySelector('.vm-document-body');
  const address = dialog.querySelector('.vm-address');
  const sheet = dialog.querySelector('.vm-sheet');
  let origin, pending = 0;
  dialog.onclose = () => {
    if (dialog.open) return;
    pending++;
    body.replaceChildren();
    const target = origin?.isConnected && !origin.closest('[hidden]') ? origin : reader.querySelector('#sp-article');
    target?.focus({ preventScroll: true });
  };
  async function show(url) {
    const token = ++pending;
    heading.textContent = 'Cargando el documento…';
    address.href = url;
    body.replaceChildren();
    sheet.scrollTop = 0;
    heading.focus({ preventScroll: true });
    try {
      const target = new URL(url, location.origin);
      if (target.pathname.startsWith('/data/lecturas/relaciones/')) {
        const html = await once(url, undefined, r => r.text());
        if (token !== pending || !dialog.open) return;
        const parsed = new DOMParser().parseFromString(html, 'text/html');
        const reading = parsed.querySelector('[data-connection-reading]');
        if (!reading || reading.dataset.connectionReading !== target.pathname.split('/')[4]) throw Error();
        heading.textContent = parsed.querySelector('h1').textContent;
        body.append(parsed.querySelector('main > p'), reading);
        return;
      }
      const group = await terminalGroup(target.pathname.split('/')[2]);
      if (token !== pending || !dialog.open) return;
      const entry = group.get(target.hash.slice(1));
      if (!entry) throw Error();
      heading.textContent = entry.title;
      terminalBody(body, entry, true);
    } catch {
      if (token !== pending || !dialog.open) return;
      heading.textContent = 'Documento sin cargar';
      body.append(el('p', 'Puedes abrir su dirección canónica o volver a pedir este archivo.'), button('Reintentar', () => show(url), 'mc-key'));
    }
  }
  const plain = e => !e.defaultPrevented && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
  reader.addEventListener('click', e => {
    const a = e.target.closest('a[data-doc]');
    if (!plain(e) || !a) return;
    e.preventDefault();
    origin = a;
    dialog.showModal();
    show(a.dataset.doc);
  });
  return () => { if (dialog.open) dialog.close(); };
}
