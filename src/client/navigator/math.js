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
const routeMetrics = new WeakMap();
export function sample(points, t) {
  let metrics = routeMetrics.get(points);
  if (!metrics) {
    const lens = points
      .slice(1)
      .map((p, i) => Math.hypot(...p.map((v, k) => v - points[i][k])));
    metrics = { lens, sum: lens.reduce((a, b) => a + b, 0) };
    routeMetrics.set(points, metrics);
  }
  const { lens, sum } = metrics;
  /*const lens = points
      .slice(1)
      .map((p, i) => Math.hypot(...p.map((v, k) => v - points[i][k]))),
    sum = lens.reduce((a, b) => a + b, 0);*/
  let d = (((t % 1) + 1) % 1) * sum;
  for (let i = 0; i < lens.length; i++) {
    if (d <= lens[i]) {
      const a = points[i],
        b = points[i + 1],
        u = d / lens[i];
      return {
        segment: i,
        u,
        p: a.map((v, k) => v + (b[k] - v) * u),
        v: b.map((v, k) => (v - a[k]) / lens[i]),
      };
    }
    d -= lens[i];
  }
  return { p: points[0], v: [1, 0, 0], segment: 0, u: 0 };
}

/** Right-handed transport frame: local X=side, Y=up, Z=tangent. */
// Con números sueltos, la misma aritmética y en el mismo orden (la escena sale idéntica, byte a byte), sin crear
// funciones ni arreglos en cada llamada: la flota la llama miles de veces por cuadro
export function frame(t, n = [0, 0, 1]) {
  let l = Math.hypot(t[0], t[1], t[2]) || 1;
  const z0 = t[0] / l, z1 = t[1] / l, z2 = t[2] / l;
  let d = 0 + n[0] * z0 + n[1] * z1 + n[2] * z2,
    y0 = n[0] - z0 * d, y1 = n[1] - z1 * d, y2 = n[2] - z2 * d;
  if (Math.hypot(y0, y1, y2) < 0.01) {
    const f = Math.abs(z2) < 0.8 ? [0, 0, 1] : [0, 1, 0];
    d = 0 + f[0] * z0 + f[1] * z1 + f[2] * z2;
    y0 = f[0] - z0 * d; y1 = f[1] - z1 * d; y2 = f[2] - z2 * d;
  }
  l = Math.hypot(y0, y1, y2) || 1; y0 /= l; y1 /= l; y2 /= l;
  let x0 = y1 * z2 - y2 * z1, x1 = y2 * z0 - y0 * z2, x2 = y0 * z1 - y1 * z0;
  l = Math.hypot(x0, x1, x2) || 1; x0 /= l; x1 /= l; x2 /= l;
  y0 = z1 * x2 - z2 * x1; y1 = z2 * x0 - z0 * x2; y2 = z0 * x1 - z1 * x0;
  l = Math.hypot(y0, y1, y2) || 1;
  return [x0, x1, x2, y0 / l, y1 / l, y2 / l, z0, z1, z2];
}
export function routePath(graph, from, to) {
  const distance = new Map([[from, 0]]),
    previous = new Map(),
    pending = new Set(graph.vertices.map((v) => v.id));
  while (pending.size) {
    let a;
    for (const id of pending)
      if (
        distance.has(id) &&
        (a === undefined || distance.get(id) < distance.get(a))
      )
        a = id;
    if (a === undefined) break;
    pending.delete(a);
    if (a === to) break;
    for (const edge of graph.edges.filter((e) => e.a === a || e.b === a)) {
      const b = edge.a === a ? edge.b : edge.a,
        cost = edge.points
          .slice(1)
          .reduce(
            (s, p, i) =>
              s + Math.hypot(...p.map((v, k) => v - edge.points[i][k])),
            0,
          ),
        d = distance.get(a) + cost;
      if (!distance.has(b) || d < distance.get(b)) {
        distance.set(b, d);
        previous.set(b, { a, edge });
      }
    }
  }
  if (!distance.has(to)) return null;
  const legs = [];
  let cursor = to;
  while (cursor !== from) {
    const step = previous.get(cursor);
    if (!step) return null;
    legs.unshift(
      step.edge.a === step.a
        ? step.edge.points
        : [...step.edge.points].reverse(),
    );
    cursor = step.a;
  }
  return {
    points: legs.flatMap((p, i) => (i ? p.slice(1) : p)),
    length: distance.get(to),
  };
}
