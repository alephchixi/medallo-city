/* El detalle por reglas. Un molde (un tramo de la tabla de moldes) se copia muchas veces, y lo que viaja es la
 * regla, no las copias. Lo menudo pasa después al tercero (`levels`). */
import { at } from "./motion.js";
import { STRIDE, levels } from "./unpack.js";
const TAU = Math.PI * 2, I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
/** Azar con semilla, en enteros de 32 bits: da lo mismo en el build y en cualquier navegador. */
export function rnd(seed, k) {
  let t = (seed + Math.imul(k + 1, 0x9e3779b9)) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
/** Un giro de `a` radianes alrededor de un eje unitario, por columnas. */
const turn = ([x, y, z], a) => {
  const c = Math.cos(a), s = Math.sin(a), d = 1 - c;
  return [c + x * x * d, y * x * d + z * s, z * x * d - y * s, x * y * d - z * s, c + y * y * d, z * y * d + x * s, x * z * d + y * s, y * z * d - x * s, c + z * z * d];
};
export const apply = (A, v) => [A[0] * v[0] + A[3] * v[1] + A[6] * v[2], A[1] * v[0] + A[4] * v[1] + A[7] * v[2], A[2] * v[0] + A[5] * v[1] + A[8] * v[2]];
/** Las copias de una regla que siembra: 13 números por copia. Una matriz de 3 × 3 por columnas (giro y tamaño), un
 * traslado y el nivel. Cada volumen del molde va a A·p + t, y sus ejes, a A·eje. */
export function sow(rule, tables = []) {
  const [kind, , , lv] = rule, out = [];
  const push = (A, t, k) => out.push(...A, ...t, lv ? lv - 1 : k % 2);
  // (girar o agrandar alrededor de un punto c: A·(p − c) + c)
  const about = (A, c, d = [0, 0, 0]) => { const q = apply(A, c); return [c[0] - q[0] + d[0], c[1] - q[1] + d[1], c[2] - q[2] + d[2]]; };
  if (kind === 1) {
    const [, , , , nu, nv, ux, uy, uz, vx, vy, vz] = rule;
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) push(I, [ux * i + vx * j, uy * i + vy * j, uz * i + vz * j], i + j);
  } else if (kind === 2) {
    const [, , , , n, cx, cy, cz, ax, ay, az, arc = TAU] = rule;
    // (el eje viaja con cuatro decimales: se vuelve a llevar a largo uno)
    const l = Math.hypot(ax, ay, az) || 1;
    for (let k = 0; k < n; k++) { const A = turn([ax / l, ay / l, az / l], (arc * k) / n); push(A, about(A, [cx, cy, cz]), k); }
  } else if (kind === 3) {
    const [, , , , n, seed, cx, cy, cz, ux, uy, uz, vx, vy, vz, jitter = 0] = rule;
    const w = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx], l = Math.hypot(...w) || 1, axis = w.map((v) => v / l);
    for (let k = 0; k < n; k++) {
      const a = rnd(seed, k * 4) - 0.5, b = rnd(seed, k * 4 + 1) - 0.5, s = 1 + jitter * (rnd(seed, k * 4 + 3) * 2 - 1), A = turn(axis, rnd(seed, k * 4 + 2) * TAU).map((v) => v * s);
      push(A, about(A, [cx, cy, cz], [ux * a + vx * b, uy * a + vy * b, uz * a + vz * b]), k);
    }
  } else if (kind === 4) {
    const [, , , , route, n, from = 0, to = 1, side = 0, lift = 0] = rule, table = tables[route];
    if (table) for (let k = 0; k < n; k++) { const f = at(table, from + ((to - from) * (k + 0.5)) / n), d = apply(f.m, [side, lift, 0]); push(f.m, [f.p[0] + d[0], f.p[1] + d[1], f.p[2] + d[2]], k); }
  }
  return out;
}
/* `tables`: las rutas vueltas a muestrear (motion.js), para la clase 4. */
export function expand(T, rules, seeds = [], tables = []) {
  const sown = seeds.map((s) => sow(s, tables));
  let n = 0;
  for (const r of rules) n += r[1] * r[2];
  seeds.forEach((s, i) => (n += s[2] * (sown[i].length / 13)));
  const a = new Float32Array(n * STRIDE), mesh = new Uint8Array(n), level = new Uint8Array(n);
  let o = 0;
  for (const [start, count, copies, dx, dy, dz, spin, cx, cy, lv] of rules)
    for (let k = 0; k < copies; k++) {
      const c = Math.cos(spin * k), si = Math.sin(spin * k);
      for (let j = start; j < start + count; j++, o++) {
        const i = j * STRIDE, t = o * STRIDE;
        for (let v = 0; v < STRIDE; v++) a[t + v] = T.a[i + v];
        // el centro gira alrededor de (cx, cy); los tres ejes, alrededor del origen
        if (spin) for (let v = 0; v < 12; v += 3) { const x = T.a[i + v] - (v ? 0 : cx), y = T.a[i + v + 1] - (v ? 0 : cy); a[t + v] = x * c - y * si + (v ? 0 : cx); a[t + v + 1] = x * si + y * c + (v ? 0 : cy); }
        a[t] += dx * k; a[t + 1] += dy * k; a[t + 2] += dz * k;
        mesh[o] = T.mesh[j]; level[o] = lv ? lv - 1 : k % 2;
      }
    }
  seeds.forEach(([, start, count], s) => {
    const P = sown[s];
    for (let c = 0; c < P.length; c += 13)
      for (let j = start; j < start + count; j++, o++) {
        const i = j * STRIDE, t = o * STRIDE;
        for (let v = 12; v < STRIDE; v++) a[t + v] = T.a[i + v];
        for (let v = 0; v < 12; v += 3) {
          const x = T.a[i + v], y = T.a[i + v + 1], z = T.a[i + v + 2];
          a[t + v] = P[c] * x + P[c + 3] * y + P[c + 6] * z + (v ? 0 : P[c + 9]);
          a[t + v + 1] = P[c + 1] * x + P[c + 4] * y + P[c + 7] * z + (v ? 0 : P[c + 10]);
          a[t + v + 2] = P[c + 2] * x + P[c + 5] * y + P[c + 8] * z + (v ? 0 : P[c + 11]);
        }
        mesh[o] = T.mesh[j]; level[o] = P[c + 12];
      }
  });
  return levels({ n, a, mesh, flow: new Uint8Array(n), level });
}
