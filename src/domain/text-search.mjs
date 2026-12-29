/* Buscar en todo el texto de la consola. Sin efectos y sin red: recibe el índice de /data/buscar.json y una
 * consulta, y devuelve lo que coincide, en orden. Pliega tildes y mayúsculas, acepta plurales, grafías
 * equivalentes y, cuando una palabra no está en ninguna parte, la más parecida. */

/** Grafías de una misma palabra. En lo publicado se escribe la primera; quien busca puede escribir cualquiera. */
export const EQUIVALENT = [
  ['reggaeton', 'regueton', 'reguetton', 'reggueton', 'regaeton', 'raggaeton'],
  ["ch'ixi", 'chixi', 'chhixi'],
];
const SAME = new Map(EQUIVALENT.flatMap((group) => group.map((word) => [word, group])));
const EMPTY = new Set(['de', 'del', 'la', 'las', 'el', 'los', 'lo', 'y', 'e', 'o', 'u', 'a', 'al', 'en', 'un', 'una', 'que', 'por', 'con', 'se']);

/** Una letra por letra: lo plegado mide lo mismo que lo escrito, y una posición sirve en los dos. */
export const flat = (text) => String(text ?? '').normalize('NFC').toLowerCase()
  .replace(/[^\u0000-\u007f]/g, (c) => ('’‘ʼ´'.includes(c) ? "'" : c.normalize('NFD')[0]));

/** Clave fonética solo para búsqueda: pliega consonantes dobles y equivalencia ge/gue (gi/gui). */
export const phonetic = (word) => flat(word)
  .replace(/([bcdfghjklmnpqrstvwxyz])\1+/g, '$1')
  .replace(/gu([ei])/g, 'g$1');

const SAME_PHONETIC = new Map(EQUIVALENT.flatMap((group) => group.map((word) => [phonetic(word), group])));

const WORD = /[a-z\d]+(?:'[a-z\d]+)*/g;
const letter = (c) => c !== undefined && /[a-z\d]/.test(c);
const wordsOf = (text) => text.match(WORD) ?? [];

/** 3, la palabra entera; 2, su comienzo; 1, dentro de otra; 0, no está. */
function quality(text, form, whole) {
  let best = 0;
  for (let i = text.indexOf(form); i >= 0 && best < 3; i = text.indexOf(form, i + 1)) {
    const starts = !letter(text[i - 1]), ends = !letter(text[i + form.length]);
    if (starts && ends) best = 3;
    else if (whole) continue;
    else if (starts && form.length > 2) best = Math.max(best, 2);
    else if (form.length > 3) best = Math.max(best, 1);
  }
  return best;
}
/** Una palabra de la consulta con sus grafías y su singular, que vale solo como palabra entera. */
function token(word, similar) {
  const forms = [...new Set((similar ?? [word]).flatMap((w) => SAME.get(w) ?? SAME_PHONETIC.get(phonetic(w)) ?? [w]))].map((form) => ({ form, whole: false }));
  if (!similar && word.length > 4 && word.endsWith('s')) {
    forms.push({ form: word.slice(0, -1), whole: true });
    if (word.endsWith('es') && word.length > 5) forms.push({ form: word.slice(0, -2), whole: true });
  }
  return { word, forms };
}
const find = (text, { forms }) => Math.max(...forms.map(({ form, whole }) => quality(text, form, whole)));

export function prepare(index) {
  const lines = index.lines.map(flat);
  const record = (kind, key, name, title, aliases, own) => ({ kind, key, name: flat(name), title: flat(title), aliases: flat(aliases), shown: title, lines: own });
  return {
    index, lines,
    records: [
      ...index.files.map(([anchor, name, title, aliases, own]) => record('file', anchor, name, title, aliases, own)),
      ...index.relations.map(([id, label, own]) => record('relation', id, '', label, '', own)),
    ],
  };
}

function vocabulary(base) {
  if (!base.words) {
    base.words = new Map();
    const add = (text, shown) => { for (const m of text.matchAll(WORD)) { const w = base.words.get(m[0]); if (w) w.count++; else base.words.set(m[0], { count: 1, shown: shown.slice(m.index, m.index + m[0].length).toLowerCase() }); } };
    base.lines.forEach((text, i) => add(text, base.index.lines[i]));
    for (const r of base.records) { add(r.title, r.shown.normalize('NFC')); add(r.aliases, r.aliases); }
    base.phonetic = new Map();
    for (const [other, info] of base.words) {
      if (other.length < 4) continue;
      const key = phonetic(other);
      const bucket = base.phonetic.get(key);
      const entry = { other, count: info.count, shown: info.shown };
      if (bucket) bucket.push(entry);
      else base.phonetic.set(key, [entry]);
    }
    for (const bucket of base.phonetic.values()) bucket.sort((a, b) => b.count - a.count);
  }
  return base.words;
}
/** Distancia de edición con trasposiciones; deja de contar al pasar de `limit`. */
export function distance(a, b, limit) {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let before = [], row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    let least = i;
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) next[j] = Math.min(next[j], before[j - 2] + 1);
      least = Math.min(least, next[j]);
    }
    if (least > limit) return limit + 1;
    before = row;
    row = next;
  }
  return row[b.length];
}
function nearest(base, word) {
  const limit = word.length < 4 || /\d/.test(word) ? 0 : word.length < 8 ? 1 : 2;
  if (!limit) return [];
  const words = vocabulary(base);
  const bySound = base.phonetic.get(phonetic(word));
  if (bySound?.length) return bySound.slice(0, 3);
  let best = limit, found = [];
  for (const [other, { count, shown }] of words) {
    if (other.length < 4) continue;
    const d = distance(word, other, best);
    if (d > best) continue;
    if (d < best) { best = d; found = []; }
    found.push({ other, count, shown });
  }
  // a dos letras de distancia, la primera tiene que ser la misma: si no, cualquier palabra corta se parece a otra
  return found.filter(({ other }) => best < 2 || other[0] === word[0]).sort((a, b) => b.count - a.count).slice(0, 3);
}

/**
 * Lo que coincide con la consulta, de lo más cercano a lo menos. `names` mira solo nombre, título y alias.
 * @returns {{hits:{kind:string,key:string,named:boolean,line:number,score:number}[],corrected:string[][],loose:boolean,tokens:any[],phrase:string}}
 */
export function search(base, query, { names = false, fuzzy = true } = {}) {
  const phrase = flat(query).replace(/["«»“”]/g, ' ').replace(/\s+/g, ' ').trim();
  const all = wordsOf(phrase), kept = all.filter((w) => !EMPTY.has(w));
  let tokens = [...new Set(kept.length ? kept : all)].map((w) => token(w));
  const corrected = [];
  if (!tokens.length) return { hits: [], corrected, loose: false, tokens, phrase };
  const measure = () => tokens.map((t) => ({
    lines: names ? null : base.lines.map((text) => find(text, t)),
    heads: base.records.map((r) => Math.max(3 * find(r.title, t), 2.6 * find(r.aliases, t), r.name && r.name.split('-').includes(t.word) ? 8 : 0)),
  }));
  let seen = measure();
  if (fuzzy) {
    tokens = tokens.map((t, i) => {
      if (seen[i].heads.some(Boolean) || seen[i].lines?.some(Boolean)) return t;
      const near = nearest(base, t.word);
      if (!near.length) return t;
      corrected.push([t.word, near[0].shown]);
      return { ...token(t.word, near.map((n) => n.other)), word: near[0].other };
    });
    if (corrected.length) seen = measure();
  }
  const said = tokens.length > 1 ? corrected.reduce((text, [from, to]) => text.replace(from, flat(to)), phrase) : '';
  const collect = (loose) => base.records.map((r, at) => {
    let score = 0, matched = 0, named = true;
    for (const { lines, heads } of seen) {
      const head = heads[at];
      let own = 0, times = 0;
      if (lines) for (const l of r.lines) if (lines[l]) { own = Math.max(own, lines[l]); times++; }
      if (!head) named = false;
      if (!head && !own) { if (!loose) return null; continue; }
      matched++;
      score += head * 4 + own + Math.min(times, 6) * 0.2;
    }
    if (!matched) return null;
    if (r.name && (r.name === phrase || r.title === phrase || r.aliases.split(' · ').includes(phrase))) score += 60;
    else if (r.name.startsWith(phrase)) score += 12;
    let line = -1, best = 0;
    if (!names) for (const l of r.lines) {
      const value = seen.reduce((sum, { lines }) => sum + (lines[l] ? 4 + lines[l] : 0), 0) + (said && base.lines[l].includes(said) ? 40 : 0);
      if (value > best) { best = value; line = l; }
    }
    if (said) score += r.title.includes(said) || r.aliases.includes(said) ? 40 : best >= 40 ? 20 : 0;
    // una fuente se llama como su referencia y una conexión por lo que une: antes van las piezas
    if (r.kind === 'relation') score *= 0.5;
    else if (r.key.startsWith('f-')) score *= 0.2;
    if (loose) score += matched * 100;
    return { kind: r.kind, key: r.key, named: named && matched === tokens.length, line, score };
  }).filter(Boolean).sort((a, b) => b.score - a.score);
  let hits = collect(false);
  const loose = !hits.length && tokens.length > 1;
  if (loose) hits = collect(true);
  return { hits, corrected, loose: loose && hits.length > 0, tokens, phrase: said };
}

/** El pedazo de la frase donde está lo buscado, en partes: `[texto, coincide]`. */
export function excerpt(base, result, line, width = 150) {
  if (line < 0) return [];
  const shown = base.index.lines[line], text = base.lines[line], spots = [];
  for (const { forms } of result.tokens) for (const { form, whole } of forms)
    for (let i = text.indexOf(form); i >= 0; i = text.indexOf(form, i + form.length)) {
      const starts = !letter(text[i - 1]), ends = !letter(text[i + form.length]);
      if (whole ? starts && ends : starts || form.length > 3) spots.push([i, i + form.length]);
    }
  spots.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const said = result.phrase ? text.indexOf(result.phrase) : -1;
  const first = said >= 0 ? said : spots[0]?.[0] ?? 0;
  let from = Math.max(0, Math.min(first - Math.round(width / 3), shown.length - width)), to = Math.min(shown.length, from + width);
  while (from > 0 && from < first && /\S/.test(shown[from - 1])) from++;
  while (to < shown.length && /\S/.test(shown[to])) to++;
  const parts = [];
  let at = from;
  if (from) parts.push(['… ', false]);
  for (const [a, b] of spots) {
    if (a < at || b > to) continue;
    if (a > at) parts.push([shown.slice(at, a), false]);
    parts.push([shown.slice(a, b), true]);
    at = b;
  }
  parts.push([shown.slice(at, to) + (to < shown.length ? ' …' : ''), false]);
  return parts.filter(([t]) => t);
}
