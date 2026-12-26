/** El catálogo de trabajo sólo se importa durante el build o desde la concordancia local. */
function index(rows, name) {
  const result = new Map();
  for (const row of rows) {
    if (!row.id || result.has(row.id)) throw new Error('Identidad duplicada o vacía en ' + name);
    result.set(row.id, row);
  }
  return result;
}

export function readerModel(catalog) {
  if (catalog.version !== 1) throw new Error('Versión de catálogo desconocida');
  const tables = Object.fromEntries(
    ['works', 'editions', 'recordings', 'media', 'assets', 'voices', 'fragments'].map((name) => [
      name,
      index(catalog[name], name),
    ]),
  );
  const get = (name, id) => {
    const item = tables[name].get(id);
    if (!item) throw new Error('Referencia ausente en ' + name + ': ' + id);
    return item;
  };
  for (const e of catalog.editions) get('works', e.work);
  for (const r of catalog.recordings) get('editions', r.edition);
  const sources = Object.create(null);
  const playable = new Set();
  for (const m of catalog.media) {
    const recording = get('recordings', m.recording);
    if (
      m.active &&
      get('editions', m.edition ?? recording.edition).active &&
      get('editions', recording.edition).active &&
      m.signal === 'playback'
    ) {
      sources[m.id] = { recording: m.recording, verified: true };
      playable.add(m.recording);
    }
  }
  for (const v of catalog.voices) get('editions', v.edition);
  const byTarget = new Map(),
    byVoice = new Map(),
    rules = [];
  function append(map, key, value) {
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(value);
  }
  for (const f of catalog.fragments) {
    if (f.active === false) continue;
    if (!['sonico', 'data', 'operacion'].includes(f.mode) || !f.target?.id || !f.document || !f.voices.length)
      throw new Error('Fragmento incompleto: ' + f.id);
    for (const id of f.assets ?? []) get('assets', id);
    const voices = f.voices.filter((id) => get('editions', get('voices', id).edition).active);
    if (!voices.length) continue;
    for (const v of voices) {
      const voice = get('voices', v);
      if (
        !voice.links.some(
          (link) => link.target.kind === f.target.kind && link.target.id === f.target.id && link.reason,
        )
      )
        throw new Error('Cruce sin justificar: ' + f.id);
      append(byVoice, v, f);
    }
    append(byTarget, f.target.kind + ':' + f.target.id, f);
    for (const route of f.alternatives) {
      if (!route.length || new Set(route.map((r) => r.recording)).size !== route.length)
        throw new Error('Combinación vacía o repetida: ' + f.id);
      for (const r of route) {
        get('recordings', r.recording);
        if (!Number.isFinite(r.seconds) || r.seconds < 0) throw new Error('Umbral inválido: ' + f.id);
      }
    }
    const alternatives = f.alternatives.filter((route) => route.every((r) => playable.has(r.recording)));
    if (!alternatives.length) throw new Error('Sin vía reproducible: ' + f.id);
    rules.push({
      id: f.id,
      revision: f.revision,
      mode: f.mode,
      target: f.target,
      document: f.document,
      voices,
      alternatives,
      ...(f.legacyKey ? { legacyKey: f.legacyKey } : {}),
    });
  }
  return { rules: { version: 2, sources, fragments: rules }, byTarget, byVoice };
}

/** La última revisión sustituye a las anteriores, incluso al retirar un permiso. */
export function concordanceRows(catalog, audience) {
  if (!['local', 'public'].includes(audience)) throw new Error('Destino desconocido');
  const voices = index(catalog.voices, 'voices');
  const editions = index(catalog.editions, 'editions');
  const works = index(catalog.works, 'works');
  const fragments = index(catalog.fragments, 'fragments');
  const revisions = new Map(),
    seen = new Set();
  for (const row of catalog.passages) {
    const voice = voices.get(row.voice);
    if (!voice) throw new Error('Pasaje sin voz: ' + row.id);
    const identity = JSON.stringify([voice.edition, row.id]);
    const key = JSON.stringify([voice.edition, row.id, row.revision]);
    if (!row.id || !Number.isInteger(row.revision) || row.revision < 1 || seen.has(key))
      throw new Error('Revisión inválida: ' + key);
    seen.add(key);
    if (!revisions.has(identity) || revisions.get(identity).revision < row.revision) revisions.set(identity, row);
  }
  const rows = [];
  for (const p of revisions.values()) {
    const v = voices.get(p.voice);
    const f = fragments.get(p.fragment);
    if (!f?.voices.includes(p.voice)) throw new Error('Pasaje sin correspondencia: ' + p.id);
    const ed = editions.get(v.edition);
    const w = works.get(ed?.work);
    if (!w) throw new Error('Edición sin obra: ' + p.id);
    const perm = p.permissions;
    if (f.active === false || !ed.active || p.withdrawn || perm?.store !== true || perm.index !== true)
      continue;
    if (
      audience === 'public' &&
      !(
        perm.public === 'context' ||
        perm.public === 'fixed' ||
        (perm.public === 'metadata' && ['título', 'artista', 'edición'].includes(p.field))
      )
    )
      continue;
    const metadata = { título: w.title, artista: w.artist, edición: ed.title };
    let text = p.text;
    if (audience === 'public') {
      text = perm.public === 'metadata' ? metadata[p.field] : p.publicExcerpt;
      if (typeof text !== 'string' || !text.trim()) continue;
    }
    rows.push({
      id: p.id,
      revision: p.revision,
      fragment: f.id,
      voice: v.id,
      author: p.author ?? w.artist,
      attribution: p.attribution ?? v.attribution,
      destination: f.document,
      work: w.id,
      edition: ed.id,
      title: w.title,
      artist: w.artist,
      release: ed.title,
      locator: p.locator ?? ed.locator,
      source: p.source,
      field: p.field,
      text,
      fixed: perm.public === 'fixed',
    });
  }
  return rows;
}
