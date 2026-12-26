import { revision, stored, warnStorage } from './session-revision.js';
import { playbackMeter } from './playback-meter.js';
import { retry } from './net.js';

// El reloj recibe posiciones ya observadas por un único transporte a la vez. El corte en pausa, seek o cambio de
// fuente conserva los segundos anteriores.
export function playbackClock(send) {
  let source = null, meter, from = 0, until = 0;
  function flush() {
    if (source && until > from) send(source, from, until);
    from = until;
  }
  function discard() { source = null; }
  function stop() {
    flush();
    source = null;
  }
  function sample(next, position, at, rate = 1) {
    if (!Number.isFinite(position) || !Number.isFinite(at) || !(rate > 0)) return stop();
    if (source !== next) {
      stop();
      source = next;
      meter = playbackMeter(position, at);
      from = until = at;
      return send(source, at, at);
    }
    const heard = meter.step(position, at, rate);
    if (!heard) return flush();
    if (heard.start !== until) { flush(); from = heard.start; }
    until = heard.end;
    if (until - from >= 250) flush();
  }
  return { sample, stop, discard };
}

export function migrate(rules, legacy) {
  const keys = new Set(legacy?.version === 1 && Array.isArray(legacy.keys) ? legacy.keys : []);
  const legacyKeys = [...keys].filter((k) => typeof k === 'string');
  if (
    [
      'origen',
      'tacita-de-plata',
      'capital-industrial',
      'eterna-primavera',
      'medellin-de-las-nieves',
      'medellinnovation',
    ].filter((k) => keys.has(k)).length >= 5
  )
    keys.add('medallo-city');
  const previousSeconds = Object.entries(legacy?.version === 1 ? (legacy.seconds ?? {}) : {}).filter(
    ([, s]) => Number.isFinite(s) && s >= 0,
  );
  const legacyTime = previousSeconds.map(([source, seconds]) => ({
    source,
    seconds,
    signal: rules.legacySignals?.[source] ?? 'desconocida',
  }));
  /** @type {Record<string,{seconds:number,ranges:number[][],cutoff?:number}>} */
  const audio = {};
  const legacyLog = legacy?.version === 1 && Array.isArray(legacy.log) ? legacy.log : [];
  return reconcile({
    version: 2,
    legacyTime,
    legacyKeys,
    legacyLog,
    audio,
    grants: [],
    granted: rules.fragments.filter((f) => f.legacyKey && keys.has(f.legacyKey)).map((f) => f.id),
  }, rules, legacy);
}

// Lo abierto es uno solo. Las llaves (V1) abren piezas y los pasajes (V2) abren la lectura de cada versión: una
// llave que ya se tiene cuenta también como pasaje abierto, y nunca al revés se pierde ninguno.
export function reconcile(state, rules, saved) {
  const keys = new Set(saved?.keys);
  for (const f of rules.fragments)
    if (f.version && keys.has(f.key) && !state.granted.includes(f.id)) state.granted.push(f.id);
  return state;
}

// Una transacción de IndexedDB fusiona las ventanas coincidentes de pestañas y proveedores.
// Los intervalos contiguos forman una sola visita. Se guarda el tiempo una vez por grabación.
export function credit(state, rules, source, start, end) {
  const medium = rules.sources[source];
  if (!medium?.verified || !Number.isFinite(start) || !Number.isFinite(end) || start > end) return [];
  const observedAt = end;
  const track = (state.audio[medium.recording] ??= { seconds: 0, ranges: [] });
  if (start < end) {
    // Conservar únicamente las ventanas recientes necesarias para conciliar pestañas.
    const cutoff = Math.max(track.cutoff ?? 0, end - 120000);
    if (end <= cutoff) return [];
    start = Math.max(cutoff, start);
    track.cutoff = cutoff;
    let added = end - start;
    const ranges = [];
    for (const [a, b] of track.ranges) {
      if (b <= cutoff) continue;
      if (a > end || b < start) ranges.push([a, b]);
      else {
        added -= Math.max(0, Math.min(end, b) - Math.max(start, a));
        start = Math.min(start, a);
        end = Math.max(end, b);
      }
    }
    ranges.push([start, end]);
    track.ranges = ranges;
    track.seconds += Math.max(0, added) / 1000;
  }
  if (state.passed?.includes(medium.recording) && rules.fragments.every(f => f.alternatives.flat().every(r => r.recording !== medium.recording || track.seconds >= r.seconds)))
    state.passed = state.passed.filter(id => id !== medium.recording);
  return openings(state, rules, medium.recording, observedAt);
}

function openings(state, rules, recording, at) {
  const opened = [];
  for (const f of rules.fragments) {
    if (
      !state.granted.includes(f.id) &&
      (!f.after || state.granted.includes(f.after) || opened.includes(f.after)) &&
      f.alternatives.some((route) => route.every((r) =>
        state.passed?.includes(r.recording) || state.audio[r.recording]?.seconds >= r.seconds))
    ) {
      opened.push(f.id);
      state.grants.push({ id: f.id, revision: f.revision, recording: f.version ? f.alternatives[0][0].recording : recording, at });
    }
  }
  state.granted.push(...opened);
  return opened;
}

// Una señal que no se puede reproducir no detiene la versión. Queda anotada en `passed` hasta que se oiga; no
// suma segundos de escucha.
export function pass(state, rules, source, at) {
  const recording = rules.sources[source]?.recording;
  if (!recording) return [];
  if (!state.passed?.includes(recording)) state.passed = [...(state.passed ?? []), recording];
  return openings(state, rules, recording, at);
}

let setup,
  initialized = false,
  knownRules,
  volatile,
  queue = Promise.resolve();
function database() {
  return new Promise((resolve) => {
    try {
      const request = indexedDB.open('mcs-lector', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('sesion');
      request.onsuccess = () => resolve(request.result);
      request.onerror = request.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}
function open() {
  return setup ??= Promise.all([
    retry('/data/lector-reglas.json').then(rules => (knownRules = rules)),
    database(),
  ]);
}
const readOnlyAll = () => typeof location !== 'undefined' && new URLSearchParams(location.search).get('decodificado') === 'todo';
// Un reinicio invalida las escrituras en cola y cualquier copia V2 anterior.
function transaction(change, mode = 'readwrite') {
  const stamp = revision();
  const run = async () => {
    const [rules, db] = await open();
    const fresh = () => ({ ...migrate(rules, stored()), resetAt: revision() });
    // Un reinicio pasa primero por V1: si el corte de V2 es posterior, V1 se perdió y lo guardado aquí sigue valiendo.
    const current = value => value && (value.resetAt ?? 0) >= revision() ? reconcile(value, rules, stored()) : fresh();
    if (readOnlyAll()) return change(fresh(), rules);
    if (stamp !== revision()) return;
    if (db && !volatile) {
      let backup, fallback;
      try {
        return await new Promise((resolve, reject) => {
          // La primera lectura materializa una sola vez la migración V1. Las siguientes son de solo lectura.
          const tx = db.transaction('sesion', initialized ? mode : 'readwrite'), store = tx.objectStore('sesion');
          const read = store.get('v2');
          let result;
          read.onsuccess = () => {
            if (stamp !== revision()) return;
            const known = read.result?.granted.length;
            const state = current(read.result);
            const joined = state.granted.length !== known;
            backup = state;
            fallback = result = change(state, rules);
            if (mode !== 'readonly' || !initialized && joined) store.put(state, 'v2');
          };
          tx.oncomplete = () => { initialized = true; resolve(stamp === revision() ? result : undefined); };
          tx.onabort = () => reject(tx.error);
        });
      } catch {
        volatile = current(backup);
        if (backup) { warnStorage(); return stamp === revision() ? fallback : undefined; }
      }
    }
    warnStorage();
    volatile = current(volatile);
    return change(volatile, rules);
  };
  const result = queue.then(run);
  queue = result.catch(() => {});
  return result;
}
let channel;
function notify(opened, kind) {
  const detail = { kind, opened };
  document.dispatchEvent(new CustomEvent('mcs-lector', { detail }));
  channel?.postMessage(detail);
}
if (typeof window !== 'undefined' && typeof BroadcastChannel !== 'undefined') {
  channel = new BroadcastChannel('mcs-lector');
  channel.onmessage = (e) => document.dispatchEvent(new CustomEvent('mcs-lector', { detail: e.data }));
}
export async function snapshot() {
  return await transaction(state => structuredClone(state), 'readonly') ?? snapshot();
}
function visibleState(state, rules) {
  if (!readOnlyAll()) return state;
  return { ...state, granted: rules.fragments.map(f => f.id) };
}
export const readerView = () => snapshot().then(state => ({ rules: knownRules, state: visibleState(state, knownRules) }));
async function record(source, open) {
  const result = await transaction((state, rules) => {
    const opened = open(state, rules);
    return { opened, rules, granted: state.granted, grants: state.grants, audio: state.audio, passed: state.passed };
  });
  if (!result) return null;
  const { opened, rules, ...state } = result;
  document.dispatchEvent(new CustomEvent('mcs-lector-avance', { detail: { rules, state: visibleState(state, rules), source } }));
  if (opened.length) notify(opened, 'apertura');
  return opened;
}
const clock = playbackClock((source, start, end) => void record(source, (state, rules) => credit(state, rules, source, start, end)).catch(warnStorage));
export const passSource = source => record(source, (state, rules) => pass(state, rules, source, Date.now()));
let epoch = 0;
if (typeof document !== 'undefined') document.addEventListener('mcs-lector', e => {
  if (e.detail.kind === 'reinicio') clock.discard();
});
export function observe(source, position, at, rate) {
  if (readOnlyAll()) return;
  const stamp = revision();
  if (epoch !== stamp) { clock.discard(); epoch = stamp; }
  if (source && knownRules && !knownRules.sources[source]?.verified) source = null;
  if (source) clock.sample(source, position, at, rate);
  else clock.stop();
}
export async function reset() {
  clock.discard();
  // V1 ya avanzó la revisión. current() descarta el estado obsoleto, pero conserva
  // cualquier escucha de otra pestaña que haya llegado después de ese corte.
  await transaction(() => {});
  notify([], 'reinicio');
}

export async function retryStorage() {
  await queue;
  const pending = volatile;
  if (!pending) return true;
  setup = undefined;
  initialized = false;
  volatile = undefined;
  await transaction(state => {
    if ((pending.resetAt ?? 0) < revision()) return;
    for (const [id, track] of Object.entries(pending.audio)) {
      if (!(id in state.audio) || state.audio[id].seconds < track.seconds) state.audio[id] = track;
    }
    if (pending.passed) state.passed = [...new Set([...(state.passed ?? []), ...pending.passed])];
    for (const grant of pending.grants) if (!state.granted.includes(grant.id)) {
      state.granted.push(grant.id);
      state.grants.push(grant);
    }
  });
  if (!volatile) notify([], 'apertura');
  return !volatile;
}
