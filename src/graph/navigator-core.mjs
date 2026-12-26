// El núcleo como Pachaboard, en la base de la máquina. Las piezas que no viven en una bahía tienen un lugar que
// dice qué son, según lo que la semilla ya afirma de ellas. Es presentación: ningún lugar afirma un hecho ni una
// relación. Las alturas ordenan la lectura; no ponen a ninguna pieza en un plano del cosmograma. Ninguna forma es
// una figura de persona.

const deg = (a) => (a * Math.PI) / 180;
const r2 = (v) => Math.round(v * 100) / 100;
const polar = (r, a, z) => [r2(Math.cos(deg(a)) * r), r2(Math.sin(deg(a)) * r), z];

/** Las medidas de la base: alturas de cada nivel y radios de cada anillo. */
export const BASE = {
  top: -14, deck: 10.6, ring: 4.6, seat: 2.35, lobe: 3.45, hub: 1.85, inlay: 0.06, glitch: 8.4, port: 9.9, step: 1.25,
  ringTop: -14.35, ringIn: 10.8, ringOut: 13.6, lib: 12.1, usersIn: 11.35, usersOut: 12.85,
  terraceTop: -15.4, terraceIn: 13.9, terraceOut: 16.2, chassis: 15.05,
};
/** El volumen que ocupa la base: lo que no tiene bahía y cae aquí pertenece al núcleo. */
export const inBase = (p, extra = 0) => Math.hypot(p[0], p[1]) <= BASE.terraceOut + 0.4 + extra && p[2] <= BASE.top + 1.6 + extra && p[2] >= BASE.terraceTop - 2.2 - extra;
/** Cómo la consola encuadra el núcleo aislado: el centro y el radio de la base, el pedestal debajo de la terraza y
 * una mirada desde arriba, para ver la cubierta y no su fondo. */
// El radio alcanza las estaciones de fundición, y el pedestal queda debajo del sótano
export const CORE_FRAME = { center: [0, 0, -13.9], radius: 19.6, floor: -17.75, elevation: 0.62 };

/** Los tres aros de la placa: su rumbo y sus piezas, en el orden en que la semilla las nombra. La sexta plaza de los
 * Zero-day bugs queda vacía: el Despecho vive en Metrallo. */
export const RINGS = [
  { id: "cpu", at: 90, seats: ["k05", "cpu-blanqueamiento", "cpu-elevacion", "k04", "cpu-destruccion", "cpu-fabricacion"] },
  { id: "programa-medellin", at: 210, seats: ["k07", "k08", "k01", "k02", "programa-exito", "programa-norte"] },
  { id: "zero-day-bugs", at: 330, seats: ["zd-matrifocalidad", "zd-convite", "zd-pueblo-grande", "zd-picardia", null, "zd-terruno"] },
];
/* Las cinco torres de puerto, cada una en el rumbo de su kernel externo: abajo el I/O, en medio el modelo, arriba
 * el kernel. Los rumbos son los que usan los aviones y las naves. */
export const PORTS = [
  { at: -55, kernel: "kext-detroit", io: "io-detroit", model: "ext-detroit", look: "detroit" },
  { at: -132, kernel: "kext-miami", io: "io-miami", model: "ext-miami-dependency", look: "miami" },
  { at: 179, kernel: "kext-new-york", io: "io-new-york", model: "ext-new-york", look: "new-york" },
  { at: 90, kernel: "kext-silicon-valley", io: "io-silicon-valley", model: null, look: "silicon-valley" },
  { at: 30, kernel: "kext-medellin-extremadura", io: "io-metellinum", model: null, look: "extremadura" },
];
/** Los mods, las API y las librerías foráneas, en el anillo, cada uno hacia uno de sus mundos. */
const LIBS = [
  ["mod-ciudad-podrida", 305], ["mod-medetroit", 322], ["mod-made-in-medellin", 339], ["mod-el-poblado", 356], ["ext-miami", 13],
  ["api-medellificacion", 30], ["api-ultrarresistencia", 47], ["mod-medayork", 128], ["mod-san-andres-girardota", 146],
  ["modelos", 164], ["mod-chibcariwak", 182],
];
/** Los glitches, por fuera de los aros; los que caen junto a un lóbulo se corren hacia el borde para no pisar su canto. */
const GLITCHES = [["glitches", 55], ["glitch-crisis-climatica", 115, 8.7], ["glitch-colonialismo-interno", 200, 9.2], ["glitch-neoliberalismo", 240], ["glitch-conflicto-armado", 340, 9.2]];
const ELEMENTS = ["elemento-agua", "elemento-fuego", "elemento-tierra", "elemento-aire", "elemento-eter", "elementos"];
const CHASSIS = [["territorio", 0], ["territorio-rio-medellin", 40], ["territorio-quebrada-santa-elena", 80], ["territorio-valle-aburra", 120], ["territorio-montanas", 160], ["territorio-aire", 200], ["territorio-calles-edificios", 240], ["territorio-cloacas-tuneles", 280], ["infra-metro-medellin", 320]];
/** La capa de los usuarios, en su arco del anillo: adentro la posición y las tres operaciones; afuera los roles y las
 * etiquetas, alternados. */
const USERS_IN = [["perfilamiento", 222], ["usuarios", 240], ["perfiles-usuario", 258], ["permisos-usuario", 276]];
const USERS_OUT = ["perfil-berraco", "etiqueta-guiso", "perfil-el-putas", "etiqueta-guasca", "perfil-emprendedor", "etiqueta-mane", "perfil-capo", "etiqueta-nea", "etiqueta-montanero"];
const MAST = 100, STATUTE = 75, PSU_AT = 150;

/** El lugar de cada pieza del núcleo: { p, role, at (rumbo, en grados) }. El eje y local de la pieza mira hacia afuera. */
export function coreLayout() {
  const out = new Map(), set = (id, p, role, extra = {}) => out.set(id, { p, role, ...extra });
  const { top: K, ringTop: A, terraceTop: U } = BASE, L = r2(K + BASE.inlay);
  // el taypi, los aros y sus plazas se apoyan sobre el trébol, que está apenas levantado de la cubierta
  set("k06", [0, 0, L], "taypi", { at: 90 });
  set("metodo-escucha", [0, 0, K + 2.2], "ear", { at: 90 });
  set("kernel", polar(6.8, 30, K), "board", { at: 30 });
  RINGS.forEach((ring, k) => {
    const c = polar(BASE.ring, ring.at, L);
    set(ring.id, c, ["cpu", "program", "bugs"][k], { at: ring.at });
    ring.seats.forEach((id, j) => {
      if (!id) return;
      const a = ring.at + 30 + j * 60, s = polar(BASE.seat, a, 0);
      set(id, [r2(c[0] + s[0]), r2(c[1] + s[1]), L], ["verb", "rule", "bug"][k], { at: a, seat: j });
    });
  });
  GLITCHES.forEach(([id, a, r = BASE.glitch], k) => set(id, polar(r, a, K), k ? "glitch" : "glitches", { at: a, seat: k }));
  set("runtime-meridiano", polar(7.3, 258, K), "gpu", { at: 258 });
  set("k03", polar(7.3, 282, K), "screen", { at: 282 });
  const psu = polar(7.4, PSU_AT, K);
  set("psu", psu, "psu", { at: PSU_AT });
  ELEMENTS.forEach((id, k) => { const a = PSU_AT + k * 60, s = polar(1.55, a, 0); set(id, [r2(psu[0] + s[0]), r2(psu[1] + s[1]), K], id === "elementos" ? "matrix" : "element", { at: a, seat: k }); });
  PORTS.forEach((port) => {
    set(port.io, polar(BASE.port, port.at, K), "io", { at: port.at, look: port.look });
    if (port.model) set(port.model, polar(BASE.port, port.at, K + BASE.step), "model", { at: port.at, look: port.look });
    set(port.kernel, polar(BASE.port, port.at, K + 2 * BASE.step), "kext", { at: port.at, look: port.look });
  });
  LIBS.forEach(([id, a], k) => set(id, polar(BASE.lib, a, A), id === "modelos" ? "mirror" : /^api|^ext-/.test(id) ? "api" : "mod", { at: a, seat: k }));
  set("acerca", polar(BASE.lib, STATUTE, A), "legend", { at: STATUTE });
  set("cosmograma-uku", polar(BASE.lib, MAST, A), "plane", { at: MAST, seat: 2 });
  set("cosmograma-kay", polar(BASE.lib, MAST, A + 1.4), "plane", { at: MAST, seat: 1 });
  set("cosmograma-hanan", polar(BASE.lib, MAST, A + 2.8), "plane", { at: MAST, seat: 0 });
  set("cosmograma", polar(BASE.lib, MAST, A + 4.2), "mast", { at: MAST });
  USERS_IN.forEach(([id, a]) => set(id, polar(BASE.usersIn, a, A + 0.12), id === "usuarios" ? "users" : "user-op", { at: a }));
  USERS_OUT.forEach((id, k) => { const a = 207 + k * 10.5; set(id, polar(BASE.usersOut, a, A + 0.12), id.startsWith("perfil-") ? "mould" : "seal", { at: a, seat: k }); });
  CHASSIS.forEach(([id, a], k) => set(id, polar(BASE.chassis, a, U), id === "territorio" ? "chassis" : "ground", { at: a, seat: k }));
  return out;
}

const PCB = 0x1e4a38, PCB_DARK = 0x16382b, PAPER = 0xd9cfae;
/** Un anillo de losas: n segmentos entre dos radios, con su cara de arriba en z. */
function annulus(T, rIn, rOut, z, h, color, material, n, from = 0, to = 360) {
  const span = to - from, step = span / n, mid = (rIn + rOut) / 2, len = 2 * mid * Math.sin(deg(step / 2)) + 0.04;
  for (let k = 0; k < n; k++) { const a = from + (k + 0.5) * step, p = polar(mid, a, z - h / 2); T.box(p[0], p[1], p[2], rOut - rIn, len, h, color, material, [0, 0, deg(a)]); }
}
/** Un aro de tramos rectos. */
const hoop = (T, r, z, w, color, n = 32, material = 5) => { for (let k = 0; k < n; k++) T.beam(polar(r, (k * 360) / n, z), polar(r, ((k + 1) * 360) / n, z), w, color, material); };

/** La arquitectura fija de la base: cubierta, trébol, pistas, torres, anillo, arco de los usuarios, mástil y terraza.
 * Es estructura del núcleo: no es de ninguna pieza y no viaja cuando una pieza se acopla a su mundo. */
export function coreBoard(T) {
  const { cylinder, beam, box, C } = T, { top: K, ringTop: A, terraceTop: U } = BASE;
  // la cubierta: la placa madre, con su canto dorado y sus contactos
  cylinder(0, 0, K - 0.18, BASE.deck, 0.36, PCB, 8);
  cylinder(0, 0, K - 0.42, BASE.deck + 0.15, 0.12, C.copper, 5);
  for (let k = 0; k < 48; k++) { const p = polar(BASE.deck - 0.25, k * 7.5, K + 0.01); box(p[0], p[1], p[2], 0.22, 0.40, 0.05, C.gold, 5, [0, 0, deg(k * 7.5)]); }
  // El detalle de la placa madre, por reglas: las vías de la cubierta en dos aros, los contactos alrededor de cada
  // lóbulo, las ranuras del anillo y los remaches de la terraza. Es estructura del núcleo, como la placa
  if (T.rep) {
    // Los contactos continúan sobre el canto de cobre, sin luz propia.
    T.rep(48, [0, 0, 0], () => box(BASE.deck - 0.04, 0, K - 0.08, 0.24, 0.18, 0.2, C.gold, 5), (2 * Math.PI) / 48, [0, 0], 2);
    for (const [r, n] of [[9.25, 96], [7.9, 72]]) T.rep(n, [0, 0, 0], () => cylinder(r, 0, K + 0.012, 0.05, 0.024, C.gold, 5), (2 * Math.PI) / n);
    for (const ring of RINGS) { const c = polar(BASE.ring, ring.at, K); T.rep(36, [0, 0, 0], () => box(c[0] + BASE.lobe - 0.22, c[1], K + BASE.inlay + 0.012, 0.16, 0.06, 0.02, C.gold, 5), (2 * Math.PI) / 36, [c[0], c[1]]); }
    // El canto de cada lóbulo queda debajo de la pista superior. No ocupa sus asientos.
    for (const ring of RINGS) {
      const [x, y] = polar(BASE.ring, ring.at, K);
      const r = BASE.lobe + 0.035;
      T.rep(24, [0, 0, 0], () => box(x + r, y, K + 0.027, 0.075, 2 * r * Math.tan(Math.PI / 24), 0.052, C.copper, 5), Math.PI / 12, [x, y], 2);
    }
    T.rep(80, [0, 0, 0], () => box((BASE.ringIn + BASE.ringOut) / 2, 0, BASE.ringTop + 0.15, BASE.ringOut - BASE.ringIn - 0.5, 0.04, 0.02, 0x10241e, 8), (2 * Math.PI) / 80);
    T.rep(96, [0, 0, 0], () => cylinder(BASE.terraceOut - 0.12, 0, BASE.terraceTop + 0.18, 0.06, 0.04, C.stone, 16), (2 * Math.PI) / 96);
  }
  // el trébol: tres lóbulos y el centro, apenas levantados, con su borde de oro
  cylinder(0, 0, K + BASE.inlay / 2, BASE.hub, BASE.inlay, PCB_DARK, 8); hoop(T, BASE.hub, K + 0.07, 0.07, C.gold, 20);
  for (const ring of RINGS) {
    const c = polar(BASE.ring, ring.at, K);
    cylinder(c[0], c[1], K + BASE.inlay / 2, BASE.lobe, BASE.inlay, PCB_DARK, 8);
    for (let k = 0; k < 24; k++) beam([c[0] + Math.cos(deg(k * 15)) * BASE.lobe, c[1] + Math.sin(deg(k * 15)) * BASE.lobe, K + 0.07], [c[0] + Math.cos(deg((k + 1) * 15)) * BASE.lobe, c[1] + Math.sin(deg((k + 1) * 15)) * BASE.lobe, K + 0.07], 0.07, C.gold);
    // la pista que une el aro con el taypi
    beam(polar(BASE.hub, ring.at, K + 0.07), polar(BASE.ring - BASE.lobe + 0.05, ring.at, K + 0.07), 0.16, C.gold);
  }
  // las pistas finas que corren de cada torre de puerto hacia el centro
  for (const port of PORTS) { for (const s of [-1.6, 1.6]) beam(polar(BASE.port - 0.7, port.at + s, K + 0.04), polar(BASE.ring + BASE.lobe - 0.2, port.at + s * 2.4, K + 0.04), 0.05, C.gold); }
  // el bastidor bajo la cubierta, con sus columnas hasta la terraza
  cylinder(0, 0, K - 1.15, 7.2, 1.3, C.iron, 5);
  for (let k = 0; k < 12; k++) { const a = k * 30 + 15; beam(polar(BASE.deck - 0.6, a, K - 0.4), polar(BASE.terraceIn + 0.6, a, U - 0.2), 0.14, C.iron); }
  // las torres de puerto: una columna de oro con dos repisas
  for (const port of PORTS) {
    const p = polar(BASE.port, port.at, 0), back = polar(BASE.port + 0.62, port.at, 0);
    box(back[0], back[1], K + BASE.step * 1.15, 0.18, 0.18, BASE.step * 2.3, C.gold, 5, [0, 0, deg(port.at)]);
    for (const z of [K + BASE.step - 0.06, K + 2 * BASE.step - 0.06]) box(p[0], p[1], z, 1.2, 1.2, 0.08, C.iron, 5, [0, 0, deg(port.at)]);
  }
  // el anillo, un escalón más abajo: losas oscuras, y el arco de los usuarios en otro color
  annulus(T, BASE.ringIn, BASE.ringOut, A, 0.28, 0x1f3a33, 8, 40);
  annulus(T, BASE.ringIn + 0.08, BASE.ringOut - 0.08, A + 0.12, 0.12, PAPER, 1, 14, 200, 298);
  hoop(T, BASE.ringOut + 0.04, A + 0.02, 0.08, C.copper, 40);
  for (const a of [200, 298]) { const p = polar((BASE.ringIn + BASE.ringOut) / 2, a, A + 0.2); box(p[0], p[1], p[2], BASE.ringOut - BASE.ringIn, 0.1, 0.18, C.copper, 5, [0, 0, deg(a)]); }
  // el mástil del cosmograma, con sus tres aros
  const m = polar(BASE.lib, MAST, 0);
  cylinder(m[0], m[1], A + 2.3, 0.1, 4.6, C.gold, 5);
  [[0x975de6, A + 0.05], [0x9dbd37, A + 1.45], [0x7fe9f0, A + 2.85]].forEach(([color, z]) => { for (let k = 0; k < 12; k++) beam([m[0] + Math.cos(deg(k * 30)) * 0.85, m[1] + Math.sin(deg(k * 30)) * 0.85, z], [m[0] + Math.cos(deg((k + 1) * 30)) * 0.85, m[1] + Math.sin(deg((k + 1) * 30)) * 0.85, z], 0.05, color); });
  // la terraza, más abajo y más ancha: tierra con borde de piedra
  annulus(T, BASE.terraceIn, BASE.terraceOut, U, 0.34, 0x6b5132, 17, 48);
  hoop(T, BASE.terraceOut + 0.05, U - 0.02, 0.12, C.stone, 48);
  // escalones entre los niveles, en cuatro rumbos
  for (const a of [64, 154, 296, 0]) {
    for (let k = 0; k < 3; k++) { const p = polar(BASE.deck + 0.12 + k * 0.08, a, K - 0.12 - k * 0.12); box(p[0], p[1], p[2], 0.26, 1.0, 0.1, C.stone, 16, [0, 0, deg(a)]); }
  }
}

/** Los pilares que sostienen la máquina sobre su base, bajo las dos bahías que bajan hasta ella (Medallo City y
 * Mierdallo): rumbo y radio. Llegan hasta el primer volumen que encuentran encima. */
// Dos apoyos más en el lado que no tenía ninguno a la vista, el oriente: uno bajo Mierdallo y otro, más alto,
// bajo Metrallo.
export const PILLARS = [[128, 7.6], [172, 6.4], [300, 8.0], [354, 8.8], [44, 9.3]];
/** Los pilares y el cable de la Oída. `reach(x, y)` da la altura del fondo de la máquina sobre ese punto. */
export function corePillars(T, reach) {
  const { cylinder, box, beam, C } = T, K = BASE.top;
  for (const [a, r] of PILLARS) {
    const [x, y] = polar(r, a, 0), top = reach(x, y);
    if (!(top > K + 1 && top < K + 10.6)) continue;
    cylinder(x, y, K + 0.1, 0.36, 0.2, C.gold, 5);
    box(x, y, (K + top) / 2, 0.3, 0.3, top - K - 0.1, C.iron, 5, [0, 0, deg(a)]);
    box(x, y, top - 0.06, 0.62, 0.62, 0.12, C.iron, 5, [0, 0, deg(a)]);
    // un pilar alto lleva un collar a media altura
    if (top - K > 8.5) box(x, y, (K + top) / 2, 0.5, 0.5, 0.1, C.gold, 5, [0, 0, deg(a)]);
  }
  // la Oída cuelga del fondo de la máquina, sobre el taypi
  const top = reach(0, 0.04), from = K + 2.2 + 0.86;
  if (top > from + 0.5 && top < K + 12) beam([0, 0.04, from], [0, 0.04, top], 0.03, C.gold);
}

