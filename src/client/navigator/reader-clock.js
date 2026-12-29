// Las reglas y la sesión del Lector se cargan al escuchar. V1 conserva su formato de retorno. La carga dinámica
// pasa por `arrive()` para renovarse en Safari/Chrome tras cortes de red.
import { arrive } from './net.js';
import { revision, warnStorage } from './session-revision.js';
let loading, reader, resetting;
function load() {
  return (loading ??= arrive(() => import('./reader-session.js'))
    .then((m) => (reader = m))
    .catch(() => {
      loading = null;
      warnStorage();
    }));
}
export function readingSample(source, position, rate = 1) {
  if (!source && !loading) return;
  const at = performance.timeOrigin + performance.now();
  if (reader) reader.observe(source, position, at, rate);
  else {
    const stamp = revision();
    void load().then((m) => { if (stamp === revision()) m?.observe(source, position, at, rate); });
  }
}
export const isSatisfied = source => reader?.isSatisfied?.(source) ?? false;
export const isPassed = source => reader?.isPassed?.(source) ?? false;
/** Lo que abre pasar una señal sin oírla; nada (null) si no se pudo guardar o se canceló por tiempo agotado. */
export const passReading = async (source, signal) => {
  if (signal?.aborted) return null;
  const mod = await load();
  if (signal?.aborted || !mod) return null;
  return (await mod.passSource(source, signal).catch(() => null)) ?? null;
};
export function resetReading() {
  const pending = (resetting ?? Promise.resolve()).then(load).then(m => m?.reset()).catch(warnStorage);
  resetting = pending;
  return pending.then(() => { if (resetting === pending) resetting = null; });
}

export const readSession = async () => {
  await resetting;
  return (await load())?.readerView();
};
