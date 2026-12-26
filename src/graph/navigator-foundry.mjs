// La base como fundición de kernels. Alrededor de la placa madre, cada kernel importado tiene su estación de
// fundición: una caldera con su chimenea, un crisol en su torre y un canal por el que el metal fundido baja hasta
// su torre de puerto, corre por el canto de la cubierta y entra a los tres aros, donde cada patrón tiene su molde
// (los moldes van con su pieza, en el catálogo). Cada entrada y salida lleva una grúa, que mira hacia la bahía de
// su versión, y una banda entre el puerto y la placa. Debajo, el sótano: los colectores, las bóvedas y los
// túneles de «Cloacas y túneles». Es metal fundido de fundición, no lava. Es presentación y es estructura de la
// base: no es de ninguna pieza, no viaja al aislar y la selección la atraviesa. Sin figuras de personas.
import { BASE, PORTS, RINGS } from "./navigator-core.mjs";

const deg = (a) => (a * Math.PI) / 180, TAU = 2 * Math.PI;
const polar = (r, a, z) => [Math.cos(deg(a)) * r, Math.sin(deg(a)) * r, z];
const MOLTEN = 0xff953b, IRON = 0x34433f, DARK = 0x2b302b, STEEL = 0x7c8a8a, GOLD = 0xe4ac42, CONCRETE = 0x5a5f66, BRICK = 0x8a4a3a, PIPE = 0x8a9096, SEWER = 0x6a8a6a;

/** Las medidas de la fundición: dónde va cada estación, a qué altura corre su canal y dónde queda el sótano. */
export const FOUNDRY = {
  station: 17.8, width: 3.3, depth: 3.0, launder: -11.98, rim: 10.69, rimZ: -14.3, runners: [78.75, 213.75, 318.75], pour: 3.3,
  basement: -17.3, collector: 8.8, collectorZ: -16.75, outer: 12.6, outerZ: -16.45, edge: 14.6, outfall: 280,
  // de qué lado de su torre va la grúa de cada puerto (1: hacia donde crece el rumbo), para no pisar un canal ni un glitch
  craneSide: { "io-detroit": -1, "io-miami": -1, "io-new-york": -1, "io-silicon-valley": 1, "io-metellinum": -1 },
};
/** El color de cada estación: el muro de su caldera y su seña, los mismos de su kernel en la torre. */
const LOOKS = { detroit: [0x8a3b2a, 0xd94929], miami: [0xf6c6d6, 0x52c8d1], "new-york": [0x8fa0a6, 0xf2c14e], "silicon-valley": [0x2a5f73, 0x6dff8a], extremadura: [0xc9b48a, 0xb3322a] };

/** Dónde entra un canal radial al aro de metal de un lóbulo: el radio, desde el centro de la base, en ese rumbo. */
export function runnerEnd(at) {
  const ring = RINGS.reduce((best, r) => (Math.abs(((at - r.at + 540) % 360) - 180) < Math.abs(((at - best.at + 540) % 360) - 180) ? r : best));
  const off = deg(at - ring.at), along = BASE.ring * Math.cos(off), across = BASE.ring * Math.sin(off);
  return along + Math.sqrt(FOUNDRY.pour * FOUNDRY.pour - across * across);
}

/** La fundición de la base. `toward(io)` da el lugar de la bahía de la versión de esa entrada y salida, o nada. */
export function foundry(T, toward) {
  const { box, beam, cylinder, shape, motion, rep, sowRing, place } = T, { top: K, terraceTop: U } = BASE, F = FOUNDRY;

  // ── las cinco estaciones, una por kernel importado, en el rumbo de su torre de puerto ──────────────────────────
  for (const port of PORTS) {
    const [wall, sign] = LOOKS[port.look], c = polar(F.station, port.at, 0);
    place(polar(F.station, port.at, U), port.at, () => {
      const W = F.width, D = F.depth, top = F.launder - U + 0.22;
      // la plataforma, colgada por fuera de la terraza, con sus dos ménsulas hasta el borde del sótano
      box(0, 0, -0.14, W, D, 0.28, CONCRETE, 16);
      for (const s of [-1, 1]) beam([s * 1.2, 1.1, -0.28], [s * 1.2, F.edge - F.station, F.basement - U], 0.14, IRON);
      // la caldera: el cubilote de ladrillo, con su boca de carga y su chimenea
      cylinder(-0.95, 0.45, 1.15, 0.62, 2.3, wall, 2);
      cylinder(-0.95, 0.45, 2.95, 0.24, 1.3, IRON, 5);
      // la torre del crisol: la mesa en lo alto y el crisol con el metal
      box(0.1, -0.75, top - 0.03, 1.0, 1.0, 0.06, IRON, 5);
      cylinder(0.1, -0.75, top + 0.27, 0.38, 0.54, DARK, 8);
      cylinder(0.1, -0.75, top + 0.55, 0.31, 0.04, MOLTEN, 19);
      // el canal: sale del crisol, cruza por encima del anillo y llega a la espalda de la torre de puerto
      const end = BASE.port + 0.74 - F.station, a = [0.1, -1.2, top + 0.12], b = [0, end, F.launder - U];
      beam(a, b, 0.24, DARK, 8); beam([a[0], a[1], a[2] + 0.08], [b[0], b[1], b[2] + 0.08], 0.12, MOLTEN, 19);
      // el metal baja por la espalda de la torre hasta el canto de la cubierta
      box(0, end + 0.02, (F.launder + F.rimZ) / 2 - U, 0.12, 0.05, F.launder - F.rimZ, MOLTEN, 19);
      motion("smoke", [-0.95, 0.45, 3.65], 0.42); motion("fire", [0.1, -0.75, top + 0.6], 0.34); motion("fan", [1.15, -0.9, 0.62], 0.34);
      // Chispas donde el metal cae al canto de la cubierta
      motion("fire", [0, end + 0.02, F.rimZ - U + 0.12], 0.2);
      // ── el detalle, por reglas ──
      // las patas de la torre del crisol y sus riostras
      rep(4, [0, 0, 0], () => beam([0.55, -0.3, 0], [0.55, -0.3, top - 0.06], 0.08, STEEL), TAU / 4, [c[0] + Math.cos(deg(port.at)) * -0.75 + Math.cos(deg(port.at - 90)) * 0.1, c[1] + Math.sin(deg(port.at)) * -0.75 + Math.sin(deg(port.at - 90)) * 0.1], 1);
      rep(4, [0, 0, 0.82], () => { beam([-0.35, -0.3, 0.1], [0.55, -0.3, 0.86], 0.035, STEEL); beam([0.55, -1.2, 0.1], [0.55, -0.3, 0.86], 0.035, STEEL); });
      // la escalera de la torre
      rep(12, [0, 0, 0.27], () => box(0.1, -1.24, 0.2, 0.3, 0.03, 0.03, GOLD, 5));
      // los zunchos de la caldera, su solera, la boca encendida y el aro de la chimenea
      rep(3, [0, 0, 0.72], () => cylinder(-0.95, 0.45, 0.5, 0.65, 0.07, GOLD, 5), 0, [0, 0], 1);
      rep(1, [0, 0, 0], () => {
        cylinder(-0.95, 0.45, 0.12, 0.74, 0.24, IRON, 5); box(-0.95, -0.17, 0.8, 0.42, 0.08, 0.34, MOLTEN, 19); box(-0.95, -0.2, 1.06, 0.52, 0.06, 0.08, IRON, 5);
        cylinder(-0.95, 0.45, 3.62, 0.29, 0.07, GOLD, 5); box(-0.95, 1.09, 1.5, 0.5, 0.04, 0.3, sign, 9);
        // la piquera: de la caldera al crisol
        beam([-0.6, 0.05, 1.9], [-0.12, -0.5, top + 0.5], 0.1, DARK, 8); beam([-0.6, 0.05, 1.96], [-0.12, -0.5, top + 0.56], 0.05, MOLTEN, 19);
        // el labio del crisol y sus muñones
        box(0.1, -1.1, top + 0.42, 0.2, 0.2, 0.08, DARK, 8); for (const s of [-1, 1]) box(0.1 + s * 0.46, -0.75, top + 0.27, 0.1, 0.14, 0.4, STEEL, 5);
        // el ventilador de la caldera, con su tubo, y la seña del kernel en la baranda
        box(1.15, -0.9, 0.3, 0.5, 0.4, 0.6, IRON, 5); beam([0.9, -0.9, 0.5], [-0.4, 0.3, 0.5], 0.12, PIPE, 16); box(0, D / 2 - 0.03, 0.62, 1.2, 0.04, 0.22, sign, 9);
      }, 0, [0, 0], 1);
      // la celosía del canal: el cordón de abajo, los montantes y las diagonales
      const n = 7, sy = (b[1] - a[1]) / n, sz = (b[2] - a[2]) / n;
      rep(1, [0, 0, 0], () => beam([a[0], a[1], a[2] - 0.5], [b[0] * 0.9, b[1] + 0.3, b[2] - 0.5], 0.06, IRON), 0, [0, 0], 1);
      rep(n, [(b[0] - a[0]) / n, sy, sz], () => { beam([a[0], a[1], a[2] - 0.1], [a[0], a[1], a[2] - 0.5], 0.04, IRON); beam([a[0], a[1], a[2] - 0.5], [a[0] + (b[0] - a[0]) / n, a[1] + sy, a[2] + sz - 0.1], 0.03, IRON); });
      // los bordes del canal
      for (const s of [-1, 1]) rep(1, [0, 0, 0], () => beam([a[0] + s * 0.13, a[1], a[2] + 0.1], [b[0] + s * 0.13, b[1], b[2] + 0.1], 0.04, GOLD), 0, [0, 0], 2);
      // los lingotes ya colados, en dos camadas, y el montón de arena de moldeo
      rep(5, [0.24, 0, 0], () => { box(0.55, 0.85, 0.06, 0.18, 0.5, 0.11, 0xcfd6d8, 5); box(0.67, 0.85, 0.18, 0.18, 0.5, 0.11, 0xcfd6d8, 5); });
      rep(1, [0, 0, 0], () => { shape([-0.1, 0.9, 0.12], [0.7, 0.6, 0.4], 0xb89a55, 0, 3); box(0.35, 0.1, 0.05, 0.6, 0.5, 0.1, DARK, 8); box(0.35, 0.1, 0.11, 0.5, 0.4, 0.03, 0xb89a55, 0); }, 0, [0, 0], 2);
      // la baranda de la plataforma: los postes y el pasamanos
      for (const s of [-1, 1]) {
        rep(7, [0, D / 6.2, 0], () => box(s * (W / 2 - 0.05), -D / 2 + 0.06, 0.25, 0.04, 0.04, 0.5, STEEL, 5));
        rep(1, [0, 0, 0], () => box(s * (W / 2 - 0.05), 0, 0.5, 0.04, D - 0.1, 0.04, STEEL, 5), 0, [0, 0], 2);
      }
      rep(7, [W / 6.2, 0, 0], () => box(-W / 2 + 0.06, D / 2 - 0.05, 0.25, 0.04, 0.04, 0.5, STEEL, 5));
    });
  }

  sowRing(96, [0, 0, 0], [0, 0, 1], () => box(F.rim, 0, F.rimZ, 0.1, (TAU * F.rim) / 96 + 0.02, 0.06, MOLTEN, 19), 1);
  for (const at of F.runners) {
    const inner = runnerEnd(at), mid = (BASE.deck + inner) / 2, len = BASE.deck - inner + 0.1;
    place(polar(mid, at, K), at, () => {
      rep(1, [0, 0, 0], () => { box(0, 0, 0.035, 0.14, len, 0.05, MOLTEN, 19); box(0, len / 2 + 0.02, -0.13, 0.14, 0.06, 0.36, MOLTEN, 19); }, 0, [0, 0], 1);
      for (const s of [-1, 1]) rep(1, [0, 0, 0], () => box(s * 0.11, 0, 0.04, 0.04, len, 0.07, DARK, 8), 0, [0, 0], 2);
    });
  }
  for (const ring of RINGS) {
    const c = polar(BASE.ring, ring.at, K);
    rep(36, [0, 0, 0], () => box(c[0] + F.pour, c[1], K + BASE.inlay + 0.02, 0.08, (TAU * F.pour) / 36 + 0.02, 0.03, MOLTEN, 19), TAU / 36, [c[0], c[1]], 1);
  }
  // el molde vacío: la sexta plaza de los Zero-day bugs, la del Despecho, que vive en Metrallo. Seco, sin metal
  {
    const ring = RINGS[2], k = ring.seats.indexOf(null), a = ring.at + 30 + k * 60, c = polar(BASE.ring, ring.at, 0), s = polar(BASE.seat, a, 0);
    place([c[0] + s[0], c[1] + s[1], K + BASE.inlay], a, () => rep(1, [0, 0, 0], () => {
      for (const q of [-1, 1]) { box(0, q * 0.74, 0.07, 1.54, 0.06, 0.14, 0x3a4144, 5); box(q * 0.74, 0, 0.07, 0.06, 1.42, 0.14, 0x3a4144, 5); for (const p of [-1, 1]) cylinder(q * 0.74, p * 0.74, 0.14, 0.045, 0.28, GOLD, 5); }
      box(0, 0, 0.02, 1.42, 1.42, 0.04, 0xb89a55, 0); box(0, 0, 0.05, 0.5, 0.5, 0.03, 0x9c8548, 0);
    }, 0, [0, 0], 1));
  }

  // ── las grúas y las bandas de las entradas y salidas ───────────────────────────────────────────────────────────
  for (const port of PORTS) {
    const side = F.craneSide[port.io] ?? 1, base = polar(10.22, port.at + side * 7.2, K), H = 5.4, sign = LOOKS[port.look][1];
    // la grúa mira hacia la bahía de la versión de su entrada y salida; sin versión con bahía, hacia el centro
    const to = toward(port.io) ?? [0, 0, 0], d = [to[0] - base[0], to[1] - base[1]], len = Math.hypot(...d) || 1, u = [d[0] / len, d[1] / len];
    const tip = [base[0] + u[0] * 2.5, base[1] + u[1] * 2.5, K + H - 0.15], back = [base[0] - u[0] * 0.95, base[1] - u[1] * 0.95, K + H - 0.15], head = [base[0], base[1], K + H + 0.55];
    box(base[0], base[1], K + H / 2, 0.15, 0.15, H, sign, 5, [0, 0, deg(port.at)]);
    beam([base[0], base[1], K + H - 0.15], tip, 0.1, sign); beam([base[0], base[1], K + H - 0.15], back, 0.1, sign);
    motion("hoist", [base[0] + u[0] * 2.1, base[1] + u[1] * 2.1, K + H - 0.22], 0.75);
    rep(1, [0, 0, 0], () => {
      cylinder(base[0], base[1], K + 0.08, 0.26, 0.16, IRON, 5); box(base[0], base[1], K + H + 0.2, 0.1, 0.1, 0.75, sign, 5, [0, 0, deg(port.at)]);
      beam(head, tip, 0.025, DARK, 8); beam(head, back, 0.025, DARK, 8);
      box(back[0], back[1], back[2] - 0.2, 0.34, 0.34, 0.3, CONCRETE, 16, [0, 0, Math.atan2(u[1], u[0])]);
      box(base[0] + u[0] * 0.3, base[1] + u[1] * 0.3, K + H - 0.42, 0.34, 0.3, 0.3, 0xe8eef0, 3, [0, 0, Math.atan2(u[1], u[0])]);
    }, 0, [0, 0], 1);
    // la celosía del mástil
    rep(12, [0, 0, 0.42], () => beam([base[0] - 0.07, base[1] - 0.07, K + 0.3], [base[0] + 0.07, base[1] + 0.07, K + 0.72], 0.03, DARK, 8));
    // la banda: del pie del puerto hacia la placa, entre las dos pistas finas (el eje x de su marco mira hacia adentro)
    place(polar(BASE.port - 0.6, port.at, K), port.at - 90, () => {
      motion("conveyor", [0.03, 0, 0.11], 0.17);
      rep(1, [0, 0, 0], () => { box(0.62, 0, 0.05, 1.3, 0.2, 0.06, DARK, 8); for (const x of [0.02, 1.22]) cylinder(x, 0, 0.07, 0.07, 0.24, STEEL, 5, [Math.PI / 2, 0, 0]); }, 0, [0, 0], 1);
      rep(6, [0.22, 0, 0], () => { for (const s of [-1, 1]) box(0.07, s * 0.12, 0.04, 0.03, 0.03, 0.08, STEEL, 5); });
    });
  }

  // ── el sótano: los colectores, las bóvedas, los túneles y el interceptor («Cloacas y túneles») ─────────────────
  const Z = F.basement, cz = F.collectorZ, oz = F.outerZ;
  // el colector mayor y el de afuera, con sus bridas
  rep(40, [0, 0, 0], () => { cylinder(F.collector, 0, cz, 0.32, (TAU * F.collector) / 40 + 0.04, PIPE, 16, [Math.PI / 2, 0, 0]); cylinder(F.collector, 0.66, cz, 0.38, 0.09, IRON, 5, [Math.PI / 2, 0, 0]); }, TAU / 40, [0, 0], 1);
  rep(56, [0, 0, 0], () => cylinder(F.outer, 0, oz, 0.2, (TAU * F.outer) / 56 + 0.04, PIPE, 16, [Math.PI / 2, 0, 0]), TAU / 56, [0, 0], 1);
  rep(28, [0, 0, 0], () => cylinder(F.outer, 0.7, oz, 0.25, 0.08, GOLD, 5, [Math.PI / 2, 0, 0]), TAU / 28);
  // los ramales entre los dos y las bajantes desde el anillo
  rep(8, [0, 0, 0], () => { beam(polar(F.collector + 0.3, 22.5, cz + 0.05), polar(F.outer - 0.18, 22.5, oz), 0.26, PIPE, 16); const p = polar(10.7, 22.5, (cz + oz) / 2 + 0.03); shape(p, [0.44, 0.44, 0.44], IRON, 5, 3); }, TAU / 8, [0, 0], 1);
  rep(12, [0, 0, 0], () => { const p = polar(F.outer, 15, 0); cylinder(p[0], p[1], (BASE.ringTop - 0.28 + oz + 0.2) / 2, 0.09, BASE.ringTop - 0.28 - oz - 0.2, PIPE, 16); }, TAU / 12);
  // las bóvedas de ladrillo sobre el colector
  rep(20, [0, 0, 0], () => { for (let k = 0; k < 5; k++) { const a = deg(-60 + k * 60), y = Math.sin(a) * 0.5, z = Math.cos(a) * 0.5; box(F.collector + y, 0, cz + z, 0.16, 0.34, 0.5, BRICK, 2, [0, a, 0]); } }, TAU / 20);
  // la parrilla del fondo: las viguetas, los tres aros y los tirantes que la cuelgan de la base
  rep(24, [0, 0, 0], () => beam(polar(6.2, 7.5, Z), polar(F.edge, 7.5, Z), 0.1, IRON), TAU / 24);
  for (const r of [6.2, 10.6, F.edge]) rep(48, [0, 0, 0], () => beam(polar(r, 0, Z), polar(r, 7.5, Z), r === F.edge ? 0.16 : 0.1, IRON), TAU / 48, [0, 0], 1);
  rep(24, [0, 0, 0], () => beam(polar(F.edge, 0, U - 0.34), polar(F.edge, 0, Z), 0.05, STEEL), TAU / 24);
  rep(12, [0, 0, 0], () => beam(polar(6.2, 15, K - 1.8), polar(6.2, 15, Z), 0.05, STEEL), TAU / 12);
  // los dos túneles, con su boca de concreto y sus luces
  rep(2, [0, 0, 0], () => place(polar(12.1, 100, Z), 100, () => {
    box(0, 0, 0.36, 1.05, 5.0, 0.62, CONCRETE, 16); box(0, 2.52, 0.34, 0.8, 0.04, 0.5, 0x10282e, 8);
    for (const s of [-1, 1]) box(s * 0.58, 2.5, 0.38, 0.14, 0.2, 0.76, 0xa8a090, 16); box(0, 2.5, 0.8, 1.3, 0.2, 0.14, 0xa8a090, 16);
    for (const y of [-1.6, 0, 1.6]) box(0, y, 0.68, 0.3, 0.1, 0.03, 0xffe7a3, 9);
  }), deg(160), [0, 0], 1);
  // el interceptor: sale del colector mayor hacia el rumbo de la pieza y descarga al final
  place(polar(0, F.outfall, 0), F.outfall, () => {
    const from = F.collector + 0.3, to = 15.9;
    rep(1, [0, 0, 0], () => {
      cylinder(0, (from + to) / 2, cz, 0.3, to - from, PIPE, 16, [Math.PI / 2, 0, 0]); cylinder(0, to, cz, 0.36, 0.1, IRON, 5, [Math.PI / 2, 0, 0]);
      box(0, to + 0.5, cz - 0.38, 0.9, 1.0, 0.1, CONCRETE, 16); box(0, to + 0.5, cz - 0.31, 0.7, 0.8, 0.04, SEWER, 6);
      for (const s of [-1, 1]) box(s * 0.45, to + 0.5, cz - 0.24, 0.06, 1.0, 0.3, CONCRETE, 16);
    }, 0, [0, 0], 1);
    rep(5, [0, 1.25, 0], () => cylinder(0, from + 0.7, cz, 0.35, 0.08, IRON, 5, [Math.PI / 2, 0, 0]));
    motion("water", [0, to + 0.15, cz - 0.05], 0.3);
  });
}
