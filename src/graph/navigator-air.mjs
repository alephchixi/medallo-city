// Las coreografías del aire como datos. El build declara cada aeronave como una lista de tramos con tiempo; el
// cliente los recorre con una sola función (src/client/navigator/air.js). Es presentación: ninguna ruta,
// aeropuerto o helipuerto afirma un hecho de la ciudad. Un plan es [juego, pintura, periodo (s), fase (0–1),
// zona, solo en pantallas grandes, tramos, pieza]. Un tramo es [hasta (0–1), modo, a, control, b, rumbo inicial,
// rumbo final, cabeceo]: modo 0 lineal, 1 suave, 2 frenando, 3 acelerando, 4 oculto. Sin b, la aeronave está
// quieta en a; con rumbos, el giro es explícito. La pieza es la que abre, elige y aísla lo que vuela (0: el
// avance general); las naves de Medetroit y el helicóptero militar la llevan.

const r2 = (v) => v.map((x) => Math.round(x * 100) / 100);
const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
const yaw = (d) => Math.atan2(d[1], d[0]);
/** La zona de Metrallo: el aire pertenece a su aeropuerto, el de la pieza «Aeronáutica clandestina». */
export const AIR_ZONE = 4;
/** La zona de la Pequeña Detroit: las naves pertenecen a su pieza. */
export const SHIP_ZONE = 2;
/** Los aviones de línea comparten una sola pista; cada uno la ocupa del aterrizaje al despegue, y el siguiente llega
 * cuando el anterior ya está en el aire. */
export const JET_PERIOD = 120;

/* El camino de las sondas, del mástil de atraque al club del techno, por debajo de la máquina. Lo comparten los
 * planes de vuelo y el haz fijo que dibuja el modelo: [junto al mástil, control, fondo, bajo el club, club]. */
export const probeLane = (dock, club) => {
  const a = [dock[0] + 1.9, dock[1] + 0.3, dock[2] + 1.3], low = club[2] - 2.4, b = [dock[0] + 2.2, dock[1] + 2.4, low];
  return [a, [a[0] + 0.4, a[1] + 0.3, low + 0.6], b, [club[0], club[1], low], club];
};
export function airPlans({ anchors, runway, pads, dock, club, pieces = {}, center: fixed, bearings }) {

  const center = fixed ?? [0, 1, 2].map((k) => anchors.reduce((s, a) => s + a.p[k], 0) / anchors.length);
  const bearing = (id) => {
    if (bearings?.[id] != null) return [Math.cos((bearings[id] * Math.PI) / 180), Math.sin((bearings[id] * Math.PI) / 180), 0];
    const a = anchors.find((x) => x.id === id), d = [a.p[0] - center[0], a.p[1] - center[1]], l = Math.hypot(...d) || 1;
    return [d[0] / l, d[1] / l, 0];
  };
  const gate = (id, z, far = 56) => add([center[0], center[1], center[2] + z], bearing(id), far);
  const plans = [], up = [0, 0, 1];
  const spread = (from, to, list) => list.map((leg, k) => [from + ((to - from) * (k + 1)) / list.length, 0, ...leg]);
  // ── Aviones de línea: la pista topa al sur con la viga de la espina, así que llegan y salen por el norte.
  // Aterrizan hacia el sur, frenan, giran en el sitio y despegan hacia el norte. La aproximación entra en curva
  // desde el nordeste; la salida sube recta y vira al oeste. Llegan bajo (12 sobre el centro) y salen alto (24).
  const [A, B] = runway, gear = 0.25;
  const L = Math.hypot(...B.map((v, k) => v - A[k])), dir = B.map((v, k) => (v - A[k]) / L), side = [-dir[1], dir[0], 0], land = yaw(dir), out = land + Math.PI;
  const ground = (p) => add(p, up, gear), north = (k, e = 0, h = 0) => add(add(add(A, dir, -k), side, e), up, h);
  const T = ground(add(A, dir, 1)), S = ground(add(B, dir, -1.7)), Rt = add(ground(add(A, dir, 0.9)), up, 0.25);
  const F0 = north(13, 9, 5.2), Cf = north(6, 0, 1.6), C1 = north(8, 0, 4.4);
  const ARR = 12, DEP = 24, z = (h) => center[2] + h;
  const g = (id, h) => gate(id, h);
  const arrivals = {
    "kext-detroit": [[g("kext-detroit", ARR), [48, -12, z(9)], [42, 12, z(6)]], [[42, 12, z(6)], [38, 22, z(4)], F0]],
    "kext-miami": [[g("kext-miami", ARR), [-8, -54, z(11)], [22, -44, z(10)]], [[22, -44, z(10)], [46, -30, z(9)], [46, -6, z(8)]], [[46, -6, z(8)], [44, 16, z(5)], F0]],
    "kext-new-york": [[g("kext-new-york", ARR), [-44, 44, z(11)], [-8, 50, z(10)]], [[-8, 50, z(10)], [18, 50, z(7)], [28, 36, z(5)]], [[28, 36, z(5)], [31, 27, z(3.5)], F0]],
    "kext-silicon-valley": [[g("kext-silicon-valley", ARR), [22, 54, z(10)], [30, 38, z(6)]], [[30, 38, z(6)], [31, 28, z(4)], F0]],
  };
  const W0 = [19, 27, z(6)];
  const departures = {
    "kext-silicon-valley": [[C1, W0, [10, 36, z(12)]], [[10, 36, z(12)], [2, 46, z(18)], g("kext-silicon-valley", DEP)]],
    "kext-new-york": [[C1, W0, [6, 34, z(12)]], [[6, 34, z(12)], [-30, 40, z(20)], g("kext-new-york", DEP)]],
    "kext-miami": [[C1, W0, [4, 34, z(12)]], [[4, 34, z(12)], [-34, 44, z(17)], [-46, 16, z(19)]], [[-46, 16, z(19)], [-54, -14, z(22)], g("kext-miami", DEP)]],
    "kext-detroit": [[C1, W0, [8, 38, z(14)]], [[8, 38, z(14)], [30, 54, z(20)], [48, 30, z(21)]], [[48, 30, z(21)], [58, 0, z(22)], g("kext-detroit", DEP)]],
  };
  const PAIRS = [["kext-miami", "kext-detroit"], ["kext-new-york", "kext-silicon-valley"], ["kext-detroit", "kext-miami"], ["kext-silicon-valley", "kext-new-york"]];
  const PAINT = [0x2f9a6c, 0xd94929, 0x2f5d8a, 0xf3bc54];
  PAIRS.forEach(([arr, dep], j) => {
    if (!anchors.some((a) => a.id === arr) || !anchors.some((a) => a.id === dep)) return;
    const legs = [
      ...spread(0, 0.17, arrivals[arr]),
      [0.24, 0, F0, Cf, T],
      [0.29, 2, T, null, S],
      [0.315, 1, S, null, null, land, land - Math.PI],
      [0.355, 3, S, null, Rt, out, out],
      [0.4, 0, Rt, null, C1, null, null, 0.16],
      ...spread(0.4, 0.8, departures[dep]),
      [1, 4, g(dep, DEP)],
    ];
    plans.push(["jet", PAINT[j], JET_PERIOD, -j / 4, AIR_ZONE, j % 2 ? 1 : 0, legs]);
  });
  // ── Avionetas: un solo circuito alto, por fuera de la máquina y por encima de los corredores de los aviones, con
  // las tres repartidas en él.
  const R = 32, zc = center[2] + 17, seg = 8, arc = (2 * Math.PI) / seg;
  const ring = Array.from({ length: seg }, (_, k) => {
    const a0 = k * arc, a1 = (k + 1) * arc, am = (a0 + a1) / 2, rc = R / Math.cos(arc / 2);
    const z0 = zc + (k % 2 ? 0.6 : -0.6), z1 = zc + (k % 2 ? -0.6 : 0.6);
    return [(k + 1) / seg, 0, [center[0] + Math.cos(a0) * R, center[1] + Math.sin(a0) * R, z0], [center[0] + Math.cos(am) * rc, center[1] + Math.sin(am) * rc, (z0 + z1) / 2], [center[0] + Math.cos(a1) * R, center[1] + Math.sin(a1) * R, z1]];
  });
  for (let k = 0; k < 3; k++) plans.push(["plane", 0, 60, k / 3, AIR_ZONE, 0, ring]);
  // ── Helicópteros: los tres se mueven a la vez, cada uno al helipuerto siguiente, en el mismo sentido; nunca dos en
  // un helipuerto. El arco sube por encima de lo que haya debajo del trayecto.
  if (pads.length >= 3) {
    const HP = 120, legsOf = (h) => {
      const legs = [];
      for (let k = 0; k < 3; k++) {
        // el cuerpo va 0,36 sobre la plataforma: los patines sobre la H
        const pad = (i) => add(pads[i % 3], up, 0.36);
        const before = pad(h + k + 2), a = pad(h + k), b = pad(h + k + 1), base = k / 3, at = (u) => base + u / 3;
        const la = add(a, up, 2.4), lb = add(b, up, 2.4), head = yaw([b[0] - a[0], b[1] - a[1]]);
        let came = yaw([a[0] - before[0], a[1] - before[1]]);
        while (came - head > Math.PI) came -= 2 * Math.PI;
        while (head - came > Math.PI) came += 2 * Math.PI;
        // Cada trayecto sube un poco más que el anterior, para que los arcos que se cruzan lo hagan a distinta altura
        const top = Math.max(a[2], b[2]) + 6.5 + ((h + k) % 3) * 0.8, mid = [(la[0] + lb[0]) / 2, (la[1] + lb[1]) / 2];
        const c = [mid[0], mid[1], 2 * top - (la[2] + lb[2]) / 2];
        legs.push([at(0.12), 1, a, null, null, came, head], [at(0.22), 1, a, null, la, head, head], [at(0.84), 1, la, c, lb, null, null, -0.12], [at(0.95), 1, lb, null, b, head, head], [at(1), 0, b, null, null, head, head]);
      }
      return legs;
    };
    [0xe6ecea, 0x2f5d8a, 0xf3bc54].forEach((paint, h) => plans.push(["heli", paint, HP, 0, AIR_ZONE, h === 2 ? 1 : 0, legsOf(h)]));
  }
  // Solo circula. Pertenece a la pieza de Metrallo.
  if (pieces.mil) {
    const face = yaw([-side[0], -side[1]]), P1 = north(-2.9, 5, 4.3), P2 = north(0.6, 5, 4.6);
    plans.push(["heliMil", 0, 60, 0, AIR_ZONE, 0, [[0.38, 1, P1, null, P2, face - 0.25, face + 0.2], [0.5, 1, P2, null, null, face + 0.2, face + 0.3], [0.88, 1, P2, null, P1, face + 0.3, face - 0.15], [1, 1, P1, null, null, face - 0.15, face - 0.25]], pieces.mil]);
  }
  // Entran por el rumbo del Kernel Detroit, por debajo del horizonte de la máquina, y suben hasta el mástil de
  // atraque que cuelga bajo la Pequeña Detroit. La nodriza deriva despacio, siempre presente; el platillo llega,
  // atraca en la punta del mástil y sale. Pertenecen a la pieza de Medetroit.
  if (dock && pieces.ships) {
    const from = bearing("kext-detroit"), far = add([dock[0], dock[1], center[2] - 13], from, 58);
    const home = add(dock, [-6, -5.5, -3.4]), drift = [[2, 0], [0, -1.3], [-2, 0], [0, 1.3]].map(([x, y], k) => add(home, [x, y, k % 2 ? 0.35 : -0.35]));
    plans.push(["nodriza", 0xff953b, 120, 0, SHIP_ZONE, 0, drift.map((a, k) => {
      const b = drift[(k + 1) % 4], c = add(home, [(a[0] + b[0] - 2 * home[0]) * 1, (a[1] + b[1] - 2 * home[1]) * 1, 0]);
      return [(k + 1) / 4, 0, a, c, b, (k * Math.PI) / 2, ((k + 1) * Math.PI) / 2];
    }), pieces.ships]);
    // dos platillos se turnan en la punta del mástil: cada uno llega por un carril y sale por otro, medio ciclo aparte
    const berth = add(dock, up, -0.62), hold = add(berth, [-1.2, -1.6, -2.2]), head = yaw(from) + Math.PI, across = [-from[1], from[0], 0];
    [0x6dff8a, 0xff4fd8].forEach((paint, k) => plans.push(["platillo", paint, 120, k / 2, SHIP_ZONE, k, [
      [0.14, 2, far, add(add(hold, from, 24), across, 8), hold, head, head],
      [0.19, 1, hold, null, berth, head, head + 1],
      [0.4, 0, berth, null, null, head + 1, head + 1 + 2 * Math.PI],
      [0.45, 1, berth, null, hold, head + 1, head],
      [0.59, 3, hold, add(add(add(hold, from, 20), across, 2), up, -6), far, head, head],
      [1, 4, far],
    ], pieces.ships]));
    // las sondas bajan del mástil al club del techno, por debajo de la máquina, y vuelven por el carril de al lado
    if (club) {
      const [a, c, b, under, top] = probeLane(dock, club), run = [under[0] - b[0], under[1] - b[1]], len = Math.hypot(...run), e = [run[1] / len, -run[0] / len, 0];
      const lane = (p, s) => add(p, e, s * 0.45), legs = [
        [0.06, 1, lane(a, -1), null, lane(a, 1), 0, 0],
        [0.2, 1, lane(a, 1), lane(c, 1), lane(b, 1), 0, 0],
        [0.44, 0, lane(b, 1), null, lane(under, 1), 0, 0],
        [0.5, 2, lane(under, 1), null, lane(top, 1), 0, 0],
        [0.56, 1, lane(top, 1), null, lane(top, -1), 0, Math.PI],
        [0.62, 3, lane(top, -1), null, lane(under, -1), Math.PI, Math.PI],
        [0.86, 0, lane(under, -1), null, lane(b, -1), Math.PI, Math.PI],
        [1, 1, lane(b, -1), lane(c, -1), lane(a, -1), Math.PI, 2 * Math.PI],
      ];
      for (let k = 0; k < 3; k++) plans.push(["sonda", [0x7fe9f0, 0xff4fd8, 0x6dff8a][k], 60, k / 3, SHIP_ZONE, k === 1 ? 1 : 0, legs, pieces.ships]);
    }
  }
  return plans.map(([kit, paint, period, phase, zone, thin, legs, piece = 0]) => [kit, paint, period, phase, zone, thin, legs.map((leg) => leg.map((v) => (Array.isArray(v) ? r2(v) : typeof v === "number" ? Math.round(v * 10000) / 10000 : v))), piece]);
}
