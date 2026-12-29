import { arrive, once } from './net.js';

// La ficha completa (terminal-document.js y reader-record.ts) sale de la entrada y llega al primer uso. Un solo
// cargador compartido: quien lo espera antes de pedir la lectura la encuentra lista al pintarla.
let mod = null, pending = null;
export const termDoc = () => mod;
export const loadTermDoc = () => mod
  ? Promise.resolve(mod)
  : (pending ??= arrive(() => import('./terminal-document.js'))
      .then((m) => (mod = m))
      .catch((error) => { pending = null; throw error; }));
// La misma descarga por grupo que usa terminal-document.js: `once()` la comparte por dirección.
export const terminalGroup = (key) => once('/data/navigator-terminal/' + encodeURIComponent(key) + '.json',
  (data) => new Map(data.entries.map((e) => [e.anchor, e])));
