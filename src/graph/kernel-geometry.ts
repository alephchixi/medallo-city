/* Medallo City Stack — Geometría del Pachaboard, el kernel triangular El kernel es un triángulo con el vértice
 * arriba y las esquinas redondeadas. Dentro corren tres aros de piezas entrelazadas: la CPU en la punta, el
 * Programa Medellín abajo a la izquierda y los Zero-day bugs abajo a la derecha. En el medio, la RAM (el taypi
 * ch’ixi-chhixi). Por fuera, a lo largo del lado izquierdo, quedan adheridos los glitches. Esta geometría es la
 * única fuente para el motor de proyección (posiciones y encuadre), el enrutador ortogonal (obstáculo y puertos)
 * y el visor (dibujo), para que no puedan divergir. Todo es determinista y ocurre en build. */

import type { KernelLayer } from '../domain/types';

type Pt = { x: number; y: number };

export type RingLayer = Exclude<KernelLayer, 'ram'>;

const SQRT3 = Math.sqrt(3);

/** Parámetros de composición. `D`: lado del triángulo que forman los centros de los aros. */
export const KERNEL_TRI = {
  cx: 650,
  cy: 630,
  D: 304,
  /* Cada aro tiene su forma. Tamaño de cada pieza: diámetro del círculo (Programa), ancho del hexágono de tapa
   * plana (CPU) y diagonal del rombo (Zero-day bugs). */
  memberSize: { program: 72, cpu: 80, 'zero-day': 84 } as Record<RingLayer, number>,
  /** Diámetro de referencia (compatibilidad: el Programa, en círculos). */
  memberD: 72,
  /** Radio de cada aro (del centro del aro al centro de sus piezas). */
  ringR: { cpu: 77, program: 74, 'zero-day': 76 } as Record<RingLayer, number>,
  /** Holgura entre el aro más grande y los lados del triángulo. */
  pad: 10,
  /** Radio de las esquinas redondeadas. */
  cornerR: 84,
  /** Radio del círculo de la RAM. */
  ramR: 44,
  /** Holgura mínima entre un pin y el siguiente sobre el borde. */
  pinMargin: 24
} as const;

/* Forma de las piezas de cada capa. */
export const LAYER_SHAPE: Record<KernelLayer, 'circle' | 'hexagon' | 'diamond'> = {
  program: 'circle',
  cpu: 'hexagon',
  'zero-day': 'diamond',
  ram: 'circle'
};

/** Alto de una pieza: el hexágono de tapa plana es más bajo que ancho. */
export const memberHeight = (layer: RingLayer) =>
  LAYER_SHAPE[layer] === 'hexagon' ? +(KERNEL_TRI.memberSize[layer] * Math.sqrt(3) / 2).toFixed(2) : KERNEL_TRI.memberSize[layer];

/**
 * Distancia del centro de una pieza a su borde en la dirección `angle`
 * (radio del círculo, apotema del hexágono o lado del rombo según el ángulo).
 */
export function memberRim(shape: 'circle' | 'hexagon' | 'diamond', width: number, angle: number): number {
  const a = width / 2;
  if (shape === 'diamond') return a / (Math.abs(Math.cos(angle)) + Math.abs(Math.sin(angle)));
  if (shape === 'hexagon') {
    // Tapa plana: vértices a 0°, 60°, 120°…; normales de los lados a 30°, 90°, 150°…
    const apothem = a * Math.cos(Math.PI / 6);
    const d = ((angle % (Math.PI / 3)) + Math.PI / 3) % (Math.PI / 3) - Math.PI / 6;
    return apothem / Math.cos(d);
  }
  return a;
}

/** Orden de los aros sobre el borde, en sentido horario desde la punta. */
export const RING_ORDER: RingLayer[] = ['cpu', 'zero-day', 'program'];

/** Centro de cada aro. La CPU arriba, el Programa abajo a la izquierda, los Zero-day abajo a la derecha. */
export function ringCenter(layer: RingLayer): Pt {
  const { cx, cy, D } = KERNEL_TRI;
  const r = D / SQRT3;
  if (layer === 'cpu') return { x: cx, y: cy - r };
  if (layer === 'program') return { x: cx - D / 2, y: cy + r / 2 };
  return { x: cx + D / 2, y: cy + r / 2 };
}

/** Radio exterior de un aro (su círculo más alejado del centro). */
export const ringOuter = (layer: RingLayer) => KERNEL_TRI.ringR[layer] + KERNEL_TRI.memberSize[layer] / 2;

/**
 * Posiciones de los círculos de un aro. El primero queda en la dirección que
 * mira hacia afuera del triángulo y los demás siguen en sentido horario.
 */
export function ringPositions(layer: RingLayer, count: number): Pt[] {
  const c = ringCenter(layer);
  const outward = Math.atan2(c.y - KERNEL_TRI.cy, c.x - KERNEL_TRI.cx);
  const R = KERNEL_TRI.ringR[layer];
  return Array.from({ length: count }, (_, i) => {
    const a = outward + (i * 2 * Math.PI) / count;
    return { x: c.x + R * Math.cos(a), y: c.y + R * Math.sin(a) };
  });
}

/* -------------------------------------------------------------------------
 * El triángulo redondeado: suma de Minkowski de un triángulo interior y un
 * disco de radio `cornerR`. Su borde está a `cornerR` del triángulo interior.
 * ------------------------------------------------------------------------- */

/** Inradio del triángulo exterior (sin redondear): cubre los tres aros con holgura. */
const outerInradius = () => KERNEL_TRI.D / (2 * SQRT3) + Math.max(...RING_ORDER.map(ringOuter)) + KERNEL_TRI.pad;

/** Vértices del triángulo interior: punta, abajo a la derecha, abajo a la izquierda (horario). */
export function innerTriangle(): [Pt, Pt, Pt] {
  const { cx, cy, cornerR } = KERNEL_TRI;
  const r0 = outerInradius() - cornerR;
  return [
    { x: cx, y: cy - 2 * r0 },
    { x: cx + SQRT3 * r0, y: cy + r0 },
    { x: cx - SQRT3 * r0, y: cy + r0 }
  ];
}

function segmentDistance(p: Pt, a: Pt, b: Pt): number {
  const dx = b.x - a.x, dy = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
}

/** Distancia (con signo) de un punto al borde del kernel: negativa dentro. */
export function hullDistance(x: number, y: number): number {
  const [a, b, c] = innerTriangle();
  const p = { x, y };
  const side = (u: Pt, v: Pt) => (v.x - u.x) * (y - u.y) - (v.y - u.y) * (x - u.x);
  const inside = side(a, b) >= 0 && side(b, c) >= 0 && side(c, a) >= 0;
  const d = inside ? 0 : Math.min(segmentDistance(p, a, b), segmentDistance(p, b, c), segmentDistance(p, c, a));
  return d - KERNEL_TRI.cornerR;
}

/** Caja del kernel (sin márgenes). */
export function hullBox() {
  const [a, b, c] = innerTriangle();
  const r = KERNEL_TRI.cornerR;
  return { minX: c.x - r, maxX: b.x + r, minY: a.y - r, maxY: b.y + r };
}

/**
 * Normales exteriores (ángulo, con y hacia abajo) de los tres lados del
 * triángulo interior en sentido horario: derecho, base e izquierdo.
 */
const SIDE_NORMAL = [-Math.PI / 6, Math.PI / 2, (7 * Math.PI) / 6];

interface BorderPiece { len: number; at: (t: number) => { p: Pt; n: Pt } }

/**
 * Borde como recorrido horario desde lo alto de la punta: mitad derecha de la
 * punta, lado derecho, esquina inferior derecha, base, esquina inferior
 * izquierda, lado izquierdo y mitad izquierda de la punta.
 */
function borderPieces(): BorderPiece[] {
  const tri = innerTriangle();
  const r = KERNEL_TRI.cornerR;
  const unit = (a: number) => ({ x: Math.cos(a), y: Math.sin(a) });
  const arc = (c: Pt, a0: number, a1: number): BorderPiece => ({
    len: (a1 - a0) * r,
    at: (t) => { const n = unit(a0 + (a1 - a0) * t); return { p: { x: c.x + r * n.x, y: c.y + r * n.y }, n }; }
  });
  const line = (i: number): BorderPiece => {
    const u = tri[i], v = tri[(i + 1) % 3], n = unit(SIDE_NORMAL[i]);
    return { len: Math.hypot(v.x - u.x, v.y - u.y), at: (t) => ({ p: { x: u.x + (v.x - u.x) * t + r * n.x, y: u.y + (v.y - u.y) * t + r * n.y }, n }) };
  };
  const [nR, nB, nL] = SIDE_NORMAL;
  return [
    arc(tri[0], -Math.PI / 2, nR),
    line(0),
    arc(tri[1], nR, nB),
    line(1),
    arc(tri[2], nB, nL),
    line(2),
    arc(tri[0], nL, (3 * Math.PI) / 2)
  ];
}

let cachedPieces: BorderPiece[] | null = null;
const pieces = () => (cachedPieces ??= borderPieces());

/** Trazo SVG del kernel: lados rectos y esquinas en arco. */
export function hullPath(): string {
  const f = (v: number) => +v.toFixed(1);
  const r = KERNEL_TRI.cornerR;
  const ps = pieces();
  const start = ps[0].at(0).p;
  const parts = [`M ${f(start.x)} ${f(start.y)}`];
  ps.forEach((piece, i) => {
    const end = piece.at(1).p;
    parts.push(i % 2 === 0 ? `A ${r} ${r} 0 0 1 ${f(end.x)} ${f(end.y)}` : `L ${f(end.x)} ${f(end.y)}`);
  });
  return parts.join(' ') + ' Z';
}

export const borderLength = () => pieces().reduce((a, p) => a + p.len, 0);

/** Punto y normal exterior del borde en la arco-longitud `s`. */
export function borderAt(s: number): { p: Pt; n: Pt } {
  const P = borderLength();
  let rest = ((s % P) + P) % P;
  for (const piece of pieces()) {
    if (rest <= piece.len) return piece.at(piece.len ? rest / piece.len : 0);
    rest -= piece.len;
  }
  return pieces()[0].at(0);
}

/**
 * Puntos medios de los tres lados (derecho, base, izquierdo): son las bocas
 * entre dos aros. Por ellas sale la RAM y entra el kernel como un todo.
 */
export function sideMids(): Record<'right' | 'base' | 'left', number> {
  const [a, b, c, d, e, f] = pieces().map((p) => p.len);
  return { right: a + b / 2, base: a + b + c + d / 2, left: a + b + c + d + e + f / 2 };
}

/** Tramo del borde (arco-longitud) que ocupan los pines de un aro. */
export function ringBorderSpan(layer: RingLayer): [number, number] {
  const m = sideMids();
  const P = borderLength();
  const gap = KERNEL_TRI.pinMargin;
  if (layer === 'cpu') return [m.left + gap - P, m.right - gap];
  if (layer === 'zero-day') return [m.right + gap, m.base - gap];
  return [m.base + gap, m.left - gap];
}

/** Pin de un patrón del kernel sobre el borde: por él entran y salen sus aristas. */
export interface KernelPin {
  id: string;
  /** Clave de reparto: los extremos que comparten clave se abren en abanico juntos. */
  key: string;
  s: number;
  x: number;
  y: number;
  nx: number;
  ny: number;
}

/**
 * Reparte los pines de cada aro a lo largo de su tercio del borde, en el orden
 * angular de sus círculos alrededor del centro del kernel. Solo reciben pin los
 * patrones con aristas hacia afuera. La RAM y el kernel entero usan las bocas.
 */
export function assignPins(
  members: { id: string; layer: KernelLayer; x: number; y: number }[],
  withExternalEdges: Set<string>
): Map<string, KernelPin> {
  const out = new Map<string, KernelPin>();
  for (const layer of RING_ORDER) {
    const [s0, s1] = ringBorderSpan(layer);
    // Orden horario alrededor del centro del aro, empezando por la dirección que
    // mira al centro del kernel: los círculos interiores quedan en los extremos
    // del tramo (junto a las bocas), los exteriores en el medio. Así cada guía
    // va al trozo de borde que tiene más cerca y no cruza su propio aro.
    const c = ringCenter(layer);
    const inward = Math.atan2(KERNEL_TRI.cy - c.y, KERNEL_TRI.cx - c.x);
    const angle = (m: { x: number; y: number }) => {
      let d = Math.atan2(m.y - c.y, m.x - c.x) - inward;
      while (d <= 0) d += 2 * Math.PI;
      while (d > 2 * Math.PI) d -= 2 * Math.PI;
      return d;
    };
    const list = members
      .filter((m) => m.layer === layer && withExternalEdges.has(m.id))
      .sort((a, b) => angle(a) - angle(b) || a.id.localeCompare(b.id));
    list.forEach((m, i) => {
      const s = s0 + ((i + 0.5) * (s1 - s0)) / list.length;
      const { p, n } = borderAt(s);
      out.set(m.id, { id: m.id, key: `kpin:${m.id}`, s, x: p.x, y: p.y, nx: n.x, ny: n.y });
    });
  }
  return out;
}

/** Bocas del kernel (puntos medios de los lados) como pines compartidos. */
export function mouthPins(): KernelPin[] {
  return (Object.entries(sideMids()) as ['right' | 'base' | 'left', number][]).map(([side, s]) => {
    const { p, n } = borderAt(s);
    return { id: `mouth-${side}`, key: `kmouth:${side}`, s, x: p.x, y: p.y, nx: n.x, ny: n.y };
  });
}

/**
 * Punto del borde (a `gap` por fuera) sobre la recta que pasa por `lat` en el
 * eje lateral y corre en la dirección de salida `dir` (0 E, 1 S, 2 O, 3 N).
 * Sirve para desplazar un pin a lo largo del borde al abrir un abanico.
 */
export function borderAlong(dir: 0 | 1 | 2 | 3, lat: number, gap: number, near: Pt): Pt {
  const vertical = dir === 1 || dir === 3;
  const sign = dir === 0 || dir === 1 ? 1 : -1;
  // Se parte del pin conocido (dentro del margen) y se avanza hacia afuera.
  let inside = vertical ? { x: lat, y: near.y - sign * 40 } : { x: near.x - sign * 40, y: lat };
  if (hullDistance(inside.x, inside.y) > gap) inside = vertical ? { x: lat, y: KERNEL_TRI.cy } : { x: KERNEL_TRI.cx, y: lat };
  let lo = 0, hi = 400;
  const at = (t: number) => (vertical ? { x: lat, y: inside.y + sign * t } : { x: inside.x + sign * t, y: lat });
  for (let k = 0; k < 40; k++) {
    const m = (lo + hi) / 2;
    const p = at(m);
    if (hullDistance(p.x, p.y) < gap) lo = m; else hi = m;
  }
  return at(hi);
}
