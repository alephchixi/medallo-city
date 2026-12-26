// Las herramientas del catálogo de piezas. Una parte es [malla, x, y, z, ancho, fondo, alto, color, material,
// giro x, giro y, giro z]: malla 0 caja, 1 cilindro, 2 cristal, 3 esfera. El origen es el ancla de la pieza; z
// sube desde su suelo, con la gravedad de su bahía; en el núcleo, el eje y mira hacia afuera de la base.

export const P = { gold: 0xe4ac42, copper: 0xb86b35, ink: 0x10282e, stone: 0x637b76, iron: 0x34433f, cream: 0xe2d6a6, brick: 0xd0713f, water: 0x2bd0ca, green: 0x3e9c54, lime: 0x9dbd37, pink: 0xde4f9e, violet: 0x975de6, cyan: 0x52c8d1, soot: 0x2b302b, white: 0xf2ede0, wood: 0x8a6a45, glass: 0x142e32, vinyl: 0x16191a, earth: 0x6b5132, thatch: 0xb89a55, steel: 0x7c8a8a, amber: 0xff953b, silver: 0xcfd6d8 };
const r2 = (v) => Math.round(v * 1000) / 1000;

/** Arma un juego de formas con cinco trazos: caja, cilindro, esfera, cristal y viga. */
export function kit(draw, given) {
  // Sin lista propia, lo que se mueve queda en las partes (las entradas de la muestra no la pasan)
  const out = [], rules = [], motions = given ?? [];
  let sink = out, rep = null;
  const add = (mesh, x, y, z, w, d, h, color, material = 0, rot = [0, 0, 0]) => sink.push([mesh, x, y, z, w, d, h, color, material, ...rot].map((v, k) => (k === 7 || k === 0 || k === 8 ? v : r2(v))));
  const T = {
    box: (x, y, z, w, d, h, color, material, rot) => add(0, x, y, z, w, d, h, color, material, rot),
    cyl: (x, y, z, r, h, color, material, rot) => add(1, x, y, z, r * 2, r * 2, h, color, material, rot),
    ball: (x, y, z, w, d, h, color, material, rot) => add(3, x, y, z, w, d, h, color, material, rot),
    gem: (x, y, z, w, d, h, color, material = 7, rot) => add(2, x, y, z, w, d, h, color, material, rot),
    beam: (a, b, w, color, material = 5) => { const d = b.map((v, k) => v - a[k]), len = Math.hypot(...d); add(0, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, w, w, len, color, material, [0, Math.acos(d[2] / len), Math.atan2(d[1], d[0])]); },
  };
  // Las mallas nuevas. Cuña (un techo a dos aguas, con la cumbrera a lo largo de x), arco (de pie, en el plano xz),
  // cono, aro (tendido; su tubo es fino), caja de cantos biselados y placa (de pie, mirando a −y)
  T.wedge = (x, y, z, w, d, h, color, material, rot) => add(4, x, y, z, w, d, h, color, material, rot);
  T.arch = (x, y, z, w, d, h, color, material, rot) => add(5, x, y, z, w, d, h, color, material, rot);
  T.cone = (x, y, z, r, h, color, material, rot) => add(6, x, y, z, r * 2, r * 2, h, color, material, rot);
  T.hoop = (x, y, z, r, w, color, material = 5, rot) => add(7, x, y, z, 2 * r + w, 2 * r + w, w, color, material, rot);
  T.round = (x, y, z, w, d, h, color, material, rot) => add(8, x, y, z, w, d, h, color, material, rot);
  T.plate = (x, y, z, w, h, color, material = 11, rot) => add(9, x, y, z, w, 0.02, h, color, material, rot);
  // un techo en dientes de sierra: n dientes a lo largo de x
  T.saw = (x, y, z, w, d, n, color = P.stone, glass = P.cyan) => { for (let k = 0; k < n; k++) { const cx = x - w / 2 + ((k + 0.5) * w) / n; T.box(cx, y, z + 0.1, (w / n) * 1.02, d, 0.1, color, 13, [0, 0.52, 0]); T.box(cx + w / n / 2 - 0.02, y, z + 0.1, 0.03, d * 0.9, 0.24, glass, 3); } };
  // una mata: tallo y copa
  T.plant = (x, y, z, h = 0.3, color = P.green) => { T.box(x, y, z + h / 2, 0.04, 0.04, h, 0x2f6a45, 4); T.ball(x, y, z + h, h * 0.9, h * 0.9, h * 0.7, color, 4); };
  T.motion = (kind, x, y, z, s = 1) => { for (let k = 0; k < (rep?.n ?? 1); k++) motions?.push([kind, r2(x + k * (rep?.step[0] ?? 0)), r2(y + k * (rep?.step[1] ?? 0)), r2(z + k * (rep?.step[2] ?? 0)), r2(s)]); };
  // Una regla de repetición. Lo que se dibuja dentro se repite n veces con el paso dado; viaja en el segundo
  // archivo, el de detalle, como un solo molde, y el teléfono dibuja una copia de cada dos. Con `lv` 1 se dibujan
  // todas siempre; con 2, todas son del segundo nivel (el que el teléfono deja)
  T.rep = (n, step, fn, lv = 0) => { const parts = []; sink = parts; rep = { n, step }; fn(T); sink = out; rep = null; rules.push({ n, step: step.map(r2), parts, ...(lv ? { lv } : {}) }); };
  // Reglas que siembran (src/client/navigator/seed.js). El molde es lo que se dibuja dentro; lo que se mueve
  // (T.motion) no se repite con ellas. `sowGrid`: una copia en cada cruce de dos pasos; `sowRing`: n copias
  // alrededor de un eje por un centro; `sowScatter`: n copias al azar, siempre las mismas, en el paralelogramo u ×
  // v alrededor del centro, con giro y hasta ± `jitter` de tamaño
  const seeds = [], sowing = (spec, fn, lv) => { const parts = []; sink = parts; fn(T); sink = out; seeds.push({ sow: spec, parts, ...(lv ? { lv } : {}) }); };
  T.sowGrid = (nu, nv, u, v, fn, lv = 0) => sowing([1, nu, nv, u.map(r2), v.map(r2)], fn, lv);
  T.sowRing = (n, center, axis, fn, lv = 0, arc = Math.PI * 2) => sowing([2, n, center.map(r2), axis, arc], fn, lv);
  T.sowScatter = (n, key, center, u, v, fn, lv = 0, jitter = 0) => sowing([3, n, key, center.map(r2), u.map(r2), v.map(r2), jitter], fn, lv);
  motifs(T);
  draw(T);
  if (rules.length) out.rules = rules;
  if (seeds.length) out.seeds = seeds;
  if (!given && motions.length) out.motions = motions;
  return out;
}
/** Una pieza del catálogo: la línea de procedencia, sus formas y lo que se mueve en ella. */
export function piece(from, draw, extra = {}) {
  const motions = [], parts = kit(draw, motions);
  return { from, parts, ...(motions.length ? { motions } : {}), ...extra };
}
/** Motivos que se repiten con otra medida en cada pieza: ninguno decide la forma; la completan. */
function motifs(T) {
  // un poste con su luz
  T.lamp = (x, y, h = 0.5, c = 0xffe7a3) => { T.box(x, y, h / 2, 0.025, 0.025, h, P.iron, 5); T.ball(x, y, h, 0.07, 0.07, 0.07, c, 9); };
  // un disco tendido: su plato, sus surcos y su etiqueta
  T.disc = (x, y, z, r, label = P.amber) => { T.cyl(x, y, z, r, 0.025, P.vinyl, 8); T.cyl(x, y, z + 0.016, r * 0.36, 0.012, label, 9); };
  // una pantalla con su marco
  T.screen = (x, y, z, w, h, c = P.cyan, rz = 0) => { T.box(x, y, z, w + 0.06, 0.05, h + 0.06, P.ink, 8, [0, 0, rz]); T.box(x, y, z, w, 0.06, h, c, 15, [0, 0, rz]); };

  T.house = (x, y, w, d, h, wall, roof = P.copper, roofMat = 12, z = 0) => { T.box(x, y, z + h / 2, w, d, h, wall, 2); T.wedge(x, y, z + h + 0.05, w + 0.1, d + 0.1, 0.1, roof, roofMat); };
  // un chip con sus patas
  T.chip = (x, y, z, w, d, h = 0.12) => { T.box(x, y, z + h / 2, w, d, h, P.vinyl, 8); for (const s of [-1, 1]) T.box(x, y + (s * d) / 2 + s * 0.035, z + 0.03, w * 0.86, 0.06, 0.05, P.gold, 5); };
  // un parlante con sus conos
  T.speaker = (x, y, h, w = 0.26, rz = 0) => { T.box(x, y, h / 2, w, w * 0.8, h, P.vinyl, 8, [0, 0, rz]); for (let z = h * 0.3; z < h; z += h * 0.4) T.cyl(x - Math.sin(rz) * 0.0, y - w * 0.41, z, w * 0.3, 0.02, 0x4a4f55, 5, [Math.PI / 2, 0, 0]); };
  // un par de rieles con durmientes, a lo largo de x
  T.rails = (x0, x1, y, z = 0, gauge = 0.16) => { for (const s of [-1, 1]) T.box((x0 + x1) / 2, y + (s * gauge) / 2, z + 0.03, x1 - x0, 0.025, 0.03, P.steel, 5); for (let x = x0 + 0.06; x < x1; x += 0.14) T.box(x, y, z + 0.01, 0.04, gauge + 0.12, 0.02, P.wood, 0); };

  T.ring = (x, y, z, r, w, color, n = 12, material = 5) => { if (w / (2 * r + w) <= 0.08) return T.hoop(x, y, z, r, w, color, material); for (let k = 0; k < n; k++) { const a = (k * 2 * Math.PI) / n, b = ((k + 1) * 2 * Math.PI) / n; T.beam([x + Math.cos(a) * r, y + Math.sin(a) * r, z], [x + Math.cos(b) * r, y + Math.sin(b) * r, z], w, color, material); } };
}

