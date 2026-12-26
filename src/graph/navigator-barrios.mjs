// Los mundos más llenos. Alrededor de la losa de cada bahía, en lo que queda libre dentro del bucle de su
// circulación, crecen barrios en terrazas que bajan como una ladera, cada uno con la casa de su época: bohíos con
// sus sembrados en el Sitio de Aná, casas de tapia y teja en la Villa, casas obreras en La Pequeña Detroit, casas
// de vereda en La Eterna, ladrillo y zinc en Metrallo, obra a medio hacer en Mierdallo, torres en Medallo City y
// bloques de vidrio en Medellinnovation. Desde La Pequeña Detroit hay calzadas con los vehículos de cada bahía
// estacionados; debajo de la losa, el subsuelo (agua, alcantarillado, energía y telecomunicaciones), y encima de
// los barrios, sus cables. En el Sitio de Aná, más caminos de lajas y acequias; en la Villa, sus caminos y una
// recua en descanso. Es presentación: cada barrio se ata a una pieza o a una afirmación que ya existe. Una casa
// solo se pone donde no toca nada: ni una pieza, ni una circulación, ni la columna de un mundo. Todo va por
// reglas, en el archivo de detalle, y no es de ninguna pieza: es suelo de su bahía.
import { KITS } from "./navigator-kits.mjs";

const STEP = 0.55;
/** La separación entre filas: en el Sitio de Aná y en la Villa cada terraza lleva, además de las casas, su camino (y en
 * Aná su sembrado y su acequia). */
const ROW = [1.3, 0.95, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6];
/** Lo que va en la terraza de una fila, delante (−) o detrás (+) de las casas: [desde, hasta] en y, respecto de la fila. */
const BAND = { 0: [-0.36, 0.62], 1: [-0.42, 0.2] };
/** La casa de cada bahía: su ancho, su fondo y su alto (para no tocar nada) y cómo se dibuja, con el suelo en z. */
export const HOUSES = [
  // 0 · Sitio de Aná: el bohío, redondo y de paja, con su sembrado al lado
  { w: 0.4, d: 0.4, h: 0.52, ground: [0x6b5132, 17], draw: (T, x, y, z, v) => { T.cylinder(x, y, z + 0.13, 0.15, 0.26, 0x9a7b4f, 0); T.shape([x, y, z + 0.38], [0.4, 0.4, 0.26], v ? 0xb89a55 : 0xa88a48, 4, 6); } }, // El techo de paja es un cono (malla 6) 1 · la Villa: la casa de tapia blanca, con su techo de teja a dos aguas y
 // su puerta
  { w: 0.44, d: 0.36, h: 0.42, ground: [0x6b5132, 17], draw: (T, x, y, z, v) => { T.box(x, y, z + 0.13, 0.42, 0.32, 0.26, 0xe9e2cf, 1); T.shape([x, y, z + 0.33], [0.46, 0.4, 0.14], 0xb0532c, 12, 4); /* El techo a dos aguas es una cuña (malla 4), no dos tablas */ T.box(x + (v ? 0.1 : -0.1), y - 0.165, z + 0.08, 0.08, 0.012, 0.15, 0x3a2a22, 0); } },
  // 2 · La Pequeña Detroit: la casa obrera de ladrillo, en hilera, con su chimenea
  { w: 0.42, d: 0.36, h: 0.56, ground: [0x5a5f66, 16], draw: (T, x, y, z, v) => { T.box(x, y, z + 0.17, 0.4, 0.34, 0.34, 0xb0603a, 2); T.box(x, y, z + 0.365, 0.44, 0.38, 0.05, 0x5a5f66, 13); T.box(x + (v ? 0.12 : -0.12), y + 0.08, z + 0.46, 0.06, 0.06, 0.18, 0x2b302b, 8); } },
  // 3 · La Eterna: la casa de vereda, blanca con zócalo verde, techo de teja y sus flores
  { w: 0.42, d: 0.36, h: 0.44, ground: [0x6b5132, 17], draw: (T, x, y, z, v) => { T.box(x, y, z + 0.12, 0.38, 0.3, 0.24, 0xf2ede0, 1); T.box(x, y, z + 0.03, 0.39, 0.31, 0.06, 0x2f9a6c, 0); T.shape([x, y, z + 0.305], [0.42, 0.38, 0.13], 0xb0532c, 12, 4); T.shape([x + (v ? 0.12 : -0.12), y - 0.19, z + 0.06], [0.1, 0.08, 0.08], v ? 0xde4f9e : 0xf28a1e, 4, 3); } },
  // 4 · Metrallo: el bloque de ladrillo de la ladera, de uno o dos pisos, con techo de zinc y su tanque
  { w: 0.4, d: 0.36, h: 0.72, ground: [0x5a5f66, 16], draw: (T, x, y, z, v) => { const h = v ? 0.56 : 0.32; T.box(x, y, z + h / 2, 0.36, 0.32, h, 0xb5654a, 2); T.box(x, y, z + h + 0.015, 0.4, 0.36, 0.03, 0x9aa3a3, 13); T.cylinder(x + 0.1, y + 0.06, z + h + 0.08, 0.06, 0.1, 0x2a2f33, 8); } },
  // 5 · Mierdallo: la obra a medio hacer, de concreto, con las varillas al aire y la mala hierba
  { w: 0.4, d: 0.36, h: 0.5, ground: [0x5a5f66, 16], draw: (T, x, y, z, v) => { T.box(x, y, z + 0.15, 0.38, 0.34, 0.3, 0x8f9590, 16); for (const s of [-1, 1]) T.box(x + s * 0.14, y + s * 0.1, z + 0.38, 0.015, 0.015, 0.16, 0x7a3b22, 5); T.shape([x - 0.1, y - 0.18, z + 0.05], [0.12, 0.08, 0.1], v ? 0x9dbd37 : 0x3e9c54, 4, 2); } },
  // 6 · Medallo City: el edificio de apartamentos, bajo para no tapar las piezas de las repisas, con su remate
  { w: 0.36, d: 0.34, h: 0.66, ground: [0x5a5f66, 16], draw: (T, x, y, z, v) => { const h = v ? 0.6 : 0.42; T.box(x, y, z + h / 2, 0.32, 0.3, h, 0xcfd3d0, 3); T.box(x, y, z + h + 0.02, 0.34, 0.32, 0.04, 0x5a5f66, 8); } },
  // 7 · Medellinnovation: el bloque de vidrio del distrito, con sus equipos en el techo
  { w: 0.42, d: 0.36, h: 0.62, ground: [0x5a5f66, 16], draw: (T, x, y, z, v) => { const h = v ? 0.54 : 0.4; T.box(x, y, z + h / 2, 0.4, 0.34, h, 0x2a5f73, 14); T.box(x + 0.08, y, z + h + 0.035, 0.14, 0.12, 0.07, 0x7c8a8a, 5); } },
];
/* Lo que se ve de cerca en la casa de cada bahía, en su fachada (el suelo en z): la puerta, las ventanas y lo que
 * hay en la entrada. Va en el nivel de cerca y no cambia la casa. */
export const FACHADAS = [
  (T, x, y, z) => { T.box(x, y - 0.152, z + 0.08, 0.07, 0.012, 0.15, 0x2a1f16, 8); T.cylinder(x + 0.21, y - 0.1, z + 0.035, 0.035, 0.07, 0xb0603a, 17); },
  (T, x, y, z) => { T.box(x, y - 0.164, z + 0.15, 0.07, 0.012, 0.07, 0x4a3423, 0); T.cylinder(x + 0.16, y - 0.2, z + 0.03, 0.03, 0.06, 0xb0603a, 17); },
  (T, x, y, z) => { T.box(x - 0.1, y - 0.174, z + 0.08, 0.07, 0.012, 0.15, 0x3a2a20, 0); for (const dx of [0.02, 0.12]) T.box(x + dx, y - 0.174, z + 0.2, 0.06, 0.012, 0.08, 0x9fd6e0, 3); },
  (T, x, y, z) => { T.box(x, y - 0.154, z + 0.075, 0.07, 0.012, 0.14, 0x2f9a6c, 0); T.box(x + 0.11, y - 0.154, z + 0.14, 0.06, 0.012, 0.06, 0x2f9a6c, 0); T.box(x - 0.11, y - 0.154, z + 0.14, 0.06, 0.012, 0.06, 0x2f9a6c, 0); },
  (T, x, y, z) => { T.box(x - 0.08, y - 0.164, z + 0.075, 0.07, 0.012, 0.14, 0x20262a, 8); T.box(x + 0.08, y - 0.164, z + 0.17, 0.08, 0.012, 0.07, 0x20262a, 8); T.box(x + 0.08, y - 0.171, z + 0.17, 0.09, 0.006, 0.012, 0x7c8a8a, 5); },
  (T, x, y, z) => { T.box(x - 0.08, y - 0.174, z + 0.08, 0.08, 0.012, 0.15, 0x15191a, 8); T.box(x + 0.08, y - 0.174, z + 0.18, 0.09, 0.012, 0.08, 0x15191a, 8); },
  (T, x, y, z) => { for (const dz of [0.1, 0.22, 0.34]) T.box(x, y - 0.154, z + dz, 0.26, 0.012, 0.045, 0x7fe9f0, 3); },
  (T, x, y, z) => { for (const dx of [-0.12, -0.04, 0.04, 0.12]) T.box(x + dx, y - 0.174, z + 0.2, 0.014, 0.014, 0.36, 0xcfd6d8, 5); },
];
/** Juntas constructivas de cerca. Cada remate acompaña al molde de su propia terraza. */
export const REMATES = [
  // La corona de barro recibe la paja bajo la cubierta cónica.
  (T, x, y, z) => T.cylinder(x, y, z + 0.248, 0.166, 0.026, 0x806447, 17),
  // La madera sombrea el alero y enmarca por debajo el postigo.
  (T, x, y, z) => {
    T.box(x, y - 0.153, z + 0.261, 0.42, 0.022, 0.026, 0x694331, 0);
    T.box(x, y - 0.172, z + 0.104, 0.092, 0.016, 0.024, 0x836445, 0);
  },
  // El dintel de hierro reúne la pareja de ventanas de la casa obrera.
  (T, x, y, z) => T.box(x + 0.07, y - 0.17, z + 0.245, 0.188, 0.02, 0.022, 0x59615b, 5),
  // La coronación verde hace sombra sobre la unión del muro y el zócalo.
  (T, x, y, z) => T.box(x, y - 0.151, z + 0.062, 0.38, 0.028, 0.018, 0x3a7859, 0),
  // El zinc dobla sobre la cara del ladrillo.
  (T, x, y, z, alto) => T.box(x, y - 0.163, z + (alto ? 0.56 : 0.32), 0.4, 0.03, 0.038, 0x75817e, 13),
  // La junta del encofrado queda por debajo de los arranques de varilla.
  (T, x, y, z) => {
    T.box(x, y - 0.165, z + 0.262, 0.38, 0.02, 0.034, 0x515959, 16);
    for (const lado of [-1, 1]) T.box(x + lado * 0.14, y + lado * 0.1, z + 0.308, 0.055, 0.055, 0.024, 0x716350, 16);
  },
  // Un perfil bajo el remate acusa el vuelo, sin subir la altura de la casa.
  (T, x, y, z, alto) => T.box(x, y - 0.151, z + (alto ? 0.6 : 0.42) - 0.016, 0.33, 0.024, 0.045, 0x83908b, 5),
  // El travesaño de fachada y el asiento del equipo de cubierta tienen distinto material.
  (T, x, y, z, alto) => {
    const h = alto ? 0.54 : 0.4;
    T.box(x, y - 0.171, z + h - 0.025, 0.38, 0.022, 0.034, 0x93a6a7, 5);
    T.box(x + 0.08, y, z + h + 0.006, 0.163, 0.14, 0.017, 0x253b41, 8);
  },
];
/* El vehículo estacionado de cada bahía: el mismo de su bucle. Aná y la Villa no tienen. */
export const PARKED = { 2: ["car", "moto"], 3: ["chiva", "car"], 4: ["moto", "bus"], 5: ["bus", "car"], 6: ["electrico", "car"], 7: ["car", "moto"] };
/** Lo que corre por el subsuelo de una bahía, desde que EPM reunió en una sola empresa «el agua, el alcantarillado, la
 * energía y las telecomunicaciones» (pieza «EPM como matriz técnica y corporativa»). */
export const UNDER = [[0x2bd0ca, 0.07], [0x6a8a6a, 0.09], [0x6dff8a, 0.045], [0x52c8d1, 0.035]];

/** Un índice por celdas: qué volúmenes caen cerca de una caja del mundo. */
function grid(boxes, cell = 1) {
  const map = new Map(), key = (i, j, k) => `${i},${j},${k}`;
  boxes.forEach((b, n) => { for (let i = Math.floor((b.p[0] - b.h[0]) / cell); i <= Math.floor((b.p[0] + b.h[0]) / cell); i++) for (let j = Math.floor((b.p[1] - b.h[1]) / cell); j <= Math.floor((b.p[1] + b.h[1]) / cell); j++) for (let k = Math.floor((b.p[2] - b.h[2]) / cell); k <= Math.floor((b.p[2] + b.h[2]) / cell); k++) { const q = key(i, j, k); if (!map.has(q)) map.set(q, []); map.get(q).push(n); } });
  return (lo, hi) => { const seen = new Set(), out = []; for (let i = Math.floor(lo[0] / cell); i <= Math.floor(hi[0] / cell); i++) for (let j = Math.floor(lo[1] / cell); j <= Math.floor(hi[1] / cell); j++) for (let k = Math.floor(lo[2] / cell); k <= Math.floor(hi[2] / cell); k++) for (const n of map.get(key(i, j, k)) ?? []) if (!seen.has(n)) { seen.add(n); const b = boxes[n]; if ([0, 1, 2].every((a) => b.p[a] + b.h[a] > lo[a] && b.p[a] - b.h[a] < hi[a])) out.push(n); } return out; };
}
const segDist = (a, b, p) => { const d = b.map((v, k) => v - a[k]), L = d[0] * d[0] + d[1] * d[1] + d[2] * d[2], u = L ? Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1] + (p[2] - a[2]) * d[2]) / L)) : 0; return Math.hypot(p[0] - a[0] - d[0] * u, p[1] - a[1] - d[1] * u, p[2] - a[2] - d[2] * u); };

export function barrios(T, { items, copies, routes, kept, positions, bases }) {
  const { box, beam, cylinder, shape, rep, at, as } = T;
  const half3 = (o) => [0, 1, 2].map((k) => [0, 1, 2].reduce((t, j) => t + (Math.abs(o.m[j * 3 + k]) * o.s[j]) / 2, 0));
  const all = [...items, ...copies], near = grid(all.map((o) => ({ p: o.p, h: half3(o) })));
  /** ¿Toca este volumen la caja [lo, hi] del marco de la bahía g? Una viga larga se mira por su eje, punto a punto. */
  const touches = (o, g, lo, hi, pad) => {
    const B = bases[g], d = o.p.map((v, k) => v - positions[g][k]), c = [0, 1, 2].map((a) => d[0] * B[a * 3] + d[1] * B[a * 3 + 1] + d[2] * B[a * 3 + 2]);
    const ax = [0, 1, 2].map((j) => [0, 1, 2].map((a) => o.m[j * 3] * B[a * 3] + o.m[j * 3 + 1] * B[a * 3 + 1] + o.m[j * 3 + 2] * B[a * 3 + 2]));
    const s = o.s, long = s.indexOf(Math.max(...s)), thin = Math.max(...s.filter((_, k) => k !== long));
    if (s[long] > 3 * thin && s[long] > 0.6) {
      const r = thin / 2 + pad;
      for (let t = -0.5; t <= 0.5; t += Math.min(0.5, 0.1 / s[long])) { const p = c.map((v, a) => v + ax[long][a] * s[long] * t); if (p.every((v, a) => v > lo[a] - r && v < hi[a] + r)) return true; }
      return false;
    }
    const h = [0, 1, 2].map((a) => [0, 1, 2].reduce((t, j) => t + (Math.abs(ax[j][a]) * s[j]) / 2, 0));
    return [0, 1, 2].every((a) => c[a] + h[a] > lo[a] - pad && c[a] - h[a] < hi[a] + pad);
  };
  const world = (g, l) => [0, 1, 2].map((k) => positions[g][k] + l[0] * bases[g][k] + l[1] * bases[g][3 + k] + l[2] * bases[g][6 + k]);
  /** La caja de algo en el marco de la bahía, llevada al mundo. */
  const aabb = (g, lo, hi) => { const c = []; for (const x of [lo[0], hi[0]]) for (const y of [lo[1], hi[1]]) for (const z of [lo[2], hi[2]]) c.push(world(g, [x, y, z])); return [[0, 1, 2].map((k) => Math.min(...c.map((p) => p[k]))), [0, 1, 2].map((k) => Math.max(...c.map((p) => p[k])))]; };
  /** Libre: no toca nada, queda lejos de toda circulación (las cabinas del metrocable cuelgan debajo del cable) y fuera
   * de la columna de un mundo. */
  const why = (globalThis.__barrioWhy ??= {});
  const free = (g, lo, hi) => {
    const [a, b] = aabb(g, lo, hi);
    { const hit = near(a.map((v) => v - 0.05), b.map((v) => v + 0.05)).find((n) => touches(all[n], g, lo, hi, 0.03)); if (hit !== undefined) { const o = all[hit], k = `g${g}:${o.flow ?? (o.id === 253 ? 'estructura' : o.id ? 'pieza' : 'suelo')}:${o.mesh}:${o.c.toString(16)}`; why[k] = (why[k] ?? 0) + 1; return false; } }
    const c = a.map((v, k) => (v + b[k]) / 2);
    if (kept(c, 0.1) || kept(world(g, [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, hi[2]]), 0.1)) { why[`g${g}:columna`] = (why[`g${g}:columna`] ?? 0) + 1; return false; }
    // la caja se mira en su centro, en su techo y en sus cuatro esquinas, contra el eje de cada ruta
    const zm = (lo[2] + hi[2]) / 2, probes = [c, world(g, [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, hi[2]]), ...[[lo[0], lo[1]], [hi[0], lo[1]], [lo[0], hi[1]], [hi[0], hi[1]]].map(([x, y]) => world(g, [x, y, zm]))];
    for (const r of routes) { const need = r.width / 2 + (r.kind === "metro" ? 1.5 : 0.45); for (let j = 1; j < r.points.length; j++) if (probes.some((q) => segDist(r.points[j - 1], r.points[j], q) < need)) { why[`g${g}:ruta:${r.kind}`] = (why[`g${g}:ruta:${r.kind}`] ?? 0) + 1; return false; } }
    return true;
  };
  /** Lo de la terraza de una fila en Aná y en la Villa: el camino delante de las casas; en Aná, detrás, el sembrado de
   * maíz y la acequia que lo riega (afirmación «muy grandes acequias de agua, hechas á mano»). */
  const extras = (later, g, r, L) => {
    const n = Math.max(2, Math.round((L + 0.3) / 0.3));
    if (g === 0) {
      times(later, 1, n, [0.3, 0, 0], () => box(r.x - 0.15, r.y - 0.28, r.z + 0.005, 0.24, 0.13, 0.03, 0x8a8f86, 1, [0, 0, 0.18]));
      times(later, 2, Math.max(2, Math.round((L + 0.2) / 0.16)), [0.16, 0, 0], () => { box(r.x - 0.1, r.y + 0.3, r.z + 0.09, 0.03, 0.03, 0.18, 0x5c8a3a, 4); shape([r.x - 0.1, r.y + 0.3, r.z + 0.19], [0.07, 0.05, 0.06], 0xd9b23a, 4, 3); });
      later(1, () => { box(r.x + L / 2, r.y + 0.5, r.z + 0.01, L + 0.4, 0.07, 0.03, 0x2bd0ca, 18); for (const s of [-1, 1]) box(r.x + L / 2, r.y + 0.5 + s * 0.065, r.z + 0.02, L + 0.4, 0.045, 0.05, 0x6b5132, 17); });
    } else times(later, 1, n, [0.3, 0, 0], () => { box(r.x - 0.15, r.y - 0.3, r.z + 0.005, 0.27, 0.2, 0.03, 0x9a9a8c, 1); box(r.x - 0.08, r.y - 0.33, r.z + 0.022, 0.07, 0.07, 0.02, 0x7d857c, 1); });
  };
  /** Lo de una bahía, en su marco y como suelo suyo; lo suelto va junto en dos reglas (una por nivel), que pesan menos
   * que una regla por cosa: `later(nivel, dibujo)`. Lo que se repite muchas veces sigue siendo su propia regla. */
  const bay = (g, fn) => at(positions[g], bases[g], () => as(0, g, () => {
    const B = { 1: [], 2: [] };
    fn((lv, f) => B[lv].push(f));
    for (const lv of [1, 2]) if (B[lv].length) rep(1, [0, 0, 0], () => B[lv].forEach((f) => f()), 0, [0, 0], lv);
  }));
  /** n copias con paso: dos o menos, sueltas; más, en una regla. */
  const times = (later, lv, n, step, f) => { if (n > 2) rep(n, step, f, 0, [0, 0], lv); else for (let k = 0; k < n; k++) later(lv, () => { const o = T.offset(step.map((v) => v * k)); f(); o(); }); };
  const report = [];
  for (let g = 0; g < 8; g++) {
    const H = HOUSES[g];
    const rows = [];
    // las terrazas: filas a lo largo de x, por fuera de la losa y su borde, que bajan un escalón cada dos filas
    for (let y = -4.5; y <= 4.51; y += ROW[g]) {
      const run = [];
      for (let x = -7.4; x <= 4.4; x += STEP) {
        const inside = Math.abs(x) < 3.35 && Math.abs(y) < 2.7, out = Math.max(Math.abs(x) - 3.35, Math.abs(y) - 2.7, 0), z = -0.12 * Math.floor(out / 1.2) - 0.05;
        const ok = !inside && free(g, [x - H.w / 2, y - H.d / 2, z - 0.06], [x + H.w / 2, y + H.d / 2, z + H.h]);
        if (ok && run.length && Math.abs(run.at(-1).x + run.at(-1).n * STEP - x) < 1e-6 && Math.abs(run.at(-1).z - z) < 1e-6) run.at(-1).n++;
        else if (ok) run.push({ x, y, z, n: 1 });
      }
      rows.push(...run);
    }
    let houses = 0;
    bay(g, (later) => {
      rows.forEach((r, k) => {
        houses += r.n;
        // la terraza de la fila y sus casas: dos casas distintas, alternadas
        const L = (r.n - 1) * STEP, band = BAND[g], wide = band && free(g, [r.x - 0.25, r.y + band[0], r.z - 0.06], [r.x + L + 0.25, r.y + band[1], r.z + 0.24]);
        const y0 = wide ? r.y + band[0] : r.y - H.d / 2 - 0.05, y1 = wide ? r.y + band[1] : r.y + H.d / 2 + 0.05;
        later(1, () => box(r.x + L / 2, (y0 + y1) / 2, r.z - 0.03, L + H.w + 0.06, y1 - y0, 0.06, ...H.ground));
        if (wide) extras(later, g, r, L);
        times(later, 1, Math.ceil(r.n / 2), [2 * STEP, 0, 0], () => H.draw(T, r.x, r.y, r.z, k % 2));
        if (r.n > 1) times(later, 2, Math.floor(r.n / 2), [2 * STEP, 0, 0], () => H.draw(T, r.x + STEP, r.y, r.z, 1 - (k % 2)));
        // La fachada de cada casa de la fila, de cerca
        times(later, 2, r.n, [STEP, 0, 0], () => FACHADAS[g](T, r.x, r.y, r.z));
        const remate = REMATES[g];
        if (g === 4 || g >= 6) {
          times(later, 2, Math.ceil(r.n / 2), [2 * STEP, 0, 0], () => remate(T, r.x, r.y, r.z, k % 2));
          times(later, 2, Math.floor(r.n / 2), [2 * STEP, 0, 0], () => remate(T, r.x + STEP, r.y, r.z, 1 - k % 2));
        } else times(later, 2, r.n, [STEP, 0, 0], () => remate(T, r.x, r.y, r.z));
        // el aire: un cable sobre la fila, de punta a punta, con su flecha
        if (r.n >= 3 && g >= 2) { const a = [r.x, r.y + 0.2, r.z + H.h + 0.12], b = [r.x + (r.n - 1) * STEP, r.y + 0.2, r.z + H.h + 0.12], m = [(a[0] + b[0]) / 2, a[1], a[2] - 0.06]; later(2, () => { beam(a, m, 0.012, 0x2b302b, 8); beam(m, b, 0.012, 0x2b302b, 8); }); }
      });
    });
    // las calzadas, con los vehículos de la bahía estacionados, delante de las filas más largas
    let parked = 0;
    if (PARKED[g]) bay(g, (later) => {
      let streets = 0;
      for (const r of [...rows].sort((a, b) => b.n - a.n)) {
        if (r.n < 3 || streets >= 3) continue;
        // la calzada va delante o detrás de la fila, donde quepa
        const len = (r.n - 1) * STEP + 0.5, y = [r.y + 0.48, r.y - 0.48].find((q) => free(g, [r.x - 0.25, q - 0.22, r.z - 0.04], [r.x + len - 0.25, q + 0.22, r.z + 0.35]));
        if (y === undefined) continue;
        streets++;
        const kit = KITS[PARKED[g][parked % 2]], count = Math.max(1, Math.floor(len / 1.1));
        later(1, () => box(r.x + len / 2 - 0.25, y, r.z - 0.02, len, 0.44, 0.04, 0x29424a, 8));
        times(later, 2, Math.max(1, Math.round(len / 0.5)), [0.5, 0, 0], () => box(r.x, y, r.z + 0.002, 0.18, 0.02, 0.005, 0xe8dcb0, 0));
        // juego de la flota: [lado, arriba, adelante, ancho, alto, largo, color, material, malla]; adelante va por x
        const paint = [0xa1e1c8, 0xf3bc54, 0xd37859, 0x7dbbcb][parked % 4];
        times(later, 1, count, [1.1, 0, 0], () => { for (const [dx, dy, dz, sx, sy, sz, c, t, mesh = 0] of kit) shape([r.x + dz, y + dx, r.z + 0.2 + dy], [sz, sx, sy], c < 0 ? paint : c, t, mesh); });
        parked += count;
      }
    });
    // el subsuelo: los cuatro servicios corren bajo las costillas de la losa, a lo largo, colgados de ella, desde La
    // Pequeña Detroit
    let under = 0;
    if (g >= 2) bay(g, (later) => {
      for (const y of [-1.2, -0.4, 0.4, 1.2]) {
        UNDER.forEach(([c, r], k) => {
          const yy = y + (k - 1.5) * 0.12, z = -1.42 - (k % 2) * 0.12;
          if (!free(g, [-2.55, yy - r, z - r], [2.55, yy + r, z + r])) return;
          later(1, () => cylinder(0, yy, z, r, 5.1, c, k === 1 ? 16 : 5, [0, Math.PI / 2, 0]));
          times(later, 2, 4, [1.6, 0, 0], () => { cylinder(-2.4, yy, z, r * 1.35, 0.06, 0x7c8a8a, 5, [0, Math.PI / 2, 0]); box(-2.4, yy, (z - 1.2) / 2, 0.02, 0.02, -1.2 - z, 0x34433f, 5); });
          under++;
        });
      }
    });
    report.push({ g, rows: rows.length, houses, parked, under, longest: Math.max(0, ...rows.map((r) => r.n)), long3: rows.filter((r) => r.n >= 3).length });
  }
  return { report, recua: recua(T, free, positions, bases) };
}

/** La Villa: una recua en descanso, el arriero y cuatro mulas con sus bultos, sobre su tambo. */
function recua(T, free, positions, bases) {
  const { box, shape, rep, at, as } = T;
  let found = null;
  at(positions[1], bases[1], () => as(0, 1, () => {
    for (const y of [-3.3, 3.3, -4.2, 4.2]) for (const x of [-6.5, -5.2, 3.6]) {
      if (found || !free(1, [x - 0.45, y - 0.32, -0.12], [x + 3.05, y + 0.32, 0.62])) continue;
      found = [x, y];
      rep(1, [0, 0, 0], () => {
        box(x + 1.3, y, -0.04, 3.4, 0.64, 0.08, 0x6b5132, 17);
        for (const [name, dx] of [["arriero", 0], ["mula", 0.65], ["mula", 1.3], ["mula", 1.95], ["mula", 2.6]]) for (const [sx, sy, sz, w, h, l, c, t, mesh = 0] of KITS[name]) shape([x + dx + sz, y + sx, 0.32 + sy], [l, w, h], c < 0 ? 0xb3322a : c, t, mesh);
      }, 0, [0, 0], 1);
    }
  }));
  return found;
}
