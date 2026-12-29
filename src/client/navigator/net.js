// Un plazo incluye cabeceras y cuerpo; abortar libera la descarga. La carrera también limita proveedores que ignoran signal.
export async function request(url, read, timeout = 15000, signal) {
  const controller = new AbortController();
  const cancel = () => controller.abort();
  signal?.throwIfAborted();
  signal?.addEventListener('abort', cancel);
  let timer;
  try {
    return await Promise.race([
      fetch(url, { signal: controller.signal }).then(r => { if (!r.ok) throw Error(url); return read(r); }),
      new Promise((_, reject) => { timer = setTimeout(() => { controller.abort(); reject(Error("Tiempo de carga agotado: " + url)); }, timeout); })
    ]);
  } finally { signal?.removeEventListener('abort', cancel); clearTimeout(timer); controller.abort(); }
}
// Lo que se pide una vez. Quien lo pida mientras viaja, o después, recibe la misma respuesta; si falla, se olvida
// y la próxima vez se vuelve a pedir. `shape` la revisa y la prepara.
const kept = new Map();
export function once(url, shape = x => x, read = r => r.json()) {
  if (!kept.has(url)) kept.set(url, request(url, read).then(shape).catch(error => { kept.delete(url); throw error; }));
  return kept.get(url);
}
// Un módulo que no llegó. Chrome recuerda la falla hasta recargar la página, y Safari también después de recargarla: antes
// de volver a pedirlo se renueva la copia que guardó el navegador.
const stale = new Set();
const scripts = () => performance.getEntriesByType('resource').map(r => r.name).filter(name => /\/_astro\/[^?]+\.js$/.test(name));
export async function arrive(load) {
  const before = new Set(scripts());
  try { return await load(); }
  catch (error) {
    // sin conexión, Safari no anota la descarga: el nombre del módulo está en quien lo pide
    for (const url of [...named(load, import.meta.url), ...scripts().filter(url => !before.has(url))]) stale.add(url);
    throw error;
  }
}
const named = (code, at) => [...String(code).matchAll(/["'`](\.\/[\w.-]+\.js)["'`]/g)].map(([, name]) => new URL(name, at).href);
/** Extrae imports/exports estáticos locales sin anclar al byte 0 (incluye chunks con `__vite__mapDeps`). */
export function staticImports(code, at) {
  const urls = new Set();
  for (const [, name] of String(code).matchAll(/(?:^|[;}\n])\s*(?:import|export)(?:[\s{*][^;"'`()\n]*?(?:\{[^;"'`()]*\}[^;"'`()\n]*?)?from)?\s*["'`](\.\/[\w.-]+\.js)["'`]/g)) {
    urls.add(new URL(name, at).href);
  }
  return [...urls];
}
/** Renueva cada módulo que faltó y los que ese módulo pide al empezar. */
export async function renew() {
  const seen = new Set();
  const again = async url => {
    if (seen.has(url)) return;
    seen.add(url);
    const r = await fetch(url, { cache: 'reload' });
    if (!r.ok) throw Error(url);
    await Promise.all(staticImports(await r.text(), url).map(again));
  };
  await Promise.all([...stale].map(url => again(url).then(() => stale.delete(url), () => {})));
}
const missed = new Set();
/** Marca como recuperada una parte que falló y retira su botón de reintento si existía. */
export function settled(name) {
  missed.delete(name);
  document.getElementById('mc-retry')?.querySelector(`[data-missing="${name}"]`)?.remove();
}
/** Volver a pedir lo que no llegó, en el sitio. Si lo que falta es un módulo, la segunda vez, con red, recarga la página. */
export function retrying(name, again) {
  const reload = missed.has(name) && stale.size > 0 && navigator.onLine;
  missed.add(name);
  return { reload, run: async () => { await renew(); if (reload) location.reload(); else again(); } };
}
// Una parte de la consola que se carga al usarla. Si no llega, se dice y se ofrece otra vez.
export async function part(name, load, again) {
  const host = document.getElementById('mc-retry'), old = host?.querySelector(`[data-missing="${name}"]`);
  try {
    const got = await arrive(load);
    missed.delete(name);
    old?.remove();
    return got;
  } catch {
    const button = old ?? document.createElement('button'), { reload, run } = retrying(name, again);
    button.type = 'button';
    button.className = 'mc-key';
    button.dataset.missing = name;
    button.textContent = (reload ? 'Recargar · ' : 'Reintentar · ') + name;
    button.onclick = () => { if (!reload) button.remove(); void run(); };
    if (!old) host?.append(button);
  }
}
// Dos reintentos automáticos. Una caída persistente requiere una acción o el regreso de la red.
function wait(signal, delay, label) {
  return new Promise((resolve, reject) => {
    const button = label && document.createElement('button');
    const cancel = () => { finish(); reject(signal.reason); };
    const finish = () => {
      clearTimeout(timer);
      button?.remove();
      if (button) removeEventListener('online', resume);
      signal?.removeEventListener('abort', cancel);
    };
    function resume() { finish(); resolve(); }
    const timer = delay && setTimeout(resume, delay);
    if (button) {
      button.type = 'button';
      button.textContent = 'Reintentar · ' + label;
      button.className = 'mc-key';
      button.onclick = resume;
      document.getElementById('mc-retry')?.append(button);
      addEventListener('online', resume);
    }
    signal?.addEventListener('abort', cancel);
    if (signal?.aborted) cancel();
  });
}
export async function retry(url, read = r => r.json(), failed = () => {}, signal) {
  const name = url.includes('detalle') ? 'detalle 3D' : url.includes('spine') ? 'ciudad' :
    url.includes('lector') ? 'lectura' : url.includes('codice') ? 'textos' : url.includes('explicar') ? 'Explicar' : 'decodificación';
  for (let attempt = 0; ; attempt++) {
    signal?.throwIfAborted();
    if (navigator.onLine === false) await wait(signal, 0, name);
    try { return await request(url, read, 15000, signal); }
    catch {
      signal?.throwIfAborted();
      failed();
      if (attempt < 2) await wait(signal, 1000 * (attempt + 1));
      else { await wait(signal, 0, name); attempt = -1; }
    }
  }
}
