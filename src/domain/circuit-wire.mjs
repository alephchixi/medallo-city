// Puertos en el borde de las tarjetas desplegadas. El mismo par conserva
// carriles distintos al cambiar de dirección o cerrar otro cajón.
export function wirePorts(a, b, lane = 0) {
  const x = a.x + a.w / 2, y = a.y + a.h / 2, u = b.x + b.w / 2, v = b.y + b.h / 2;
  const dx = Math.abs(u - x) - (a.w + b.w) / 2, dy = Math.abs(v - y) - (a.h + b.h) / 2;
  if (dx >= dy && dx > 0) {
    const k = Math.sign(u - x), m = (x + u + k * (a.w - b.w) / 2) / 2;
    return `M${x + k*a.w/2} ${y+lane}H${m}V${v+lane}H${u - k*b.w/2}`;
  }
  if (dy > 0) {
    const k = Math.sign(v - y), m = (y + v + k * (a.h - b.h) / 2) / 2;
    return `M${x+lane} ${y + k*a.h/2}V${m}H${u+lane}V${v - k*b.h/2}`;
  }
  const out = Math.max(x + a.w/2, u + b.w/2) + 16 + lane;
  return `M${x+a.w/2} ${y+lane}H${out}V${v+lane}H${u+b.w/2}`;
}
