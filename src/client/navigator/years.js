/** El año y el siglo de una fecha ya abierta: «marzo de 1616», «440 a. C. (aproximada)», «siglo IV d. C.». */
export function yearOf(date) {
  const roman = n => [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]].reduce((out, [v, r]) => { while (n >= v) { out += r; n -= v; } return out; }, "");
  const [, year, before] = /(\d{3,5})( a\. C\.)?/.exec(date ?? "") ?? [], [, century] = /siglo ([IVX]+)/.exec(date ?? "") ?? [];
  if (year) return { label: year + (before ?? ""), century: before ? "a. C." : "s. " + roman(Math.ceil(year / 100)) };
  return century ? { label: "s. " + century, century: "s. " + century } : null;
}
