// La escena se arma una sola vez por build y se empaqueta igual en sus dos archivos: la escena
// (/data/navigator-spine.json) y el detalle por reglas (/data/navigator-detalle.json).
import { defaultRepository as repo } from "./repository";
// @ts-ignore Build-only procedural geometry; never shipped as client code.
import { makeScene } from "./navigator-model.mjs";
import { gzipSync } from "node:zlib";

let once: any = null;
/** La escena de la espina, con cuatro decimales (subpíxel en el máximo acercamiento). */
export function espina() {
  once ??= JSON.parse(
    JSON.stringify(makeScene("espina", repo.getAllNodes(), repo.getAllRelations()), (_key, value) =>
      typeof value === "number" ? Math.round(value * 10000) / 10000 : value,
    ),
  );
  return once;
}

/* Un giro como cuaternión. De sus cuatro números viajan tres, en 16 bits: el mayor se deja fuera y se rehace con
 * la raíz, que ahí es estable (lo que viaja queda entre ±0,7071). El primer número dice cuál se dejó. */
const Q = 46340;
export function quaternion(m: number[]) {
  const [a, b, c, d, e, f, g, h, i] = [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]], t = a + e + i;
  let q: number[];
  if (t > 0) { const s = Math.sqrt(t + 1) * 2; q = [(h - f) / s, (c - g) / s, (d - b) / s, s / 4]; }
  else if (a > e && a > i) { const s = Math.sqrt(1 + a - e - i) * 2; q = [s / 4, (b + d) / s, (c + g) / s, (h - f) / s]; }
  else if (e > i) { const s = Math.sqrt(1 + e - a - i) * 2; q = [(b + d) / s, s / 4, (f + h) / s, (c - g) / s]; }
  else { const s = Math.sqrt(1 + i - a - e) * 2; q = [(c + g) / s, (f + h) / s, s / 4, (d - b) / s]; }
  const l = Math.hypot(...q);
  q = q.map((v) => v / l);
  let k = 0;
  for (let j = 1; j < 4; j++) if (Math.abs(q[j]) > Math.abs(q[k])) k = j;
  const sign = q[k] < 0 ? -1 : 1;
  return [k, ...q.filter((_, j) => j !== k).map((v) => Math.round(v * sign * Q))];
}

/** Volúmenes en columnas con deltas y varints. Las bases de giro van en un diccionario, cada una como cuaternión
 * (`volumeEncoding` 3): un byte por base con el número que se dejó fuera y tres columnas en dos planos de bytes. */
export function packVolumes(items: any[]) {
  const bases: number[][] = [], basisIds = new Map<string, number>();
  const palette = [...new Set(items.map((o: any) => o.c))];
  const rows = items.map((o: any) => {
    const key = JSON.stringify(o.m);
    if (!basisIds.has(key)) { basisIds.set(key, bases.length); bases.push(quaternion(o.m)); }
    return [...o.p, ...o.s, palette.indexOf(o.c), o.t, o.id, o.g, basisIds.get(key), o.mesh, ...(o.flow ? [o.flow] : [])];
  });
  const flowNames = ["", ...new Set(rows.map((r: any[]) => r[12]).filter(Boolean))], bytes: number[] = [];
  for (const q of bases) bytes.push(q[0]);
  for (let col = 1; col < 4; col++) {
    const values = bases.map((q) => (q[col] << 1) ^ (q[col] >> 31));
    for (let shift = 0; shift < 16; shift += 8) for (const v of values) bytes.push((v >>> shift) & 255);
  }
  for (let col = 0; col < 13; col++) {
    let last = 0;
    for (const row of rows) {
      const n = col < 6 ? Math.round(row[col] * 10000) : col === 12 ? flowNames.indexOf(row[col] || "") : row[col],
        d = (col >= 3 && col <= 7) || col >= 11 ? n : n - last;
      last = n;
      let u = (d << 1) ^ (d >> 31);
      while (u > 127) { bytes.push((u & 127) | 128); u >>>= 7; }
      bytes.push(u);
    }
  }
  return { palette, volumes: gzipSync(Buffer.from(bytes), { level: 9 }).toString("base64"), volumeEncoding: 3, basisCount: bases.length, volumeCount: rows.length, flowNames };
}

/* Los puntos extremos de la máquina, para encuadrarla: de las ocho esquinas de cada volumen, la más lejana en
 * cada una de 160 direcciones repartidas en la esfera. Antes los buscaba la consola al arrancar. Al centímetro. */
export function hullOf(items: any[]) {
  const corners: number[][] = [];
  for (const o of items)
    for (const x of [-0.5, 0.5]) for (const y of [-0.5, 0.5]) for (const z of [-0.5, 0.5])
      corners.push([0, 1, 2].map((k) => o.p[k] + o.m[k] * x * o.s[0] + o.m[3 + k] * y * o.s[1] + o.m[6 + k] * z * o.s[2]));
  const keep = new Set<number>(), N = 160;
  for (let i = 0; i < N; i++) {
    const zz = 1 - (2 * (i + 0.5)) / N, rr = Math.sqrt(1 - zz * zz), a = i * 2.399963, d = [Math.cos(a) * rr, Math.sin(a) * rr, zz];
    let best = -Infinity, k = 0;
    for (let j = 0; j < corners.length; j++) { const p = corners[j], v = p[0] * d[0] + p[1] * d[1] + p[2] * d[2]; if (v > best) { best = v; k = j; } }
    keep.add(k);
  }
  return [...keep].flatMap((k) => corners[k].map((v) => Math.round(v * 100) / 100));
}
