/* Qué señales faltan para abrir algo, en el orden en que hay que oírlas. Sale del mismo mapa que decide lo
 * decodificado (/data/decodificacion.json); no abre nada. */

/** Las llaves que faltan para tener una: la segunda señal de una versión espera a la primera, y la tercera a las dos. */
function chain(keys, open, key) {
  if (open.has(key)) return [];
  const derived = keys.get(key)?.derived;
  if (derived) return derived.keys.map((k) => chain(keys, open, k)).sort((a, b) => a.length - b.length).slice(0, derived.min).flat();
  const [version, stage] = key.split(':');
  const before = stage === 'partes' ? [version, version + ':flujos'] : stage === 'flujos' ? [version] : [];
  return [...before.filter((k) => !open.has(k)), key];
}
function forNode(keys, open, rules) {
  let best = null;
  for (const [names, min] of rules) {
    const missing = min - names.filter((k) => open.has(k)).length;
    if (missing <= 0) return [];
    const path = [...new Set(names.filter((k) => !open.has(k)).map((k) => chain(keys, open, k)).sort((a, b) => a.length - b.length).slice(0, missing).flat())];
    if (!best || path.length < best.length) best = path;
  }
  return best ?? [];
}
/** El camino más corto hasta abrir todas estas piezas o, con `any`, la que quede más cerca. */
export function signalPath(map, open, ids, any = false) {
  const keys = new Map(map.keys.map((k) => [k.id, k])), rules = new Map(map.nodes.map((n) => [n[0], n[2]]));
  const known = ids.filter((id) => rules.has(id));
  if (any) return known.map((id) => forNode(keys, open, rules.get(id))).sort((a, b) => a.length - b.length)[0] ?? [];
  const have = new Set(open), path = [];
  for (const id of known) for (const key of forNode(keys, have, rules.get(id))) { have.add(key); path.push(key); }
  return path;
}
/** El camino hasta completar una versión, que es lo que abre una entrada del Método. */
export const versionPath = (open, version) => [version, version + ':flujos', version + ':partes'].filter((k) => !open.has(k));
