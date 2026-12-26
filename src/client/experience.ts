/* Controladora, Reproductor y Decodificador: el cartel de la versión elegida, la playlist, la palanca de
 * versiones y lo que la escucha abre. Elegir una versión, en la palanca o en la lista, elige su pieza en la
 * máquina ensamblada (evento `mcs-world-selection`). El sonido es de `navigator/embeds.js`, un solo propietario;
 * `navigator/audio.ts` dice qué señal queda a la mano, y los instrumentos de la decodificación son de
 * `navigator/monitor.js`. */
import { openingNode } from '../domain/console-entry.mjs';
import { navigatorAudio } from './navigator/audio';
import { foreground } from './navigator/foreground';
// @ts-ignore módulo JS compartido con la máquina
import * as codex from './navigator/codex.js';
// @ts-ignore
import { monitor } from './navigator/monitor.js';
// @ts-ignore
import { embeds } from './navigator/embeds.js';
// @ts-ignore
import { decoder } from './navigator/decoder.js';
// @ts-ignore
import { mobile } from './navigator/mobile.js';
// @ts-ignore
import { installActivityLog } from './navigator/activity-log.js';

const $ = (id: string) => document.getElementById(id)!;
const root = $('experience'), card = $('experience-card');
const title = $('experience-title-text'), meta = $('experience-meta'), live = $('experience-status'), version = $('experience-version');
const code = document.querySelector<HTMLAnchorElement>('[data-code-link]')!;
const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-world-link]')];
const rows = [...document.querySelectorAll<HTMLElement>('#experience-dec-worlds [data-key]')];
const modifier = (e: MouseEvent) => e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;

/* El nombre de la versión y su framework, o su cifra mientras no esté decodificada. */
const worldTitle = (id: string) => codex.nodeText(id)?.t ?? codex.cipher(id);
const worldMeta = (id: string) => {
  const own = codex.nodeText(id), fw = codex.nodeText(`framework-${id}`);
  if (fw) return fw.t as string;
  if (own) return ((own.u ?? '') as string).split('|').map((x) => x.trim()).filter(Boolean).at(-1)?.replace(/^Versión v[\d.]+:\s*/, '').replace(/^Framework:\s*/, '') ?? '';
  return codex.cipher(`framework-${id}`, 4, 12);
};

let current = '';
/** El cartel de Control: versión, título y framework (o el código fuente). */
function caption(id: string, quiet = false) {
  current = id;
  const row = rows.find((r) => r.dataset.node === id), d = code.dataset;
  version.textContent = row ? row.dataset.pad! : d.label!;
  title.textContent = row ? worldTitle(id) : d.title!;
  meta.textContent = row ? worldMeta(id) : d.meta!;
  card.dataset.decoded = row ? String(codex.nodeState(id)) : '2';
  card.dataset.look = row ? row.dataset.key! : 'codigo';
  // sin forzar el diseño de la página: la animación del cartel corre por su cuenta
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) for (const p of card.children) (p as HTMLElement).animate([{ opacity: 0, transform: 'translateY(-4px)' }, {}], { duration: 500, easing: 'cubic-bezier(.16,1,.3,1)' });
  // Lo que se abre lo dice la región de la escucha; aquí se anuncia solo lo que se elige
  if (!quiet) live.textContent = row ? (codex.nodeState(id) === 2 ? `${row.dataset.pad}. ${worldTitle(id)}. ${worldMeta(id)}` : `${row.dataset.pad}. Versión sin decodificar.`) : `${d.title}: ${d.label}. ${d.meta}`;
  const link = links.find((l) => l.dataset.nodeId === id);
  if (link) root.dataset.world = link.dataset.worldLink;
  for (const l of [...links, code]) {
    if (l === (row ? link : code)) l.setAttribute('aria-current', 'true');
    else l.removeAttribute('aria-current');
  }
  document.dispatchEvent(new CustomEvent('mcs-caption', { detail: { id: row ? id : 'codigo', quiet } }));
}
const idleTitle = title.textContent!;
/* Al cargar y al volver a Inicio no hay versión elegida; la pantalla de la Controladora lo dice. */
function idle() {
  current = '';
  version.textContent = 'Elige una versión';
  title.textContent = idleTitle;
  meta.textContent = '';
  card.dataset.decoded = '2';
  delete card.dataset.look;
  for (const l of [...links, code]) l.removeAttribute('aria-current');
  document.dispatchEvent(new CustomEvent('mcs-caption', { detail: { id: '' } }));
}
/** Elegir una versión elige su pieza en la máquina. */
const choose = (id: string) => { document.dispatchEvent(new CustomEvent('mcs-world-selection', { detail: { id } })); };

const media = embeds();
decoder();
mobile(root);
monitor((id: string) => {
  choose(id);
  document.dispatchEvent(new CustomEvent('mcs-version-audio', { detail: id }));
});
installActivityLog(root);
navigatorAudio(root, media);
const firstPlay = root.querySelector<HTMLButtonElement>('[data-first-play]')!;
const firstPlayIcon = firstPlay.querySelector<SVGUseElement>('use');
const transportPlay = $('experience-sound');
let activeTrackTitle = 'Elena Canta';
const syncFirstPlay = () => {
  const pressed = transportPlay.getAttribute('aria-pressed') === 'true';
  firstPlay.setAttribute('aria-pressed', String(pressed));
  firstPlayIcon?.setAttribute('href', pressed ? '#i-pause' : '#i-play');
  firstPlay.lastChild!.textContent = (pressed ? 'Pausar' : 'Reproducir') + ` «${activeTrackTitle}»`;
};
firstPlay.addEventListener('click', () => transportPlay.click());
new MutationObserver(syncFirstPlay).observe(transportPlay, { attributes: true, attributeFilter: ['aria-pressed'] });
codex.on(() => { if (current) caption(current, true); });
for (const link of links) link.addEventListener('click', (e) => { if (modifier(e)) return; e.preventDefault(); document.dispatchEvent(new CustomEvent('mcs-signal', { detail: { from: 'sound', to: 'scene' } })); });
// el código de la lista abre el circuito dentro de la consola; Geofonía queda sola (navigator/audio.ts)
code.addEventListener('click', (e) => {
  if (modifier(e)) return;
  e.preventDefault();
  if (!foreground.staysInView) choose('kernel');
  caption('codigo');
  if (!foreground.staysInView) document.dispatchEvent(new CustomEvent('mcs-navigator-mode', { detail: { mode: 'circuit' } }));
});
// una versión elegida en la máquina (pieza, índice o Git) cambia el cartel, sin eco
for (const event of ['mcs-world-selection', 'mcs-machine-node']) document.addEventListener(event, (e) => { const id = (e as CustomEvent).detail.id; if (rows.some((r) => r.dataset.node === id)) caption(id); });
document.addEventListener('mcs-version-audio', (e) => {
  const detail = (e as CustomEvent<string | { id: string } | null>).detail;
  const id = typeof detail === 'string' ? detail : detail?.id;
  if (id && current !== id && (id === 'codigo' || rows.some(row => row.dataset.node === id))) caption(id);
});
const playlist = root.querySelector<HTMLElement>('.xp-left-screen')!;
let activeRow: HTMLElement | undefined;
const trackRows = [...playlist.querySelectorAll<HTMLElement>('[data-track-id],[data-code-link],[data-voice]')];
function revealTrack(track: HTMLElement | undefined) {
  if (!track || !playlist.clientHeight) return;
  const visible = playlist.getBoundingClientRect(), row = track.getBoundingClientRect();
  playlist.scrollTop += row.top < visible.top ? row.top - visible.top : Math.max(0, row.bottom - visible.bottom);
}
document.addEventListener('mcs-track', (e) => {
  const key = (e as CustomEvent).detail.key;
  activeRow = trackRows.find(row => (row.dataset.readerVideo ?? row.dataset.trackId ?? row.dataset.key) === key);
  const song = activeRow?.querySelector('.xp-song')?.textContent?.trim();
  if (song) { activeTrackTitle = song; syncFirstPlay(); }
  if (activeRow && !playlist.contains(document.activeElement)) setTrackStop(activeRow);
  revealTrack(activeRow);
});
function setTrackStop(track: HTMLElement) {
  for (const row of trackRows) row.tabIndex = row === track ? 0 : -1;
}
setTrackStop(activeRow ?? trackRows[0]);
playlist.addEventListener('focusin', (e) => {
  if (e.target instanceof HTMLElement && trackRows.includes(e.target)) setTrackStop(e.target);
});
playlist.addEventListener('keydown', (e) => {
  const index = trackRows.indexOf(e.target as HTMLElement);
  if (index < 0) return;
  const last = trackRows.length - 1;
  const next = { ArrowUp: Math.max(0, index - 1), ArrowDown: Math.min(last, index + 1), Home: 0, End: last }[e.key];
  if (next === undefined) return;
  e.preventDefault();
  e.stopPropagation();
  setTrackStop(trackRows[next]);
  trackRows[next].focus({ preventScroll: true });
  revealTrack(trackRows[next]);
});
new ResizeObserver(() => {
  revealTrack(playlist.contains(document.activeElement) ? document.activeElement as HTMLElement : activeRow);
}).observe(playlist);
const params = new URLSearchParams(location.search), first = openingNode(params) ?? params.get('node') ?? links.find((l) => l.dataset.worldLink === params.get('mundo'))?.dataset.nodeId;
if (rows.some((r) => r.dataset.node === first)) caption(first!); else idle();
document.addEventListener('mcs-home', idle);
// La máquina queda ensamblada (atributo de compatibilidad para direcciones antiguas como ?maquina=abierta)
root.dataset.machine = 'closed';
root.dataset.experienceReady = '1';
export {};
