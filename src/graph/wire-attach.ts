/* El enrutador lleva cada trazo hasta un pin del borde del Pachaboard, no hasta la pieza. Aquí se añade la guía
 * recta del pin a la pieza que lo pide, y se cierra cualquier otro extremo que quede separado de su figura, para
 * que las flechas lleguen a lo que unen. Es una lectura del resultado del motor: no cambia posiciones ni rutas. */
import type { ProjectedEdge, ProjectedNode } from './layouts/types';
import { LAYER_SHAPE, memberRim } from './kernel-geometry';
import { EXT_KERNEL } from './orthogonal-router';
type Pt = { x: number; y: number };
/** Separación entre la punta de la flecha y la figura, y la que se tolera sin guía. */
const GAP = 2.5, LOOSE = 6;
const f = (v: number) => +v.toFixed(1);

/** Punto del borde de la pieza al que llega un trazo que termina en `p`, o null si ya la toca. */
export function attachPoint(n: ProjectedNode, p: Pt): Pt | null {
  const cx = n.x + n.width / 2, cy = n.y + n.height / 2;
  if (n.group === 'kernel') {
    const a = Math.atan2(p.y - cy, p.x - cx);
    const r = memberRim(LAYER_SHAPE[n.node.kernelLayer ?? 'program'], n.width, a) + GAP;
    return Math.hypot(p.x - cx, p.y - cy) - r > LOOSE ? { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) } : null;
  }
  // un kernel externo y su I/O dejan libre la banda del rótulo, bajo el triángulo: el trazo la cruza hasta la figura
  if ((n.group === 'ext-kernel' || n.group === 'io') && p.y > n.y + EXT_KERNEL.tri + LOOSE) return { x: n.group === 'io' ? cx : p.x, y: n.y + EXT_KERNEL.tri + GAP };
  const dx = Math.max(n.x - p.x, 0, p.x - n.x - n.width), dy = Math.max(n.y - p.y, 0, p.y - n.y - n.height);
  if (Math.hypot(dx, dy) <= LOOSE) return null;
  const inset = (v: number, a: number, size: number) => Math.max(a + Math.min(8, size / 4), Math.min(a + size - Math.min(8, size / 4), v));
  return dx <= dy && dx > 0
    ? { x: p.x < n.x ? n.x - GAP / 2 : n.x + n.width + GAP / 2, y: inset(p.y, n.y, n.height) }
    : { x: inset(p.x, n.x, n.width), y: p.y < n.y ? n.y - GAP / 2 : n.y + n.height + GAP / 2 };
}
/** Extremos de un trazo absoluto con órdenes M, L, Q y A. */
export function pathEnds(path: string): [Pt, Pt] {
  const nums = path.match(/-?\d+(?:\.\d+)?/g)!.map(Number);
  return [{ x: nums[0], y: nums[1] }, { x: nums.at(-2)!, y: nums.at(-1)! }];
}
/** Trazo con sus dos extremos sobre las piezas que une. */
export function attachedPath(e: ProjectedEdge, a: ProjectedNode, b: ProjectedNode): string {
  const [start, end] = pathEnds(e.path), from = attachPoint(a, start), to = attachPoint(b, end);
  return (from ? `M ${f(from.x)} ${f(from.y)} L ${e.path.slice(1).trimStart()}` : e.path) + (to ? ` L ${f(to.x)} ${f(to.y)}` : '');
}
