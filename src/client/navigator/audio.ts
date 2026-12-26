import { foreground } from './foreground';
import { openingNode } from '../../domain/console-entry.mjs';
import { versionId } from '../../domain/console-address.mjs';
import { versionTrack } from './section-playback.js';
import { volumeSlider } from '../console';
// @ts-ignore módulo JS compartido con la máquina
import * as codex from './codex.js';
import { CLIP_SHARE } from '../../domain/listening-thresholds';

/* Qué señal queda a la mano y cuándo la sigue la cámara. El sonido lo pone `embeds.js`. Tocar una pieza no cambia
 * lo que suena. Si hay una señal en el reproductor, sigue; si no, la de esa pieza queda lista y «Reproducir» la
 * empieza. Los bucles del sitio ya no suenan por su cuenta: son el corte de una señal cuyo archivo no llega, y se
 * descargan solo entonces. */
type Media = { follow(id: string | undefined, weight: number, explicit: boolean): void };

export function navigatorAudio(root: HTMLElement, media: Media) {
  const $ = <T extends HTMLElement>(id: string) => root.querySelector<T>('#' + id)!;
  const links = [...root.querySelectorAll<HTMLAnchorElement>('[data-world-link]')];
  const rows = [...root.querySelectorAll<HTMLElement>('.xp-worlds [data-reader-video]')];
  const sources = new Map([...root.querySelectorAll<HTMLElement>('#experience-embeds > li')].map(row => [row.dataset.id!, row.dataset]));
  const codeRow = root.querySelector<HTMLElement>('[data-code-link]')!;
  const button = $<HTMLButtonElement>('experience-sound'), cover = $<HTMLImageElement>('experience-cover');
  const info = $('experience-info'), now = $('experience-now'), nowText = $('experience-now-text');
  const edition = $<HTMLAnchorElement>('experience-edition'), original = $<HTMLAnchorElement>('mc-credit-original');
  const fields = (['title', 'artist', 'release', 'year'] as const).map((key, i) => [key, $('experience-' + ['song', 'artist', 'release', 'year'][i])] as const);
  const put = (el: HTMLElement, value: string) => { if (el.textContent !== value) el.textContent = value; };

  let enabled = true;
  try { enabled = sessionStorage.getItem('mcs-silencio') !== '1'; } catch { /* una preferencia, no un requisito */ }
  const query = new URLSearchParams(location.search), requested = links.findIndex((l) => query.has('node') ? l.dataset.nodeId === versionId(query.get('node')) : l.dataset.worldLink === (query.get('mundo') === 'medallo-city' ? 'medellinnovation' : query.get('mundo')));
  let opening = !!openingNode(query);
  let primary = opening ? 0 : requested >= 0 ? requested : links.length - 1;
  let weights = links.map(() => 1 / links.length);
  let ready = links[primary].dataset.readerVideo!, activeTrack = ready, announced = '';
  let interacted = false, external = false, externalKey: string | undefined;
  let nextVersion = -1, holdChosen = 0, settle: ReturnType<typeof setTimeout>;
  let solo = false;

  // La presencia de cada versión en la vista es un adorno de su fila, dibujado igual en todos los navegadores
  const mix = links.map((link) => { const bar = document.createElement('i'); bar.className = 'xp-mix'; bar.setAttribute('aria-hidden', 'true'); link.append(bar); return -1; });

  function reflect() {
    root.dataset.audioScene = externalKey === 'codigo' || solo ? 'code' : rows.some(row => row.matches('[data-voice]') && row.dataset.key === externalKey) ? 'voice' : Math.max(...weights) - Math.min(...weights) < .025 ? 'overview' : 'focus';
    mix.forEach((was, i) => { if (was !== weights[i]) { mix[i] = weights[i]; links[i].style.setProperty('--mix', String(weights[i])); } });
    if (external) return;
    const d = sources.get(ready);
    if (!d) return;
    for (const [key, el] of fields) put(el, d[key] ?? '—');
    info.dataset.state = now.dataset.state = enabled ? 'wait' : 'off';
    put(nowText, d.title + ' · ' + d.artist);
    if (d.cover && cover.getAttribute('src') !== d.cover) cover.src = d.cover;
    cover.hidden = !d.cover;
    cover.alt = 'Imagen de referencia de «' + d.title + '»';
    edition.hidden = !d.edition;
    if (d.edition) { edition.href = d.edition; put(edition, d.editionLabel ?? 'Edición en Bandcamp'); }
    original.hidden = !d.page;
    if (d.page) original.href = d.page;
    button.hidden = false;
    button.setAttribute('aria-pressed', 'false');
    button.removeAttribute('data-wait');
    button.setAttribute('aria-label', 'Reproducir la señal');
    if (ready !== announced) { announced = ready; document.dispatchEvent(new CustomEvent('mcs-track', { detail: { key: ready } })); }
  }
  /** Deja una señal a la mano. Con otra en el reproductor no pasa nada: sigue la que está. */
  function prepare(id?: string) {
    if (external || !id || !sources.has(id)) return;
    ready = id;
    reflect();
  }

  // ── Lo ya oído de cada fila
  function paintHeard() {
    for (const row of rows) {
      const key = row.dataset.listeningKey ?? row.dataset.key!, mark = codex.heardMark(key), clip = row.matches('[data-voice]');
      if (row.dataset.listeningKey && mark === '0') continue;
      row.dataset.heard = mark;
      if (mark === '1') row.style.setProperty('--heard', '100%');
      else if (!row.dataset.listeningKey) row.style.setProperty('--heard', Math.min(100, codex.listened(key) / (clip ? 20 * CLIP_SHARE : 50) * 100).toFixed(1) + '%');
    }
  }

  function step(dir: number) {
    const from = rows.findIndex(row => row.dataset.readerVideo === activeTrack);
    foreground.playHere(rows[(from + dir + rows.length) % rows.length]);
  }
  document.addEventListener('mcs-track', e => {
    const { key, external: chosen } = (e as CustomEvent).detail;
    if (external && !chosen) return;
    activeTrack = key;
    // al detener, la señal que sonaba queda a la mano para retomarla
    if (!chosen && key !== ready && sources.has(key)) { ready = announced = key; reflect(); }
  });
  $('mc-prev')?.addEventListener('click', () => step(-1));
  $('mc-next')?.addEventListener('click', () => step(1));

  function setEnabled(on: boolean) {
    enabled = on;
    try { if (on) sessionStorage.removeItem('mcs-silencio'); else sessionStorage.setItem('mcs-silencio', '1'); } catch { /* sin preferencia */ }
    reflect();
  }
  document.addEventListener('mcs-media-toggle', event => setEnabled((event as CustomEvent).detail));
  button.addEventListener('click', () => {
    interacted = true;
    if (foreground.resume) return foreground.inPlace(foreground.resume);
    document.dispatchEvent(new Event('mcs-external-transport', { cancelable: true }));
  });
  for (const type of ['pointerdown', 'keydown']) document.addEventListener(type, e => {
    if ((e.target as HTMLElement)?.closest?.("#mc-welcome")) return;
    interacted = true;
    if (opening && (e.target as HTMLElement)?.id === 'scene') opening = false;
  }, { capture: true });

  function follow(i: number, weight: number, explicit = false) {
    if (foreground.resume) return;
    media.follow(links[i]?.dataset.readerVideo, weight, explicit);
  }
  const worldIndex = (node: string) => links.findIndex(link => link.dataset.nodeId === versionId(node));
  /** Elegir una versión o una pieza: su señal queda a la mano y la cámara que viaja hasta ella no cambia nada. */
  function choose(i: number, stage = 0) {
    if (i < 0) return;
    clearTimeout(settle);
    opening = solo = false;
    still = true;
    primary = nextVersion = i;
    holdChosen = performance.now() + 900;
    weights = links.map((_, k) => Number(i === k));
    prepare(versionTrack(links[i].dataset.nodeId, stage));
    reflect();
  }
  document.addEventListener('mcs-play-zone', event => {
    clearTimeout(settle);
    const i = worldIndex((event as CustomEvent).detail);
    nextVersion = i;
    if (i >= 0) { primary = i; weights = links.map((_, k) => Number(i === k)); solo = false; }
    holdChosen = performance.now() + 900;
  });
  document.addEventListener('mcs-version-audio', event => {
    const detail = (event as CustomEvent<string | { id: string, stage: number }>).detail;
    if (detail === 'codigo') {
      clearTimeout(settle);
      opening = false;
      solo = still = true;
      holdChosen = performance.now() + 900;
      prepare(codeRow.dataset.readerVideo);
      reflect();
    } else if (typeof detail === 'string') choose(worldIndex(detail));
    else if (detail) choose(worldIndex(detail.id), detail.stage);
  });
  document.addEventListener('mcs-section-route', event => { still = true; prepare((event as CustomEvent<string>).detail); });
  // La cámara que viaja por su cuenta cruza versiones; la señal cambia solo si quien mira mueve la vista
  let wasIsolated = false, still = false;
  document.addEventListener('mcs-isolated', event => {
    const on = !!(event as CustomEvent).detail;
    if (!on && wasIsolated) { still = true; clearTimeout(settle); }
    wasIsolated = on;
  });
  const scene = root.querySelector<HTMLElement>('#scene');
  for (const type of ['pointerdown', 'wheel', 'keydown']) scene?.addEventListener(type, () => { still = false; }, { capture: true, passive: true });
  const machine = () => root.querySelector<HTMLElement>('.mc-n4')?.dataset.navMode === 'machine';
  volumeSlider($<HTMLInputElement>('experience-volume'), () => {});
  document.addEventListener('mcs-spatial-mix', (e) => {
    if (!machine()) return;
    const seen = (e as CustomEvent).detail as { id: string; weight: number }[];
    weights = links.map(l => seen.find(s => s.id === l.dataset.nodeId)?.weight ?? 0);
    const max = Math.max(...weights), candidate = weights.indexOf(max);
    if (still || foreground.active || foreground.resume) { reflect(); return; }
    if (!opening && !solo && performance.now() > holdChosen && weights[primary] < max - .025) {
      primary = candidate;
      prepare(links[candidate].dataset.readerVideo);
    }
    reflect();
    if (opening || !interacted || !enabled || solo) return;
    const i = max >= .5 ? candidate : max > .25 ? nextVersion : -1;
    if (i === nextVersion) {
      if (external && i >= 0 && performance.now() > holdChosen) follow(i, weights[i]);
      return;
    }
    nextVersion = i;
    clearTimeout(settle);
    settle = setTimeout(() => {
      if (still || foreground.active || !enabled || solo || !machine()) return;
      if (i >= 0) { primary = i; prepare(links[i].dataset.readerVideo); }
      follow(i, i < 0 ? 0 : weights[i]);
      reflect();
    }, Math.max(240, holdChosen - performance.now()));
  });
  document.addEventListener('mcs-home', () => {
    if (foreground.active || foreground.resume) return;
    clearTimeout(settle);
    opening = solo = false;
    nextVersion = -1;
    follow(-1, 0, true);
  });
  document.addEventListener('mcs-intro-enter', () => { if (opening && enabled) button.click(); });
  codex.on(paintHeard);
  document.addEventListener('mcs-embed', (event) => {
    const detail = (event as CustomEvent).detail;
    external = detail.on;
    externalKey = detail.key;
    if (external) opening = solo = false;
    reflect();
  });
  reflect();
  paintHeard();
  (window as any).NavigatorAudio = { snapshot: () => ({ weights: [...weights], ids: links.map((l) => l.dataset.nodeId), primary, enabled, ready, solo: root.dataset.audioScene === 'code', voice: root.dataset.audioScene === 'voice' ? externalKey ?? null : null }) };
}
