import { once } from './net.js';
import { button, el } from './mode-dom.js';
import { sectionPlayback } from './section-playback.js';

// El cruce y el artículo comparten la descarga del pliego concedido.
export const folio = id => once('/data/lector/' + encodeURIComponent(id) + '/', html => {
  const template = el('template');
  template.innerHTML = html;
  const page = template.content.querySelector('[data-folio]');
  if (page?.dataset.folio !== id) throw Error(id);
  return page;
}, r => r.text());
// Solo las acciones explícitas del Decodificador y la concordancia mueven el foco.
export function focusPassage(host, voice) {
  host.focus();
  if (voice) host.dataset.voice = voice;
  openVoice(host);
}

function openVoice(host) {
  const voice = host.dataset.voice;
  if (!voice || !host.querySelector('.vm-folio')) return;
  delete host.dataset.voice;
  const entry = host.querySelector('details[data-voice-reading="' + voice + '"]');
  if (entry && document.activeElement === host) {
    entry.open = true;
    entry.querySelector('summary').focus();
  }
}

const mounted = new Map();
export function forgetFolios() { mounted.clear(); }

export function placeFolio(host, id, context) {
  if (host.dataset.fragment === id) return;
  if (host.querySelector('#xp-external-controls')) document.dispatchEvent(new Event('mcs-undock'));
  host.hidden = !id;
  host.replaceChildren();
  context?.replaceChildren();
  delete host.dataset.voice;
  if (!id) { delete host.dataset.fragment; return; }
  host.dataset.fragment = id;
  function mount({copy, record}) {
    if (record && context) context.append(record);
    host.replaceChildren(copy);
    for (const control of copy.querySelectorAll('[data-section-audio]')) sectionPlayback(control, control.dataset.sectionAudio);
    if (location.hash.slice(1) === id) copy.scrollIntoView({block:"nearest"});
    openVoice(host);
  }
  if (mounted.has(id)) { mount(mounted.get(id)); return; }
  host.textContent = 'Cargando lectura…';
  folio(id).then(page => {
    if (host.dataset.fragment !== id) return;
    const copy = page.cloneNode(true);
    const record = copy.querySelector('.vm-contextual');
    mounted.set(id, {copy, record});
    mount(mounted.get(id));
  }).catch(() => {
    if (host.dataset.fragment !== id) return;
    host.replaceChildren(el('p', 'No se pudo cargar este pasaje.'), button('Reintentar lectura', () => {
      const voice = host.dataset.voice;
      delete host.dataset.fragment;
      placeFolio(host, id, context);
      focusPassage(host, voice);
    }, 'mc-key'));
  });
}
