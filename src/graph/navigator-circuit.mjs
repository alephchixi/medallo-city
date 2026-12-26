// La circuitería de ciudad. Las 436 conexiones de la semilla, dibujadas: una pista por cada una. Las que unen dos
// piezas de una misma zona corren por su suelo (el de la bahía o la placa de la base); las que unen dos zonas
// salen de cada pieza hasta la vía de su zona (alrededor del mundo de la bahía; el aro del centro en la base) y
// siguen por la troncal de su bahía, en la bandeja de la espina, y por tres bajantes entre la máquina y la base.
// Además, lo que ya hay en la ciudad leído como circuito: postes y cables como buses, transformadores y tanques
// como condensadores, antenas como radios, la cuadrícula de la Villa como tarjeta y un farol por pieza como luz
// de estado. Es presentación: ninguna pista añade una relación; cada una es una relación que ya existe. Las
// pistas son suelo de su zona (el de la bahía o la placa de la base): no viajan con una pieza al aislar y la
// selección las atraviesa. Lo que hay en cada bahía es de su mundo, y el farol, de su pieza. Todo va por reglas,
// en el archivo de detalle.
import { BASE } from "./navigator-core.mjs";

const deg = (a) => (a * Math.PI) / 180, polar = (r, a, z) => [Math.cos(a) * r, Math.sin(a) * r, z];
const GOLD = 0xe4ac42, COPPER = 0xb86b35, DARK = 0x2b302b, STEEL = 0x7c8a8a, LAMP = 0xffe7a3;
/** Las medidas del circuito: el aro del centro donde salen las pistas de la base, los rumbos de los tres bajantes, el
 * marco del mundo de cada bahía (donde están sus vías) y qué bahías llevan postes, tanques y antenas. */
export const CIRCUIT = {
  hub: BASE.hub, risers: [30, 150, 270], world: [1.75, 1.5, 0.1], trace: 0.03, lane: 0.05,
  // sin postes ni antenas en el Sitio de Aná, y sin postes en la Villa: la luz y la radio llegan después
  poles: [2, 3, 4, 5, 6, 7], tanks: [1, 2, 3, 4, 5, 6, 7], antennas: [3, 4, 5, 6, 7], grid: 1,
};
/** El nivel de la base bajo un radio: la cubierta, el anillo o la terraza. */
export const levelAt = (r) => (r <= BASE.deck + 0.02 ? BASE.top : r <= BASE.ringOut + 0.15 ? BASE.ringTop : BASE.terraceTop);

/** Cada conexión, con la zona de sus dos extremos (0 a 7, una bahía; 8, la base). */
export function wiring(relations, anchors) {
  const zone = new Map(anchors.map((a) => [a.id, a.g < 0 ? 8 : a.g]));
  return relations.map((r, k) => ({ k, id: r.id, from: r.sourceId, to: r.targetId, a: zone.get(r.sourceId), b: zone.get(r.targetId) }));
}

export function circuit(T, { nodes, relations, anchors, sectors, positions, bases, trays, items }) {
  const { box, beam, cylinder, shape, rep, as, at } = T, K = BASE.top, C = CIRCUIT, W = C.trace;
  const idOf = (id) => nodes.findIndex((n) => n.id === id) + 1, anchor = new Map(anchors.map((a) => [a.id, a]));
  const wires = wiring(relations, anchors), color = (k) => (k % 3 === 2 ? COPPER : GOLD);
  /** Dónde queda una pieza en el marco de su bahía. */
  const local = (a) => { const d = a.p.map((v, k) => v - positions[a.g][k]), m = bases[a.g]; return [0, 1, 2].map((j) => d[0] * m[j * 3] + d[1] * m[j * 3 + 1] + d[2] * m[j * 3 + 2]); };
  // cuántas conexiones entre zonas tiene cada pieza: sus pistas hacia la vía van juntas, en carriles, como un bus, y
  // son una regla (una pista que se repite de lado): el teléfono dibuja un carril de cada dos
  const fan = new Map();
  for (const w of wires) if (w.a !== w.b) for (const end of [w.from, w.to]) fan.set(end, (fan.get(end) ?? 0) + 1);

  // ── en el suelo de cada bahía ───────────────────────────────────────────────────────────────────────────────────
  const seg = (a, b, c) => box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] ?? 0) - 0.012, Math.abs(a[0] - b[0]) + W, Math.abs(a[1] - b[1]) + W, 0.024, c, 5);
  const via = (p, c = GOLD) => cylinder(p[0], p[1], (p[2] ?? 0) - 0.005, 0.045, 0.04, c, 5);
  /** De una pieza a la vía de su bahía, en el marco del mundo: el primer carril y el paso de uno al siguiente. */
  function stub(p, n, c) {
    const [wx, wy, y0] = C.world, o = (-(n - 1) / 2) * C.lane, z = p[2];
    if (Math.abs(p[0]) < 0.05 && Math.abs(p[1] - y0) < 0.05) return rep(n, [0.09, 0, 0], () => via([-(n - 1) * 0.045, y0 - wy, z], c));
    if (Math.abs(p[1] - y0) > wy) {
      const s = Math.sign(p[1] - y0), x = Math.max(-wx + 0.3, Math.min(wx - 0.3, p[0])) + o, end = [x, y0 + s * wy, z];
      return rep(n, [C.lane, C.lane, 0], () => { if (Math.abs(p[0] - x) > 0.06) seg([p[0] + o, p[1] + o, z], [x, p[1] + o, z], c); seg([x, p[1] + o, z], end, c); via(end, c); });
    }
    const s = Math.sign(p[0]) || 1, end = [s * wx, p[1] + o, z];
    rep(n, [0, C.lane, 0], () => { seg([p[0], p[1] + o, z], end, c); via(end, c); });
  }
  // dos piezas de la misma bahía: una pista en L, con sus dos vías
  for (const half of [0, 1]) rep(1, [0, 0, 0], () => {
    for (const w of wires) if (w.k % 2 === half && w.a === w.b && w.a < 8) at(positions[w.a], bases[w.a], () => as(0, w.a, () => {
      const p = local(anchor.get(w.from)), q = local(anchor.get(w.to)), o = ((w.k % 5) - 2) * C.lane, c = color(w.k);
      seg([p[0], p[1] + o, p[2]], [q[0] + o, p[1] + o, p[2]], c); seg([q[0] + o, p[1] + o, p[2]], [q[0] + o, q[1], p[2]], c); via([p[0], p[1] + o, p[2]], c); via([q[0] + o, q[1], q[2]], c);
    }));
  }, 0, [0, 0], half + 1);
  // de cada pieza de una bahía, sus conexiones con otras zonas, hasta la vía de su mundo
  for (const a of anchors) if (a.g >= 0 && fan.has(a.id)) at(positions[a.g], bases[a.g], () => as(0, a.g, () => stub(local(a), fan.get(a.id), color(idOf(a.id)))));

  // ── en la placa de la base: del origen sale por su radio y da la vuelta por un arco hasta el destino ────────────
  const pol = (a) => ({ r: Math.hypot(a.p[0], a.p[1]), t: Math.atan2(a.p[1], a.p[0]), z: a.p[2] });
  /** Un tramo recto por el radio, a la altura de cada nivel, con sus bajadas en los cantos. */
  function radial(t, r0, r1, c, off = 0) {
    const cuts = [BASE.deck + 0.02, BASE.ringOut + 0.15].filter((b) => b > Math.min(r0, r1) && b < Math.max(r0, r1)), stops = [Math.min(r0, r1), ...cuts, Math.max(r0, r1)];
    // (cada carril se corre de lado, sin girar: todas las pistas de una pieza comparten su rumbo)
    const P = (r, z) => { const q = polar(r, t, z); return [q[0] - Math.sin(t) * off, q[1] + Math.cos(t) * off, z]; };
    for (let j = 1; j < stops.length; j++) { const z = levelAt((stops[j - 1] + stops[j]) / 2) + 0.03; beam(P(stops[j - 1], z), P(stops[j], z), W, c); }
    for (const b of cuts) beam(P(b, levelAt(b - 0.1) + 0.03), P(b, levelAt(b + 0.1) + 0.03), W, c);
  }
  /** Lo que sube o baja de una pieza que no está en el suelo de su nivel (una repisa de torre, el mástil, la Oída). */
  const post = (q, c) => { const z = levelAt(q.r) + 0.03; if (q.z > z + 0.25) beam(polar(q.r, q.t, z), polar(q.r, q.t, q.z + 0.02), W, c); };
  const arcs = [];
  for (const half of [0, 1]) rep(1, [0, 0, 0], () => {
    for (const w of wires) {
      if (w.k % 2 !== half) continue;
      const c = color(w.k);
      if (w.a === 8 && w.b === 8) as(253, 8, () => {
        const p = pol(anchor.get(w.from)), q = pol(anchor.get(w.to)), r = Math.max(0.4, q.r + ((w.k % 7) - 3) * C.lane);
        if (Math.abs(p.r - r) > 0.08) radial(p.t, p.r, r, c);
        let d = q.t - p.t; d = Math.atan2(Math.sin(d), Math.cos(d));
        if (Math.abs(d) * r > 0.1) arcs.push({ r, t: p.t, d, c, half });
      });
    }
  }, 0, [0, 0], half + 1);
  // de cada pieza de la base, sus conexiones con las bahías, hasta el aro del centro, de donde salen los bajantes
  for (const a of anchors) if (a.g < 0 && fan.has(a.id)) as(253, 8, () => {
    const p = pol(a), n = fan.get(a.id), c = color(idOf(a.id));
    rep(n, [-Math.sin(p.t) * C.lane, Math.cos(p.t) * C.lane, 0], () => { if (p.r > C.hub + 0.1) radial(p.t, p.r, C.hub, c, (-(n - 1) / 2) * C.lane); else via([a.p[0], a.p[1], a.p[2] + 0.05], c); });
  });
  // los arcos, cada uno una regla: un tramo que gira alrededor del centro
  for (const a of arcs) { const n = Math.max(1, Math.ceil(Math.abs(a.d) / deg(18))), step = a.d / n, z = levelAt(a.r) + 0.03; as(253, 8, () => rep(n, [0, 0, 0], () => beam(polar(a.r, a.t, z), polar(a.r, a.t + step, z), W, a.c), step, [0, 0], a.half + 1)); }
  // lo que baja de cada pieza que no está en el suelo de su nivel (una repisa de torre, el mástil, la Oída): una sola vez
  const wired = new Set(wires.flatMap((w) => (w.a === 8 || w.b === 8 ? [w.from, w.to] : [])));
  as(253, 8, () => rep(1, [0, 0, 0], () => { for (const a of anchors) if (a.g < 0 && wired.has(a.id)) post(pol(a), GOLD); }, 0, [0, 0], 1));

  // ── las troncales: por la bandeja de la espina, de cada bahía al centro, y tres bajantes hasta la base ──────────
  const between = wires.filter((w) => w.a !== w.b), load = (g) => between.filter((w) => w.a === g || w.b === g).length;
  as(253, -1, () => rep(1, [0, 0, 0], () => {
    trays.forEach(([hubEnd, bayEnd], g) => {
      const n = Math.min(5, Math.max(1, Math.ceil(load(g) / 12))), d = bayEnd.map((v, k) => v - hubEnd[k]), s = [-d[1], d[0], 0], sl = Math.hypot(...s) || 1, under = [0, 1, 2].map((k) => positions[g][k] - bases[g][6 + k] * 0.5);
      for (let j = 0; j < n; j++) { const o = (j - (n - 1) / 2) * 0.05, off = (p) => [p[0] + (s[0] / sl) * o, p[1] + (s[1] / sl) * o, p[2] + 0.1]; beam(off(hubEnd), off(bayEnd), 0.035, j % 2 ? LAMP : sectors[g].color, 9); }
      // del fondo de la bahía, bajo su mundo, a la bandeja
      beam(under, bayEnd, 0.09, DARK, 8); beam(under.map((v, k) => v + (k === 2 ? 0.07 : 0)), bayEnd.map((v, k) => v + (k === 2 ? 0.07 : 0)), 0.035, sectors[g].color, 9);
    });
  }, 0, [0, 0], 1));
  const half3 = (o) => [0, 1, 2].map((a) => [0, 1, 2].reduce((t, j) => t + (Math.abs(o.m[j * 3 + a]) * o.s[j]) / 2, 0));
  const reach = (x, y) => { let low = Infinity; for (const o of items) { if (o.flow || o.g === 8 || o.p[2] < K + 0.5) continue; const h = half3(o); if (Math.abs(o.p[0] - x) > 0.2 + h[0] || Math.abs(o.p[1] - y) > 0.2 + h[1]) continue; low = Math.min(low, o.p[2] - h[2]); } return low; };
  as(253, 9, () => rep(1, [0, 0, 0], () => {
    C.risers.forEach((a, j) => {
      const [x, y] = polar(C.hub, deg(a), 0), found = reach(x, y), top = found > K + 2 && found < K + 13 ? found : K + 7;
      cylinder(x, y, K + 0.1, 0.16, 0.2, DARK, 8); beam([x, y, K + 0.2], [x, y, top], 0.09, DARK, 8);
      for (const s of [-1, 1]) beam([x + s * 0.07, y, K + 0.2], [x + s * 0.07, y, top], 0.03, [0x6dff8a, LAMP, 0x7fe9f0][j], 9);
    });
  }, 0, [0, 0], 1));

  // ── la ciudad como circuito, en cada bahía: es de su mundo ──────────────────────────────────────────────────────
  for (let g = 0; g < 8; g++) at(positions[g], bases[g], () => as(idOf(sectors[g].id), g, () => {
    if (C.poles.includes(g)) for (const s of [-1, 1]) {
      const y = s * 2.52;
      // los postes con su cruceta y sus aisladores; uno de cada dos lleva un transformador
      rep(6, [1.12, 0, 0], () => { box(-2.8, y, 0.4, 0.045, 0.045, 1.0, 0x8a6a45, 0); box(-2.8, y, 0.82, 0.05, 0.34, 0.04, 0x8a6a45, 0); for (const q of [-0.13, 0.13]) cylinder(-2.8, y + q, 0.87, 0.025, 0.06, 0xe8dcb0, 0); });
      rep(3, [2.24, 0, 0], () => { cylinder(-2.8, y - s * 0.09, 0.56, 0.085, 0.24, 0x9aa6a2, 5); cylinder(-2.8, y - s * 0.09, 0.69, 0.03, 0.04, 0xe8dcb0, 0); });
      // los cables colgantes, dos por vano, con su flecha
      rep(5, [1.12, 0, 0], () => { for (const q of [-0.13, 0.13]) { beam([-2.8, y + q, 0.9], [-2.24, y + q, 0.8], 0.014, DARK, 8); beam([-2.24, y + q, 0.8], [-1.68, y + q, 0.9], 0.014, DARK, 8); } }, 0, [0, 0], 2);
    }
    if (C.tanks.includes(g)) rep(3, [0, 1.3, 0], () => { box(3.12, -1.3, -0.1, 0.5, 0.36, 0.05, STEEL, 5); cylinder(3.18, -1.3, 0.14, 0.15, 0.38, 0x2a2f33, 8); cylinder(3.18, -1.3, 0.34, 0.152, 0.03, 0xcfd6d8, 5); for (const q of [-0.05, 0.05]) box(3.18 + q, -1.3, -0.14, 0.012, 0.012, 0.1, 0xcfd6d8, 5); });
    if (C.antennas.includes(g)) rep(1, [0, 0, 0], () => {
      box(-3.12, 1.9, 0.7, 0.04, 0.04, 1.9, STEEL, 5); box(-3.02, 1.9, -0.1, 0.34, 0.2, 0.05, STEEL, 5);
      for (let k = 0; k < 4; k++) box(-3.12, 1.9, 0.9 + k * 0.22, 0.02, 0.5 - k * 0.09, 0.02, 0xcfd6d8, 5);
      shape([-3.12, 1.9, 1.7], [0.07, 0.07, 0.07], 0xd94929, 10, 3);
    }, 0, [0, 0], 1);
    if (g === C.grid) {
      // la cuadrícula de la Villa, como una tarjeta: sus calles en damero y un punto de soldadura en cada esquina
      rep(9, [0.65, 0, 0], () => box(-2.6, 0, -0.016, 0.02, 4.2, 0.02, 0xd9cfae, 0));
      rep(7, [0, 0.65, 0], () => box(0, -1.95, -0.016, 5.5, 0.02, 0.02, 0xd9cfae, 0));
      rep(9, [0.65, 0, 0], () => { for (let k = 0; k < 7; k++) cylinder(-2.6, -1.95 + k * 0.65, -0.01, 0.035, 0.03, GOLD, 5); }, 0, [0, 0], 2);
    }
  }));

  // ── un farol por pieza, junto a su placa: su luz de estado ──────────────────────────────────────────────────────
  rep(1, [0, 0, 0], () => {
    for (const a of anchors) {
      const bay = a.g >= 0, x = bay ? 0.76 : 0.47, y = bay ? -0.5 : -0.3, h = bay ? 0.36 : 0.22;
      at(a.p, bay ? bases[a.g] : T.turn(a.at), () => as(idOf(a.id), bay ? a.g : 8, () => cylinder(x, y, h / 2, 0.032, h, LAMP, 10)));
    }
  }, 0, [0, 0], 1);
}
