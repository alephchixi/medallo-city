// Selected intertwined spine. Canonical IDs and relations are only read, never changed.
import { MATTER } from './navigator-materias.mjs';
import { growSector } from './navigator-growth.mjs';
import { frame } from '../client/navigator/math.js';
import { sow, apply } from '../client/navigator/seed.js';
import { resample } from '../client/navigator/motion.js';
import { sceneZones, zoneOf, CORE, memberZones, flowZones } from './navigator-zones.mjs';
import { airPlans, probeLane } from './navigator-air.mjs';
import { coreLayout, coreBoard, corePillars, PORTS, inBase, CORE_FRAME } from './navigator-core.mjs';
import { foundry } from './navigator-foundry.mjs';
import { circuit as cityCircuit } from './navigator-circuit.mjs';
import { planBridges } from './navigator-bridges.mjs';
import { barrios } from './navigator-barrios.mjs';
import { flujos } from './navigator-flujos.mjs';
import { FLOW_DEFINITIONS } from '../data/flows.ts';
import { CATALOG } from './navigator-catalog.mjs';
import { definicion } from './navigator-definicion.mjs';
import { ciudad } from './navigator-ciudad.mjs';
import { SEED_CLAIMS } from '../data/seed/claims.ts';

// La luz de una pieza cuenta sus afirmaciones con apoyo; las que siguen abiertas o en disputa no encienden
const UNSUPPORTED = new Set(SEED_CLAIMS.filter((c) => c.status !== 'supported').map((c) => c.id));
export const colors = {
  gold: 0xe4ac42,
  copper: 0xb86b35,
  ink: 0x10282e,
  stone: 0x637b76,
  // Lo que carga (pilas, costillas, escaleras) va en hierro oscuro; cobre y oro quedan para lo que conduce y lo que
  // brilla
  iron: 0x34433f,
  cream: 0xe2d6a6,
  brick: 0xd0713f,
  water: 0x2bd0ca,
  green: 0x3e9c54,
  lime: 0x9dbd37,
  blood: 0xc92d49,
  pink: 0xde4f9e,
  violet: 0x975de6,
  cyan: 0x52c8d1,
  mint: 0x9fe7c2,
  // La luz y la energía en verde neón
  neon: 0x5dff7c,
};
export function hash(s) {
  let n = 2166136261;
  for (const c of String(s)) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
  return n >>> 0;
}
export function matrix(rx = 0, ry = 0, rz = 0) {
  const a = Math.cos(rx),
    b = Math.sin(rx),
    c = Math.cos(ry),
    d = Math.sin(ry),
    e = Math.cos(rz),
    f = Math.sin(rz);
  return [
    e * c,
    f * c,
    -d,
    e * d * b - f * a,
    f * d * b + e * a,
    c * b,
    e * d * a + f * b,
    f * d * a - e * b,
    c * a,
  ];
}
export function transform(p, m) {
  return [
    p[0] * m[0] + p[1] * m[3] + p[2] * m[6],
    p[0] * m[1] + p[1] * m[4] + p[2] * m[7],
    p[0] * m[2] + p[1] * m[5] + p[2] * m[8],
  ];
}
/* Material de zona → [zonas donde se pinta, material general fuera de ellas]. Teja en la Villa; zinc en la
 * Pequeña Detroit y Metrallo; vidrio de torre en Medellinnovation; pantalla en Medallo City y Medellinnovation;
 * concreto en Mierdallo; tierra y agua de quebrada en el Sitio de Aná. */
const ZONE_SKIN = { 12: [[1], 0], 13: [[2, 4], 5], 14: [[7], 3], 15: [[6, 7], 9], 16: [[5], 1], 17: [[0, 9], 0], 18: [[0], 6] };
const add = (a, b) => a.map((x, i) => x + b[i]);
export const sectors = [
  { id: "init-ana-metellinum", style: "forest", color: colors.green },
  { id: "b01", style: "colonial", color: colors.cream },
  { id: "b02", style: "factory", color: colors.brick },
  { id: "b03", style: "garden", color: colors.pink },
  { id: "b04", style: "barrio", color: colors.copper },
  { id: "b05", style: "workshop", color: colors.violet },
  { id: "b06", style: "media", color: colors.lime },
  { id: "b07", style: "technology", color: colors.cyan },
];
export const proposals = {
  espina: {
    title: "Espina entrelazada",
    description:
      "Territorios entrelazados · industria invertida · ciudad digital lateral · flujos desiguales",
    positions: [
      [-9, 0, 2],
      [-6, 4, 6],
      [-2, -5, 3],
      [3, 5, 8],
      [9, 3, 2],
      [4, -4, -5],
      [-6, 2, -4],
      [9, -4, 7],
    ],
    rotations: [
      [0, 0, 0.3],
      [0, -0.2, -0.4],
      [Math.PI, 0, 0.25],
      [0, 0.18, 0.2],
      [0, -Math.PI / 2, -0.3],
      [Math.PI, 0, -0.3],
      [0, Math.PI / 2, 0.1],
      [0, Math.PI / 2, 0.5],
    ],
  },
};
/* Los lugares de las piezas de una bahía alrededor de su mundo, en el marco de la bahía. Los diez primeros caben
 * en la losa; los demás salen a repisas, por delante y por detrás. */
const INNER_SLOTS = 10;
/* Hasta dónde llega hacia el occidente el bucle de carretera de cada bahía (en su marco), y el cruce aéreo.
 * Ninguna carretera entra en la esfera del Sitio de Aná ni en la de la Villa. */
const LOOP_WEST = { 3: -4.4, 6: -4.4 };
/* El lado sur de esos bucles, por fuera de la fila de repisas (y −3,5, con su losa hasta −4,18) y lejos de ella:
 * a −5,7 los cruces que quedan sin puente son menos. */
const LOOP_SOUTH = -5.7;
/* El alto mínimo de la columna que cada bahía guarda despejada sobre su mundo. Más alta, se come a las bahías
 * vecinas, que están entretejidas: los rodeos se multiplican y dos carreteras acaban compartiendo borde. */
const KEEP_MIN = 3.2;
const AERIAL = [[-15, -5, -4], [-15, 11.5, -4], [1, 11.5, 11], [13, 7, 5], [13, -6, 2], [-15, -5, -4]];
const SLOTS = [
  ...[-2.25, -0.75, 0.75, 2.25].map((x) => [x, -1.95]), ...[-2.25, -0.75, 0.75, 2.25].map((x) => [x, 2.15]), [-2.6, 0.1], [2.6, 0.1],
  ...[-3, -1.5, 0, 1.5, 3].map((x) => [x, -3.5]), ...[-3, -1.5, 0, 1.5, 3].map((x) => [x, 3.7]),
];
/* Fijo, para que mover las piezas del núcleo no mueva las puertas de los aviones ni de las naves. */
const AIR_CENTER = [0.14, 0.34, 0.76];
/* De ellas salen los tramos. */
const A1_ZONES = [[-10.53, -0.56, 2.25, 7.22], [-6.93, 4.25, 6.27, 6.93], [-2.61, -4.68, 2.43, 7.28], [2.32, 4.8, 8.86, 7.56], [8.81, 3.09, 0.86, 8.29], [3.41, -3.45, -5.38, 6.91], [-4.92, 2.16, -3.42, 6.78], [9.53, -3.79, 8.01, 7.51]];
/* La estructura (chasis, celosía, bastidor) tiene su propia identidad: se ve con la máquina y la selección la
 * atraviesa. */
export const STRUCTURE = 253;
/* El mayor identificador que puede llevar una pieza. Del 200 en adelante son zonas, capas, circulaciones y
 * estructura; quedan lugares para las piezas que entren hasta el 199. */
export const PIECE_MAX = 199;
/* Las piezas que estaban cuando se congeló la consola. Conservan su lugar en la bahía; las que entraron después
 * ocupan los lugares que siguen, en su orden de entrada. */
const SEATED = 179;
/* Dónde lleva una pieza su sello y su segundo nivel: sobre las partes de techo plano (cajas y cilindros sin
 * inclinar) de su catálogo, la corona en la más alta y el sello en la de mayor techo de la mitad de arriba. */
export function crownSite(e) {
  const k = e.scale ?? 1, flat = e.parts.filter(([mesh, , , , w, d, , , , rx = 0, ry = 0]) => mesh <= 1 && Math.abs(rx) < 0.05 && Math.abs(ry) < 0.05 && w * k >= 0.16 && d * k >= 0.16).map(([, x, y, z, w, d, h]) => ({ x: x * k, y: y * k, top: (z + h / 2) * k, w: w * k, d: d * k }));
  // (una pieza sin techo plano, como la Oída, lleva el sello encima de todo y no lleva corona)
  if (!flat.length) { const top = Math.max(...e.parts.map(([, , , z, , , h]) => (z + h / 2) * k)); return { seal: [0, 0, top], size: 0.14, crown: null }; }
  const high = flat.reduce((a, b) => (b.top > a.top ? b : a)), roof = flat.filter((p) => p.top >= high.top - Math.max(0.15, Math.abs(high.top) * 0.4)).reduce((a, b) => (b.w * b.d > a.w * a.d ? b : a));
  const shared = roof === high, size = Math.max(0.1, Math.min(0.36, Math.min(roof.w, roof.d) * (shared ? 0.38 : 0.55)));
  return {
    seal: shared ? [roof.x - roof.w * 0.22, roof.y - roof.d * 0.22, roof.top] : [roof.x, roof.y, roof.top], size,
    crown: [shared ? high.x + high.w * 0.24 : high.x, shared ? high.y + high.d * 0.24 : high.y, high.top, Math.max(0.1, Math.min(0.32, Math.min(high.w, high.d) * (shared ? 0.4 : 0.6)))],
  };
}
/** El segundo nivel de una pieza según su bahía (8: el núcleo): lo que va en su techo. */
export const CROWNS = [
  ({ shape }, x, y, z, s) => shape([x, y, z + 0.06], [s, s, 0.12], 0xb89a55, 4, 2), // Aná: un copete de paja
  ({ box }, x, y, z) => { box(x, y, z + 0.07, 0.06, 0.06, 0.14, 0xe9e2cf, 1); box(x, y, z + 0.15, 0.09, 0.09, 0.02, 0xb0532c, 12); }, // la Villa: la chimenea del fogón
  ({ box }, x, y, z) => { box(x, y, z + 0.12, 0.07, 0.07, 0.24, 0xb0603a, 2); box(x, y, z + 0.25, 0.09, 0.09, 0.02, 0x2b302b, 8); }, // Detroit: la chimenea de ladrillo
  ({ cylinder, shape }, x, y, z) => { cylinder(x, y, z + 0.03, 0.05, 0.06, 0xb0603a, 2); shape([x, y, z + 0.09], [0.1, 0.1, 0.08], 0xde4f9e, 4, 3); }, // La Eterna: una matera con flores
  ({ cylinder }, x, y, z) => { cylinder(x, y, z + 0.06, 0.07, 0.12, 0x2a2f33, 8); cylinder(x, y, z + 0.125, 0.075, 0.01, 0x7c8a8a, 5); }, // Metrallo: el tanque del techo
  ({ box }, x, y, z) => { for (const [a, b] of [[-0.05, -0.04], [0.05, 0.03], [0, 0.06]]) box(x + a, y + b, z + 0.08, 0.012, 0.012, 0.16, 0x7a3b22, 5); }, // Mierdallo: varillas al aire
  ({ box, cylinder }, x, y, z) => { box(x, y, z + 0.15, 0.012, 0.012, 0.3, 0x7c8a8a, 5); cylinder(x + 0.05, y, z + 0.22, 0.06, 0.012, 0xcfd6d8, 5, [0, 1.1, 0]); }, // Medallo City: la antena del edificio
  ({ box }, x, y, z) => { box(x - 0.05, y, z + 0.035, 0.12, 0.1, 0.07, 0x7c8a8a, 5); box(x + 0.08, y, z + 0.05, 0.16, 0.12, 0.01, 0x153b4d, 15, [0.35, 0, 0]); }, // Medellinnovation: equipos y un panel
  ({ box }, x, y, z, s) => { box(x, y, z + 0.015, s, s, 0.03, 0x3a4144, 5); for (let k = 0; k < 4; k++) box(x - s * 0.375 + k * s * 0.25, y, z + 0.07, 0.015, s * 0.9, 0.08, 0x9aa3a3, 5); }, // el núcleo: un disipador
];

/* Las copias de las reglas del detalle, como las arma la consola (spine.js, `expand`): para no poner algo nuevo
 * encima de lo que el detalle ya dibuja. */
export function expandRules(detail, rules, seeds = [], tables = []) {
  const out = [];

  for (const [start, count, n, dx, dy, dz, turn, cx, cy, lv] of rules)
    for (let k = 0; k < n; k++) {
      const c = Math.cos(turn * k), s = Math.sin(turn * k);
      for (let j = start; j < start + count; j++) {
        const o = detail[j], m = turn ? [0, 3, 6].flatMap((a) => [o.m[a] * c - o.m[a + 1] * s, o.m[a] * s + o.m[a + 1] * c, o.m[a + 2]]) : o.m;
        out.push({ ...o, p: [(o.p[0] - cx) * c - (o.p[1] - cy) * s + cx + dx * k, (o.p[0] - cx) * s + (o.p[1] - cy) * c + cy + dy * k, o.p[2] + dz * k], m, level: lv ? lv - 1 : k % 2 });
      }
    }
  // Y las de las reglas que siembran (seed.js): cada copia es un giro con su tamaño y un traslado
  for (const seed of seeds) {
    const P = sow(seed, tables);
    for (let c = 0; c < P.length; c += 13) {
      const A = P.slice(c, c + 9), k = Math.hypot(A[0], A[1], A[2]), R = A.map((v) => v / k);
      for (let j = seed[1]; j < seed[1] + seed[2]; j++) {
        const o = detail[j], q = apply(A, o.p);
        out.push({ ...o, p: [q[0] + P[c + 9], q[1] + P[c + 10], q[2] + P[c + 11]], s: o.s.map((v) => v * k), m: [0, 3, 6].flatMap((i) => apply(R, o.m.slice(i, i + 3))), level: P[c + 12] });
      }
    }
  }
  return out;
}
const PLANS = new Map();
export function makeScene(kind, nodes, relations, bridges) {
  if (nodes.length > PIECE_MAX) throw new Error(`La máquina identifica hasta ${PIECE_MAX} piezas y la semilla trae ${nodes.length}`);
  // La espina se arma dos veces. La primera da las rutas y lo que hay alrededor; con ella se planean los puentes en
  // los cruces a nivel (navigator-bridges.mjs), y la segunda se construye con las rutas ya levantadas
  if (kind === "espina" && bridges === undefined) {
    // (el plan se guarda por semilla: armar la escena dos veces cuesta, y las pruebas la piden muchas veces)
    const spec = proposals[kind], rims = spec.positions.slice(2).map((p) => [p[0], p[1] - 3, p[2] + 0.15]), key = `${nodes.map((n) => n.id).join()}|${relations.map((r) => `${r.id}:${r.sourceId}:${r.targetId}`).join()}`;
    if (!PLANS.has(key)) PLANS.set(key, planBridges(makeScene(kind, nodes, relations, null), { zoneOf: (p) => zoneOf(p, A1_ZONES), keep: { "anillo-transporte": rims } }));
    const plan = PLANS.get(key), scene = makeScene(kind, nodes, relations, plan);
    Object.defineProperty(scene, "bridges", { value: plan, enumerable: false });
    return scene;
  }
  // dónde hay un puente: la ruta que pasa por encima, el lugar y su alcance (un desvío lateral no es un puente)
  const spots = (bridges?.built ?? []).flatMap((b) => (b.aside ? [] : [{ route: b.lift > 0 ? b.route : b.over, at: b.at, r: b.half + Math.abs(b.lift) + 0.3 }]));
  const bridged = (id, p, extra = 0) => spots.some((q) => (id === null || q.route === id) && Math.hypot(p[0] - q.at[0], p[1] - q.at[1], p[2] - q.at[2]) < q.r + extra);
  const spec = proposals[kind],
    items = [],
    anchors = [],
    routes = [],
    mechanisms = [],
    // El detalle por reglas va aparte, al segundo archivo: los moldes y cómo se repiten
    detail = [],
    rules = [],
    // Las reglas que siembran (rejilla, anillo, dispersión, a lo largo de una ruta)
    seeds = [],
    C = colors;
  let sink = items;
  let owner = 0,
    group = -1,
    origin = [0, 0, 0],
    basis = matrix();
  // Each instance has its own 3D basis, including inverted and sideways sectors.
  function shape(p, s, color, material = 0, mesh = 0, rotation = [0, 0, 0]) {
    const r = matrix(...rotation),
      m = [
        ...transform(r.slice(0, 3), basis),
        ...transform(r.slice(3, 6), basis),
        ...transform(r.slice(6, 9), basis),
      ];
    sink.push({
      p: add(origin, transform(p, basis)),
      s,
      c: color,
      t: material,
      id: owner,
      g: group,
      m,
      mesh,
    });
  }
  function box(x, y, z, w, d, h, color, material = 0, rotation = [0, 0, 0]) {
    shape([x, y, z], [w, d, h], color, material, 0, rotation);
  }
  function cylinder(x, y, z, r, h, color, material = 0, rotation = [0, 0, 0]) {
    shape([x, y, z], [r * 2, r * 2, h], color, material, 1, rotation);
  }
  function crystal(x, y, z, r, h, color) {
    shape([x, y, z], [r, r, h], color, 7, 2);
  }
  function beam(a, b, w, color, material = 5) {
    const d = b.map((x, i) => x - a[i]),
      len = Math.hypot(...d);
    if (len < 0.001) return;
    shape(
      a.map((x, i) => (x + b[i]) / 2),
      [w, w, len],
      color,
      material,
      0,
      [0, Math.acos(d[2] / len), Math.atan2(d[1], d[0])],
    );
  }
  function tree(x, y, z, seed, flower = false) {
    cylinder(x, y, z + 0.45, 0.08, 0.9, C.copper, 2);
    for (let k = 0; k < 6; k++) {
      const n = hash(seed + ":" + k),
        a = (n % 100) / 140 - 0.35,
        b = ((n >>> 8) % 100) / 140 - 0.35;
      shape(
        [x + a, y + b, z + 0.85 + ((n >>> 16) % 100) / 160],
        [0.55, 0.55, 0.55],
        flower && k % 2 ? C.pink : [C.green, C.lime, 0x247e56][k % 3],
        4,
        3,
      );
    }
  }
  /* Dibuja `fn` como molde y lo repite n veces, con un paso (en el marco actual) y un giro alrededor del eje z del
   * mundo por `center`. Las copias se arman en la consola, cuando llega el archivo de detalle. */
  function rep(n, step, fn, turn = 0, center = [0, 0], lv = 0) {
    const start = detail.length;
    sink = detail; fn(); sink = items;
    const w = transform(step, basis);
    // El décimo número dice en qué nivel va la regla: sin él, una copia de cada dos queda para el segundo nivel; 1,
    // todas se dibujan siempre (lo continuo: un tubo, un canal); 2, todas son del segundo nivel
    rules.push([start, detail.length - start, n, ...w.map((v) => Math.round(v * 10000) / 10000), Math.round(turn * 1e6) / 1e6, ...center, ...(lv ? [lv] : [])]);
  }
  /* Reglas que siembran (src/client/navigator/seed.js). Lo que `fn` dibuja es el molde; viaja una regla de unos
   * treinta bytes y la consola arma las copias. Pasos, centros y ejes se dan en el marco actual. */
  const r4 = (v) => Math.round(v * 10000) / 10000, r6 = (v) => Math.round(v * 1e6) / 1e6;
  function seedRule(kindOf, lv, params, fn) {
    const start = detail.length;
    sink = detail; fn(); sink = items;
    seeds.push([kindOf, start, detail.length - start, lv, ...params]);
  }
  const vec = (v) => transform(v, basis).map(r4), point = (p) => add(origin, transform(p, basis)).map(r4);
  /** una copia en cada cruce de dos pasos: nu × nv */
  const sowGrid = (nu, nv, u, v, fn, lv = 0) => seedRule(1, lv, [nu, nv, ...vec(u), ...vec(v)], fn);
  /** n copias que giran alrededor de un eje por `center` (el arco entero, o una parte) */

  const sowRing = (n, center, axis, fn, lv = 0, arc = Math.PI * 2) => seedRule(2, lv, [n, ...point(center), ...transform(axis, basis).map(r4), ...(arc === Math.PI * 2 ? [] : [r6(arc)])], fn);
  /** n copias al azar (con semilla: siempre las mismas) en el paralelogramo u × v alrededor de `center`, donde se dibuja
   * el molde; cada una gira alrededor de la normal y cambia de tamaño hasta ± `jitter` */
  const sowScatter = (n, key, center, u, v, fn, lv = 0, jitter = 0) => seedRule(3, lv, [n, key, ...point(center), ...vec(u), ...vec(v), jitter], fn);
  /** n copias a lo largo de una ruta (su índice en `routes`), entre dos fases; el molde se dibuja en el origen, con x de
   * lado, y hacia arriba y z hacia adelante */
  function sowAlong(route, n, fn, lv = 0, from = 0, to = 1, side = 0, lift = 0) {
    const o = origin, b = basis;
    origin = [0, 0, 0]; basis = matrix();
    seedRule(4, lv, [route, n, from, to, side, lift], fn);
    origin = o; basis = b;
  }
  /* Dibuja `fn` en un marco propio: su origen y su giro alrededor de z (el eje y mira hacia donde apunta `at`). */
  function place(p, at, fn) {
    const o = origin, b = basis;
    origin = p; basis = matrix(0, 0, ((at - 90) * Math.PI) / 180); fn(); origin = o; basis = b;
  }
  function motion(kind, p, scale = 1) {
    // Lo que se mueve en una pieza del núcleo es de la pieza: no cuenta como paso de una circulación
    mechanisms.push({ kind, p: add(origin, transform(p, basis)), m: [...basis], scale, g: group, id: owner, ...(group === CORE ? { core: 1 } : {}) });
  }
  // El edificio de cada pieza sale de su catálogo declarado (navigator-catalog.mjs). Las expresiones regulares que
  // lo deducían del identificador ya no se usan.
  function building(x, y, style, seed, large = false, crowned = false) {
    const n = hash(seed),
      h = (large ? 2.5 : 1.1) + (n % 7) * 0.16,
      w = large ? 1.7 : 0.8,
      d = large ? 1.25 : 0.75;
    if (style === "forest" || style === "garden") {
      if (crowned && !large) return 0;
      tree(x, y, 0, seed, style === "garden");
      if (large) {
        cylinder(x, y, 0.2, 1.5, 0.35, C.gold, 5);
        cylinder(x, y, 0.4, 1.3, 0.15, C.water, 6);
        for (let a = 0; a < 6; a++)
          tree(
            x + Math.cos(a) * 1.6,
            y + Math.sin(a) * 1.6,
            0,
            seed + a,
            style === "garden",
          );
      }
      return large ? 0.5 : 1.4;
    }
    if (style === "factory") {
      box(x, y, h / 2, w, d, h, C.brick, 2);
      box(x, y, h + 0.1, w + 0.15, d + 0.15, 0.15, C.stone, 8);
      for (let k = -1; k <= 1; k++)
        box(x + (k * w) / 3, y, h + 0.2, 0.3, d, 0.12, C.gold, 5, [0, 0.35, 0]);
      if (large || n % 3 === 0) {
        cylinder(x + w * 0.6, y, h * 0.7, 0.2, h * 1.8, C.brick, 2);
        cylinder(x + w * 0.6, y, h * 1.62, 0.26, 0.12, C.gold, 5);
      }
      box(x, y - d * 0.51, h * 0.35, w * 0.5, 0.05, 0.6, C.ink, 8);
      return h + 0.26;
    }
    if (style === "colonial") {
      box(x, y, h * 0.5, w, d, h, C.cream, 1);
      box(x, y, h, w + 0.15, d + 0.2, 0.18, C.copper, 12, [0, 0.2, 0]);
      if (large) {
        box(x + w * 0.55, y, h * 0.75, 0.55, 0.55, h * 1.5, C.cream, 1);
        shape([x + w * 0.55, y, h * 1.55], [0.65, 0.65, 0.6], C.cyan, 5, 3);
        for (let k = -1; k <= 1; k++) {
          box(x + k * 0.55, y + d * 0.65, 0.6, 0.12, 0.12, 1.2, C.gold, 5);
        }
      }
      return h + 0.09;
    }
    if (style === "technology") {
      const height = h * (large ? 2.2 : 1.4);
      box(x, y, height / 2, w, d, height, C.cyan, 14);
      for (let k = 0.3; k < height; k += 0.65)
        box(x, y, k, w + 0.08, d + 0.08, 0.07, C.gold, 5);
      box(x, y, height + 0.08, w + 0.2, d + 0.2, 0.18, C.ink, 8);
      beam([x, y, height], [x, y, height + 0.9], 0.04, C.gold);
      if (large) {
        box(x + w * 0.55, y, height * 0.6, 0.1, 1.1, 1.4, C.violet, 9);
        crystal(x - w, y, 0.8, 0.8, 1.8, C.cyan);
      }
      return height + 0.17;
    }
    if (style === "workshop") {
      box(x, y, h * 0.5, w, d, h, 0x352e48, 16);
      box(x, y - d * 0.51, h * 0.6, w * 0.9, 0.08, 0.5, C.pink, 9);
      for (let k = -1; k <= 1; k++)
        cylinder(x + k * 0.3, y - d * 0.6, 0.35, 0.13, 0.1, C.violet, 5, [
          Math.PI / 2,
          0,
          0,
        ]);
      if (large) crystal(x, y, h + 1, 1.4, 2.1, C.violet);
      return h;
    }
    if (style === "media") {
      box(x, y, h * 0.5, w, d, h, C.lime, 3);
      box(x, y - d * 0.52, h * 0.7, w * 0.9, 0.1, h * 0.6, C.pink, 15);
      if (!crowned) shape([x, y, h + 0.6], [1, 1, 0.45], C.violet, 7, 3);
      return h;
    }
    const cc = [0xd58a47, 0xdf74a8, 0x57bdb1, 0xdcc58e][n % 4];
    box(x, y, h * 0.5, w, d, h, cc, 2);
    box(x, y, h + 0.08, w + 0.12, d + 0.12, 0.16, C.ink, 13);
    box(x, y + d * 0.57, h * 0.45, w + 0.25, 0.22, 0.1, C.gold, 5);
    if (!crowned) tree(x, y, h + 0.2, seed, true);
    return h + 0.16;
  }

  const marks = [];
  const seats = kind === "espina" ? [...coreLayout().values()].map((place) => place.p) : [];

  const drawCatalog = (id) => {
    const e = CATALOG[id], k = e.scale ?? 1;
    for (const [mesh, x, y, z, w, d, h, color, material, rx = 0, ry = 0, rz = 0] of e.parts) shape([x * k, y * k, z * k], [w * k, d * k, h * k], color, ZONE_SKIN[material]?.[0].includes(group) === false ? ZONE_SKIN[material][1] : material, mesh, [rx, ry, rz]);
    for (const [kindOf, x, y, z, s = 1] of e.motions ?? e.parts.motions ?? []) motion(kindOf, [x * k, y * k, z * k], s * k);
    for (const r of e.parts.rules ?? []) rep(r.n, r.step.map((v) => v * k), () => { for (const [mesh, x, y, z, w, d, h, color, material, rx = 0, ry = 0, rz = 0] of r.parts) shape([x * k, y * k, z * k], [w * k, d * k, h * k], color, ZONE_SKIN[material]?.[0].includes(group) === false ? ZONE_SKIN[material][1] : material, mesh, [rx, ry, rz]); }, 0, [0, 0], r.lv ?? 0);
    // Las reglas que siembran de una pieza (T.sowGrid, T.sowRing, T.sowScatter en kit.mjs), a su escala
    for (const r of e.parts.seeds ?? []) {
      const draw = () => { for (const [mesh, x, y, z, w, d, h, color, material, rx = 0, ry = 0, rz = 0] of r.parts) shape([x * k, y * k, z * k], [w * k, d * k, h * k], color, ZONE_SKIN[material]?.[0].includes(group) === false ? ZONE_SKIN[material][1] : material, mesh, [rx, ry, rz]); };
      const [kindOf, a, b, c, d, f, g] = r.sow, by = (v) => v.map((x) => x * k);
      if (kindOf === 1) sowGrid(a, b, by(c), by(d), draw, r.lv ?? 0);
      else if (kindOf === 2) sowRing(a, by(b), c, draw, r.lv ?? 0, d);
      else sowScatter(a, b, by(c), by(d), by(f), draw, r.lv ?? 0, g);
    }
  };
  const groups = sectors.map((s) =>
    nodes.filter(
      (n) =>
        n.id === s.id ||
        n.parentId === s.id ||
        (n.worldIds?.length === 1 && n.worldIds[0] === s.id),
    ),
  );
  const used = new Set(groups.flat().map((n) => n.id));
  sectors.forEach((sector, i) => {
    origin = spec.positions[i];
    basis = matrix(...spec.rotations[i]);
    group = i;
    owner = 0;
    const W = 5.8,
      D = 4.5;
    // A small inhabited fragment with ribs, cavities, roots and bracing, never a global slab.
    box(0, 0, -0.25, W, D, 0.45, 0x304f47, [17, 1, 16, 1, 16, 16, 1, 16][i] ?? 1);
    for (let x = -2.5; x <= 2.5; x += 1.25) {
      box(x, 0, -0.75, 0.2, D, 0.9, C.iron, 5);
      beam([x, -2, -1.4], [x + 1, 2, -0.5], 0.1, C.iron);
    }
    for (let y of [-2.2, 2.2]) {
      box(0, y, -0.25, W, 0.12, 0.25, C.gold, 5);
      for (let x = -2.6; x < 2.8; x += 1.3) {
        beam([x, y, 0], [x, y, 0.4], 0.035, C.gold);
      }
    }
    // El chasis de la bahía: borde en el color de su mundo, columnas, cerchas y su placa. Estructura debajo de lo que
    // existe; la maraña sigue encima.
    owner = STRUCTURE;
    for (const y of [-D / 2 - 0.08, D / 2 + 0.08]) box(0, y, -0.05, W + 0.4, 0.24, 0.26, sector.color, 5);
    for (const x of [-W / 2 - 0.08, W / 2 + 0.08]) box(x, 0, -0.05, 0.24, D + 0.4, 0.26, sector.color, 5);
    for (const [cx, cy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      cylinder(cx * (W / 2 - 0.1), cy * (D / 2 - 0.1), -1.25, 0.18, 2.1, C.stone, 5);
      box(cx * (W / 2 - 0.1), cy * (D / 2 - 0.1), -2.32, 0.42, 0.42, 0.1, C.ink, 8);
    }
    for (const y of [-D / 2 + 0.1, D / 2 - 0.1])
      for (let x = -W / 2 + 0.1; x < W / 2 - 0.2; x += W / 3) {
        beam([x, y, -2.25], [x + W / 3, y, -0.5], 0.09, C.stone);
        beam([x, y, -0.5], [x + W / 3, y, -2.25], 0.09, C.stone);
      }
    // Ramas de la Thunbergia trepan por dos columnas del chasis, con hojas y flores
    for (const [cx, cy] of [[-1, -1], [1, 1]]) {
      const x0 = cx * (W / 2 - 0.1), y0 = cy * (D / 2 - 0.1);
      let pv = [x0, y0, -2.3];
      for (let k = 1; k <= 10; k++) {
        const a = k * 0.9 + i, pt = [x0 + Math.cos(a) * 0.22, y0 + Math.sin(a) * 0.22, -2.3 + k * 0.26];
        beam(pv, pt, 0.06, 0x2f6a45, 4);
        if (k % 2 === 0) shape([pt[0] + Math.cos(a) * 0.18, pt[1] + Math.sin(a) * 0.18, pt[2]], [0.32, 0.12, 0.2], k % 4 ? C.green : C.lime, 4, 2, [0, 0.4, a]);
        if (k % 5 === 0) { shape([pt[0], pt[1], pt[2] + 0.12], [0.28, 0.28, 0.08], 0xf28a1e, 4, 3, [0.4, 0, a]); shape([pt[0], pt[1], pt[2] + 0.16], [0.09, 0.09, 0.07], 0x2a120a, 0, 3); }
        pv = pt;
      }
    }
    owner = nodes.findIndex((v) => v.id === sector.id) + 1;
    box(0, -D / 2 - 0.2, -0.02, 1.6, 0.06, 0.34, sector.color, 11);
    owner = 0;

    const late = (n) => Math.max(0, nodes.indexOf(n) + 1 - SEATED);
    const list = groups[i].sort((a, b) =>
      a.id === sector.id
        ? -1
        : b.id === sector.id
          ? 1
          : late(a) - late(b) || a.id.localeCompare(b.id),
    );
    // Un lugar que cae a menos de 1,5 de una pieza del núcleo no se usa
    const slots = SLOTS.filter(([sx, sy]) => { const q = add(origin, transform([sx, sy, 0], basis)); return !seats.some((p) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 1.5); });
    list.forEach((n, k) => {
      owner = nodes.findIndex((v) => v.id === n.id) + 1;
      // La rejilla abierta. El mundo va en el centro; sus piezas, a un paso de 1,5 a su alrededor, y las que no caben
      // en la losa salen a una repisa propia por delante y por detrás
      const [x, y] = k === 0 ? [0, 0.1] : slots[k - 1], z = 0;
      if (k > 0 && SLOTS.indexOf(slots[k - 1]) >= INNER_SLOTS) { owner = STRUCTURE; box(x, y, -0.07, 1.5, 1.36, 0.14, 0x304f47, [17, 1, 16, 1, 16, 16, 1, 16][i] ?? 1); beam([x, y, -0.14], [x, y > 0 ? 2.3 : -2.3, -0.5], 0.1, C.iron); owner = nodes.findIndex((v) => v.id === n.id) + 1; }
      const old = origin;
      origin = add(old, transform([x, y, z], basis));
      anchors.push({ id: n.id, p: origin, g: i });
      if (CATALOG[n.id]) { drawCatalog(n.id); marks.push({ owner, group, origin, basis, id: n.id }); }
      else building(0, 0, sector.style, n.id, k === 0);
      origin = old;
    });
    owner = 0;
    // Lo que ya ocupa una pieza (el mundo, en el centro, y los lugares usados) queda libre de relleno
    const used = slots.slice(0, list.length - 1), taken = (x, y, r = 0.95) => (Math.abs(x) < 1.7 && Math.abs(y - 0.1) < 1.45) || used.some(([sx, sy]) => Math.hypot(sx - x, sy - y) < r);
    // El relleno y los anexos son adorno de la bahía: van en el archivo de detalle, como los barrios, y se dibujan
    // siempre (regla de nivel 1)
    rep(1, [0, 0, 0], () => {
    for (let k = 0; k < 12; k++) {
      const n = hash(`${kind}:${i}:${k}`),
        x = ((n % 100) / 100) * 5 - 2.5,
        y = (((n >>> 9) % 100) / 100) * 4 - 2;
      if (taken(x, y)) continue;
      if (k < 5) tree(x, y, 0.03, n, i % 2 === 0);
      else if (list.length < 10) building(x, y, sector.style, n, false);
      for (let j = 0; j < 4; j += 2)
        box(
          x,
          y,
          -0.6 - j * 0.3,
          0.08,
          0.08,
          0.4,
          k % 2 ? C.green : C.copper,
          k % 2 ? 4 : 5,
        );
    }
    }, 0, [0, 0], 1);
    // El humo de la Villa y el de Mierdallo salían de piezas del núcleo que la espiral dejaba dentro de estas bahías.
    // Ahora salen de aquí: un fogón en la Villa y una quema en Mierdallo. Escena.
    if (i === 1) { box(1.9, 1.5, 0.3, 0.4, 0.4, 0.5, C.brick, 2); motion("smoke", [1.9, 1.5, 0.7], 0.6); }
    if (i === 5) { cylinder(-1.6, 1.4, 0.2, 0.3, 0.3, 0x3a2a22, 8); motion("smoke", [-1.6, 1.4, 0.5], 0.8); }
    // Landmarks follow local gravity, including factories upside down and servers sideways.
    if (i === 0) {
      for (let k = 0; k < 22; k++) {
        const a = k * 2.4;
        shape(
          [Math.cos(a) * 2.9, Math.sin(a) * 2.3, -0.7 - (k % 3) * 0.5],
          [1, 0.8, 1.1],
          k % 2 ? C.stone : 0x665b35,
          17,
          2,
        );
        // El bosque deja un claro para el sitio: un árbol sí y otro no, y más afuera
        if (k % 2) tree(Math.cos(a) * 3.3, Math.sin(a) * 2.6, 0.2, k);
      }
      for (let k = 0; k < 7; k++) {
        box(-2 + k * 0.6, -0.8, 0.12, 0.7, 0.65, 0.1, C.water, 18);
        if (k % 2 === 0) beam([-2 + k * 0.6, 1, -0.6], [-1 + k * 0.6, -1, -2.5], 0.11, C.iron);
      }
    }
    if (i === 2) {
      for (let k = 0; k < 4; k++) {
        const y = -1.8 + k * 1.1;
        cylinder(3.5, y, 0.7, 0.45, 1.4, 0x8d9d9b, 8);
        box(3.5, y, 1.46, 0.55, 0.55, 0.15, 0xff9f38, 9);
        beam([3.0, y, 1.6], [4.1, y, 1.6], 0.14, C.stone);
      }
      for (let k = 0; k < 9; k++) {
        const a = (k * Math.PI * 2) / 9;
        box(
          -3.75 + Math.cos(a) * 0.95,
          1.8,
          1.5 + Math.sin(a) * 0.95,
          0.3,
          0.35,
          0.3,
          C.gold,
          5,
          [0, a, 0],
        );
      }
      cylinder(-3.75, 1.8, 1.5, 0.8, 0.16, C.copper, 5, [Math.PI / 2, 0, 0]);
      for (let k = 0; k < 2; k++) {
        box(-1 + k * 2, -2.5, 1.1, 0.16, 0.2, 2.2, C.stone, 8);
        box(-1 + k * 2, -2.5, 2.2, 1.4, 0.25, 0.18, C.gold, 5);
        box(-1 + k * 2, -2.5, 0.45, 1.1, 0.8, 0.3, C.brick, 2);
        box(-1 + k * 2, -2.5, 0.7, 0.6, 0.5, 0.12, 0xff9737, 9);
      }
    }
    if (i === 7) {
      for (let k = 0; k < 7; k++) {
        box(-2.5 + k * 0.75, 2.5, 0.7, 0.5, 0.55, 1.4, 0x193648, 8);
        for (let j = 0; j < 5; j++)
          box(
            -2.5 + k * 0.75,
            2.2,
            0.2 + j * 0.22,
            0.36,
            0.04,
            0.07,
            j % 2 ? C.cyan : C.violet,
            9,
          );
      }
      for (let x = -2; x <= 2; x += 0.5)
        beam([x, -2.7, 1.4], [x, -2.7, 4], 0.025, C.cyan, 9);
      for (let z = 1.4; z <= 4; z += 0.5)
        beam([-2, -2.7, z], [2, -2.7, z], 0.025, C.cyan, 9);
      for (let k = 0; k < 4; k++) {
        beam(
          [k * 0.7 - 1, 0, -0.3],
          [k * 0.7 - 1, 3, -1.4],
          0.06,
          k % 2 ? C.violet : C.cyan,
          9,
        );
        box(k * 0.7 - 1, 3, -1.4, 0.5, 0.4, 0.2, C.ink, 8);
      }
    }
    if (i === 1) {
      for (let k = 0; k < 5; k++) {
        box(-2 + k, 2.5, 1, 0.14, 0.15, 2, C.cream, 1);
        box(-2 + k, 2.5, 2, 0.9, 0.2, 0.25, C.cream, 1);
      }
    }
    if (i === 3) {
      box(2, 0, 0.3, 1, 3, 0.2, C.water, 6);
      for (let k = 0; k < 16; k++)
        tree(-2 + (k % 8) * 0.6, 1.8 + Math.floor(k / 8) * 0.6, 0.2, k, true);
      for (let k = 0; k < 6; k++)
        cylinder(k * 0.7 - 2, 0, -1, 0.3, 0.2, C.gold, 5, [Math.PI / 2, 0, 0]);
    }
    if (i === 5) {
      for (let k = 0; k < 4; k++) {
        box(2, k * 0.8 - 1.2, 0.65, 0.35, 0.65, 1.3, C.ink, 8);
        for (let z of [0.3, 0.9])
          cylinder(2.22, k * 0.8 - 1.2, z, 0.22, 0.08, C.violet, 5, [
            0,
            Math.PI / 2,
            0,
          ]);
        box(-2, k * 0.8 - 1.2, 1, 0.05, 0.6, 0.8, k % 2 ? C.pink : C.cream, 9);
      }
    }
    // Dense inhabited skins: galleries, joists and service pipes belong to the same solid.
    for (let side of [-1, 1])
      for (let k = 0; k < 6; k++) {
        // Seis galerías por lado en vez de nueve, con su puntal en hierro
        const x = -2.8 + k * 1.12,
          y = side * 2.6;
        box(x, y, 0.4, 0.12, 0.15, 1.1, i === 0 ? C.copper : C.cream, 1);
        box(x, y, 0.95, 0.7, 0.22, 0.15, i === 7 ? C.cyan : C.gold, 5);
        if (k % 2 === 0) beam([x, y, -0.3], [x + 0.45, y, -1.3], 0.09, C.iron);
        if (i !== 0 && i !== 3) {
          box(x, y, 0.35, 0.42, 0.05, 0.45, i === 7 ? C.cyan : 0xf3a746, 9);
          box(x, y, -0.7, 0.5, 0.18, 0.15, C.stone, 8);
        }
        if (k % (i === 2 || i === 7 ? 6 : 2) === 0) tree(x, y, -1.5, k + i, i !== 2);
      }
    if (i === 2) {
      for (let k = 0; k < 5; k++) {
        const x = k * 0.75 - 1.5;
        cylinder(x, -3, 1.2, 0.28, 2.4, C.brick, 2);
        cylinder(x, -3, 2.4, 0.36, 0.12, C.gold, 5);
        for (let j = 0; j < 3; j++)
          box(x, -3, 1 + j * 0.4, 0.62, 0.62, 0.07, C.copper, 5);
      }
      for (let k = 0; k < 12; k++) {
        const a = (k * Math.PI) / 6;
        box(
          3.1 + Math.cos(a),
          0,
          1.2 + Math.sin(a),
          0.22,
          0.22,
          0.32,
          C.gold,
          5,
          [0, a, 0],
        );
      }
    }
    if (i === 7) {
      for (let k = 0; k < 3; k++) {
        box(k * 1.2 - 1.2, -3.4, 2, 0.9, 0.08, 1.7, C.cyan, 9);
        beam(
          [k * 1.2 - 1.2, -3.4, 0],
          [k * 1.2 - 1.2, -3.4, 1.2],
          0.1,
          C.stone,
        );
      }
      for (let k = 0; k < 8; k++)
        crystal(k * 0.6 - 2, 2.8, 1, 0.25, 0.9, C.cyan);
    }
    // Los anexos de la orilla dejan su sitio a los barrios (navigator-barrios.mjs), que crecen en terrazas donde no
    // tocan nada Distinct silhouettes: water terraces, foundry gantries, digital gates and aerial gardens.
    for(let k=0;k<4;k++) {
      const x=-2.4+k*1.6;
      if(i===0 || i===3) {
        box(x,3.8,1+k*.22,1.3,1,.18,C.stone,1);
        box(x,3.8,1.13+k*.22,1.15,.8,.08,C.water,6);
        beam([x,3.8,1+k*.22],[x,3.8,-1.8],.14,C.water,6);
      } else if(i===2) {
        beam([x,-3.8,0],[x,-3.8,4.2],.18,0x7e8b82,8);
        beam([x,-3.8,4.2],[x,2,4.2],.15,C.gold);
        beam([x,0,4.2],[x,0,2.8],.045,C.ink);
        box(x,0,2.7,.4,.4,.3,0xffa342,9);
      } else if(i===7) {
        beam([x,-3.5,0],[x,-3.5,4+k*.3],.06,C.cyan,9);
        beam([x,-3.5,4+k*.3],[x,3,4+k*.3],.06,C.violet,9);
        box(x,3,3.5,.55,.1,.75,C.cyan,9);
      } else {
        beam([x,3.4,0],[x,3.4,3],.055,C.copper);
        box(x,3.4,3,.6,.3,.14,i===4?C.blood:C.gold,9);
      }
    }
    // Large, individually recognisable extensions remain selectable as their existing world.
    owner = nodes.findIndex(n => n.id === sector.id) + 1;
    growSector(i, { box, beam, cylinder, shape, tree, motion, C });
    owner = 0;
    // A trace of the adjoining material crosses each boundary; no walled-off world.
    for (let k = 0; k < 8; k++) {
      const x = 3 + k * 0.4,
        y = 0.5 + Math.sin(k) * 0.4,
        z = -k * 0.12;
      beam([x, y, z], [x + 0.5, y, z - 0.1], 0.09, i % 2 ? C.copper : C.green);
      if (k % 2 === 0) {
        if (i === 7 || i === 2) tree(x, y, z, k);
        else box(x, y, z + 0.2, 0.2, 0.3, 0.4, C.cyan, 9);
      }
    }
  });
  origin = [0, 0, 0];
  basis = matrix();
  group = -1;
  owner = 0;
  // El mundo de cada bahía queda despejado. Cada bahía guarda una columna sobre su centro, del alto de su mundo;
  // una circulación que la cruzaría la rodea por su borde, a la misma altura, y un punto de paso que caía adentro
  // sale al borde.
  const KEEP = sectors.map((sector, i) => {
    const e = CATALOG[sector.id], top = e ? Math.max(...e.parts.map((q) => q[3] + q[6] / 2)) * (e.scale ?? 1) : 3;
    return { o: spec.positions[i], m: matrix(...spec.rotations[i]), lo: [-1.85, -1.4, -0.3], hi: [1.85, 1.6, Math.max(top + 0.35, KEEP_MIN)] };
  });

  {
    const a = anchors.find((x) => x.id === "b06-techno");
    if (a && kind === "espina") { const K = KEEP[a.g], d = a.p.map((v, k) => v - K.o[k]), l = [0, 1, 2].map((q) => d[0] * K.m[q * 3] + d[1] * K.m[q * 3 + 1] + d[2] * K.m[q * 3 + 2]); KEEP.push({ o: K.o, m: K.m, lo: [l[0] - 0.8, l[1] - 0.75, -0.3], hi: [l[0] + 0.8, l[1] + 0.75, 2.2] }); }
  }
  /** ¿Cae este punto dentro de la columna de algún mundo? Lo que una circulación cuelga a sus lados (patas, casas y
   * árboles del borde, faroles, torres) no se pone ahí. */
  const kept = (p, pad = 0.35) => KEEP.some((K) => { const d = p.map((v, k) => v - K.o[k]), l = [0, 1, 2].map((a) => d[0] * K.m[a * 3] + d[1] * K.m[a * 3 + 1] + d[2] * K.m[a * 3 + 2]); return l.every((v, k) => v > K.lo[k] - (k < 2 ? pad : 0) && v < K.hi[k] + (k < 2 ? pad : 0)); });
  const clearPath = (points, pad, ramp) => {
    let pts = points;
    for (const K of KEEP) {
      const lo = K.lo.map((v, k) => (k < 2 ? v - pad : v)), hi = K.hi.map((v, k) => (k < 2 ? v + pad : v)), w = hi[0] - lo[0], h = hi[1] - lo[1], P = 2 * (w + h);
      const local = (p) => { const d = p.map((v, k) => v - K.o[k]); return [0, 1, 2].map((a) => d[0] * K.m[a * 3] + d[1] * K.m[a * 3 + 1] + d[2] * K.m[a * 3 + 2]); };
      const world = (l) => add(K.o, transform(l, K.m));
      // el punto del borde más cercano, con su abscisa en el perímetro (desde la esquina menor, en sentido antihorario)
      const edge = (p) => {
        const x = Math.min(hi[0], Math.max(lo[0], p[0])), y = Math.min(hi[1], Math.max(lo[1], p[1])), d = [x - lo[0], hi[0] - x, y - lo[1], hi[1] - y], k = d.indexOf(Math.min(...d));
        return k === 2 ? [x, lo[1], x - lo[0]] : k === 1 ? [hi[0], y, w + y - lo[1]] : k === 3 ? [x, hi[1], w + h + hi[0] - x] : [lo[0], y, 2 * w + h + hi[1] - y];
      };
      const corners = [[hi[0], lo[1], w], [hi[0], hi[1], w + h], [lo[0], hi[1], 2 * w + h], [lo[0], lo[1], 0]];
      const out = [pts[0]];
      for (let j = 1; j < pts.length; j++) {
        const a = local(out.at(-1)), b = local(pts[j]);
        let t0 = 0, t1 = 1, hit = true;
        for (let k = 0; k < 3 && hit; k++) {
          const d = b[k] - a[k];
          if (Math.abs(d) < 1e-9) hit = a[k] > lo[k] && a[k] < hi[k];
          else { const u = (lo[k] - a[k]) / d, v = (hi[k] - a[k]) / d; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); }
        }
        if (!hit || t1 - t0 < 1e-6) { out.push(pts[j]); continue; }
        const e = a.map((v, k) => v + (b[k] - v) * t0), x = a.map((v, k) => v + (b[k] - v) * t1), pe = edge(e), px = edge(x);
        const forward = (px[2] - pe[2] + P) % P, back = forward > P / 2, span = back ? P - forward : forward;
        const along = (c) => (back ? (pe[2] - c[2] + P) % P : (c[2] - pe[2] + P) % P);
        const via = corners.filter((c) => along(c) > 1e-6 && along(c) < span - 1e-6).sort((c, d) => along(c) - along(d));
        // un conducto rodea a la altura a la que entra y cambia de altura en un solo codo, a plomo: así sus tramos van
        // alineados con la bahía. Lo que lleva vehículos sube o baja en rampa, a lo largo del rodeo.
        const stops = [pe, ...via, px], mid = stops.length >> 1;
        const turn = ramp || Math.abs(x[2] - e[2]) < 0.05
          ? stops.map((c, k, all) => world([c[0], c[1], e[2] + ((x[2] - e[2]) * (span ? (k === all.length - 1 ? span : along(c)) : k)) / (span || 1)]))
          : stops.flatMap((c, k) => (k === mid ? [e[2], x[2]] : [k < mid ? e[2] : x[2]]).map((z) => world([c[0], c[1], z])));
        if (t0 < 1e-6) out.pop();
        for (const q of turn) q.turn = 1;
        out.push(...turn);
        if (t1 < 1 - 1e-6) out.push(pts[j]);
      }
      pts = out.filter((p, k) => !k || Math.hypot(...p.map((v, i) => v - out[k - 1][i])) > 0.05);
    }
    return pts;
  };
  // ¿cae este tramo dentro de una pieza de bahía? Las pilas y lo que cuelga de una carretera no se meten en una
  // pieza (el anillo dejaba caer sus pilas sobre el techno). Las piezas de las bahías ya están dibujadas.
  let pieceCells = null;
  const onPiece = (a, b) => {
    if (!pieceCells) {
      pieceCells = new Map();
      for (const o of items) {
        if (!(o.id >= 1 && o.id <= PIECE_MAX) || o.flow) continue;
        const h = [0, 1, 2].map((k) => [0, 1, 2].reduce((t, j) => t + (Math.abs(o.m[j * 3 + k]) * o.s[j]) / 2, 0)), box = { p: o.p, h };
        for (let i = Math.floor(o.p[0] - h[0]); i <= Math.floor(o.p[0] + h[0]); i++) for (let j = Math.floor(o.p[1] - h[1]); j <= Math.floor(o.p[1] + h[1]); j++) for (let k = Math.floor(o.p[2] - h[2]); k <= Math.floor(o.p[2] + h[2]); k++) { const q = `${i},${j},${k}`; if (!pieceCells.has(q)) pieceCells.set(q, []); pieceCells.get(q).push(box); }
      }
    }
    for (let t = 0; t <= 1; t += 0.25) {
      const p = a.map((v, k) => v + (b[k] - v) * t);
      for (const box of pieceCells.get(p.map(Math.floor).join(",")) ?? []) if ([0, 1, 2].every((k) => Math.abs(p[k] - box.p[k]) < box.h[k] + 0.05)) return true;
    }
    return false;
  };
  const polyRoute = (id, kind, path, width, color, normal = [0, 0, 1], sparse = false) => {
    // (los cables del metrocable van tensos, de torre a torre, por encima de todo: no rodean)
    const first = items.length, points = bridges?.routes.get(id) ?? (kind === "metro" ? path : clearPath(path, width / 2 + 0.12, ["road", "rail", "mule"].includes(kind)));
    routes.push({
      id,
      kind,
      points,
      width,
      color,
      up: points.map(() => normal),
      documentary: false,
      closed: JSON.stringify(points[0]) === JSON.stringify(points.at(-1)),
    });
    for (let j = 1; j < points.length; j++) {
      const a = points[j - 1],
        b = points[j],
        delta = b.map((v, k) => v - a[k]),
        len = Math.hypot(...delta),
        horizontal = Math.hypot(delta[0], delta[1]),
        m = frame(delta, normal), side = m.slice(0, 3), up = m.slice(3, 6),
        vehicle = kind === 'road' || kind === 'rail';
      if (kind === 'mule') {
        // Camino de herradura: tierra apisonada con piedras al borde
        shape(a.map((v,k)=>(v+b[k])/2),[width,.05,len],color,17);
        items.at(-1).m = m;
        for (let d = 0.6; d < len; d += 1.3) shape(a.map((v,k)=>v+delta[k]*d/len+side[k]*width*.55*(d%2.6<1.3?1:-1)),[.12,.08,.12],C.stone,1,2);
      } else if (kind === 'metro') {
        // El cable del metrocable, con sus torres
        beam(a,b,width,color,8);
        items.at(-1).mesh = 1;
        if (len > 2) beam(a.map((v,k)=>v-up[k]*.1), a.map((v,k)=>v-up[k]*3.2), .1, C.stone, 5);
      } else if (vehicle) {
        shape(a.map((v,k)=>(v+b[k])/2),[width,.12,len],color,8);
        items.at(-1).m = m;
      } else if (kind === 'snow' || kind === 'oil') {
        shape(a.map((v,k)=>(v+b[k])/2), [width,.09,len], color, 8);
        items.at(-1).m = m;
        for (const sign of [-1, 1]) {
          shape(a.map((v,k)=>(v+b[k])/2 + side[k]*sign*width*.5 + up[k]*.036), [.034,.1,len], C.iron, 5);
          items.at(-1).m = m;
        }
      } else {
        const skin = { water: 6, blood: 21 };
        beam(a,b,width,color,skin[kind] ?? 5);
        items.at(-1).mesh = 1;
        // Visible collars distinguish pipes from digital filaments and structural beams.
        if (!['signal','money','gold'].includes(kind) && !a.turn) {
          shape(a,[width*1.5,width*1.5,width*.6],C.stone,5,1);
          items.at(-1).m = items.at(-2).m;
        }
      }
      if (kind === "road" || kind === "rail") {

        const along = (o, w, c) => { shape(a.map((v, k) => (v + b[k]) / 2 + o[k]), [w, w, len], c, 5); items.at(-1).m = m; };
        if (bridged(id, a.map((v, k) => (v + b[k]) / 2)))
          for (const sign of [-1, 1]) along(side.map((v, k) => v * width * 0.4 * sign - up[k] * 0.16), 0.1, C.iron);
        for (const sign of [-1, 1]) along(side.map((v, k) => v * width * 0.48 * sign + up[k] * 0.2), 0.035, C.gold);
        // Un caballete cada 2,2 (cada 4,4 en los bucles), en hierro y sin riostras; las casas y los árboles del borde de
        // la carretera siguen a su paso
        for (let d = 1; d < len; d += sparse ? 4.4 : 2.2) {
          const t = d / len,
            p = a.map((v, k) => v + delta[k] * t);
          // Ni las patas ni lo del borde entran en la columna de un mundo
          if (kept(p.map((v, k) => v - up[k] * 1.3))) continue;
          // Bajo el tablero de un puente no hay pilas: abajo pasa la otra ruta
          if (bridged(id, p)) continue;
          if (!onPiece(p, p.map((v, k) => v - up[k] * 1.2))) beam(p, p.map((v, k) => v - up[k] * 1.2), 0.2, C.iron);
          for (const sign of [-1, 1]) {
            const q = p.map((v, k) => v + side[k] * width * 0.6 * sign);
            if (!onPiece(q, q.map((v, k) => v - up[k] * 1.5))) beam(q, q.map((v, k) => v - up[k] * 1.5), 0.12, C.iron);
          }
          if (!sparse && kind === "road" && !kept(p.map((v, k) => v + side[k] * 1.1), 1.1) && !bridged(null, p, 1.2) && !onPiece(p.map((v, k) => v + side[k] * 1.1), p.map((v, k) => v + side[k] * 1.1 + up[k] * 1.4))) {
            const q = p.map((v, k) => v + side[k] * 1.1);
            box(q[0], q[1], q[2] + 0.25, 0.7, 0.6, 0.5, C.brick, 2);
            tree(q[0], q[1], q[2] + 0.5, id + d + j, d % 2 < 1);
          }
        }
      }
      if (kind === "water" && horizontal === 0)
        for (let k = -1; k <= 1; k++)
          beam(
            a.map((v, i) => v + (i === 0 ? k * 0.18 : 0)),
            b.map((v, i) => v + (i === 0 ? k * 0.18 : 0)),
            0.1,
            k === 0 ? C.mint : C.water,
            6,
          );
    }
    // Lo que una carretera deja dentro de la esfera de Aná o de la Villa (un árbol del borde, una pata) no es
    // carretera: allá no tiene tramo
    for (let k = first; k < items.length; k++) if (kind !== "road" || zoneOf(items[k].p, A1_ZONES) > 1) items[k].flow = kind;
  };
  // Axial paths: each segment changes at most one horizontal coordinate, and may climb.
  const weave = (points) => {
    const out = [points[0]];
    for (let i = 1; i < points.length; i++) {
      const a = out.at(-1),
        b = points[i],
        d = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]),
        z = d ? a[2] + ((b[2] - a[2]) * Math.abs(b[0] - a[0])) / d : b[2];
      if (a[0] !== b[0]) out.push([b[0], a[1], z]);
      if (a[1] !== b[1] || z !== b[2]) out.push(b);
    }
    return out;
  };
  const rim = spec.positions.map((p) => [p[0], p[1] - 3, p[2] + 0.15]);
  // El anillo de asfalto pasa por fuera del Sitio de Aná y de la Villa: une las otras seis
  polyRoute(
    "anillo-transporte",
    "road",
    weave([...rim.slice(2), rim[2]]),
    0.7,
    0x29424a,
  );
  const other = spec.positions
    .map((p, i) => [p[0] + (i % 2 ? 3.5 : -3.5), p[1] + 3, p[2] - 1.2])
    .reverse();
  polyRoute(
    "retorno-ferreo",
    "rail",
    weave([...other, other[0]]),
    0.32,
    C.cream,
  );
  // Reach and interruption are local design decisions, not city-wide historical assertions.
  const at = (i, offset = [0, 0, 0]) =>
    add(spec.positions[i], transform(offset, matrix(...spec.rotations[i])));
  // Donde un conducto alimenta a un mundo, llega a su borde y por encima de las piezas que lo rodean
  const feed = (i) => at(i, [0, 0, 1.9]);
  // Local circulation wraps the new architecture, including inverted and lateral lanes. Cada zona circula a su
  // manera. En el Sitio de Aná no hay bucle: caminos de piedra y acequias sobre su suelo. En la Villa, un camino de
  // herradura en cornisa, con mulas. La Pequeña Detroit conserva su vía, por donde va el tranvía. Las demás, su
  // carretera; las de La Eterna y Medallo City se recogen para no entrar en la Villa.
  for(let i=1;i<sectors.length;i++) {
    const up=transform([0,0,1],matrix(...spec.rotations[i])), x0=LOOP_WEST[i]??-7.8;
    if(i===1){polyRoute('bucle-colonial','mule',[[-3.72,-2.68,.03],[2.55,-2.68,.03],[3.72,-1.5,.03],[3.72,2.68,.03],[-3.72,2.68,.03],[-3.72,-2.68,.03]].map(p=>at(i,p)),.28,0x7a5a3a,up);continue;}
    // El lado sur del bucle pasaba por encima de la fila de repisas (y −3,5) y atravesaba sus piezas, el techno entre
    // ellas; corre por fuera de ellas
    const S=LOOP_SOUTH,points=[[x0,S,.4],[-2,S,.4],[3.8,S,1.3],[3.8,4.8,1.3],[x0,4.8,.4],[x0,S,.4]].map(p=>at(i,p));
    polyRoute(`bucle-${sectors[i].style}`,i===2?'rail':'road',points,i===2?.45:.92,i===2?C.stone:0x29424a,up,true);
  }
  // el Sitio de Aná: lajas sueltas en un circuito alrededor del sitio y dos acequias hechas a mano, que bordean la vega
  origin = spec.positions[0]; basis = matrix(...spec.rotations[0]); group = 0; owner = 0;
  [[-2.35, -1.75], [2.35, -1.75], [2.35, 1.95], [-2.35, 1.95]].forEach((a, k, all) => {
    const b = all[(k + 1) % 4], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(len / 0.52);
    for (let j = 0; j < n; j++) { const t = (j + 0.5) / n, w = hash(`laja:${k}:${j}`); box(a[0] + (b[0] - a[0]) * t + ((w % 7) - 3) * 0.02, a[1] + (b[1] - a[1]) * t + (((w >> 4) % 7) - 3) * 0.02, 0.03, 0.3 + (w % 3) * 0.05, 0.22, 0.06, [0x8a8f86, 0x9a9a8c, 0x7d857c][w % 3], 1, [0, 0, Math.atan2(b[1] - a[1], b[0] - a[0]) + ((w >> 8) % 5 - 2) * 0.12]); }
  });
  for (const ditch of [[[-2.88, 2.0], [-1.95, 1.25], [-1.95, -0.45], [-2.88, -1.25]], [[2.88, 1.9], [1.98, 0.95], [1.98, -0.9], [2.88, -1.6]]]) {
    const first = items.length;
    for (let j = 1; j < ditch.length; j++) { beam([...ditch[j - 1], 0.04], [...ditch[j], 0.04], 0.09, C.water, 18); for (const sd of [-1, 1]) beam([ditch[j - 1][0] + sd * 0.08, ditch[j - 1][1], 0.03], [ditch[j][0] + sd * 0.08, ditch[j][1], 0.03], 0.05, 0x6b5132, 17); }
    for (let k = first; k < items.length; k++) if (items[k].t === 18) items[k].flow = "water";
  }
  // Mierdallo: calles rotas. Grietas y baches en su bucle, con mala hierba que sale por ellas
  origin = spec.positions[5]; basis = matrix(...spec.rotations[5]); group = 5; owner = 0;
  [[-7.8, LOOP_SOUTH, 0.4], [-2, LOOP_SOUTH, 0.4], [3.8, LOOP_SOUTH, 1.3], [3.8, 4.8, 1.3], [-7.8, 4.8, 0.4]].forEach((a, k, all) => {
    const b = all[(k + 1) % 5], len = Math.hypot(...b.map((v, i) => v - a[i])), turn = Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (let d = 0.9, j = 0; d < len - 0.5; d += 1.55, j++) {
      const w = hash(`grieta:${k}:${j}`), q = a.map((v, i) => v + ((b[i] - v) * d) / len), off = ((w % 5) - 2) * 0.13;
      const x = q[0] - Math.sin(turn) * off, y = q[1] + Math.cos(turn) * off;
      box(x, y, q[2] + 0.075, 0.46 + (w % 3) * 0.12, 0.05, 0.03, 0x0d1416, 8, [0, 0, turn + 0.5 + (w % 7) * 0.3]);
      if (j % 2) cylinder(x + 0.2, y - 0.1, q[2] + 0.07, 0.13, 0.03, 0x0d1416, 8);
      else { shape([x, y, q[2] + 0.17], [0.12, 0.12, 0.22], w % 2 ? C.lime : C.green, 4, 2); shape([x + 0.09, y + 0.05, q[2] + 0.13], [0.09, 0.09, 0.15], C.green, 4, 2); }
    }
  });
  // la Villa: la cornisa del camino de herradura se apoya en el chasis
  origin = spec.positions[1]; basis = matrix(...spec.rotations[1]); group = 1; owner = STRUCTURE;
  for (const sx of [-1, 1]) for (const y of [-1.7, 0, 1.7]) beam([sx * 3.1, y, -0.15], [sx * 3.72, y, -0.02], 0.07, C.iron);
  origin = [0, 0, 0]; basis = matrix(); group = -1; owner = 0;
  // (el cruce aéreo baja por el occidente, por debajo del Sitio de Aná, y pasa por detrás de la Villa)
  polyRoute('cruce-aereo','road',weave(AERIAL),.95,0x344c46,[0,0,1],true);
  polyRoute('trenzado-inferior','rail',weave([[-10,-8,-6],[1,-8,-9],[11,2,-5],[3,8,-2],[-10,3,-4],[-10,-8,-6]]),.4,C.stone,[0,0,-1],true);
  polyRoute(
    "agua-cuencas",
    "water",
    weave([feed(0), [-9, -3, 3], feed(2), [2, -4, 4], feed(3), [8, 5, 6], feed(7)]),
    0.38,
    C.water,
  );
  polyRoute(
    "energia-traves",
    "energy",
    weave([
      feed(2),
      [-8, 0, 0],
      feed(0),
      [-10, 5, 5],
      feed(1),
      [1, 5, 5],
      feed(3),
      [9, 2, 5],
      feed(7),
      [7, -3, -2],
      feed(5),
    ]),
    0.16,
    C.neon,
  );
  polyRoute(
    "datos-retorno",
    "signal",
    weave([
      feed(7),
      [14, 7, 7],
      feed(4),
      [2, 8, 0],
      feed(6),
      [-8, -2, -4],
      feed(5),
      [10, -5, 5],
      feed(7),
    ]),
    0.12,
    C.violet,
  );
  polyRoute(
    "dinero-concentrado",
    "money",
    weave([
      feed(2),
      [-6, 5, 6],
      feed(1),
      [0, 7, 8],
      feed(7),
      [12, 8, 1],
      feed(4),
      [0, 3, -3],
      feed(6),
      [-6, -5, 0],
      feed(2),
    ]),
    0.13,
    0xf5ce69,
  );
  const dry = at(4, [0, 2.95, 1.75]),
    excluded = at(5, [3.2, 2.9, 1.75]);
  polyRoute(
    "sangre-cruce",
    "blood",
    weave([feed(5), [9.6, -8.6, -3], dry, [8, 8, 5], feed(2), [-2, -3, -3], feed(5)]),
    0.22,
    C.blood,
  );
  polyRoute("distribucion-fabril", "rail", weave([at(2,[3,-3,0]),[-5,-9,-2],[4,-9,-3],feed(5),at(2,[3,-3,0])]), .28,C.stone);
  polyRoute("acueducto-suspendido", "water", weave([at(0,[0,4,1]),[-11,6,4],at(1,[0,3,1]),at(3,[0,4,1])]), .2,C.water);
  polyRoute("bus-digital", "signal", weave([feed(7),[14,-6,10],[14,7,10],feed(6),feed(7)]), .09,C.cyan);
  polyRoute("retorno-termico", "energy", weave([feed(2),[-8,-8,-4],feed(5),[6,3,-6],feed(7)]), .13,C.neon);
  // Electricidad entre lo hídrico y lo industrial: una línea de transmisión con sus torres, del agua de la v0 a la
  // hidroeléctrica y la fábrica, y de ahí a la ciudad de pantallas. Composición visual, sin hechos nuevos.
  const power = weave([at(0, [0, -2, 2]), [-12, -6, 7], at(2, [0, -2, 2]), [0, -8, 8], at(3, [0, -2, 2]), [10, -6, 8], at(7, [0, -2, 2])]);
  polyRoute("electricidad-hidrica", "energy", power, .08, C.neon);
  for (let j = 1; j < power.length; j++) {
    const a = power[j - 1], b = power[j], len = Math.hypot(...b.map((v, k) => v - a[k]));
    for (let d = 1.5; d < len; d += 3) {
      const p = a.map((v, k) => v + (b[k] - v) * d / len), first = items.length;
      if (kept(p, 0.6) || kept([p[0], p[1], p[2] - 1.3], 0.6) || kept([p[0], p[1], p[2] - 2.6], 0.6)) continue;
      beam(p, [p[0], p[1], p[2] - 2.6], .07, C.stone, 5);
      beam([p[0] - .55, p[1], p[2] - .25], [p[0] + .55, p[1], p[2] - .25], .05, C.stone, 5);
      beam([p[0] - .55, p[1], p[2] - .25], [p[0], p[1], p[2] - 1.4], .035, C.stone, 5);
      beam([p[0] + .55, p[1], p[2] - .25], [p[0], p[1], p[2] - 1.4], .035, C.stone, 5);
      for (const x of [-.5, .5]) box(p[0] + x, p[1], p[2] - .32, .07, .07, .14, C.neon, 9);
      for (let k = first; k < items.length; k++) items[k].flow = "energy";
    }
  }
  // La gran enredadera de Thunbergia alata se mete por las ocho zonas y vuelve, con hojas y flores naranja de
  // centro oscuro; trepa por dentro y por fuera de la máquina. Composición visual de la escena.
  const knots = [0, 1, 2, 3, 4, 5, 6, 7, 0].map((i, j) => at(i, [j % 2 ? 2.5 : -2.5, j % 3 ? 2 : -2, j % 2 ? 2.2 : -.6]));
  let prev = knots[0], step = 0;
  for (let j = 1; j < knots.length; j++) {
    const a = knots[j - 1], b = knots[j];
    for (let k = 1; k <= 14; k++, step++) {
      const t = k / 14, sw = Math.sin(t * Math.PI), tw = step * .9;
      const p = a.map((v, i) => v + (b[i] - v) * t + (i === 2 ? sw * 3.2 : Math.sin(tw + i * 2) * 1.1 * sw));
      beam(prev, p, .11, 0x2f6a45, 4);
      shape([p[0] + Math.cos(tw) * .35, p[1] + Math.sin(tw) * .35, p[2]], [.55, .18, .3], step % 3 ? C.green : C.lime, 4, 2, [0, .4, tw]);
      if (step % 4 === 0) {
        shape([p[0], p[1], p[2] + .22], [.42, .42, .12], 0xf28a1e, 4, 3, [.4, 0, tw]);
        shape([p[0], p[1], p[2] + .28], [.14, .14, .1], 0x2a120a, 0, 3);
      }
      prev = p;
    }
  }
  // Dry pocket: turquoise supply stops before a clearly empty channel, red line passes inside.
  const cap = add(dry, [0, -1.7, 0]);
  polyRoute(
    "agua-interrumpida",
    "water",
    weave([feed(3), [dry[0], 3, dry[2]], cap]),
    0.19,
    C.water,
  );
  box(...cap, 0.55, 0.18, 0.65, C.stone, 8);
  box(dry[0], dry[1], dry[2] - 0.2, 0.6, 1.6, 0.1, 0x7f6954, 1);
  // Money bypass: a short capped branch, no gold particles downstream of the cap.
  const end = add(excluded, [-1.4, 0, 0]);
  polyRoute(
    "dinero-ramal-ciego",
    "money",
    weave([feed(6), [end[0], 2, end[2]], end]),
    0.12,
    0xf5ce69,
  );
  box(...end, 0.2, 0.65, 0.65, C.copper, 5);
  box(...excluded, 0.7, 0.7, 0.15, 0x594f68, 8);
  // Cada flujo con un circuito que entra a las ocho bahías y al núcleo. Composición de escena.
  const ORDER = [0, 1, 3, 7, 4, 6, 5, 2], hubAt = [0, 0, 1];
  const circuit = (id, kind, off, width, color, flip = false) => {
    const zs = flip ? [...ORDER].reverse() : ORDER, pts = [];
    zs.forEach((i, k) => { pts.push(at(i, off)); if (k === 3) pts.push(hubAt.map((v, j) => v + off[j] * 0.5)); });
    pts.push(pts[0]);
    polyRoute(id, kind, weave(pts), width, color);
  };
  // El retorno de petróleo rodea las calderas. En Metrallo el polvo desciende por
  // una canaleta abierta. Ambos recorridos se trazan en la gravedad de su bahía.
  const localChannel = (zone, id, kind, course, width, color) => {
    const normal = transform([0, 0, 1], matrix(...spec.rotations[zone]));
    polyRoute(id, kind, course.map(p => at(zone, p)), width, color, normal);
    routes.at(-1).bay = zone;
    const first = items.length;
    const collar = (p, diameter, height, mesh, ink, material) => {
      shape(at(zone, p), [diameter, diameter, height], ink, material, mesh);
      items.at(-1).m = matrix(...spec.rotations[zone]);
    };
    if (kind === "oil") {
      const [x,y,z] = course[0];
      collar([x,y,z-.21], .95, .46, 1, 0x323843, 5);
      collar([x,y,z+.026], .82, .085, 3, 0x211d29, 22);
    } else {
      const [x,y,z] = course.at(-1);
      collar([x,y,z-.07], .76, .13, 1, 0x545461, 5);
      collar([x,y,z+.025], .64, .14, 3, 0xdadbe0, 4);
    }
    for (const item of items.slice(first)) item.flow = kind;
  };
  localChannel(2, "retorno-de-petroleo", "oil", [
    [-3.35,2,2.2], [-3.35,-2.2,2.2], [-2.85,-2.7,2.15], [2.85,-2.7,2.15],
    [3.35,-2.2,2.2], [3.35,2,2.2], [2.8,2.55,2.35], [-2.8,2.55,2.35], [-3.35,2,2.2],
  ], .44, 0x262735);
  localChannel(4, "canal-de-nieve", "snow", [
    [-3.4,1.9,2.85], [-3.4,-1.8,2.53], [-2.85,-2.35,2.39], [.6,-2.35,1.98],
    [1.35,-2.8,1.78], [3.15,-2.8,1.45], [3.45,-2.5,1.3], [3.45,.9,.82],
  ], .36, 0x706d79);
  circuit("sangre-red", "blood", [-1.8, -1.6, 1.4], 0.2, C.blood);
  circuit("agua-red", "water", [1.6, 2.3, 0.9], 0.26, C.water, true);
  circuit("dinero-red", "money", [2.6, -1.0, 1.8], 0.12, 0xf5ce69);
  circuit("oro-veta", "gold", [-2.6, 1.2, 1.1], 0.14, 0xd9a441, true);
  circuit("fuego-red", "fire", [0.6, -2.4, 0.6], 0.16, 0xb5562b);
  circuit("energia-red", "energy", [-0.8, 2.6, 2.4], 0.1, C.neon, true);
  // Caminos de herradura de la arriería por las ocho bahías y el núcleo, en los dos sentidos
  circuit("camino-arriero", "mule", [-0.4, -3.3, 0.35], 0.34, 0x7a5a3a);
  circuit("camino-de-la-montana", "mule", [3.0, 3.4, 0.5], 0.3, 0x8a6a45, true);
  // la línea del metro, elevada, por todas las bahías; los metrocables suben de la Virtual Machine a las laderas
  const metroFirst = items.length;
  circuit("linea-metro", "rail", [-3.2, 0.4, 2.9], 0.36, 0xd8dcd6, true);
  for (let k = metroFirst; k < items.length; k++) items[k].flow = "metro";
  polyRoute("metrocable-laderas", "metro", [at(6, [0, 0, 3.5]), at(4, [0, 0, 4.2]), at(1, [0, 0, 3.8])], 0.04, 0x1d2420);
  polyRoute("metrocable-cerros", "metro", [at(6, [2, 1, 3.5]), at(3, [0, 0, 5.1]), at(0, [0, 0, 3.6])], 0.04, 0x1d2420);
  // las estaciones: el ferrocarril en la Pequeña Detroit y el metro en Medellinnovation
  for (const [i, kind, roof] of [[2, "rail", 0x7a4a2c], [7, "metro", 0xd8dcd6]]) {
    origin = spec.positions[i]; basis = matrix(...spec.rotations[i]); group = i; owner = 0;
    const first = items.length;
    box(-3.2, 0.4, 2.5, 2.6, 1.0, 0.12, C.stone, 8);
    for (const x of [-4.3, -2.1]) for (const y of [0, 0.8]) box(x, y, 2.85, 0.08, 0.08, 0.7, C.stone, 5);
    box(-3.2, 0.4, 3.25, 2.8, 1.2, 0.08, roof, kind === "rail" ? 2 : 3);
    box(-3.2, -0.1, 3.0, 0.5, 0.06, 0.22, kind === "rail" ? 0xe8dcb0 : C.cyan, 9);
    if (kind === "rail") { cylinder(-1.7, 0.4, 3.6, 0.22, 0.6, C.brick, 2); cylinder(-1.7, 0.4, 3.95, 0.24, 0.06, C.gold, 5); }
    for (let k = first; k < items.length; k++) items[k].flow = kind;
  }
  origin = [0, 0, 0]; basis = matrix(); group = -1; owner = 0;
  // El aeropuerto de Metrallo es una tarjeta en su ranura. La pista es una repisa horizontal que entra bajo el
  // borde inferior del chasis de la bahía, por su cara exterior, y topa al sur con la viga de la espina; conserva
  // la gravedad del mundo. Los aviones llegan y salen por el norte. Escena: no añade relaciones.
  const ownerOf = (id) => nodes.findIndex((n) => n.id === id) + 1;
  const pads = [], card = matrix(0, 0, -0.3), cardAt = [13.81, 5.7, -1], HALF = 4.6;
  const world = (x, y, z = 0) => add(cardAt, transform([x, y, z], card));
  // lo que las aeronaves tocan (pista, luces, helipuertos) va primero: es el rango que las pruebas dejan tocar
  const r2 = (v) => v.map((x) => Math.round(x * 100) / 100), airFirst = items.length, runway = [r2(world(0, HALF)), r2(world(0, -HALF))];
  group = 4; owner = ownerOf("b04-aeronautica"); origin = cardAt; basis = card;
  box(-0.17, 0, -0.08, 3.3, HALF * 2 + 0.5, 0.16, 0x2b3330, 8);
  for (let y = -3.6; y < 3.9; y += 1.2) box(0, y, 0.005, 0.07, 0.5, 0.012, 0xe8e4cc, 9);
  for (const y of [-4.3, 4.3]) for (let x = -0.9; x < 1; x += 0.3) box(x, y, 0.005, 0.13, 0.36, 0.012, 0xe8e4cc, 9);
  // las luces de borde, como contactos: verdes en la cabecera del norte, rojas al fondo, donde está la viga
  for (let y = -4.5; y < 4.6; y += 0.9) for (const x of [-1.32, 1.32]) box(x, y, 0.03, 0.1, 0.22, 0.05, y > 4 ? 0x6dff8a : y < -4 ? 0xff5050 : 0xffe7a3, 9);
  const helipad = (p, foot) => {
    origin = [0, 0, 0]; basis = matrix();
    shape(p, [1.7, 1.7, 0.1], 0x2b3330, 8, 1);
    shape([p[0], p[1], p[2] + 0.055], [1.3, 1.3, 0.01], 0xf3bc54, 9, 1);
    shape([p[0], p[1], p[2] + 0.06], [1.12, 1.12, 0.012], 0x2b3330, 8, 1);
    for (const dx of [-0.22, 0.22]) box(p[0] + dx, p[1], p[2] + 0.07, 0.08, 0.6, 0.012, 0xe8e4cc, 9);
    box(p[0], p[1], p[2] + 0.07, 0.36, 0.08, 0.012, 0xe8e4cc, 9);
    for (let a = 0; a < 8; a++) shape([p[0] + Math.cos(a * 0.785) * 0.9, p[1] + Math.sin(a * 0.785) * 0.9, p[2] + 0.08], [0.07, 0.07, 0.07], 0x6dff8a, 9, 3);
    pads.push(r2([p[0], p[1], p[2] + 0.1]));
    return () => { for (const [dx, dy] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) beam([p[0] + dx * 0.9, p[1] + dy * 0.9, p[2] - 0.08], [foot[0] + dx * 1.6, foot[1] + dy * 1.6, foot[2]], 0.07, C.stone); };
  };
  // el helipuerto del aeropuerto es una pestaña de la tarjeta, por su borde de afuera
  helipad(r2(world(3.05, -1.2, -0.05)));
  group = 7; owner = ownerOf("b07");
  // Los helipuertos de Medellinnovation y de El Poblado salen a donde el rotor tiene aire libre
  const legs7 = helipad([13.1, -6.9, 15.5], [10.6, -4.6, 9.4]);
  group = 4; owner = ownerOf("mod-el-poblado");
  const legs4 = helipad([14.15, 10.65, 6.6], [11.6, 8.2, 1.6]);
  const airLast = items.length;
  legs4(); group = 7; owner = ownerOf("b07"); legs7();
  // la estructura de la ranura: el canto de la tarjeta con sus contactos, los rieles que la guían en la cara de la
  // bahía, las ménsulas que la cargan y los tirantes que bajan del mástil
  group = 4; owner = ownerOf("b04-aeronautica"); origin = cardAt; basis = card;
  box(-0.17, 0, -0.19, 3.5, HALF * 2 + 0.8, 0.06, C.stone, 5);
  for (let y = -4.4; y < 4.5; y += 0.4) box(-1.74, y, 0.01, 0.16, 0.24, 0.03, C.gold, 5);
  for (const z of [0.2, -0.38]) box(-1.9, -0.6, z, 0.18, HALF * 2 - 1, 0.14, sectors[4].color, 5);
  for (const y of [-4.2, -2.4, -0.4, 1.6, 3.6]) { beam([-1.85, y, -0.24], [1.3, y, -0.24], 0.12, C.copper); beam([-1.95, y, -2.3], [0.9, y, -0.3], 0.09, C.stone); }
  box(1.95, -1.2, -0.13, 1.0, 0.5, 0.1, C.stone, 5);
  // la torre es un mástil del bastidor: sale de la viga de la espina, donde topa la tarjeta, con su cabina y su faro
  cylinder(1.39, -5.54, 1.3, 0.12, 4.2, C.cream, 3);
  box(1.39, -5.54, 0.2, 0.5, 0.5, 0.5, C.copper, 5);
  box(1.39, -5.54, 3.4, 0.85, 0.85, 0.42, 0x142e32, 3);
  box(1.39, -5.54, 3.66, 1.0, 1.0, 0.07, C.copper, 5);
  shape([1.39, -5.54, 3.84], [0.14, 0.14, 0.14], 0xff5050, 9, 3);
  beam([1.39, -5.54, 3.1], [1.2, -3.2, 0], 0.03, C.stone);
  // la terminal cuelga del bastidor, sobre el borde de adentro, por encima de las alas
  box(-1.42, 1.9, 1.75, 0.7, 3.2, 0.6, 0xe6ecea, 3);
  box(-1.42, 1.9, 1.78, 0.74, 3.0, 0.16, 0x142e32, 3);
  box(-1.42, 1.9, 2.09, 0.86, 3.4, 0.06, C.copper, 5);
  for (const y of [0.6, 3.2]) { beam([-1.42, y, 2.1], [-1.9, y, 2.9], 0.06, C.stone); beam([-1.42, y, 1.45], [-1.9, y, 0.3], 0.05, C.stone); }
  // manga de viento en la cabecera
  beam([1.5, 4.4, 0], [1.5, 4.4, 0.9], 0.03, C.stone);
  box(1.5, 4.18, 0.84, 0.1, 0.44, 0.12, 0xff953b, 9);
  // El mástil de atraque de Medetroit cuelga bajo la Pequeña Detroit, que está invertida, junto a la vía de su
  // fábrica: una celosía que se afina hasta el cono donde atracan las naves. Pertenece a su pieza.
  origin = [0, 0, 0]; basis = matrix(); group = 2; owner = ownerOf("b02-pequena-detroit");
  const extraFirst = items.length;
  // una pluma de grúa sale del borde de la fábrica, con su poste y sus tirantes; el mástil cuelga de su punta, por
  // fuera del pedestal que la bahía recibe al aislarse
  const [mx, my] = [-3.2, -13.9], dock = [mx, my, -4.8];
  for (const dx of [-0.36, 0.36]) beam([mx + dx, -9.9, 2.45], [mx + dx, my - 0.5, 2.45], 0.12, C.stone);
  for (let y = -10.3; y > my - 0.4; y -= 0.72) box(mx, y, 2.45, 0.84, 0.07, 0.07, C.copper, 5);
  cylinder(mx, -10.2, 3.5, 0.09, 2.2, C.stone, 5);
  for (const y of [my, -12.1]) for (const dx of [-0.36, 0.36]) beam([mx, -10.2, 4.55], [mx + dx, y, 2.5], 0.035, C.copper);
  box(mx, -10.2, 2.3, 1.5, 0.9, 0.3, sectors[2].color, 5);
  box(mx, my, 2.34, 1.1, 1.1, 0.16, sectors[2].color, 5);
  for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.5; beam([mx + Math.cos(a) * 0.5, my + Math.sin(a) * 0.5, 2.3], [mx + Math.cos(a) * 0.1, my + Math.sin(a) * 0.1, -4.3], 0.08, C.stone); }
  for (let z = 1.6, k = 0; z > -4; z -= 1.1, k++) { const r = 0.12 + (0.4 * (z + 4.3)) / 6.8; shape([mx, my, z], [r * 2.3, r * 2.3, 0.05], k % 2 ? C.copper : C.gold, 5, 1); }
  cylinder(mx, my, -0.9, 0.05, 6.8, C.ink, 8);
  // la pasarela, con sus luces, y el cono de atraque con su contacto
  shape([mx, my, -3.3], [1.5, 1.5, 0.06], 0x2b3330, 8, 1);
  for (let a = 0; a < 6; a++) shape([mx + Math.cos(a * 1.047) * 0.7, my + Math.sin(a * 1.047) * 0.7, -3.36], [0.08, 0.08, 0.08], a % 2 ? 0x7fe9f0 : 0xff4fd8, 10, 3);
  cylinder(mx, my, -4.5, 0.2, 0.34, C.gold, 5);
  shape([mx, my, -4.74], [0.26, 0.26, 0.14], 0x6dff8a, 10, 3);
  // El haz une el mástil con el club del techno, por debajo de la máquina: trazos de luz por el camino de las
  // sondas y un receptor bajo el club. Pertenece a la pieza del techno: lo enciende la pista de Medallo City.
  const technoAt = anchors.find((x) => x.id === "b06-techno")?.p ?? [-5.67, -1.28, -5.5], clubAt = r2([technoAt[0] + 1.1, technoAt[1] + 0.3, technoAt[2] - 3.6]), [la, lc, lb, lunder] = probeLane(dock, clubAt), haz = [];
  for (let u = 0.125; u < 1; u += 0.125) haz.push([0, 1, 2].map((k) => (1 - u) * (1 - u) * la[k] + 2 * u * (1 - u) * lc[k] + u * u * lb[k]));
  for (let u = 0; u <= 1; u += 1 / 16) haz.push(lb.map((v, k) => v + (lunder[k] - v) * u));
  haz.push([clubAt[0], clubAt[1], clubAt[2] - 1.2], clubAt);
  group = -1; owner = ownerOf("b06-techno");
  for (let k = 1; k < haz.length; k++) { const a = haz[k - 1], b = haz[k]; beam(a, a.map((v, i) => v + (b[i] - v) * 0.45), 0.05, k % 2 ? 0x6dff8a : 0x7fe9f0, 10); }
  shape([clubAt[0], clubAt[1], clubAt[2] + 0.36], [0.8, 0.8, 0.07], 0x2b3330, 8, 1);
  shape([clubAt[0], clubAt[1], clubAt[2] + 0.3], [0.3, 0.3, 0.1], 0xff4fd8, 10, 3);
  const outsideLast = items.length;
  // Los militares circulan. Camión de tropa, blindado y patrulla van por el bucle de Metrallo, entre los demás
  // vehículos; una patrulla y un camión dan la vuelta por el anillo. Son tránsito de la carretera: se abren con su
  // tramo, y el de Metrallo lo abre la pista de Metrallo. El retén es fijo, en la entrada alta de la bahía, y es de
  // la pieza de Metrallo: caseta, barrera levantada y conos. Nadie dispara ni detiene a nadie.
  const loop4 = routes.find((r) => r.id === "bucle-barrio"), ringRoad = routes.find((r) => r.id === "anillo-transporte");
  // Cada carretera y cada vía lleva lo suyo. La ladera de La Eterna, el bus escalera; Metrallo, las motos; Medallo
  // City, el bus eléctrico; la vía de la Pequeña Detroit, el tranvía; las demás vías, la locomotora de vapor con
  // sus vagones, y la línea del metro, sus tres coches. Lo ancho (bus, chiva) va siempre en índice par: un solo
  // carril, sin cruzarse con otro igual.
  const FLEETS = { "bucle-garden": ["chiva", "car", "chiva", "car"], "bucle-barrio": ["car", "moto", "bus", "moto"], "bucle-media": ["electrico", "car", "car", "car"], "bucle-factory": ["tranvia"], "linea-metro": ["metro", "metro", "metro"] };
  for (const r of routes) if (r.kind === "road" || r.kind === "rail") r.kits = FLEETS[r.id] ?? (r.kind === "road" ? ["bus", "car", "car", "car"] : ["loco", "wagon", "wagon"]);
  if (loop4) loop4.mil = { 1: "camion", 5: "blindado", 7: "patrulla" };
  if (ringRoad) ringRoad.mil = { 3: "patrulla", 9: "camion" };
  origin = spec.positions[4]; basis = matrix(...spec.rotations[4]); group = 4; owner = ownerOf("b04-metrallo");
  const retenFirst = items.length;
  box(4.62, 0.6, 1.62, 0.5, 0.5, 0.56, 0x55603f, 0);
  box(4.62, 0.6, 1.93, 0.62, 0.62, 0.06, 0x2a2f2c, 8);
  box(4.36, 0.6, 1.66, 0.03, 0.3, 0.2, 0x142e32, 3);
  cylinder(4.42, 1.3, 1.6, 0.04, 0.5, 0x2a2f2c, 8);
  beam([4.42, 1.3, 1.82], [3.9, 1.3, 2.7], 0.05, 0xe8e4cc, 9);
  for (const y of [-0.4, 0.3, 1.0, 1.7]) for (const x of [3.22, 4.38]) shape([x, y, 1.43], [0.1, 0.1, 0.16], 0xff953b, 9, 2);
  // el mástil, el haz y el retén no cuentan en la caja de su pieza: localizarla sigue llevando a su edificio
  let boardRange = [0, 0];

  const extra = (k) => (k >= extraFirst && k < outsideLast) || (k >= airFirst && k < extraFirst) || (k >= retenFirst && k < retenLast) || (k >= boardRange[0] && k < boardRange[1]), retenLast = items.length;
  origin = [0, 0, 0]; basis = matrix(); group = -1; owner = 0;
  origin = [0, 0, 0]; basis = matrix(); group = -1; owner = 0;
  // un brasero por bahía, que alimenta el fuego
  sectors.forEach((_, i) => {
    origin = spec.positions[i]; basis = matrix(...spec.rotations[i]); group = i; owner = 0;
    const first = items.length;
    cylinder(3.3, -2.5, 0.15, 0.32, 0.3, 0x3a2a22, 8);
    cylinder(3.3, -2.5, 0.32, 0.26, 0.06, 0xff7a2a, 10);
    for (let k = first; k < items.length; k++) items[k].flow = "fire";
    motion("fire", [3.3, -2.5, 0.4], 0.8);
  });
  origin = [0, 0, 0]; basis = matrix(); group = -1; owner = 0;
  // la luz: faroles a lo largo de las carreteras, que se encienden con la energía
  for (const r of routes.filter((r) => r.kind === "road")) {
    const n = r.up[0];
    for (let j = 1; j < r.points.length; j++) {
      const a = r.points[j - 1], b = r.points[j], len = Math.hypot(...b.map((v, k) => v - a[k])), side = frame(b.map((v, k) => v - a[k]), n).slice(0, 3);
      for (let d = 1.4; d < len; d += 3.2) {
        const p = a.map((v, k) => v + ((b[k] - v) * d) / len + side[k] * r.width * 0.62), top = p.map((v, k) => v + n[k] * 0.95), first = items.length;
        if (kept(top)) continue;
        beam(p, top, 0.04, C.stone, 5);
        shape(top, [0.16, 0.16, 0.1], 0xffe7a3, 9, 1);
        for (let k = first; k < items.length; k++) items[k].flow = "energy";
      }
    }
  }
  polyRoute(
    "oro-conversion",
    "gold",
    weave([at(2), [2, 0, 2], at(5), [10, -4, 5], at(7), [0, -5, 4], at(2)]),
    0.13,
    0xf4c459,
  );
  const pockets = [
    {
      id: "canal-seco",
      position: dry,
      present: ["blood"],
      absent: ["water"],
      scope: "local",
      status: "interpretacion-visual",
      note: "El agua termina antes de este canal; el circuito rojo lo atraviesa.",
    },
    {
      id: "ramal-sin-dinero",
      position: excluded,
      present: [],
      absent: ["money"],
      scope: "local",
      status: "interpretacion-visual",
      note: "El ramal monetario termina antes de este bolsillo, sin declarar excluido todo el mundo.",
    },
  ];
  // Thick structural loops through different planes and visible inversions.
  const frames =
    kind === "nudo"
      ? [
          [
            [-8, -7, -4],
            [-8, -7, 10],
            [7, -7, 10],
            [7, -7, -4],
            [-8, -7, -4],
          ],
          [
            [-5, 8, -3],
            [-5, 8, 13],
            [10, 8, 13],
            [10, 8, -3],
            [-5, 8, -3],
          ],
        ]
      : [
          [
            [-14, 0, -7],
            [-4, 0, 13],
            [7, 0, 10],
            [15, 0, -4],
          ],
          [
            [-8, -8, -4],
            [2, -8, 10],
            [2, 9, 10],
            [9, 9, -6],
          ],
        ];
  frames.forEach((p, k) => {
    for (let i = 1; i < p.length; i++) {
      beam(p[i - 1], p[i], 0.5, k ? C.stone : C.copper);
      const a = p[i - 1],
        b = p[i];
      for (let j = 0; j < 8; j++) {
        const t = j / 8,
          pos = a.map((v, l) => v + (b[l] - v) * t);
        shape(pos, [0.67, 0.67, 0.18], C.gold, 5);
      }
    }
  });
  // Living braids and cable looms wind around the load-bearing spine in several planes.
  // Their changing radii leave windows into the middle, rather than covering it with a wall.
  for(const pair of [[0,3],[3,7],[7,5],[5,2],[2,0],[1,4],[4,6]]) {
    const a=at(pair[0],[0,1,-.5]),b=at(pair[1],[0,-1,-.5]),delta=b.map((v,k)=>v-a[k]),m=frame(delta),side=m.slice(0,3),up=m.slice(3,6);
    for(let braid=0;braid<3;braid++) {
      let prev=a;
      // Trenzas de doce tramos en vez de dieciocho
      for(let j=1;j<=12;j++) {
        const t=j/12,angle=t*Math.PI*4+braid*2.1,radius=Math.sin(t*Math.PI)*(1.2+braid*.24),
          p=a.map((v,k)=>v+delta[k]*t+radius*(side[k]*Math.cos(angle)+up[k]*Math.sin(angle)));
        beam(prev,p,braid===0?.11:.065,[0x416d42,C.copper,C.violet][braid],braid===0?4:5);
        if(braid===0 && j%2===0) {
          shape(p,[.65,.3,.4],j%4?C.green:C.lime,4,2,[0,.4,angle]);
          if(j%6===0) {
            shape(add(p,[.2,.1,.1]),[.3,.28,.25],C.pink,4,3);
            shape(add(p,[.2,.1,.2]),[.12,.12,.12],C.gold,9,2);
          }
        }
        prev=p;
      }
    }
  }
  const spare = nodes.filter((n) => !used.has(n.id));
  // En la espina, el núcleo es el Pachaboard. Cada pieza sin bahía tiene su lugar en la placa, en sus niveles o en
  // su borde (navigator-core.mjs), con una forma que dice qué es; la espiral queda para el otro trazado.
  let filled = null, sealed = 0, flowed = null, defined = null, lived = null;
  const lay = kind === "espina" ? coreLayout() : null, coreTools = { box, beam, cylinder, shape, motion, rep, sowGrid, sowRing, sowScatter, sowAlong, place, C, offset: (v) => { const o = origin; origin = add(origin, transform(v, basis)); return () => { origin = o; }; } };
  origin = [0, 0, 0]; basis = matrix(); group = CORE;
  const boardFirst = items.length;
  // La placa, los niveles, los aros y el mástil son estructura del núcleo, no de una pieza: se ven con la máquina y
  // con el núcleo aislado, y no viajan cuando una de sus piezas se acopla a un mundo
  if (lay) {
    owner = STRUCTURE; coreBoard(coreTools);
    // La fundición de kernels alrededor de la placa, las grúas y bandas de los puertos y el sótano. La grúa de cada
    // entrada y salida mira hacia la bahía de la primera pieza que la semilla le relaciona (o, si no tiene ninguna en
    // una bahía, hacia el primer mundo de una de las piezas a las que abre)
    foundry(coreTools, (io) => {
      const targets = relations.filter((r) => r.sourceId === io && r.kind !== "interfaces").map((r) => nodes.find((n) => n.id === r.targetId));
      let i = -1;
      for (const t of targets) if (i < 0) i = groups.findIndex((g) => g.some((n) => n.id === t.id));
      for (const t of targets) if (i < 0 && t.worldIds?.length) i = sectors.findIndex((s) => s.id === t.worldIds[0]);
      return i < 0 ? null : spec.positions[i];
    });
    // Tres pilares sostienen la máquina sobre su base, y la Oída cuelga de un cable sobre el taypi. Son del
    // ensamblaje, entre el núcleo y las bahías: se ven con la máquina entera y no al aislar
    const reach = (x, y) => {
      let low = Infinity;
      for (let k = 0; k < airFirst; k++) {
        const o = items[k]; if (o.flow || o.id === STRUCTURE && o.g === CORE) continue;
        const h = [0, 1, 2].map((a) => [0, 1, 2].reduce((t, j) => t + Math.abs(o.m[j * 3 + a]) * o.s[j] / 2, 0));
        if (Math.abs(o.p[0] - x) > 0.35 + h[0] || Math.abs(o.p[1] - y) > 0.35 + h[1]) continue;
        const bottom = o.p[2] - h[2]; if (bottom > -13.7 && bottom < low) low = bottom;
      }
      return low;
    };
    group = 9; corePillars(coreTools, reach); group = CORE;
  }
  const boardLast = items.length;
  // la placa, los aros y el mástil no cuentan en la caja de su pieza: localizarla lleva a su forma, no al conjunto
  boardRange = [boardFirst, boardLast];
  group = -1; owner = 0;
  spare.forEach((n, i) => {
    owner = nodes.findIndex((v) => v.id === n.id) + 1;
    // Cada pieza del núcleo tiene su lugar en la base (navigator-core.mjs) y su forma en el catálogo
    const place = lay?.get(n.id), a = i * 2.39996, p = place?.p ?? [Math.cos(a) * 5.5, Math.sin(a) * 5.5, ((i % 11) - 5) * 1.2];
    anchors.push({ id: n.id, p, g: -1 });
    // el eje y de la pieza mira hacia afuera de la base
    origin = p; basis = matrix(0, 0, place?.at == null ? 0 : ((place.at - 90) * Math.PI) / 180); group = lay ? CORE : -1;
    if (CATALOG[n.id]) { drawCatalog(n.id); marks.push({ owner, group, origin, basis, id: n.id }); }
    else box(0, 0, 0.3, 0.6, 0.6, 0.6, C.cream, 0);
    origin = [0, 0, 0]; basis = matrix(); group = -1; owner = 0;
  });
  for (const n of nodes.filter((n) => n.kind === "element")) {
    // (en la base, la forma de cada elemento es la de su catálogo)
    if (lay?.has(n.id)) continue;
    const a = anchors.find((a) => a.id === n.id);
    owner = nodes.indexOf(n) + 1;
    origin = a.p;
    basis = matrix();
    group = lay?.has(n.id) ? CORE : a.g;
    if (n.id === "elemento-agua") {
      cylinder(0, 0, 1, 0.6, 0.18, C.water, 6);
      cylinder(0, 0, 0.4, 0.7, 0.7, C.gold, 5);
      motion('water',[0,0,1.2],1.3);
      motion('wheel',[.8,0,.7],.7);
    } else if (n.id === "elemento-fuego") {
      motion('fire',[0,0,.8],1.5);
      for (let k = 0; k < 3; k++)
        crystal(k * 0.3 - 0.3, 0, 1, 0.35, 1.3, 0xff852f);
    } else if (n.id === "elemento-tierra") {
      shape([0, 0, 0.8], [1.3, 1, 1.2], 0x937640, 1, 2);
      tree(0.2, 0, 1.1, n.id);
      for(let k=0;k<5;k++)shape([k*.32-.6,.4,-.2-k*.13],[.55,.6,.6],k%2?C.stone:0x8a683a,1,2);
    } else if (n.id === "elemento-aire") {
      motion('fan',[0,0,1],1);
      motion('wind',[0,0,1.2],1.3);
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2;
        box(
          Math.cos(a) * 0.45,
          Math.sin(a) * 0.45,
          1,
          0.6,
          0.2,
          0.06,
          C.cream,
          5,
          [0, 0, a],
        );
      }
    } else if (n.id === "elemento-eter") {
      for (let k = 0; k < 4; k++)
        beam(
          [-0.6, k * 0.3 - 0.45, 0.6],
          [0.6, k * 0.3 - 0.45, 1.4],
          0.035,
          C.violet,
          9,
        );
    }
  }
  origin = [0, 0, 0];
  basis = matrix();
  group = -1;
  owner = 0;
  const core = anchors.find((a) => a.id === "kernel");
  if (core && !lay) {
    cylinder(...core.p, 1.25, 0.6, C.gold, 5);
    cylinder(core.p[0], core.p[1], core.p[2] + 0.6, 0.85, 1.1, C.water, 6);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      beam(
        [
          core.p[0] + Math.cos(a) * 1.4,
          core.p[1] + Math.sin(a) * 1.4,
          core.p[2] - 0.5,
        ],
        [
          core.p[0] + Math.cos(a) * 1.4,
          core.p[1] + Math.sin(a) * 1.4,
          core.p[2] + 1.5,
        ],
        0.08,
        C.gold,
      );
    }
  }
  origin = [0, 0, 0];
  basis = matrix();
  group = -1;
  owner = 0;
  // La espina estructural: una viga en celosía de cada bahía al núcleo, con su bandeja de cables
  owner = STRUCTURE;
  const hub = [0, 0, 1], trays = [];
  spec.positions.forEach((q, i) => {
    const d = q.map((v, k) => v - hub[k]), len = Math.hypot(...d), m = frame(d), side = m.slice(0, 3), up = m.slice(3, 6);
    const near = 0.22;
    const chord = (o) => [hub.map((v, k) => v + d[k] * near + side[k] * o[0] + up[k] * o[1]), q.map((v, k) => v - d[k] * 0.12 + side[k] * o[0] + up[k] * o[1])];
    for (const o of [[-0.32, -0.7], [0.32, -0.7]]) { const [a, b] = chord(o); beam(a, b, 0.08, C.stone); }
    const [a0, b0] = chord([-0.32, -0.7]), [a1, b1] = chord([0.32, -0.7]), n = Math.max(4, Math.round(len / 1.4));
    for (let j = 0; j < n; j++) {
      const t0 = j / n, t1 = (j + 1) / n, P = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);
      beam(P(a0, b0, t0), P(a1, b1, t1), 0.04, C.copper);
      if (j % 2 === 0) box(...P(P(a0, b0, t0), P(a1, b1, t0), 0.5).map((v, k) => v - up[k] * 0.12), 0.22, 0.22, 0.05, C.ink, 8);
    }
    const [ta, tb] = chord([0, -0.95]);
    beam(ta, tb, 0.16, 0x2a3b33, 8);
    trays.push([ta, tb]);
    // La enredadera también corre por la viga, enroscada en su cordón
    let pv = a0;
    for (let j = 1; j <= 12; j++) {
      const t = j / 12, ang = j * 1.3 + i, pt = a0.map((v, k) => v + (b0[k] - v) * t + (side[k] * Math.cos(ang) + up[k] * Math.sin(ang)) * 0.24);
      beam(pv, pt, 0.05, 0x2f6a45, 4);
      if (j % 2 === 0) shape(pt.map((v, k) => v + up[k] * 0.14), [0.3, 0.11, 0.18], j % 4 ? C.green : C.lime, 4, 2, [0, 0.4, ang]);
      if (j % 4 === 0) shape(pt.map((v, k) => v + up[k] * 0.22), [0.26, 0.26, 0.08], 0xf28a1e, 4, 3, [0.4, 0, ang]);
      pv = pt;
    }
  });
  // El bastidor del núcleo: columnas y anillos alrededor de las piezas compartidas y del código
  if (!lay) for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4 + 0.2; cylinder(Math.cos(a) * 4.4, Math.sin(a) * 4.4, 0, 0.1, 15, C.stone, 5); }
  if (!lay) for (let z = -6.6; z <= 6.6; z += 2.2)
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4 + 0.2, b = ((k + 1) * Math.PI) / 4 + 0.2; beam([Math.cos(a) * 4.4, Math.sin(a) * 4.4, z], [Math.cos(b) * 4.4, Math.sin(b) * 4.4, z], 0.06, k % 2 ? C.copper : C.stone); }
  // una placa por pieza: cifrada hasta decodificarse, con las franjas de su mundo después
  for (const a of anchors) {
    owner = nodes.findIndex((n) => n.id === a.id) + 1;
    origin = a.p; basis = a.g >= 0 ? matrix(...spec.rotations[a.g]) : matrix(); group = a.g;
    if (lay?.has(a.id)) { group = CORE; box(0.3, -0.3, 0.05, 0.24, 0.03, 0.1, C.cream, 11); }
    else box(0.5, -0.5, 0.06, 0.38, 0.04, 0.16, a.g >= 0 ? sectors[a.g].color : C.cream, 11);
  }
  origin=[0,0,0];basis=matrix();group=-1;owner=0;
  // La circuitería de ciudad: las 436 conexiones como pistas, las troncales por la espina y los bajantes, y postes,
  // transformadores, tanques, antenas, la cuadrícula de la Villa y un farol por pieza
  if (lay) {
    const as = (id, g, fn) => { const o = owner, q = group; owner = id; group = g; fn(); owner = o; group = q; };
    const at = (p, m, fn) => { const o = origin, b = basis; origin = p; basis = m; fn(); origin = o; basis = b; };
    cityCircuit({ ...coreTools, as, at, turn: (a) => matrix(0, 0, a == null ? 0 : ((a - 90) * Math.PI) / 180) }, { nodes, relations, anchors: anchors.map((a) => ({ ...a, at: lay.get(a.id)?.at })), sectors, positions: spec.positions, bases: spec.rotations.map((r) => matrix(...r)), trays, items });
    origin=[0,0,0];basis=matrix();group=-1;owner=0;
    // Los ramales de cada circulación hasta las piezas que la usan (las de su flujo en la semilla), los saltos de
    // agua, el metal de La Pequeña Detroit y los datos entre antenas. Van antes de los barrios, que los evitan
    const flowIds = Object.fromEntries(FLOW_DEFINITIONS.map((f) => [f.id, [...new Set(f.relations.flatMap((id) => { const r = relations.find((x) => x.id === id); return r ? [r.sourceId, r.targetId] : []; }))]]));
    const hop = (a, b) => { const d = b.map((v, k) => v - a[k]); mechanisms.push({ kind: "data", p: a, m: frame(d, [0, 0, 1]), scale: Math.hypot(...d), g: group, id: owner }); };
    flowed = flujos({ ...coreTools, as, at, hop }, { flows: flowIds, anchors, routes, zonesOf: flowZones({ items, routes, mechanisms }, A1_ZONES), zoneAt: (p) => zoneOf(p, A1_ZONES), kept, positions: spec.positions, bases: spec.rotations.map((r) => matrix(...r)) });
    origin=[0,0,0];basis=matrix();group=-1;owner=0;
    // Los barrios, las calzadas, el subsuelo y el aire de cada bahía, donde no tocan nada de lo anterior
    filled = barrios({ ...coreTools, as, at }, { items, copies: expandRules(detail, rules, seeds, seeds.some((r) => r[0] === 4) ? routes.map(resample) : []), routes, kept, positions: spec.positions, bases: spec.rotations.map((r) => matrix(...r)), sectors, nodes });
    origin=[0,0,0];basis=matrix();group=-1;owner=0;
    // El sello y el segundo nivel de cada pieza, en dos reglas: los sellos se dibujan siempre; el segundo nivel, de
    // cerca (y no en el teléfono)
    const top = marks.map((m) => ({ ...m, ...crownSite(CATALOG[m.id]) }));
    rep(1, [0, 0, 0], () => { for (const m of top) { origin = m.origin; basis = m.basis; owner = m.owner; group = m.group; const [x, y, z] = m.seal, w = m.size; box(x, y, z + 0.006, w, w, 0.012, m.group >= 0 && m.group < 8 ? sectors[m.group].color : C.cream, 20); } }, 0, [0, 0], 1);
    rep(1, [0, 0, 0], () => { for (const m of top) { origin = m.origin; basis = m.basis; owner = m.owner; group = m.group; if (m.crown) CROWNS[m.group >= 0 && m.group < 8 ? m.group : 8]({ box, cylinder, shape, beam }, ...m.crown, C); } }, 0, [0, 0], 2);
    origin=[0,0,0];basis=matrix();group=-1;owner=0;
    sealed = top.length;
    // La definición de cerca de cada pieza (vanos, pernos, lo menudo de su losa), una luz por afirmación y las marcas
    // de plano de las decisiones de arquitectura. Va al final: no cambia el orden de lo que ya había
    defined = definicion(coreTools, marks, { catalog: CATALOG, nodes, matrix, supported: (id) => !UNSUPPORTED.has(id), colors: sectors.map((s) => s.color), set: (m) => { origin = m.origin; basis = m.basis; owner = m.owner; group = m.group; } });
    origin=[0,0,0];basis=matrix();group=-1;owner=0;
    // Las bahías, más ciudad: lo que va a lo largo de cada circulación (farolas, durmientes, lajas, bridas…)
    lived = ciudad(coreTools, { routes, items, copies: expandRules(detail, rules, seeds), zoneAt: (p) => zoneOf(p, A1_ZONES), kept, as, colors: sectors.map((s) => s.color) });
    origin=[0,0,0];basis=matrix();group=-1;owner=0;
  }
  // las juntas: donde una circulación entra a una bahía, una válvula que se enciende con su tramo
  {
    // Las juntas van donde cambian los tramos, que salen de las esferas fijadas
    const zones = kind === "espina" ? A1_ZONES : sceneZones({ sectors, items });
    for (const r of routes) {
      let last = null;
      for (let j = 1; j < r.points.length; j++)
        for (let t = 0; t < 1; t += 0.125) {
          const p = r.points[j - 1].map((v, k) => v + (r.points[j][k] - v) * t), z = zoneOf(p, zones);
          if (last !== null && z !== last) {
            const first = items.length;
            const w = Math.min(0.5, (r.width ?? 0.2) * 0.55 + 0.08), dir = r.points[j].map((v, k) => v - r.points[j - 1][k]), m = frame(dir);
            shape(p, [w * 2, w * 2, 0.16], C.copper, 5, 1, [0, Math.acos(Math.max(-1, Math.min(1, dir[2] / (Math.hypot(...dir) || 1)))), Math.atan2(dir[1], dir[0])]);
            shape(p.map((v, k) => v + m[3 + k] * (w + 0.06)), [0.12, 0.12, 0.12], C.gold, 10, 0);

            for (let k = first; k < items.length; k++) if (r.kind !== "road" || zoneOf(items[k].p, zones) > 1) items[k].flow = r.kind;
          }
          last = z;
        }
    }
  }
  const assets = anchors.map((a) => {
    const id = nodes.findIndex((n) => n.id === a.id) + 1,
      parts = items.filter((o, k) => o.id === id && !extra(k));
    let min = [Infinity, Infinity, Infinity],
      max = [-Infinity, -Infinity, -Infinity];
    for (const o of parts)
      for (const x of [-0.5, 0.5])
        for (const y of [-0.5, 0.5])
          for (const z of [-0.5, 0.5]) {
            const p = add(
              o.p,
              transform([x * o.s[0], y * o.s[1], z * o.s[2]], o.m),
            );
            p.forEach((v, k) => {
              min[k] = Math.min(min[k], v);
              max[k] = Math.max(max[k], v);
            });
          }
    return {
      id: a.id,
      pickId: id,
      kind: nodes[id - 1].kind,
      group: a.g,
      center: min.map((v, k) => (v + max[k]) / 2),
      min,
      max,
      parts: parts.length,
    };
  });
  // A connected circulation grid joins every reading anchor to the shared road loop.
  const road = routes.find((r) => r.kind === "road"),
    walkVertices = [
      ...anchors.map((a) => ({ id: a.id, p: a.p })),
      ...road.points.slice(0, -1).map((p, i) => ({ id: "@road-" + i, p })),
    ],
    walkEdges = [];
  const walk = (a, b) => {
    const p = walkVertices.find((v) => v.id === a).p,
      q = walkVertices.find((v) => v.id === b).p,
      points = [p];
    for (const k of [0, 1, 2]) {
      const last = points.at(-1);
      if (last[k] !== q[k]) {
        const next = [...last];
        next[k] = q[k];
        points.push(next);
      }
    }
    walkEdges.push({
      a,
      b,
      points,
      type: p[2] === q[2] ? "path" : "ramp-lift",
      documentary: false,
    });
  };
  const count = road.points.length - 1;
  for (let i = 0; i < count; i++)
    walk("@road-" + i, "@road-" + ((i + 1) % count));
  for (const a of anchors) {
    const nearest = walkVertices
      .filter((v) => v.id.startsWith("@road-"))
      .sort(
        (x, y) =>
          Math.hypot(...x.p.map((v, k) => v - a.p[k])) -
          Math.hypot(...y.p.map((v, k) => v - a.p[k])),
      )[0];
    walk(a.id, nearest.id);
  }
  for (const edge of walkEdges) {
    edge.segments = edge.points
      .slice(1)
      .map((p, i) => ({
        type: p[2] !== edge.points[i][2] ? "lift" : "path",
        from: edge.points[i],
        to: p,
      }));
    // Las piezas del núcleo están sobre la placa; no llevan guía hasta la carretera
    if (lay?.has(edge.a)) continue;
    for (const segment of edge.segments.filter((s) => s.type === "lift")) {
      const a = segment.from,
        b = segment.to;
      // Una sola guía en hierro y un descanso dorado abajo
      beam(a, b, 0.06, C.iron);
      box(...a, 0.65, 0.55, 0.07, C.gold, 5);
    }
  }
  // Las esferas de los tramos se fijan antes de la pertenencia, y no cambian. Después, cada volumen sin bahía
  // recibe la suya (caja de bahía, núcleo o «entre»), y cada tramo de ruta y cada mecanismo la de su lugar. La
  // repisa del aeropuerto y el mástil de atraque llevan la zona de su bahía, pero quedan fuera de la medida de las
  // esferas y de las cajas: lo que cuelga por fuera no mueve los tramos ni la pertenencia de lo demás.
  const own = items.filter((o, k) => k < airFirst || k >= outsideLast || o.g === 7);
  // La dieta de estructura quita volúmenes de las bahías y movería las ocho.
  const zones = kind === "espina" ? A1_ZONES.map((z) => [...z]) : sceneZones({ sectors, items: own });
  const member = memberZones({ sectors, items: own }, spec.positions.map((o, i) => ({ o, m: matrix(...spec.rotations[i]) })), 0.6, lay ? inBase : undefined);
  for (const o of items) if (o.g < 0) o.g = member.item(o);
  for (const o of detail) if (o.g < 0) o.g = member.item(o);
  for (const r of routes) r.zones = r.points.slice(1).map((b, j) => member.span(r.points[j], b));
  for (const m of mechanisms) if (m.g < 0) m.g = member.of(m.p);
  const result = {
    kind,
    matter: MATTER,
    title: spec.title,
    description: spec.description,
    zones,
    items,
    detail,
    rules,
    seeds,
    anchors,
    routes,
    mechanisms,
    pockets,
    assets,
    // El centro y el radio con que la consola encuadra y despieza el núcleo aislado
    core: CORE_FRAME,
    air: { runway, pads, range: [airFirst, airLast], dock, club: clubAt, plans: airPlans({ anchors, runway, pads, dock, club: clubAt, center: AIR_CENTER, bearings: lay ? Object.fromEntries(PORTS.map((port) => [port.kernel, port.at])) : null, pieces: { ships: ownerOf("b02-pequena-detroit"), mil: ownerOf("b04-metrallo") } }) },
    walkGraph: { vertices: walkVertices, edges: walkEdges },
    sectors: sectors.map((s, i) => ({
      ...s,
      position: spec.positions[i],
      rotation: spec.rotations[i],
    })),
    relations: relations.map((r) => ({
      id: r.id,
      sourceId: r.sourceId,
      targetId: r.targetId,
      kind: r.kind,
    })),
  };
  // Lo que los barrios pusieron en cada bahía, para las pruebas (no viaja en la escena)
  if (filled) Object.defineProperty(result, "filled", { value: { ...filled, sealed }, enumerable: false });
  if (flowed) Object.defineProperty(result, "flowed", { value: flowed, enumerable: false });
  if (defined) Object.defineProperty(result, "defined", { value: defined, enumerable: false });
  if (lived) Object.defineProperty(result, "lived", { value: lived, enumerable: false });
  return result;
}
export function sample(points, t) {
  const lens = points
      .slice(1)
      .map((p, i) => Math.hypot(...p.map((v, k) => v - points[i][k]))),
    sum = lens.reduce((a, b) => a + b, 0);
  let d = (((t % 1) + 1) % 1) * sum;
  for (let i = 0; i < lens.length; i++) {
    if (d <= lens[i]) {
      const a = points[i],
        b = points[i + 1],
        u = d / lens[i];
      return {
        p: a.map((v, k) => v + (b[k] - v) * u),
        v: b.map((v, k) => (v - a[k]) / lens[i]),
      };
    }
    d -= lens[i];
  }
  return { p: points[0], v: [1, 0, 0] };
}
