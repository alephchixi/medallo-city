// Los flujos. De cada circulación sale un ramal hasta cada pieza que la usa: las piezas son las que la semilla ya
// reúne en el flujo de esa circulación (src/graph/flows.ts), y el ramal sale del punto más cercano de su ruta, en
// una zona donde la circulación ya tiene tramo. Los 102 tramos no cambian: un ramal va en el detalle y no cuenta
// como paso de la circulación. Además: saltos de agua con espuma, el metal fundido de La Pequeña Detroit con sus
// chispas, el humo de sus calderas y los datos que saltan de antena en antena. Es presentación: ningún ramal
// añade una relación. Cada uno lleva la identidad de su circulación (240 + su índice): se enciende con su tramo y
// se aísla con ella.
import { CIRCUIT } from "./navigator-circuit.mjs";

import { FLOW_ORDER, conduitId } from "../client/navigator/motion.js";
export { FLOW_ORDER };
/** El flujo de la semilla que corresponde a cada circulación. El transporte reúne cuatro: su ramal sale de la más cercana. */
export const DOC = { water: "agua", money: "dinero", gold: "oro", blood: "sangre", energy: "luz", fire: "fuego", transport: "transporte" };
const TRANSPORT = ["rail", "road", "metro", "mule"];
/** Hasta dónde llega un ramal: en una bahía y desde la base, que queda más lejos de las rutas. */
export const REACH = [9, 16];
/** Cómo se ve el ramal de cada circulación: ancho, color y material. La energía va en pulsos (9); el fuego, encendido. */
export const LOOK = {
  water: [0.09, 0x2bd0ca, 6], money: [0.05, 0xcfd6d8, 5], gold: [0.06, 0xe4ac42, 5], blood: [0.08, 0xb0142a, 0], energy: [0.04, 0x6dff8a, 9], fire: [0.06, 0xff953b, 10],
  rail: [0.07, 0xe2d6a6, 5], road: [0.1, 0x29424a, 8], metro: [0.07, 0xe6ecea, 5], mule: [0.09, 0x7a5a3a, 17],
};
const sub = (a, b) => a.map((v, k) => v - b[k]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** El punto de un tramo más cercano a p. */
const nearest = (a, b, p) => { const d = sub(b, a), L = dot(d, d), u = L ? Math.max(0, Math.min(1, dot(sub(p, a), d) / L)) : 0; return a.map((v, k) => v + d[k] * u); };

/** Los ramales que hay que tender: [circulación, pieza, desde (en la ruta), hasta (sobre la pieza)]. */
export function branches({ flows, anchors, routes, zonesOf, zoneAt, bases }) {
  const out = [];
  for (const [name, doc] of Object.entries(DOC)) {
    const kinds = name === "transport" ? TRANSPORT : [name];
    for (const id of flows[doc] ?? []) {
      const a = anchors.find((x) => x.id === id);
      if (!a) continue;
      const zone = a.g < 0 ? 8 : a.g, up = a.g < 0 ? [0, 0, 1] : bases[a.g].slice(6, 9), tap = a.p.map((v, k) => v + up[k] * 0.3);
      let best = null;
      for (const r of routes) {
        // solo donde la circulación ya tiene tramo: en la zona de la pieza
        if (!kinds.includes(r.kind) || !zonesOf[r.kind]?.includes(zone)) continue;
        for (let j = 1; j < r.points.length; j++) {
          const q = nearest(r.points[j - 1], r.points[j], tap), d = Math.hypot(...sub(q, tap));
          // (y sale de un punto de la ruta que está en esa misma zona)
          if (zoneAt(q) !== zone) continue;
          if (!best || d < best.d) best = { d, q, kind: r.kind, route: r.id };
        }
      }
      // (un ramal de más de REACH no se tiende: cruzaría media máquina)
      if (best) out.push({ kind: best.kind, id, zone, from: best.q, to: tap, up, d: best.d, route: best.route, far: best.d > REACH[zone === 8 ? 1 : 0] });
    }
  }
  return out;
}

export function flujos(T, ctx) {
  const { box, beam, shape, motion, rep, at, as } = T, { routes, kept, positions, bases } = ctx;
  const list = branches(ctx), drawn = [], skipped = [];
  // ── los ramales: de la ruta baja a plomo (por la normal de la bahía) hasta la altura de la pieza y llega a ella ──
  for (const lv of [1, 2]) rep(1, [0, 0, 0], () => {
    for (const b of list) {
      // (desde la base, el ramal va tenso, en línea recta, hasta su ruta)
      const [w, c, t] = LOOK[b.kind], h = dot(sub(b.from, b.to), b.up), elbow = h > 0.4 && b.zone !== 8 ? b.to.map((v, k) => v + b.up[k] * h) : null;
      const path = elbow ? [b.from, elbow, b.to] : [b.from, b.to];
      // Un ramal no atraviesa la columna de un mundo. Si va hacia el mundo mismo, llega a su borde, como los conductos
      // que lo alimentan; si la cruza de paso, no se tiende
      if (kept(b.to, 0.05)) { const a = path.at(-2); let u = 0; while (u < 1 && !kept(a.map((v, k) => v + (b.to[k] - v) * u), 0.05)) u += 0.02; path[path.length - 1] = a.map((v, k) => v + (b.to[k] - v) * Math.max(0, u - 0.02)); }
      const crosses = path.slice(1).some((q, j) => [0.2, 0.4, 0.6, 0.8].some((u) => kept(path[j].map((v, k) => v + (q[k] - v) * u), 0.05)));
      if (crosses || b.far) { if (lv === 1) skipped.push([b.kind, b.id, b.zone, Math.round(b.d * 10) / 10, b.far ? "lejos" : "columna"]); continue; }
      as(conduitId(FLOW_ORDER.indexOf(b.kind)), b.zone, () => {
        if (lv === 1) { for (let j = 1; j < path.length; j++) beam(path[j - 1], path[j], w, c, t); drawn.push(b); }
        // la toma: un collar donde el ramal llega a la pieza y otro donde sale de su ruta
        else { shape(path.at(-1), [w * 2.2, w * 2.2, w * 1.2], 0x637b76, 5, 1); shape(b.from, [w * 2.6, w * 2.6, w * 2.6], c, t, 3); }
      });
    }
  }, 0, [0, 0], lv);

  // ── el agua: un salto en cada caída a plomo, con su espuma al pie ──────────────────────────────────────────────
  const falls = [];
  for (const r of routes) if (r.kind === "water") for (let j = 1; j < r.points.length; j++) {
    const a = r.points[j - 1], b = r.points[j], drop = Math.abs(a[2] - b[2]);
    if (drop > 1.2 && Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.05) falls.push(a[2] > b[2] ? [a, b, drop] : [b, a, drop]);
  }
  for (const [top, , drop] of falls) as(0, -1, () => motion("water", [top[0] + 0.28, top[1], top[2]], drop / 1.8));
  as(240, -1, () => rep(1, [0, 0, 0], () => { for (const [, foot] of falls) for (let k = 0; k < 4; k++) shape([foot[0] + Math.cos(k * 1.7) * 0.22, foot[1] + Math.sin(k * 1.7) * 0.22, foot[2] + 0.06 + (k % 2) * 0.07], [0.2, 0.2, 0.14], 0xe8fbff, 7, 3); }, 0, [0, 0], 2));

  // ── La Pequeña Detroit: el metal fundido de sus calderas, con chispas y humo ─────────────────────────
  at(positions[2], bases[2], () => {
    as(244, 2, () => rep(1, [0, 0, 0], () => {
      // la canal de colada, por fuera de las cuatro calderas, y la piquera de cada una
      box(4.12, -0.15, 0.1, 0.22, 4.1, 0.12, 0x2b302b, 8); box(4.12, -0.15, 0.17, 0.12, 4.0, 0.03, 0xff953b, 19);
      for (let k = 0; k < 4; k++) { const y = -1.8 + k * 1.1; beam([3.92, y, 0.5], [4.12, y, 0.2], 0.07, 0xff953b, 19); }
      // la lingotera, al final de la canal
      box(4.12, 2.2, 0.08, 0.5, 0.5, 0.16, 0x2b302b, 8); box(4.12, 2.2, 0.165, 0.38, 0.38, 0.02, 0xff953b, 19);
    }, 0, [0, 0], 1));
    as(0, 2, () => { motion("fire", [4.12, 2.2, 0.2], 0.3); motion("fire", [4.12, -1.8, 0.24], 0.22); motion("smoke", [3.5, -1.8, 1.45], 0.5); motion("smoke", [3.5, 0.4, 1.45], 0.5); });
  });

  const tips = CIRCUIT.antennas.map((g) => [0, 1, 2].map((k) => positions[g][k] - 3.12 * bases[g][k] + 1.9 * bases[g][3 + k] + 1.7 * bases[g][6 + k]));
  const hops = tips.map((a, k) => [a, tips[(k + 1) % tips.length], CIRCUIT.antennas[k]]);
  for (const [a, b, g] of hops) as(0, g, () => T.hop(a, b));
  return { branches: drawn, skipped, wanted: list.length, falls: falls.length, hops: hops.length };
}
