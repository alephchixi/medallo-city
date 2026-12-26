/* Límites de fecha con años antes de la era común, década y siglo. Valor de un límite: - «AAAA», «AAAA-MM»,
 * «AAAA-MM-DD»: era común, como hasta ahora. - «-AAAA»: año antes de la era común en la numeración de los
 * historiadores, sin año 0 («-0440» = 440 a. C.). Solo con precisión de año o de siglo. - década: «1980» con
 * precisión `decade` (1980–1989). Solo era común. - siglo: el primer año del siglo ordinal. «1601» = siglo XVII
 * (1601–1700); «-0500» = siglo V a. C. (500–401 a. C.). Las fechas de radiocarbono no son límites: se registran
 * aparte (`radiocarbon`) con la calibración o conversión que publica la fuente. El sistema no calibra ni
 * convierte. */
export interface BoundLike { value: string; precision: string }
// Años 1–99.999; cuatro dígitos hasta 9999, cinco sin cero inicial. El límite explícito mantiene todos los
// intervalos dentro del rango seguro de Date.
export const BOUND_VALUE = /^-?(?:\d{4}|[1-9]\d{4})(?:-\d{2}(?:-\d{2})?)?$/;

interface Parsed { bce: boolean; year: number; month: number; day: number }
function parse(value: string): Parsed | null {
  if (!BOUND_VALUE.test(value)) return null;
  const bce = value.startsWith('-');
  const [y, m = '1', d = '1'] = value.replace(/^-/, '').split('-');
  return { bce, year: Number(y), month: Number(m), day: Number(d) };
}
/** Año astronómico: 1 a. C. = 0, 2 a. C. = −1. */
const astronomical = (p: Parsed) => (p.bce ? 1 - p.year : p.year);
function utc(year: number, month = 1, day = 1): number {
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  date.setUTCHours(0, 0, 0, 0);
  return date.getTime();
}

export function validBound(bound: BoundLike): boolean {
  const p = parse(bound.value);
  if (!p || p.year === 0) return false;
  const parts = bound.value.replace(/^-/, '').split('-').length;
  switch (bound.precision) {
    case 'year': return parts === 1;
    case 'decade': return parts === 1 && !p.bce && p.year % 10 === 0;
    case 'century': return parts === 1 && (p.bce ? p.year % 100 === 0 : (p.year - 1) % 100 === 0);
    case 'month': return parts === 2 && !p.bce && p.month >= 1 && p.month <= 12;
    case 'day': {
      if (parts !== 3 || p.bce) return false;
      const date = new Date(utc(p.year, p.month, p.day));
      return date.getUTCFullYear() === p.year && date.getUTCMonth() + 1 === p.month && date.getUTCDate() === p.day;
    }
    default: return false;
  }
}

/** Intervalo cubierto por el límite, en milisegundos UTC (inicio y último instante). */
export function boundRange(bound: BoundLike): [number, number] {
  const p = parse(bound.value);
  if (!p || !validBound(bound)) throw new Error(`Límite de fecha inválido: ${bound.value}`);
  const y = astronomical(p);
  const span = ({ decade: 10, century: 100 } as Record<string, number>)[bound.precision] ?? 1;
  if (bound.precision === 'day') return [utc(y, p.month, p.day), utc(y, p.month, p.day + 1) - 1];
  if (bound.precision === 'month') return [utc(y, p.month), utc(y, p.month + 1) - 1];
  // Un siglo a. C. se nombra por su primer año (el más antiguo): 500 a. C. abre el siglo V a. C.
  return [utc(y), utc(y + span) - 1];
}

export const isBce = (bound: BoundLike | null | undefined) => !!bound?.value.startsWith('-');

const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
function roman(n: number): string {
  const table: Array<[number, string]> = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let out = '';
  for (const [value, glyph] of table) while (n >= value) { out += glyph; n -= value; }
  return out;
}

/**
 * Etiqueta legible de un límite. `withEra` añade «d. C.» a los límites de la era común
 * cuando el intervalo también tiene un límite antes de la era común.
 */
export function boundLabel(bound: BoundLike, withEra = false): string {
  const p = parse(bound.value);
  if (!p) return bound.value;
  const era = p.bce ? ' a. C.' : withEra || p.year < 1000 ? ' d. C.' : '';
  switch (bound.precision) {
    case 'day': return `${p.day} de ${MONTHS[p.month - 1]} de ${p.year}`;
    case 'month': return `${MONTHS[p.month - 1]} de ${p.year}`;
    case 'decade': return `década de ${p.year}`;
    case 'century': return `siglo ${roman(p.bce ? p.year / 100 : (p.year - 1) / 100 + 1)}${era}`;
    default: return `${p.year}${era}`;
  }
}

/** Clave numérica para ordenar por el inicio de un límite; sin límite va al final. */
export function boundSortKey(bound: BoundLike | null | undefined): number {
  return bound ? boundRange(bound)[0] : Number.POSITIVE_INFINITY;
}

/** Miles con punto, como los publica la fuente («2.390 ± 110 AP»). */
export function formatAge(n: number): string {
  return n >= 1000 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') : String(n);
}

const NODE_PRECISION_LABEL: Record<string, string> = { day: 'día', month: 'mes', year: 'año', decade: 'década', century: 'siglo', range: 'intervalo', unknown: 'indeterminada' };
const NODE_STATUS_LABEL: Record<string, string> = { documented: 'documentada', approximate: 'aproximada', disputed: 'disputada', unknown: 'desconocida' };

/** Temporalidad de un nodo en español; los valores que no son límites se muestran tal cual. */
export function historicalTimeLabel(time: { start: string | null; end: string | null; precision: string; status: string }): string {
  const precisionOf = (value: string) => {
    const parts = value.replace(/^-/, '').split('-').length;
    return time.precision === 'decade' || time.precision === 'century' ? time.precision : parts === 3 ? 'day' : parts === 2 ? 'month' : 'year';
  };
  const withEra = [time.start, time.end].some(v => v?.startsWith('-'));
  const one = (value: string | null) => {
    if (!value) return null;
    const bound = { value, precision: precisionOf(value) };
    return validBound(bound) ? boundLabel(bound, withEra) : value;
  };
  const start = one(time.start), end = one(time.end);
  const span = start ? (end && end !== start ? `${start} – ${end}` : start) : end ?? 'Indeterminada';
  return `${span} · precisión: ${NODE_PRECISION_LABEL[time.precision] ?? time.precision} · ${NODE_STATUS_LABEL[time.status] ?? time.status}`;
}
