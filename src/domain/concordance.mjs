const plain = text => text.normalize('NFC').toLowerCase();
export const fold = text => plain(text).normalize('NFD').replace(/\p{M}+/gu, '');
export const words = text => [...text.matchAll(/[\p{L}\p{N}\p{M}]+/gu)];

export function phrase(query, { accents = true, variants = false } = {}) {
  const normalize = accents ? plain : fold;
  const terms = words(normalize(query)).map(m => m[0]);
  const options = terms.map(word => variants && ['medallo', 'metrallo'].includes(word) ? ['medallo', 'metrallo'] : [word]);
  function* matches(text, fixed) {
    const spans = words(text);
    for (let i = 0; options.length && i < spans.length; i++) {
      if (!options.every((opts, k) => spans[i + k] && opts.includes(normalize(spans[i + k][0])))) continue;
      const last = spans[i + terms.length - 1], right = spans[Math.min(spans.length - 1, i + terms.length + 5)];
      yield {
        match: text.slice(spans[i].index, last.index + last[0].length),
        context: fixed ? text : text.slice(spans[Math.max(0, i - 6)].index, right.index + right[0].length),
      };
    }
  }
  return { head: options[0] ?? [], matches };
}
