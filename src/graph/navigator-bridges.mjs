// Los puentes en los cruces a nivel. Donde una carretera o una vía pasa por otra a la misma altura (B16 de la
// auditoría: dos tramos más cerca que la mitad de sus anchos más 0,25), una de las dos sube sobre la otra en un
// puente: una rampa, un tablero sobre el cruce y otra rampa. Se busca el menor levante que deshaga el cruce sin
// crear otro y sin meterse en lo que ya hay. La escena se arma dos veces: la primera da las rutas y lo que hay
// alrededor; la segunda se construye con las rutas ya levantadas, y sus pilas y lo que cuelga de ellas siguen al
// puente. Es presentación: un puente no cambia por dónde pasa una circulación ni cuántos tramos tiene.

const sub = (a, b) => a.map((v, k) => v - b[k]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const KINDS = ["road", "rail"];
/* El hueco que pide un cruce: la mitad de los dos anchos y 0,25. */
export const clearance = (wa, wb) => (wa + wb) / 2 + 0.25;

/** La distancia mínima entre dos tramos, con los puntos más cercanos. */
function closest(a0, a1, b0, b1) {
  const d1 = sub(a1, a0), d2 = sub(b1, b0), r = sub(a0, b0), a = dot(d1, d1), e = dot(d2, d2), f = dot(d2, r), c = dot(d1, r), b = dot(d1, d2), den = a * e - b * b;
  let s = den > 1e-9 ? Math.max(0, Math.min(1, (b * f - c * e) / den)) : 0;
  const t = e > 1e-9 ? Math.max(0, Math.min(1, (b * s + f) / e)) : 0;
  s = a > 1e-9 ? Math.max(0, Math.min(1, (b * t - c) / a)) : 0;
  const P = a0.map((v, k) => v + d1[k] * s), Q = b0.map((v, k) => v + d2[k] * t);
  return { d: Math.hypot(...sub(P, Q)), s, t, P, Q };
}
const lengths = (pts) => { const c = [0]; for (let j = 1; j < pts.length; j++) c.push(c[j - 1] + Math.hypot(...sub(pts[j], pts[j - 1]))); return c; };
function pointAt(pts, cum, s) {
  let j = 1;
  while (j < pts.length - 1 && cum[j] < s) j++;
  const u = cum[j] > cum[j - 1] ? (s - cum[j - 1]) / (cum[j] - cum[j - 1]) : 0;
  return pts[j - 1].map((v, k) => v + (pts[j][k] - v) * Math.max(0, Math.min(1, u)));
}

/** Una ruta con un puente: sube `lift` a lo largo de su normal entre `s - half` y `s + half`, con rampas de `ramp`. */
export function bump(route, s, lift, half, ramp, dir = route.up[0]) {
  const pts = route.points, cum = lengths(pts), n = dir, at = [s - half - ramp, s - half, s + half, s + half + ramp];
  const f = (q) => (q <= at[0] || q >= at[3] ? 0 : q < at[1] ? (q - at[0]) / ramp : q > at[2] ? (at[3] - q) / ramp : 1);
  const raise = (p, q, extra = {}) => Object.assign(p.map((v, k) => v + n[k] * lift * f(q)), extra);
  const out = [];
  let next = 0;
  for (let j = 0; j < pts.length; j++) {
    while (next < 4 && at[next] < cum[j] - 1e-6) { out.push(raise(pointAt(pts, cum, at[next]), at[next], next === 1 || next === 2 ? { bridge: 1 } : {})); next++; }
    const keep = { ...(pts[j].turn ? { turn: 1 } : {}), ...(pts[j].bridge || (cum[j] > at[1] && cum[j] < at[2]) ? { bridge: 1 } : {}) };
    out.push(raise(pts[j], cum[j], keep));
  }
  const clean = out.filter((p, k) => !k || Math.hypot(...sub(p, out[k - 1])) > 0.04);
  return { ...route, points: clean, up: clean.map(() => route.up[0]) };
}

/** Una ruta cerrada que empieza en otro punto (su largo `s`): así un puente cerca de su comienzo no queda partido. */
export function rotate(route, at) {
  const pts = route.points, cum = lengths(pts), total = cum.at(-1), s = ((at % total) + total) % total, cut = pointAt(pts, cum, s);
  const after = [], before = [];
  for (let j = 0; j < pts.length - 1; j++) (cum[j] > s + 1e-6 ? after : cum[j] < s - 1e-6 ? before : []).push(pts[j]);
  const out = [cut, ...after, ...before, cut.slice()].filter((p, k, all) => !k || Math.hypot(...sub(p, all[k - 1])) > 0.04);
  return { ...route, points: out, up: out.map(() => route.up[0]) };
}

/** Los pares de tramos que se cruzan al mismo nivel, entre rutas distintas. */
function crossings(routes, only = null) {
  const segs = routes.flatMap((r, i) => (KINDS.includes(r.kind) ? r.points.slice(1).map((b, j) => ({ i, j, a: r.points[j], b, w: r.width })) : []));
  const out = [];
  for (let x = 0; x < segs.length; x++) for (let y = x + 1; y < segs.length; y++) {
    const p = segs[x], q = segs[y];
    if (p.i === q.i || (only !== null && p.i !== only && q.i !== only)) continue;
    const c = closest(p.a, p.b, q.a, q.b), need = clearance(p.w, q.w);
    if (c.d < need) out.push({ p, q, c, need });
  }
  return out;
}

/** Lo que hay alrededor de un tramo de ruta, para no meter el puente en ello: volúmenes que no son de una circulación,
 * y los de carreteras y vías que no son de esta ruta (`own`: los índices de los suyos). */
function hits(route, from, to, boxes, own) {
  const pts = route.points, cum = lengths(pts), r = route.width / 2 + 0.08, n = route.up[0], samples = [], below = [];
  for (let s = Math.max(0, from); s <= Math.min(cum.at(-1), to); s += 0.25) { const p = pointAt(pts, cum, s); samples.push(p.map((v, k) => v + n[k] * 0.18)); for (const d of [0.6, 1.2]) below.push(p.map((v, k) => v - n[k] * d)); }
  if (!samples.length) return { all: 0, pieces: 0 };
  const lo = [0, 1, 2].map((k) => Math.min(...samples.map((p) => p[k]), ...below.map((p) => p[k])) - r), hi = [0, 1, 2].map((k) => Math.max(...samples.map((p) => p[k]), ...below.map((p) => p[k])) + r);
  const inside = (b, p, rr) => { let d2 = 0; for (let k = 0; k < 3; k++) { const e = Math.max(0, Math.abs(p[k] - b.p[k]) - b.h[k]); d2 += e * e; } return d2 < rr * rr; };
  let all = 0, pieces = 0;
  boxes.forEach((b, i) => {
    if (own.has(i) || [0, 1, 2].some((k) => b.p[k] + b.h[k] < lo[k] || b.p[k] - b.h[k] > hi[k])) return;
    for (const p of samples) if (inside(b, p, r)) { all++; if (b.piece) pieces++; }
    // las pilas cuelgan del tablero: debajo de una carretera no puede quedar una pieza
    if (b.piece) for (const p of below) if (inside(b, p, 0.15)) pieces++;
  });
  return { all, pieces };
}

/** Las zonas por las que pasa una ruta, muestreada como en los tramos (navigator-zones.mjs, flowZones). */
const visited = (pts, zoneOf) => { const out = new Set(); for (let j = 1; j < pts.length; j++) for (let t = 0; t < 1; t += 0.25) out.add(zoneOf(pts[j - 1].map((v, k) => v + (pts[j][k] - v) * t))); return [...out].sort().join(","); };

/* `zoneOf(p)`: la zona de un punto. `keep`: puntos por los que una ruta tiene que seguir pasando (el anillo, por
 * el borde de las seis bahías que une). Un puente no cambia las zonas por las que pasa su ruta, y una carretera
 * no entra en la esfera del Sitio de Aná ni en la de la Villa. */
export function planBridges(scene, { zoneOf = () => 9, keep = {} } = {}) {
  const half3 = (o) => [0, 1, 2].map((k) => [0, 1, 2].reduce((t, j) => t + (Math.abs(o.m[j * 3 + k]) * o.s[j]) / 2, 0));
  const boxes = scene.items.filter((o) => !o.flow || KINDS.includes(o.flow) || o.flow === "metro").map((o) => ({ p: o.p, h: half3(o), flow: o.flow, piece: !o.flow && o.id >= 1 && o.id <= 199 }));
  let routes = scene.routes.map((r) => ({ ...r }));
  const near = (pts, p, d) => { for (let j = 1; j < pts.length; j++) if (closest(pts[j - 1], pts[j], p, p).d < d) return true; return false; };
  // lo que es de cada ruta: lo de una circulación que cae a lo largo de ella (su tablero, sus rieles, sus pilas)
  const owns = routes.map((r) => new Set(KINDS.includes(r.kind) ? boxes.flatMap((b, i) => (b.flow && near(r.points, b.p, r.width / 2 + 0.8) ? [i] : [])) : []));
  const skipped = new Set(), built = [], why = {};
  for (let guard = 0; guard < 80; guard++) {
    const all = crossings(routes);
    const open = all.filter((x) => !skipped.has(`${routes[x.p.i].id}|${routes[x.q.i].id}|${x.c.P.map((v) => Math.round(v)).join(",")}`));
    if (!open.length) break;
    open.sort((x, y) => x.c.d / x.need - y.c.d / y.need);
    const x = open[0], key = `${routes[x.p.i].id}|${routes[x.q.i].id}|${x.c.P.map((v) => Math.round(v)).join(",")}`;
    let best = null;
    // primero sube la carretera; el tren sube después, si no hay otra manera
    const order = [x.p, x.q].sort((u, v) => (routes[u.i].kind === "road" ? 0 : 1) - (routes[v.i].kind === "road" ? 0 : 1));
    for (const side of order) {
      let R = routes[side.i], cum = lengths(R.points), s = cum[side.j] + (cum[side.j + 1] - cum[side.j]) * (side === x.p ? x.c.s : x.c.t);
      const other = side === x.p ? x.q : x.p;
      // una ruta cerrada empieza al otro lado del cruce
      if (R.closed) { R = rotate(R, s + cum.at(-1) / 2); cum = lengths(R.points); s = cum.at(-1) / 2; }
      const total = cum.at(-1);
      // el tablero cubre todo el tramo en que esta ruta choca con otra carretera o vía, y un poco más
      const segs = routes.flatMap((r, k) => (k !== side.i && KINDS.includes(r.kind) ? r.points.slice(1).map((b, j) => [r.points[j], b, r.width]) : []));
      const hot = (q) => { const p = pointAt(R.points, cum, q); return segs.some(([a, b, w]) => closest(a, b, p, p).d < clearance(R.width, w) + 0.05); };
      let lo = s, hi = s;
      while (lo > 0.2 && (hot(lo - 0.1) || hot(lo - 0.3) || hot(lo - 0.5))) lo -= 0.1;
      while (hi < total - 0.2 && (hot(hi + 0.1) || hot(hi + 0.3) || hot(hi + 0.5))) hi += 0.1;
      const mid = (lo + hi) / 2, half = Math.max(other.w / 2 + 0.6, (hi - lo) / 2 + 0.4);
      const own = owns[side.i];
      const count = all.length;
      // se levanta a lo largo de su normal (un puente) o, si las dos corren casi juntas, se aparta de la otra
      const P = side === x.p ? x.c.P : x.c.Q, Q = side === x.p ? x.c.Q : x.c.P, tan = sub(pointAt(R.points, cum, Math.min(total, mid + 0.05)), pointAt(R.points, cum, Math.max(0, mid - 0.05)));
      const tl = Math.hypot(...tan) || 1, away = sub(P, Q).map((v, k, d) => v - (tan[k] / tl) * dot(d, tan.map((u) => u / tl))), al = Math.hypot(...away);
      const dirs = [R.up[0], ...(al > 0.1 ? [away.map((v) => v / al)] : [])];
      for (const lift of [0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.2, 1.4, 1.6, 1.8, 2, 2.4, 2.8]) {
        for (const [sign, dir] of dirs.flatMap((d, k) => (k ? [[1, d]] : [[1, d], [-1, d]]))) {
          const ramp = Math.max(1, lift * 2);
          const no = (r) => { why[r] = (why[r] ?? 0) + 1; };
          if (mid - half - ramp < 0.05 || mid + half + ramp > total - 0.05) { no('largo'); continue; }
          const T = bump(R, mid, sign * lift, half, ramp, dir), trial = routes.map((r, k) => (k === side.i ? T : r));
          const mine = crossings(trial, side.i), was = all.filter((y) => y.p.i === side.i || y.q.i === side.i).length;
          // este cruce se deshace, no aparece otro y el puente no se mete en lo que ya hay
          if (mine.some((y) => (y.p.i === other.i || y.q.i === other.i) && Math.hypot(...sub(y.c.P, x.c.P)) < half + ramp + 0.5)) { no('sigue'); continue; }
          if (count - was + mine.length >= count) { no('otro'); continue; }
          if (visited(T.points, zoneOf) !== visited(R.points, zoneOf)) { no('zonas'); continue; }
          if (R.kind === "road") { const c = lengths(T.points); let bad = false; for (let q = mid - half - ramp; q <= mid + half + ramp && !bad; q += 0.1) bad = zoneOf(pointAt(T.points, c, q)) < 2; if (bad) { no('Aná o la Villa'); continue; } }
          if ((keep[R.id] ?? []).some((p) => !near(T.points, p, 0.75))) { no('borde'); continue; }
          // (lo que había antes y lo que hay después, en el mismo tramo de la ruta)
          const after = hits(T, mid - half - ramp, mid + half + ramp, boxes, own), before = hits(R, mid - half - ramp, mid + half + ramp, boxes, own);
          if (after.all > before.all || after.pieces > before.pieces) { no('choca'); continue; }
          best = { i: side.i, route: T, at: pointAt(T.points, lengths(T.points), mid), lift: sign * lift, half, over: routes[other.i].id, aside: dir !== R.up[0] };
          break;
        }
        if (best) break;
      }
      if (best) break;
    }
    if (!best) { skipped.add(key); continue; }
    routes[best.i] = best.route;
    built.push({ route: routes[best.i].id, over: best.over, at: best.at.map((v) => Math.round(v * 100) / 100), lift: best.lift, half: Math.round(best.half * 100) / 100, ...(best.aside ? { aside: 1 } : {}) });
  }
  const left = crossings(routes).map((x) => ({ a: routes[x.p.i].id, b: routes[x.q.i].id, d: Math.round(x.c.d * 100) / 100, need: Math.round(x.need * 100) / 100, at: x.c.P.map((v) => Math.round(v * 10) / 10), cos: Math.round((Math.abs(dot(sub(x.p.b, x.p.a), sub(x.q.b, x.q.a))) / (Math.hypot(...sub(x.p.b, x.p.a)) * Math.hypot(...sub(x.q.b, x.q.a)))) * 100) / 100, ends: [x.c.s, x.c.t].map((v) => Math.round(v * 100) / 100) }));
  return { why, routes: new Map(routes.filter((r, k) => r.points !== scene.routes[k].points).map((r) => [r.id, r.points])), built, left };
}
