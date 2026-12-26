/* Las puntas de los trazos en reposo. Un marcador por trazo obliga al navegador a recalcular cientos en cada
 * cuadro; aquí todas las de una tinta son un solo dibujo, y el marcador queda para los pocos trazos elegidos. */
/** Extremos de un trazo con órdenes M, L, Q, H y V: [x, y, dirección x, dirección y], la llegada primero. */
export function pathTips(path) {
  const points = [];
  let x = 0, y = 0;
  for (const [, order, rest] of path.matchAll(/([MLQHV])([^MLQHV]*)/g)) {
    const n = rest.match(/-?\d+(?:\.\d+)?/g).map(Number);
    if (order === "H") points.push([x = n[0], y]);
    else if (order === "V") points.push([x, y = n[0]]);
    else for (let i = 0; i < n.length; i += 2) points.push([x = n[i], y = n[i + 1]]);
  }
  const tip = list => {
    const [u, v] = list[0], from = list.find(p => Math.hypot(p[0] - u, p[1] - v) > .5);
    if (!from) return null;
    const length = Math.hypot(u - from[0], v - from[1]);
    return [u, v, (u - from[0]) / length, (v - from[1]) / length];
  };
  return [tip([...points].reverse()), tip(points)];
}
/** Triángulos de lado `size` con la misma forma que el marcador: la punta pasa un séptimo del extremo. */
export function arrowheads(tips, size) {
  const f = v => v.toFixed(1), front = size / 7, back = size * 6 / 7, half = size / 2;
  return tips.map(([x, y, u, v]) => `M${f(x + u * front)} ${f(y + v * front)}L${f(x - u * back - v * half)} ${f(y - v * back + u * half)}L${f(x - u * back + v * half)} ${f(y - v * back - u * half)}Z`).join("");
}
