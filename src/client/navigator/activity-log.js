// La bitácora del Decodificador sónico, en voz neutra de consola. Una línea por escucha. Dice qué señal es y se
// actualiza en su lugar: cuánto falta, dónde quedó o qué abrió, con el paso a leerlo. Aparte van las piezas
// elegidas, las circulaciones y los cambios de vista.
import * as codex from './codex.js';

const MODE_LABELS = { circuit: 'Circuito', git: 'Historial', machine: 'Maquinaria' };
const MAX_ENTRIES = 50;

function stamp() {
  const now = new Date();
  return [now.getHours(), now.getMinutes()].map((n) => String(n).padStart(2, '0')).join(':');
}

export function installActivityLog(root) {
  const list = root.querySelector('#mc-activity-log');
  if (!list) return;
  const clearButton = root.querySelector('#mc-log-clear');
  const exportLink = root.querySelector('#mc-log-export');
  const consoleEl = root.querySelector('.mc-n4');
  const tracks = new Map(
    [...root.querySelectorAll('.xp-worlds [data-track-id], .xp-worlds [data-code-link], .xp-worlds [data-voice]')].map(
      (row) => [row.dataset.readerVideo ?? row.dataset.trackId ?? row.dataset.key, row],
    ),
  );
  const flowNames = new Map(
    [...root.querySelectorAll('#mc-elements [data-element]')].map((chip) => [chip.dataset.flow, chip.dataset.element]),
  );

  const put = (node, text) => { if (node.textContent !== text) node.textContent = text; };
  /** Una línea: la hora, lo que pasó y, si hay a dónde ir, el paso para leerlo. */
  function push(message, kind = 'state', go) {
    if (!message) return null;
    const item = document.createElement('li'), time = document.createElement('time'), body = document.createElement('p');
    item.dataset.kind = kind;
    put(time, stamp());
    body.append(message);
    item.append(time, body);
    if (go) link(item, go);
    list.querySelector('[data-kind="empty"]')?.remove();
    list.prepend(item);
    while (list.children.length > MAX_ENTRIES) list.lastElementChild?.remove();
    return item;
  }
  function link(item, go, label = 'Leer') {
    item.querySelector('button')?.remove();
    const step = document.createElement('button');
    step.type = 'button';
    step.textContent = label;
    step.setAttribute('aria-label', `${label}: ${item.querySelector('p').textContent}`);
    step.onclick = go;
    item.append(step);
  }
  const rest = () => push('Aquí queda lo que oyes, lo que se abre y lo que visitas.', 'empty');

  const labelForFlow = (flow) => {
    const id = flowNames.get(flow);
    if (!id) return 'circulación';
    return codex.elementList().find((entry) => entry[0] === id)?.[1] ?? id;
  };

  let lastNode = '';
  let lastMode = consoleEl?.dataset.navMode ?? 'circuit';

  let exportedHistory = [];
  function syncExport() {
    if (!exportLink) return;
    const log = codex.history();
    if (log.length === exportedHistory.length && log.every((entry, i) => entry === exportedHistory[i])) return;
    exportedHistory = log;
    exportLink.hidden = !log.length;
    if (!log.length) {
      exportLink.removeAttribute('href');
      return;
    }
    const name = (entry) => {
      const song = root.querySelector(`.xp-worlds [data-key="${entry.key}"]`);
      return entry.song ?? song?.dataset.priorSong ?? song?.dataset.song ?? entry.key;
    };
    const lines = log.slice().reverse().map((x) => {
      const hash = codex.hashIdentity(x.key + x.at).toString(16).padStart(8, '0').slice(0, 7);
      const message = `decode «${name(x)}» · ${x.opened} ${x.opened === 1 ? 'pieza' : 'piezas'}${x.unheard ? ' · sin oír' : ''}${x.fragments ? ` · ${x.fragments} ${x.fragments === 1 ? 'tramo' : 'tramos'}` : ''}`;
      const stampText = new Date(x.at).toLocaleString('es-CO', { dateStyle: 'short', timeStyle: 'short' });
      return `${hash}  ${message}  ${stampText}`;
    });
    exportLink.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(lines.join('\n'));
  }

  rest();
  if (codex.isAll()) push('Lectura completa temporal activa.', 'unlock');
  syncExport();

  // La línea de la señal en curso: su nombre, lo que hace y lo que abrió
  let line = null;
  const lines = new Map();
  function signalLine(id, title) {
    if (line?.id === id && line.item.isConnected) return line;
    const name = document.createElement('b'), state = document.createElement('span'), opened = document.createElement('small');
    put(name, `«${title}»`);
    const item = push(name, 'signal');
    item.dataset.signal = id;
    item.querySelector('p').append(' ', state, opened);
    line = { id, item, state, opened, title, need: 0, seconds: 0, done: false, known: undefined, phase: '' };
    lines.set(title, line);
    return line;
  }
  const missing = () => line.need && !line.done ? Math.max(0, Math.ceil(line.need - line.seconds)) : 0;
  function paintLine() {
    const left = missing(), tail = left && line.phase !== 'load' ? ` · faltan ${left} s` : '';
    put(line.state, line.done && line.phase !== 'fail' ? line.later ? `oída; se abre cuando oigas ${line.later}` : line.known ? 'suena; ya estaba abierta' : 'decodificada'
      : line.phase === 'load' ? 'cargando' : line.phase === 'hold' ? 'en pausa' + tail : line.phase === 'tap' ? line.reason ?? 'espera un toque'
        : line.phase === 'fail' ? 'no sonó. ' + (line.reason ?? '') : line.phase === 'on' ? 'suena' + tail + (line.reason ? '. ' + line.reason : '') : line.state.textContent);
    line.item.dataset.kind = line.done ? 'unlock' : line.phase === 'fail' ? 'fault' : 'signal';
  }
  // Se anota lo que la señal hace, no lo que se le pidió
  document.addEventListener('mcs-signal-state', ({ detail: d }) => {
    if (d.phase === 'pass') { push(`Seguir sin oír: «${d.title}».`, 'signal'); return; }
    signalLine(d.id, d.title);
    Object.assign(line, { phase: d.phase, reason: d.reason });
    paintLine();
  });
  document.addEventListener('mcs-listening', ({ detail: d }) => {
    if (!line || !d?.source || ![line.id, tracks.get(line.id)?.dataset.listeningKey ?? tracks.get(line.id)?.dataset.key].includes(d.source)) return;
    line.known ??= !!d.done;
    Object.assign(line, { need: d.need ?? 0, seconds: d.seconds, done: line.done || !!d.done || !!d.later, later: d.done ? undefined : d.later });
    paintLine();
  });
  document.addEventListener('mcs-left-early', ({ detail: d }) => {
    const row = lines.get(d.title), said = `quedó en ${Math.floor(d.seconds)} de ${Math.ceil(d.need)} s. Lo oído se guarda.`;
    if (row?.item.isConnected) put(row.state, said);
    else push(`«${d.title}» ${said}`, 'signal');
  });
  document.addEventListener('mcs-embed', ({ detail }) => {
    if (detail?.on || !line) return;
    if (!missing() && !line.done && line.phase === 'on') put(line.state, 'detenida');
    const closed = line;
    // la vuelta a la misma señal continúa su línea
    setTimeout(() => { if (line === closed && !window.NavigatorEmbeds?.snapshot?.()) line.phase = ''; });
  });

  document.addEventListener('mcs-listening-gap', ({ detail }) => push(`La señal «${detail.title}» siguió con la pestaña oculta y la cuenta se detuvo.`, 'signal'));

  // Lo que se abrió va en la línea de su señal; si se abrió por otro camino, en una propia
  let nodes = [], pages = [], merging = 0;
  function opened() {
    clearTimeout(merging);
    merging = setTimeout(() => {
      const [text, node, page] = [nodes.map(n => n.text).join(' · '), nodes.flatMap(n => n.ids)[0], pages.at(-1)];
      const go = page ? () => document.dispatchEvent(new CustomEvent('mcs-read-opened', { detail: page }))
        : node ? () => document.dispatchEvent(new CustomEvent('mcs-reader-select', { detail: { target: { id: node } } })) : null;
      nodes = []; pages = [];
      if (line?.done && line.item.isConnected) {
        if (text) put(line.opened, 'Abrió ' + text + '.');
        if (go) link(line.item, go);
      } else if (text || go) push(text ? `Se abrió: ${text}.` : 'Se abrió un texto en la Terminal.', 'unlock', go);
    }, 60);
  }
  codex.on((reason, detail) => {
    syncExport();
    if (reason === 'reset') {
      line = null;
      push('Decodificación reiniciada. Las señales vuelven a estar por oír.', 'state');
      return;
    }
    if (reason === 'unlock') {
      const count = detail?.opened?.length ?? 0, fragments = detail?.fragments?.length ?? 0;
      const flows = (detail?.elements ?? []).map((el) => `${el.name} ${Math.round(el.share * 100)} %`);
      nodes.push({ ids: detail?.opened ?? [], text: [count && `${count} ${count === 1 ? 'pieza' : 'piezas'}`, fragments && `${fragments} ${fragments === 1 ? 'tramo' : 'tramos'}`, ...flows].filter(Boolean).join(' · ') });
      opened();
    }
  });

  document.addEventListener('mcs-lector', ({ detail }) => {
    if (detail?.kind === 'reinicio' || !detail?.opened?.length) return;
    pages.push(...detail.opened);
    opened();
  });

  const GUIDE = { start: 'Escucha guiada de', stop: 'Escucha guiada detenida en', done: 'Escucha guiada completa en' };
  document.addEventListener('mcs-guide', ({ detail }) => push(`${GUIDE[detail.phase]} ${detail.version}.`, 'signal'));

  // Se anota donde actúa la circulación, y solo cuando cambia
  let circulation = null;
  document.addEventListener('mcs-circulation', ({ detail: { flow, mode, only } }) => {
    if (flow) push(`Circulación enfocada en ${MODE_LABELS[mode] ?? 'el Visor'}: ${labelForFlow(flow)}.${only ? ' ' + only : ''}`, 'view');
    else if (circulation) push('Foco de circulación liberado.', 'view');
    circulation = flow;
  });

  document.addEventListener('mcs-isolated', ({ detail }) => {
    if (detail) {
      const target = detail.group === 'codigo'
        ? 'núcleo del código'
        : detail.group === 'todo' ? 'la máquina entera'
        : detail.group?.startsWith('elemento:')
          ? (codex.elementList().find((entry) => entry[0] === detail.group.slice(9))?.[1] ?? 'circulación')
          : codex.title(detail.group);
      push(`Aislamiento activo: ${target} (${detail.ids?.length ?? 0} piezas).`, 'view');
    } else {
      push('Ensamblaje completo restaurado.', 'view');
    }
  });

  document.addEventListener('mcs-machine-node', ({ detail }) => {
    const id = detail?.id;
    if (!id || id === lastNode) return;
    lastNode = id;
    push(`Pieza elegida: ${codex.title(id)}.`, 'view', () => document.dispatchEvent(new CustomEvent('mcs-reader-select', { detail: { target: { id } } })));
  });

  if (consoleEl) {
    new MutationObserver(() => {
      const mode = consoleEl.dataset.navMode ?? 'circuit';
      if (mode === lastMode) return;
      lastMode = mode;
      push(`Vista del Visor: ${MODE_LABELS[mode] ?? mode}.`, 'view');
    }).observe(consoleEl, { attributes: true, attributeFilter: ['data-nav-mode'] });
  }

  clearButton?.addEventListener('click', () => {
    list.replaceChildren();
    line = null;
    rest();
  });
}
