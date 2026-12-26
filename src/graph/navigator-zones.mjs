// Las ocho zonas de la espina como esferas, y los tramos de cada elemento del código (elemento × zona). Es
// presentación: dice por dónde pasa cada circulación en la escena, sin añadir relaciones ni hechos. La misma
// regla corre en el build (qué tramos existen) y en el shader (a qué tramo pertenece cada volumen que fluye).
import { FLOW_ORDER } from "../client/navigator/motion.js";
export { FLOW_ORDER };
/** Índice de zona fuera de las ocho bahías: el núcleo del código. */
export const CORE = 8;
const MECHANISM_FLOW = { wheel: "water", fan: "smoke", wind: "smoke", clock: "energy", reel: "signal", speaker: "signal", piston: "energy", hoist: "energy", conveyor: "energy", data: "signal" };

/* Una esfera por zona: el centro de sus volúmenes y el radio que abarca el 92 % de ellos. Una escena ya
 * construida trae sus esferas, calculadas antes de fijar la pertenencia; así los tramos no cambian. */
export function sceneZones(scene) {
  if (scene.zones) return scene.zones;
  return scene.sectors.map((_, i) => {
    const pts = scene.items.filter((o) => o.g === i).map((o) => o.p);
    if (!pts.length) return [0, 0, 0, 0];
    const c = [0, 1, 2].map((k) => pts.reduce((s, p) => s + p[k], 0) / pts.length);
    const d = pts.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2])).sort((a, b) => a - b);
    return [...c.map((v) => Math.round(v * 100) / 100), Math.round((d[Math.floor(d.length * 0.92)] + 1.5) * 100) / 100];
  });
}
/** La zona de un punto: la esfera que lo contiene más adentro; si ninguna, el núcleo. */
export function zoneOf(p, zones) {
  let best = CORE, near = 1;
  zones.forEach(([x, y, z, r], i) => {
    const q = r ? Math.hypot(p[0] - x, p[1] - y, p[2] - z) / r : 2;
    if (q < near) { near = q; best = i; }
  });
  return best;
}
/** Para cada circulación, las zonas por las que pasa: conductos, trazados y mecanismos que la emiten. */
export function flowZones(scene, zones) {
  const out = Object.fromEntries(FLOW_ORDER.map((f) => [f, new Set()]));
  for (const o of scene.items) if (o.flow && out[o.flow]) out[o.flow].add(zoneOf(o.p, zones));
  for (const r of scene.routes ?? []) {
    if (!out[r.kind]) continue;
    for (let j = 1; j < r.points.length; j++)
      for (let t = 0; t < 1; t += 0.25) out[r.kind].add(zoneOf(r.points[j - 1].map((v, k) => v + (r.points[j][k] - v) * t), zones));
  }
  // El metro corre también por los rieles del ferrocarril
  for (const z of out.rail) out.metro.add(z);
  for (const m of scene.mechanisms ?? []) {
    // Lo que se mueve en una pieza del núcleo es de la pieza, no un paso de la circulación
    if (m.core) continue;
    const f = MECHANISM_FLOW[m.kind] ?? m.kind;
    if (out[f]) out[f].add(zoneOf(m.p, zones));
  }
  return Object.fromEntries(Object.entries(out).map(([f, s]) => [f, [...s].sort((a, b) => a - b)]));
}

/** Zona de lo que queda entre las bahías y fuera del núcleo: se ve con la máquina entera y nunca al aislar. */
export const BETWEEN = 9;
/* La pertenencia exacta. Cada bahía tiene una caja en su propio marco (con su gravedad), hecha con los volúmenes
 * que le pertenecen; un volumen sin bahía pertenece a la caja que lo contiene, al núcleo si está dentro de su
 * bastidor, o a «entre» si no. Sustituye a las esferas solo para aislar: los tramos siguen saliendo de las
 * esferas. */
export function memberZones(scene, frames, margin = 0.6, inCore = (p, extra) => Math.hypot(p[0], p[1]) <= 5.2 + extra && Math.abs(p[2]) <= 8 + extra) {
  const local = (p, i) => {
    const { o, m } = frames[i], q = [p[0] - o[0], p[1] - o[1], p[2] - o[2]];
    return [0, 1, 2].map((a) => q[0] * m[a * 3] + q[1] * m[a * 3 + 1] + q[2] * m[a * 3 + 2]);
  };
  const boxes = scene.sectors.map((_, i) => {
    const pts = scene.items.filter((o) => o.g === i).map((o) => local(o.p, i));
    return [0, 1, 2].map((k) => {
      const v = pts.map((p) => p[k]).sort((a, b) => a - b);
      return [v[Math.floor(v.length * 0.02)] - margin, v[Math.floor(v.length * 0.98)] + margin];
    });
  });
  const of = (p, extra = 0) => {
    let best = -1, near = Infinity;
    boxes.forEach((box, i) => {
      const l = local(p, i);
      if (l.every((v, k) => v >= box[k][0] - extra && v <= box[k][1] + extra)) {
        const d = Math.hypot(...frames[i].o.map((v, k) => v - p[k]));
        if (d < near) { near = d; best = i; }
      }
    });
    if (best >= 0) return best;
    // En la espina, el núcleo es la base bajo la máquina; la regla del centro queda para otro trazado
    return inCore(p, extra) ? CORE : BETWEEN;
  };
  /** Un tramo largo pertenece a una zona solo si sus dos extremos están en ella (con una unidad de holgura): así, al
   * aislar, ninguna vara ni vía sale lejos de su zona. */
  const span = (a, b) => {
    const z = of(a.map((v, k) => (v + b[k]) / 2));
    return z !== BETWEEN && of(a, 1) === z && of(b, 1) === z ? z : BETWEEN;
  };
  /** Un volumen: los extremos de su eje más largo. */
  const item = (o) => {
    const a = o.s.indexOf(Math.max(...o.s)), h = o.s[a] / 2, ax = o.m.slice(a * 3, a * 3 + 3);
    return h < 1 ? of(o.p) : span(o.p.map((v, k) => v - ax[k] * h), o.p.map((v, k) => v + ax[k] * h));
  };
  return { boxes, of, span, item };
}
