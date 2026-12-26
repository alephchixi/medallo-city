// Recupera los campos válidos por separado: un campo dañado no descarta los demás.
export function savedState(saved) {
  const empty = { version: 1, resetAt: 0, keys: [], seconds: Object.create(null), log: [], at: null };
  if (saved?.version !== 1) return empty;
  const date = x => typeof x === 'string' && Number.isFinite(Date.parse(x));
  return {
    version: 1,
    resetAt: Number.isFinite(saved.resetAt) ? saved.resetAt : 0,
    keys: Array.isArray(saved.keys) ? [...new Set(saved.keys.filter(x => typeof x === 'string'))] : [],
    seconds: Object.assign(Object.create(null), Object.fromEntries(Object.entries(saved.seconds && typeof saved.seconds === 'object' && !Array.isArray(saved.seconds) ? saved.seconds : {}).filter(([, v]) => typeof v === 'number' && Number.isFinite(v) && v >= 0))),
    log: Array.isArray(saved.log) ? saved.log.filter(x => x && typeof x.key === 'string' && date(x.at) && Number.isInteger(x.opened) && x.opened >= 0 && (x.fragments === undefined || Number.isInteger(x.fragments) && x.fragments >= 0)) : [],
    at: date(saved.at) ? saved.at : null
  };
}
// Las preferencias que se guardan como objeto: lo que no lo sea se lee como si no hubiera nada.
export function kept(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? 'null');
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
  } catch { return {}; }
}
