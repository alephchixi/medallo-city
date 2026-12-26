// El índice de todo el texto se pide la primera vez que se busca, y una sola vez.
import { once } from "./net.js";
import { prepare, search } from "../../domain/text-search.mjs";
export { excerpt } from "../../domain/text-search.mjs";

let base = null;
export const ready = () => base;
export const load = () => once("/data/buscar.json", (index) => (base = prepare(index)));
export const find = (query, options) => search(base, query, options);

/** Las identidades cuyo nombre, título o alias coinciden; `null` mientras llega el índice, que avisa al llegar. */
let last = {};
export function named(query, arrived) {
  if (!base) { load().then(arrived, () => {}); return null; }
  if (last.query !== query) {
    const keys = new Set(find(query, { names: true }).hits.map((h) => h.key));
    for (const [id, anchor] of Object.entries(base.index.events)) if (keys.has(anchor)) keys.add(id);
    last = { query, keys };
  }
  return last.keys;
}
