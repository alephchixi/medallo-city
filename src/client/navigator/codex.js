import { resetReading } from "./reader-clock.js";
// Lo decodificado y sus textos. Un solo estado para la máquina, el circuito, el git, la terminal, la lectura y el
// selector. Las llaves se guardan en este navegador; los textos llegan con la llave de cada pieza
// (/data/codice/).
import { arrive, retry } from "./net.js";
import { savedState } from './saved-state.js';
import { STORE, stored, warnStorage } from './session-revision.js';
import { METHOD_BUNDLE } from '../../domain/method-tranches';
import { signalPath, versionPath } from '../../domain/signal-path.mjs';
const GLYPHS = "▚▞▙▟▛▜▖▗▘▝";
const listeners = new Set();
const bundles = new Map();
const text = { nodes: {}, relations: {}, events: {}, terminal: {} };
const state = { node: new Map(), relation: new Map(), event: new Map(), fragment: new Map() };
let map = null,
  rows = new Map(),
  byHref = new Map(),
  keys = new Set(),
  seconds = Object.create(null),
  log = [],
  derived = new Set(),
  at = null;
// La lectura completa no se guarda
const all = new URLSearchParams(location.search).get("decodificado") === "todo";
// /metodo/ se lee entero sin escuchar. El permiso dura lo que dura la página y no se guarda.
let method = new URLSearchParams(location.search).get("metodo") === "completo";
let resetAt = 0, valid, counters, dirty = false, saveTimer = 0;
function sync(saved, replace = false) {
  const next = saved.resetAt;
  const changed = next !== resetAt;
  if (changed || replace) {
    clearTimeout(saveTimer);
    saveTimer = 0;
    dirty = false;
    resetAt = next;
    keys = new Set();
    log = [];
    seconds = Object.create(null);
    at = null;
  }
  const before = keys.size;
  for (const key of saved.keys) if (!valid || valid.has(key)) keys.add(key);
  for (const [k, v] of Object.entries(saved.seconds))
    if (!counters || counters.has(k)) seconds[k] = Math.max(v, seconds[k] ?? 0);
  for (const row of saved.log) {
    if (valid && !valid.has(row.key)) continue;
    const index = log.findIndex(x => x.key === row.key);
    if (index < 0) log.push(row);
    else if (!row.unheard && log[index].unheard) { const { unheard: _, ...rest } = log[index]; log[index] = rest; }
  }
  if (saved.at && (!at || saved.at > at)) at = saved.at;
  if (!replace && (changed || keys.size !== before)) {
    log.sort((a, b) => a.at.localeCompare(b.at));
    compute();
    emit(changed ? "reset" : "state");
    if (changed) document.dispatchEvent(new CustomEvent("mcs-lector", {detail:{kind:"reinicio", opened:[]}}));
  }
  return changed;
}
function save(reset = false) {
  if (all) return true;
  if (!reset && sync(stored())) return true;
  try {
    localStorage.setItem(STORE, JSON.stringify({ version: 1, resetAt, keys: [...keys], seconds, at, log }));
    dirty = false;
    return true;
  } catch { warnStorage(); return false; }
}
sync(stored(), true);
if (typeof window !== "undefined" && !all) {
  addEventListener("pagehide", () => { if (dirty) save(); });
  addEventListener("pageshow", () => sync(stored()));
  addEventListener("storage", e => { if (e.key === STORE || e.key === null) sync(stored()); });
}
/* El estado que dan unas llaves: piezas, conexiones, acontecimientos y tramos. Sin efectos: sirve también para
 * prever lo que abriría una pista mientras se escucha. */
function evaluate(base) {
  const open = new Set(base), node = new Map(), relation = new Map(), event = new Map(), fragment = new Map();
  for (const k of map.keys)
    if (k.derived && k.derived.keys.filter((x) => open.has(x)).length >= k.derived.min) open.add(k.id);
  // La canción de una versión abre sus elementos enteros mientras no tengan audio propio
  for (const [id, , , key] of map.elements ?? []) if (open.has(map.stageKeys?.[key] ?? key)) open.add("elemento:" + id);
  for (const [id, , rules] of map.nodes) {
    let s = 0;
    for (const [ks, min] of rules) {
      const c = ks.filter((k) => open.has(k)).length;
      if (c >= min) { s = 2; break; }
      if (c) s = 1;
    }
    node.set(id, all ? 2 : s);
  }
  // Una pieza sin mundo se abre también con la mayoría de sus vecinas
  for (let pass = 0; pass < 3 && !all; pass++)
    for (const [id, , , nb] of map.nodes) {
      if (!nb || node.get(id) === 2) continue;
      const near = neighbours.get(id) ?? [];
      const done = near.filter((n) => node.get(n) === 2).length;
      if (near.length >= 2 && done * 2 >= near.length) node.set(id, 2);
      else if (done) node.set(id, Math.max(1, node.get(id)));
    }
  for (const [id, a, b] of map.relations) {
    const sa = node.get(a) ?? 0, sb = node.get(b) ?? 0;
    relation.set(id, sa === 2 && sb === 2 ? 2 : sa || sb ? 1 : 0);
  }
  for (const [id, nodes] of map.events) {
    const s = nodes.map((n) => node.get(n) ?? 0);
    event.set(id, s.length && s.every((x) => x === 2) ? 2 : s.some(Boolean) ? 1 : 0);
  }
  // un tramo se abre con la llave de su elemento, con la de su zona (su mundo o el código) o con la suya
  for (const [el, zone] of map.fragments ?? []) fragment.set(el + ":" + zone, all || open.has("elemento:" + el) || open.has(map.stageKeys?.[zone] ?? zone) || open.has(`tramo:${el}:${zone}`) ? 2 : 0);
  return { open, node, relation, event, fragment };
}
let neighbours = new Map();
const previews = new Map();
function compute() {
  if (!map) return;
  const r = evaluate(keys);
  derived = r.open;
  for (const part of ["node", "relation", "event", "fragment"]) state[part] = r[part];
  previews.clear();
  const need = new Set();
  for (const [id, s] of state.node) if (s === 2) need.add(rows.get(id)?.[1]);
  for (const key of need) fetchBundle(key);
}
/* Lo que abriría una llave más (piezas y tramos), para el revelado mientras se escucha. */
export function preview(key) {
  if (!map || derived.has(key)) return { nodes: [], fragments: [] };
  if (previews.has(key)) return previews.get(key);
  const r = evaluate(new Set([...keys, key]));
  const out = {
    nodes: [...r.node].filter(([id, s]) => s === 2 && state.node.get(id) !== 2).map(([id]) => id),
    fragments: [...r.fragment].filter(([id, s]) => s === 2 && state.fragment.get(id) !== 2).map(([id]) => id)
  };
  previews.set(key, out);
  return out;
}
// Si un códice no llega, se vuelve a pedir con espera creciente (net.js), no cada 15 s para siempre
function fetchBundle(key) {
  if (key && !bundles.has(key))
    bundles.set(key, retry("/data/codice/" + encodeURIComponent(key) + ".json", async r => { const d = await r.json(); if (!d || Object.keys(text).some(p => !d[p] || typeof d[p] !== "object" || Array.isArray(d[p]))) throw Error("Códice inválido"); return d; }).then((data) => {
      for (const part of Object.keys(text)) Object.assign(text[part], data[part] ?? {});
      emit("text");
    }));
  return bundles.get(key);
}
export const availableTexts = () => Promise.all(bundles.values());
function emit(reason, detail) {
  for (const fn of listeners) fn(reason, detail);
  document.dispatchEvent(new CustomEvent("mcs-codex", { detail: { reason, ...detail } }));
}
// El mapa de la decodificación comprueba la respuesta y se vuelve a pedir si la red falla
export const ready = retry("/data/decodificacion.json", async r => { const m = await r.json(); if (!["keys", "nodes", "relations", "events"].every(k => Array.isArray(m?.[k]))) throw Error("Mapa inválido"); return m; })
  .then((m) => {
    map = m;
    valid = new Set([...m.keys.map(k => k.id), ...(m.elements ?? []).map(e => "elemento:" + e[0]), ...(m.fragments ?? []).map(([e, z]) => `tramo:${e}:${z}`)]);
    keys = new Set([...keys].filter(k => valid.has(k)));
    counters = new Set(valid);
    for (const { dataset: source } of document.querySelectorAll("#experience-embeds [data-ref]")) {
      if (!source.threshold) counters.add('embed:' + source.ref);
      for (const ref of source.priorRefs?.split(' ') ?? []) counters.add('embed:' + ref);
    }
    for (const id of Object.keys(seconds)) if (!counters.has(id)) delete seconds[id];
    log = log.filter(x => valid.has(x.key));
    // Índices por identidad y por página, en lugar de recorrer las piezas en cada consulta
    rows = new Map(m.nodes.map((n) => [n[0], n]));
    byHref = new Map(m.nodes.map((n) => [n[4], n[0]]));
    neighbours = new Map();
    for (const [, a, b] of m.relations) {
      if (!neighbours.has(a)) neighbours.set(a, []);
      if (!neighbours.has(b)) neighbours.set(b, []);
      neighbours.get(a).push(b);
      neighbours.get(b).push(a);
    }
    compute();
    emit("state");
    return m;
  });
export const hashIdentity = (s) => {
  let h = 2166136261;
  for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
};
/** Una cifra estable por identidad, del largo de un nombre. */
export function cipher(id, min = 5, max = 16) {
  let h = hashIdentity(id),
    out = "";
  const n = min + (h % (max - min + 1));
  for (let i = 0; i < n; i++) {
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    out += i && i % 6 === 0 ? " " : GLYPHS[h % GLYPHS.length];
  }
  return out;
}
/* Un elemento se compone de sus tramos. Su porcentaje es el de sus tramos abiertos; su nombre y su lectura llegan
 * con su llave (por ahora, la canción de su versión) o con todos sus tramos. */
export function elementProgress(id) {
  let done = 0, total = 0;
  for (const [el, zone] of map?.fragments ?? []) if (el === id) { total++; if (state.fragment.get(el + ":" + zone) === 2 || all) done++; }
  return { done, total, share: total ? done / total : 0 };
}
export const elementState = (id) => {
  if (all || derived.has("elemento:" + id)) return 2;
  const p = elementProgress(id);
  return p.total && p.done === p.total ? 2 : p.done ? 1 : 0;
};
export const fragmentList = () => map?.fragments ?? [];
export const fragmentState = (el, zone) => (all ? 2 : (state.fragment.get(el + ":" + zone) ?? 0));
export const elementList = () => map?.elements ?? [];
export const nodeState = (id) => (all ? 2 : (state.node.get(id) ?? 0));
export const relationState = (id) => (all ? 2 : (state.relation.get(id) ?? 0));
export const eventState = (id) => (all ? 2 : (state.event.get(id) ?? 0));
export const eventEndpoints = (id) => map?.events.find(entry => entry[0] === id)?.[1] ?? [];
/* Las tres llaves de una versión pesan 50, 25 y 25. */
const STAGES = [["", 50], [":flujos", 25], [":partes", 25]];
export const versionShare = (version) => all ? 100 : STAGES.reduce((sum, [stage, weight]) => sum + (derived.has(version + stage) ? weight : 0), 0);
export const methodOpen = () => all || method;
export function openMethod() {
  if (methodOpen()) return;
  method = true;
  emit("state");
}
/** Estado de un archivo de la terminal según su referencia (`decode`). */
export function entryState(entry) {
  if (all) return 2;
  const d = entry.decode ?? {};
  if (d.open) return 2;
  if (d.version) {
    const share = method ? 100 : versionShare(d.version);
    return share === 100 ? 2 : share ? 1 : 0;
  }
  if (d.all) {
    const s = d.all.map(nodeState);
    return s.length && s.every((x) => x === 2) ? 2 : s.some(Boolean) ? 1 : 0;
  }
  const s = (d.any ?? []).map(nodeState);
  return s.some((x) => x === 2) ? 2 : s.some(Boolean) ? 1 : 0;
}
/** Las dos piezas que une una conexión. */
export const relationEnds = (id) => map?.relations.find((r) => r[0] === id)?.slice(1, 3) ?? [];
/* Las señales que faltan para abrir una pieza, una conexión, un acontecimiento o un archivo, en orden. */
export function pathTo(kind, id) {
  if (!map || all) return [];
  if (kind === "node") return signalPath(map, derived, [id]);
  if (kind === "relation") return signalPath(map, derived, relationEnds(id));
  if (kind === "event") return signalPath(map, derived, eventEndpoints(id));
  const { version, all: every, any, open } = id.decode ?? {};
  if (open || version && method) return [];
  return version ? versionPath(derived, version) : signalPath(map, derived, every ?? any ?? [], !every);
}
/** Texto de una identidad decodificada, o null mientras no lo esté o no haya llegado. */
export const nodeText = (id) => (nodeState(id) === 2 ? (text.nodes[id] ?? null) : null);
export const relationText = (id) => (relationState(id) === 2 ? (text.relations[id] ?? null) : null);
export const eventText = (id) => (eventState(id) === 2 ? (text.events[id] ?? null) : null);
export const entryText = (entry) => {
  if (entryState(entry) !== 2) return null;
  // el códice del Método no lo pide ninguna pieza: llega con la primera entrada abierta
  if (!text.terminal[entry.anchor] && (entry.decode?.version || entry.decode?.open)) fetchBundle(METHOD_BUNDLE)?.catch(() => {});
  return text.terminal[entry.anchor] ?? null;
};
export const title = (id) => nodeText(id)?.t ?? cipher(id);
export function on(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
export const isAll = () => all;
export const history = () => [...log];
export const hasKey = key => all || derived.has(key);
export const unlockedKeys = () => (all ? new Set((map?.keys ?? []).map(k => k.id)) : new Set(derived));
export const keyList = () => map?.keys ?? [];
export function listened(source) {
  return seconds[source] ?? 0;
}
/** Suma tiempo de escucha a una fuente; no se guarda en cada cuadro. */
export function addListening(source, dt) {
  if (all || !Number.isFinite(dt) || dt <= 0) return;
  dirty = true;
  seconds[source] = (seconds[source] ?? 0) + dt;
  if (!saveTimer) saveTimer = setTimeout(() => ((saveTimer = 0), save()), 2000);
}
/* La combinación de llaves cuyo total queda más cerca de un porcentaje; para pruebas repetibles. */
export function closestTo(target, candidates) {
  const share = (r) => {
    const c = (m) => [...m.values()].filter((v) => v === 2).length;
    return ((c(r.node) + c(r.relation) + c(r.event) + c(r.fragment)) / Math.max(1, r.node.size + r.relation.size + r.event.size + r.fragment.size)) * 100;
  };
  const selected = [];
  let gap = target;
  while (selected.length < candidates.length) {
    let next;
    for (const key of candidates) {
      if (selected.includes(key)) continue;
      const distance = Math.abs(share(evaluate([...selected, key])) - target);
      if (distance < gap) { gap = distance; next = key; }
    }
    if (!next) break;
    selected.push(next);
  }
  return selected;
}
/** Abre una llave: lo decodificado se conserva. Devuelve las piezas que se abrieron. */
export const unlock = (key, unheard) => unlockMany([key], unheard);
/* Lo que se abrió sin poder oír su señal. La marca se va cuando la señal se oye. */
export const unheard = (key) => !all && log.some(x => x.key === key && x.unheard);
export const heardMark = (key) => !hasKey(key) ? "0" : unheard(key) ? "p" : "1";
/* Abre varias llaves de una vez, con un commit por llave en la rama escucha/ y un solo aviso al final. */
export function unlockMany(list, unheard = false) {
  const cleared = !unheard && log.some(x => x.unheard && list.includes(x.key));
  let clearedSaved = true;
  if (cleared) {
    // Reemplazo inmutable para que activity-log.js regenere escucha.txt sin «· sin oír»
    log = log.map(row => {
      if (!row.unheard || !list.includes(row.key)) return row;
      const { unheard: _, ...rest } = row;
      return rest;
    });
    clearedSaved = save();
    emit("state");
  }
  const before = new Map(state.node), beforeFragments = new Map(state.fragment), beforeShare = new Map((map?.elements ?? []).map((e) => [e[0], elementProgress(e[0]).share]));
  const fresh = list.filter((k) => !keys.has(k));
  if (!fresh.length) return clearedSaved ? [] : null;
  const previousKeys = new Set(keys), previousLog = [...log], previousAt = at;
  for (const key of fresh) {
    const n0 = new Map(state.node), f0 = new Map(state.fragment);
    keys.add(key);
    at = new Date().toISOString();
    compute();
    // la rama escucha/ del git: cada llave es un commit con su fecha y lo que abrió
    const safeKey = CSS.escape(key);
    const song = document.querySelector(`.xp-worlds [data-key="${safeKey}"] .xp-song,.xp-worlds [data-listening-key="${safeKey}"] .xp-song`)?.textContent;
    log.push({ key, at, song, opened: [...state.node].filter(([id, s]) => s === 2 && n0.get(id) !== 2).length, fragments: [...state.fragment].filter(([id, s]) => s === 2 && f0.get(id) !== 2).length, ...(unheard && { unheard }) });
  }
  const opened = [...state.node].filter(([id, s]) => s === 2 && before.get(id) !== 2).map(([id]) => id);
  const fragments = [...state.fragment].filter(([id, s]) => s === 2 && beforeFragments.get(id) !== 2).map(([id]) => id);
  const elements = (map?.elements ?? []).filter((e) => elementProgress(e[0]).share > beforeShare.get(e[0])).map((e) => ({ id: e[0], name: e[1], share: elementProgress(e[0]).share }));
  const saved = save();
  if (!saved && unheard) {
    // Al pasar sin oír, si localStorage falla no se anuncia ni se deja como guardada
    keys = previousKeys;
    log = previousLog;
    at = previousAt;
    compute();
    return null;
  }
  emit("unlock", { key: fresh.at(-1), keys: fresh, opened, fragments, elements });
  return saved ? opened : null;
}
export async function retryStorage() {
  if (!save()) return false;
  const session = await arrive(() => import('./reader-session.js')).catch(() => null);
  return session ? session.retryStorage() : false;
}
export function reset() {
  if (all) {
    keys.clear(); seconds = Object.create(null); log = []; at = null;
    compute(); emit("reset"); return;
  }
  const next = Math.max(Date.now(), resetAt + 1);
  const old = {version:1, resetAt, keys:[...keys], seconds, at, log};
  sync(savedState({version:1, resetAt:next}), true);
  if (!save(true)) { sync(old, true); return; }
  const pending = resetReading();
  compute();
  emit("reset");
  return pending;
}
/** Recuentos para el monitor. */
export function progress() {
  const count = (m) => {
    let done = 0;
    for (const s of m.values()) if (s === 2) done++;
    return { done: all ? m.size : done, total: m.size };
  };
  const els = map?.elements ?? [];
  return { nodes: count(state.node), relations: count(state.relation), events: count(state.event), fragments: count(state.fragment), elements: { done: els.filter((e) => elementState(e[0]) === 2).length, total: els.length } };
}
/* Una versión se compone de sus piezas propias (las que viven en su llave) y de sus elementos del código. */
export function versionProgress(key) {
  let done = 0, total = 0;
  for (const [id, home] of map?.nodes ?? []) if (home === key) { total++; if (nodeState(id) === 2) done++; }
  // Cada elemento asignado cuenta con su fracción (sus tramos abiertos)
  const els = (map?.elements ?? []).filter((e) => e[3] === key);
  for (const e of els) { total++; done += elementState(e[0]) === 2 ? 1 : elementProgress(e[0]).share; }
  return { done, total, elements: els.map((e) => ({ id: e[0], name: e[1], open: elementState(e[0]) === 2, share: elementState(e[0]) === 2 ? 1 : elementProgress(e[0]).share })) };
}
/** Piezas que abre una llave (las que la nombran en alguna regla) y cuántas ya están decodificadas. */
export function keyProgress(key) {
  let done = 0, total = 0;
  for (const [id, , rules] of map?.nodes ?? [])
    if (rules.some(([ks]) => ks.includes(key))) {
      total++;
      if (nodeState(id) === 2) done++;
    }
  return { done, total };
}
/* Las piezas que abre una llave, para el Decodificador. */
export const nodesOf = (key) => (map?.nodes ?? []).filter((n) => n[2].some(([ks]) => ks.includes(key))).map((n) => n[0]);
/* Las piezas que viven en una versión, y las que una pieza tiene unidas. */
export const piecesOf = (version) => (map?.nodes ?? []).filter((n) => n[1].split(":")[0] === version || version === "medellinnovation" && n[1].startsWith("medallo-city")).map((n) => n[0]);
export const tiesOf = (id) => neighbours.get(id) ?? [];
export const homeOf = (id) => rows.get(id)?.[1];
/** Página canónica y archivo de la terminal de una pieza (estructura, sin texto). */
export const hrefOf = (id) => rows.get(id)?.[4];
export const fileOf = (id) => rows.get(id)?.[5];
export const eventFile = (id) => '/terminal/acontecimientos/#e-' + map?.events.find((e) => e[0] === id)?.[2];
/* Qué objeto técnico es una pieza, una conexión o lo que se nombre, y qué hace. No va en cifra. */
export function objectOf(kind, id) {
  if (kind === "relation") return map?.ties[map.relations.find((r) => r[0] === id)?.[3]] ?? null;
  return map?.objects[kind === "node" ? rows.get(id)?.[6] : kind] ?? null;
}
export const nodeByHref = (href) => byHref.get(href);
export const rulesOf = (id) => rows.get(id)?.[2] ?? [];
if (typeof window !== "undefined") window.NavigatorCodex = { nodeState, unlock, unlockMany, reset, progress, unlockedKeys, listened, ready, isAll, elementProgress, elementState, preview, fragmentState };
