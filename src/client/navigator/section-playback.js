import { versionId } from '../../domain/console-address.mjs';

let active, playing, loading;

export function versionTrack(node, stage = 0) {
  const version = versionId(node);
  if (!version) return;
  return document.querySelector(`.xp-worlds [data-world-link][data-node-id="${CSS.escape(version)}"]`)
    ?.closest('.xp-version-tracks').querySelectorAll('[data-track-id]')[stage]?.dataset.trackId;
}

export function sectionPlayback(button, id) {
  const source = id && document.querySelector(`#experience-embeds [data-id="${CSS.escape(id)}"]`);
  button.hidden = !source;
  if (!source) { delete button.dataset.sectionAudio; return; }
  button.dataset.sectionAudio = id;
  const on = active === id && !!playing;
  const wait = active === id && !on && !!loading;
  button.setAttribute('aria-pressed', String(on));
  button.toggleAttribute('data-wait', wait);
  // Con rótulo a la vista, el nombre accesible empieza por lo que se lee
  const label = button.querySelector('span'), verb = on ? 'Pausar' : wait ? 'Cancelar carga' : label ? 'Oír su señal' : 'Reproducir';
  if (label) label.textContent = verb;
  button.setAttribute('aria-label', verb + (label && !on && !wait ? ': «' : ' «') + source.dataset.title + '»');
  button.querySelector('use').setAttribute('href', on ? '#i-pause' : '#i-play');
}

export function playbackState(id, on, isLoading = false) {
  if (id === active && on === playing && isLoading === loading) return;
  active = id;
  playing = on;
  loading = isLoading;
  for (const button of document.querySelectorAll('button[data-section-audio]'))
    sectionPlayback(button, button.dataset.sectionAudio);
}
