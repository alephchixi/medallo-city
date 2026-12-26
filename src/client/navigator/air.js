// El aire se recorre con una sola función. Los planes vienen de la escena (src/graph/navigator-air.mjs): [juego,
// pintura, periodo, fase, zona, solo en pantallas grandes, tramos]; un tramo, [hasta, modo, a, control, b, rumbo
// inicial, rumbo final, cabeceo]. Devuelve la posición y la dirección de avance, o null si va oculto.
const lerp = (a, b, u) => a.map((v, k) => v + (b[k] - v) * u);
const EASE = [(w) => w, (w) => w * w * (3 - 2 * w), (w) => 1 - (1 - w) ** 2, (w) => w * w];
export function pose(plan, time) {
  const u = (((time / plan[2] + plan[3]) % 1) + 1) % 1;
  let from = 0;
  for (const [to, mode, a, c, b, y0, y1, pitch] of plan[6]) {
    if (u < to || to >= 1) {
      if (mode === 4) return null;
      const w = EASE[mode]((u - from) / (to - from)), at = (v) => (c ? lerp(lerp(a, c, v), lerp(c, b, v), v) : b ? lerp(a, b, v) : a);
      const p = at(w), q = at(Math.min(1, w + 0.01)), o = at(Math.max(0, w - 0.01));
      let d = y0 == null ? q.map((v, k) => v - o[k]) : [Math.cos(y0 + (y1 - y0) * w), Math.sin(y0 + (y1 - y0) * w), 0];
      if (Math.hypot(d[0], d[1]) < 1e-6) d = [1, 0, 0];
      if (pitch) d[2] += pitch * Math.hypot(d[0], d[1]);
      return { p, d };
    }
    from = to;
  }
  return null;
}
