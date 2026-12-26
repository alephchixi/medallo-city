/* Medallo City — Enrutador ortogonal determinista Traza las aristas de la vista principal como pistas de
 * circuito: tramos horizontales y verticales con esquinas redondeadas que rodean las figuras. 1. Rejilla de
 * canales: coordenadas de los bordes inflados de cada figura, de sus puertos y de los puntos medios entre ellas.
 * 2. A* por arista sobre la rejilla (estado = vértice + dirección) con penalización por quiebre y por cruce; las
 * figuras infladas y el triángulo del kernel son obstáculos. 3. Reparto de puertos: las aristas que llegan al
 * mismo lado se abren en abanico a lo largo del lado. 4. Carriles: tramos colineales compartidos se separan en
 * pistas paralelas. 5. Kernel triangular: el triángulo redondeado es un solo obstáculo. Cada patrón con aristas
 * hacia afuera tiene un pin sobre el borde de su tercio del triángulo; la RAM y el kernel entero salen por las
 * tres bocas (puntos medios de los lados). Las aristas entre dos patrones del kernel no pasan por aquí: se
 * dibujan por dentro. Todo ocurre en build: el resultado es un `d` de SVG estático. */

import type { ProjectedNode, ProjectedEdge } from './layouts/types';
import { hullDistance, hullBox, borderAlong, type KernelPin } from './kernel-geometry';

/** Pines del kernel por nodo: uno por patrón; las tres bocas para la RAM y el kernel entero. */
export interface KernelGeometry {
  pins: Map<string, KernelPin[]>;
}

type Pt = { x: number; y: number };
/** 0: este (+x) · 1: sur (+y) · 2: oeste (−x) · 3: norte (−y) */
type Dir = 0 | 1 | 2 | 3;
const DX = [1, 0, -1, 0];
const DY = [0, 1, 0, -1];

/** Holgura entre el trazo y las figuras (también longitud del tramo de salida). */
const MARGIN = 12;
/** Separación entre la punta de la flecha y el borde de la figura. */
const GAP = 2.5;
/** Coste de un quiebre en el recorrido (favorece trazos limpios). */
const BEND = 42;
/** Coste de cruzar una pista ya trazada. */
const CROSS = 40;
/** Descuento por compartir canal con aristas ya trazadas (forma buses). */
const SHARE = 0.82;
/** Radio de las esquinas redondeadas. */
const CORNER = 9;
/** Separación máxima entre pistas paralelas de un mismo canal. */
const TRACK = 5.5;

/** Distancia del tramo de salida de un pin al borde del kernel (holgura para el abanico). */
const PIN_STUB = MARGIN + 8;
/** Anchura virtual de un pin (reparto lateral de sus aristas). */
const PIN_WIDTH = 34;

interface Port {
  nodeId: string;
  owner: string; // nodo real (para las compuertas del kernel, el patrón o `kernel`)
  side: Dir;
  p: Pt; // punto de contacto (punta de flecha)
  s: Pt; // salida al borde inflado
  outDir: Dir;
  shape: 'rect' | 'circle' | 'pin' | 'tri' | 'itri';
  penalty: number;
}

interface Box {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

const r1 = (v: number) => Math.round(v * 10) / 10;
const center = (n: ProjectedNode): Pt => ({ x: n.x + n.width / 2, y: n.y + n.height / 2 });
const isCircle = (n: ProjectedNode) => n.group === 'world' && n.node.worldMode === 'version' && n.width === n.height;
/** Eje lateral de un lado: x para norte/sur, y para este/oeste. */
const lateralAxisOfSide = (d: Dir): 'x' | 'y' => (d === 1 || d === 3 ? 'x' : 'y');

function portsFor(node: ProjectedNode, other: ProjectedNode, k: KernelGeometry): Port[] {
  const c = center(node);
  const oc = center(other);
  const len = Math.hypot(oc.x - c.x, oc.y - c.y) || 1;
  const vx = (oc.x - c.x) / len, vy = (oc.y - c.y) / len;
  // Penaliza los lados que miran en sentido contrario al otro extremo.
  const facing = (d: Dir) => {
    const dot = vx * DX[d] + vy * DY[d];
    return dot > 0.35 ? 0 : dot > -0.2 ? 55 : 220;
  };
  if (node.group === 'kernel' || node.group === 'kernel-core') {
    // El extremo está sobre el borde del triángulo, en el pin del patrón (o en una de las tres bocas). Sale por el
    // eje más alineado con la normal.
    return (k.pins.get(node.id) ?? []).map((pin) => {
      const dirs = [0, 1, 2, 3] as Dir[];
      const d = dirs.reduce((best, cand) => (DX[cand] * pin.nx + DY[cand] * pin.ny > DX[best] * pin.nx + DY[best] * pin.ny ? cand : best), 0 as Dir);
      const lat = lateralAxisOfSide(d) === 'x' ? pin.x : pin.y;
      const vx = oc.x - pin.x, vy = oc.y - pin.y, vl = Math.hypot(vx, vy) || 1;
      const dot = (vx * DX[d] + vy * DY[d]) / vl;
      return {
        nodeId: pin.key, owner: node.id, side: d, outDir: d, shape: 'pin' as const,
        penalty: dot > 0.35 ? 0 : dot > -0.2 ? 55 : 220,
        p: borderAlong(d, lat, GAP, pin),
        s: borderAlong(d, lat, PIN_STUB, pin)
      };
    });
  }

  const ports: Port[] = [];
  // Un kernel externo es un triángulo con el vértice arriba. Su tallo sale por el vértice (norte); lo demás (las
  // afinidades elementales) llega por sus lados inclinados, a media altura del triángulo.
  if (node.group === 'ext-kernel') {
    const tri = triangleOf(node);
    ports.push({
      nodeId: node.id, owner: node.id, side: 3, shape: 'rect', outDir: 3, penalty: facing(3),
      p: { x: c.x, y: node.y - GAP }, s: { x: c.x, y: node.y - MARGIN }
    });
    for (const d of [0, 2] as Dir[]) {
      const y = node.y + tri.h / 2;
      ports.push({
        nodeId: node.id, owner: node.id, side: d, shape: 'tri', outDir: d, penalty: facing(d),
        p: { x: triEdgeX(node, y, d) + DX[d] * GAP, y },
        s: { x: c.x + DX[d] * (node.width / 2 + MARGIN), y }
      });
    }
    return ports;
  }
  // Un I/O es un triángulo invertido (vértice abajo) bajo su kernel externo. Su tallo sale por la base (arriba); lo
  // demás llega por los lados inclinados, a media altura, o por debajo del rótulo.
  if (node.group === 'io') {
    for (const d of [0, 2] as Dir[]) {
      const y = node.y + EXT_KERNEL.tri / 2;
      ports.push({
        nodeId: node.id, owner: node.id, side: d, shape: 'itri', outDir: d, penalty: facing(d),
        p: { x: itriEdgeX(node, y, d) + DX[d] * GAP, y },
        s: { x: c.x + DX[d] * (node.width / 2 + MARGIN), y }
      });
    }
    ports.push({
      nodeId: node.id, owner: node.id, side: 1, shape: 'rect', outDir: 1, penalty: facing(1),
      p: { x: c.x, y: node.y + node.height + GAP }, s: { x: c.x, y: node.y + node.height + MARGIN }
    });
    return ports;
  }
  for (const d of [0, 1, 2, 3] as Dir[]) {
    const hw = node.width / 2, hh = node.height / 2;
    const ext = d % 2 === 0 ? hw : hh;
    ports.push({
      nodeId: node.id, owner: node.id, side: d, shape: isCircle(node) ? 'circle' : 'rect', outDir: d, penalty: facing(d),
      p: { x: c.x + DX[d] * (ext + GAP), y: c.y + DY[d] * (ext + GAP) },
      s: { x: c.x + DX[d] * (ext + MARGIN), y: c.y + DY[d] * (ext + MARGIN) }
    });
  }
  return ports;
}

/* Kernel externo: triángulo de tres elementos bajo su fork ch’ixi o API. `tri` es la altura del triángulo;
 * `caption`, la banda del nombre bajo la base; `gap`, la separación con la figura en que corre (deja ver la punta
 * de flecha). La caja del nodo es la del triángulo más su rótulo. */
export const EXT_KERNEL = { width: 180, tri: 96, caption: 12, gap: 22 } as const;
const triangleOf = (_n: ProjectedNode) => ({ h: EXT_KERNEL.tri });
/** x del lado inclinado (este u oeste) del triángulo a la altura y. */
function triEdgeX(n: ProjectedNode, y: number, d: Dir): number {
  const t = Math.max(0, Math.min(1, (y - n.y) / triangleOf(n).h));
  return n.x + n.width / 2 + DX[d] * (n.width / 2) * t;
}

/** x del lado inclinado de un I/O (triángulo invertido) a la altura y. */
function itriEdgeX(n: ProjectedNode, y: number, d: Dir): number {
  const t = Math.max(0, Math.min(1, (y - n.y) / EXT_KERNEL.tri));
  return n.x + n.width / 2 + DX[d] * (n.width / 2) * (1 - t);
}

/* -------------------------------------------------------------------------
 * Rejilla de canales
 * ------------------------------------------------------------------------- */

class Grid {
  xs: number[];
  ys: number[];
  nx: number;
  ny: number;
  blocked: Uint8Array;
  hFree: Uint8Array; // tramo (i,j)→(i+1,j)
  vFree: Uint8Array; // tramo (i,j)→(i,j+1)
  hUse: Uint8Array; // una ruta ya pasa en horizontal por el vértice
  vUse: Uint8Array; // una ruta ya pasa en vertical por el vértice
  xIndex = new Map<number, number>();
  yIndex = new Map<number, number>();
  usage = new Map<number, number>(); // tramo usado → veces

  constructor(xs: number[], ys: number[], private boxes: Box[]) {
    this.xs = xs;
    this.ys = ys;
    this.nx = xs.length;
    this.ny = ys.length;
    xs.forEach((x, i) => this.xIndex.set(x, i));
    ys.forEach((y, j) => this.yIndex.set(y, j));
    const n = this.nx * this.ny;
    this.blocked = new Uint8Array(n);
    this.hFree = new Uint8Array(n);
    this.vFree = new Uint8Array(n);
    this.hUse = new Uint8Array(n);
    this.vUse = new Uint8Array(n);
    for (let j = 0; j < this.ny; j++) {
      for (let i = 0; i < this.nx; i++) {
        this.blocked[j * this.nx + i] = this.inside(xs[i], ys[j]) ? 1 : 0;
      }
    }
    for (let j = 0; j < this.ny; j++) {
      for (let i = 0; i < this.nx; i++) {
        const v = j * this.nx + i;
        if (this.blocked[v]) continue;
        if (i + 1 < this.nx && !this.blocked[v + 1] && this.segmentFree(xs[i], ys[j], xs[i + 1], ys[j])) this.hFree[v] = 1;
        if (j + 1 < this.ny && !this.blocked[v + this.nx] && this.segmentFree(xs[i], ys[j], xs[i], ys[j + 1])) this.vFree[v] = 1;
      }
    }
  }

  inside(x: number, y: number): boolean {
    for (const b of this.boxes) if (x > b.x1 + 0.01 && x < b.x2 - 0.01 && y > b.y1 + 0.01 && y < b.y2 - 0.01) return true;
    return hullDistance(x, y) < MARGIN - 0.6;
  }

  segmentFree(x1: number, y1: number, x2: number, y2: number): boolean {
    for (let t = 1; t < 8; t++) {
      const f = t / 8;
      if (this.inside(x1 + (x2 - x1) * f, y1 + (y2 - y1) * f)) return false;
    }
    return true;
  }

  vertexOf(p: Pt): number {
    const i = this.xIndex.get(r1(p.x));
    const j = this.yIndex.get(r1(p.y));
    return i === undefined || j === undefined ? -1 : j * this.nx + i;
  }

  /** Vecino en la dirección d, o −1 si el tramo está bloqueado. */
  step(v: number, d: Dir): number {
    const i = v % this.nx, j = (v - i) / this.nx;
    if (d === 0) return i + 1 < this.nx && this.hFree[v] ? v + 1 : -1;
    if (d === 2) return i > 0 && this.hFree[v - 1] ? v - 1 : -1;
    if (d === 1) return j + 1 < this.ny && this.vFree[v] ? v + this.nx : -1;
    return j > 0 && this.vFree[v - this.nx] ? v - this.nx : -1;
  }

  segKey(a: number, b: number) {
    return a < b ? a * 1_000_003 + b : b * 1_000_003 + a;
  }

  point(v: number): Pt {
    const i = v % this.nx;
    return { x: this.xs[i], y: this.ys[(v - i) / this.nx] };
  }
}

/* -------------------------------------------------------------------------
 * Búsqueda A* con estado (vértice, dirección)
 * ------------------------------------------------------------------------- */

class MinHeap {
  private f: number[] = [];
  private s: number[] = [];
  get size() { return this.f.length; }
  push(f: number, s: number) {
    this.f.push(f); this.s.push(s);
    let i = this.f.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.f[p] <= this.f[i]) break;
      [this.f[p], this.f[i]] = [this.f[i], this.f[p]];
      [this.s[p], this.s[i]] = [this.s[i], this.s[p]];
      i = p;
    }
  }
  peek() { return this.f[0]; }
  pop(): number {
    const top = this.s[0];
    const lf = this.f.pop()!, ls = this.s.pop()!;
    if (this.f.length) {
      this.f[0] = lf; this.s[0] = ls;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1;
        let m = i;
        if (l < this.f.length && this.f[l] < this.f[m]) m = l;
        if (r < this.f.length && this.f[r] < this.f[m]) m = r;
        if (m === i) break;
        [this.f[m], this.f[i]] = [this.f[i], this.f[m]];
        [this.s[m], this.s[i]] = [this.s[i], this.s[m]];
        i = m;
      }
    }
    return top;
  }
}

interface Route {
  from: Port;
  to: Port;
  points: Pt[]; // de p(origen) a p(destino)
}

function search(grid: Grid, sources: Port[], targets: Port[]): Route | null {
  const nStates = grid.nx * grid.ny * 4;
  const g = new Float64Array(nStates).fill(Infinity);
  const parent = new Int32Array(nStates).fill(-1);
  const startPort = new Int16Array(nStates).fill(-1);
  const heap = new MinHeap();

  const targetByVertex = new Map<number, number[]>();
  targets.forEach((t, idx) => {
    const v = grid.vertexOf(t.s);
    if (v < 0 || grid.blocked[v]) return;
    targetByVertex.set(v, [...(targetByVertex.get(v) ?? []), idx]);
  });
  if (!targetByVertex.size) return null;
  const tVerts = [...targetByVertex.keys()].map((v) => grid.point(v));
  const h = (v: number) => {
    const p = grid.point(v);
    let best = Infinity;
    for (const t of tVerts) best = Math.min(best, Math.abs(p.x - t.x) + Math.abs(p.y - t.y));
    return best * SHARE;
  };

  sources.forEach((sp, idx) => {
    const v = grid.vertexOf(sp.s);
    if (v < 0 || grid.blocked[v]) return;
    const st = v * 4 + sp.outDir;
    if (sp.penalty < g[st]) {
      g[st] = sp.penalty;
      startPort[st] = idx;
      heap.push(sp.penalty + h(v), st);
    }
  });

  let best = Infinity, bestState = -1, bestTarget = -1;
  while (heap.size) {
    if (heap.peek() >= best) break;
    const st = heap.pop();
    const v = st >> 2, d = (st & 3) as Dir;
    const gv = g[st];
    const tIdx = targetByVertex.get(v);
    if (tIdx) {
      for (const ti of tIdx) {
        const t = targets[ti];
        const inward = ((t.outDir + 2) % 4) as Dir;
        const total = gv + (inward === d ? 0 : BEND) + t.penalty;
        if (total < best) { best = total; bestState = st; bestTarget = ti; }
      }
    }
    for (const nd of [0, 1, 2, 3] as Dir[]) {
      if (nd === ((d + 2) % 4)) continue;
      const nv = grid.step(v, nd);
      if (nv < 0) continue;
      const a = grid.point(v), b = grid.point(nv);
      const len = Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
      const shared = grid.usage.has(grid.segKey(v, nv));
      // Cruzar en perpendicular una pista ya trazada (no cuenta si se comparte el canal).
      const crossing = !shared && (nd % 2 === 0 ? grid.vUse[nv] : grid.hUse[nv]) ? CROSS : 0;
      const cost = gv + len * (shared ? SHARE : 1) + (nd === d ? 0 : BEND) + crossing;
      const ns = nv * 4 + nd;
      if (cost < g[ns]) {
        g[ns] = cost;
        parent[ns] = st;
        startPort[ns] = startPort[st];
        heap.push(cost + h(nv), ns);
      }
    }
  }
  if (bestState < 0) return null;

  const verts: number[] = [];
  for (let st = bestState; st >= 0; st = parent[st]) verts.push(st >> 2);
  verts.reverse();
  for (let i = 1; i < verts.length; i++) {
    const key = grid.segKey(verts[i - 1], verts[i]);
    grid.usage.set(key, (grid.usage.get(key) ?? 0) + 1);
    const horizontal = grid.point(verts[i - 1]).y === grid.point(verts[i]).y;
    for (const v of [verts[i - 1], verts[i]]) (horizontal ? grid.hUse : grid.vUse)[v] = 1;
  }
  const from = sources[startPort[bestState]];
  const to = targets[bestTarget];
  // Los puntos de salida (S) de ambos extremos se conservan siempre: el reparto
  // de puertos desplaza cada extremo por separado a partir de ellos.
  const middle = simplify(verts.map((v) => grid.point(v)));
  if (middle.length === 1) middle.push({ ...middle[0] });
  return { from, to, points: [{ ...from.p }, ...middle, { ...to.p }] };
}

/** Elimina puntos repetidos y colineales. */
function simplify(pts: Pt[]): Pt[] {
  const out: Pt[] = [];
  for (const p of pts) {
    const last = out[out.length - 1];
    if (last && Math.abs(last.x - p.x) < 0.01 && Math.abs(last.y - p.y) < 0.01) continue;
    out.push({ x: p.x, y: p.y });
  }
  for (let i = out.length - 2; i >= 1; i--) {
    const a = out[i - 1], b = out[i], c = out[i + 1];
    const cross = (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x);
    const dot = (b.x - a.x) * (c.x - b.x) + (b.y - a.y) * (c.y - b.y);
    if (Math.abs(cross) < 0.01 && dot > 0) out.splice(i, 1);
  }
  return out;
}

/* -------------------------------------------------------------------------
 * Reparto de puertos a lo largo del lado
 * ------------------------------------------------------------------------- */

interface EndRef {
  route: Route;
  atStart: boolean;
  port: Port;
  node: ProjectedNode | null;
  key: number; // orden a lo largo del lado
  /* Capa de reparto; las afinidades elementales no desplazan el circuito visible. */
  layer: string;
}

/** Comprueba si un tramo recto atraviesa algún obstáculo (cajas ajenas o el triángulo). */
type Blocked = (a: Pt, b: Pt, ignore: Set<string>) => boolean;

/* Desplaza el tramo inicial (o final) de una ruta a lo largo de su eje lateral. Si al mover todo el tramo recto
 * este chocara con una figura, solo se desplaza el tallo del puerto y el escalón lo resuelve `orthogonalize`. */
function shiftEnd(route: Route, atStart: boolean, axis: 'x' | 'y', delta: number, newP?: Pt, blocked?: Blocked, ignore?: Set<string>) {
  const pts = atStart ? route.points : [...route.points].reverse();
  const orig = pts[1][axis];
  let k = 1;
  while (k + 1 < pts.length - 2 && Math.abs(pts[k + 1][axis] - orig) < 0.01) k++;
  let jog = false;
  if (blocked && k > 1) {
    for (let i = 1; i < k; i++) {
      const a = { ...pts[i], [axis]: pts[i][axis] + delta }, b = { ...pts[i + 1], [axis]: pts[i + 1][axis] + delta };
      if (blocked(a, b, ignore ?? new Set())) { k = 1; jog = true; break; }
    }
  }
  // El escalón va pegado al puerto, en la holgura del margen: vuelve al tramo original.
  if (jog) pts.splice(2, 0, { ...pts[1] });
  for (let i = 0; i <= k; i++) pts[i][axis] += delta;
  if (newP) { pts[0].x = newP.x; pts[0].y = newP.y; }
  if (!atStart) route.points = pts.reverse();
}

/** Media anchura reservada para la pastilla de versión en lo alto de cada círculo. */
const PILL_HALF = 28;

function distributePorts(ends: EndRef[], blocked?: Blocked) {
  const groups = new Map<string, EndRef[]>();
  for (const e of ends) {
    const key = `${e.port.nodeId}|${e.port.side}|${e.layer}`;
    groups.set(key, [...(groups.get(key) ?? []), e]);
  }
  for (const list of groups.values()) {
    list.sort((a, b) => a.key - b.key || (a.route.from.owner + a.route.to.owner).localeCompare(b.route.from.owner + b.route.to.owner));
    const { port, node } = list[0];
    const n = list.length;
    const axis = lateralAxisOfSide(port.side);
    const pinned = port.shape === 'pin';
    const sideLen = pinned ? PIN_WIDTH : axis === 'x' ? node!.width : node!.height;
    // Con muchos puertos en un lado corto, la separación mínima cede: ninguno sale por fuera de la figura.
    const spacing = pinned ? Math.max(3, Math.min(7, (sideLen - 6) / n)) : Math.min(Math.max(3, Math.min(11, (sideLen - 14) / n)), (sideLen - 4) / Math.max(1, n - 1));
    // La pastilla de versión ocupa el centro superior de cada círculo.
    const pillReserve = port.shape === 'circle' && port.side === 3 ? PILL_HALF : 0;
    list.forEach((e, i) => {
      const ignore = new Set([e.route.from.owner, e.route.to.owner]);
      let delta = (i - (n - 1) / 2) * spacing;
      if (pillReserve) {
        // Los puertos se reparten entre la pastilla y el 86 % del radio, a cada lado.
        const c = center(node!);
        const sign = Math.sign(delta) || (e.key >= c.x ? 1 : -1);
        const dMax = ((n - 1) / 2) * spacing;
        const lim = (node!.width / 2) * 0.86;
        delta = sign * (pillReserve + (dMax > 0 ? (Math.abs(delta) / dMax) * (lim - pillReserve) : 0));
      } else if (n < 2) return;
      if (e.port.shape === 'tri' || e.port.shape === 'itri') {
        // El extremo sigue el lado inclinado a la nueva altura.
        const y = e.port.p.y + delta;
        const x = (e.port.shape === 'tri' ? triEdgeX : itriEdgeX)(node!, y, e.port.side);
        shiftEnd(e.route, e.atStart, axis, delta, { x: x + DX[e.port.side] * GAP, y }, blocked, ignore);
      } else if (e.port.shape === 'pin') {
        // El extremo sigue el borde del triángulo a la nueva altura (o abscisa).
        const lat = (axis === 'x' ? e.port.p.x : e.port.p.y) + delta;
        shiftEnd(e.route, e.atStart, axis, delta, borderAlong(e.port.side, lat, GAP, e.port.p), blocked, ignore);
      } else if (e.port.shape === 'circle') {
        const c = center(node!);
        const r = node!.width / 2;
        const d = e.port.side;
        const along = Math.sqrt(Math.max(0, (r + GAP) ** 2 - delta ** 2));
        const p = axis === 'x'
          ? { x: c.x + delta, y: c.y + DY[d] * along }
          : { x: c.x + DX[d] * along, y: c.y + delta };
        shiftEnd(e.route, e.atStart, axis, delta, p, blocked, ignore);
      } else {
        shiftEnd(e.route, e.atStart, axis, delta, undefined, blocked, ignore);
      }
    });
  }
}

/**
 * Tras repartir puertos, una ruta recta cuyos extremos quedaron a distinta
 * altura tiene un tramo oblicuo: se reemplaza por un escalón ortogonal en su
 * punto medio.
 */
function orthogonalize(route: Route): Pt[] {
  const pts = route.points;
  const out: Pt[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const a = out[out.length - 1], b = pts[i];
    const oblique = Math.abs(a.x - b.x) > 0.05 && Math.abs(a.y - b.y) > 0.05;
    if (oblique) {
      // El escalón sigue el eje dominante del tramo (horizontal o vertical).
      if (Math.abs(b.x - a.x) >= Math.abs(b.y - a.y)) {
        const mx = (a.x + b.x) / 2;
        out.push({ x: mx, y: a.y }, { x: mx, y: b.y });
      } else {
        const my = (a.y + b.y) / 2;
        out.push({ x: a.x, y: my }, { x: b.x, y: my });
      }
    }
    out.push(b);
  }
  return simplify(out);
}

/* -------------------------------------------------------------------------
 * Carriles: separar tramos colineales compartidos
 * ------------------------------------------------------------------------- */

interface Seg {
  route: Route;
  i: number; // tramo points[i] → points[i+1]
  axis: 'h' | 'v';
  coord: number;
  a: number;
  b: number;
  key: number;
}

/**
 * Holgura de los carriles contra el borde del kernel. Los carriles se separan
 * eje por eje: junto a un lado inclinado, el desplazamiento del carril
 * perpendicular empuja la esquina hacia el borde, así que se reserva de más.
 */
const HULL_LANE_CLEARANCE = 9;

/** Intervalo que ocupa el kernel (con su holgura de carril) sobre la recta `axis = t`, o null. */
function hullSpan(axis: 'x' | 'y', t: number): [number, number] | null {
  const box = hullBox();
  const [lo0, hi0] = axis === 'y' ? [box.minX - HULL_LANE_CLEARANCE, box.maxX + HULL_LANE_CLEARANCE] : [box.minY - HULL_LANE_CLEARANCE, box.maxY + HULL_LANE_CLEARANCE];
  const at = (u: number) => (axis === 'y' ? hullDistance(u, t) : hullDistance(t, u)) - HULL_LANE_CLEARANCE;
  // El centro del kernel está dentro; cada extremo se busca por bisección.
  const mid = axis === 'y' ? (box.minX + box.maxX) / 2 : (box.minY + box.maxY) / 2;
  const inner = [mid, (lo0 + hi0) / 2];
  let seed = inner.find((u) => at(u) < 0);
  if (seed === undefined) {
    for (let k = 1; k < 24 && seed === undefined; k++) { const u = lo0 + ((hi0 - lo0) * k) / 24; if (at(u) < 0) seed = u; }
  }
  if (seed === undefined) return null;
  const edge = (from: number, to: number) => {
    let a = from, b = to;
    for (let k = 0; k < 30; k++) { const m = (a + b) / 2; if (at(m) < 0) a = m; else b = m; }
    return a;
  };
  return [edge(seed, lo0 - 1), edge(seed, hi0 + 1)];
}

function separateTracks(routes: Route[], rawBoxes: Box[]) {
  const segs: Seg[] = [];
  for (const route of routes) {
    const pts = route.points;
    // Los tramos de salida y llegada quedan fijados por los puertos.
    for (let i = 2; i < pts.length - 3; i++) {
      const p = pts[i], q = pts[i + 1];
      const before = pts[i - 1], after = pts[i + 2];
      if (Math.abs(p.x - q.x) < 0.01 && Math.abs(p.y - q.y) > 0.5) {
        segs.push({ route, i, axis: 'v', coord: r1(p.x), a: Math.min(p.y, q.y), b: Math.max(p.y, q.y), key: before.x + after.x });
      } else if (Math.abs(p.y - q.y) < 0.01 && Math.abs(p.x - q.x) > 0.5) {
        segs.push({ route, i, axis: 'h', coord: r1(p.y), a: Math.min(p.x, q.x), b: Math.max(p.x, q.x), key: before.y + after.y });
      }
    }
  }
  const byLine = new Map<string, Seg[]>();
  for (const s of segs) {
    const k = `${s.axis}|${s.coord}`;
    byLine.set(k, [...(byLine.get(k) ?? []), s]);
  }
  for (const line of byLine.values()) {
    if (line.length < 2) continue;
    line.sort((x, y) => x.a - y.a);
    // Grupos de tramos que se solapan en el mismo carril
    const clusters: Seg[][] = [];
    let current: Seg[] = [];
    let end = -Infinity;
    for (const s of line) {
      if (current.length && s.a < end - 1) { current.push(s); end = Math.max(end, s.b); }
      else { if (current.length > 1) clusters.push(current); current = [s]; end = s.b; }
    }
    if (current.length > 1) clusters.push(current);

    for (const cluster of clusters) {
      const { axis, coord } = cluster[0];
      const lo = Math.min(...cluster.map((s) => s.a)), hi = Math.max(...cluster.map((s) => s.b));
      // Holgura hasta las figuras reales a cada lado del carril
      let minus = 60, plus = 60;
      // También cuentan las figuras junto a los extremos del tramo: el carril perpendicular puede mover la esquina
      // hasta ellas.
      const reach = 24;
      for (const b of rawBoxes) {
        const overlaps = axis === 'v' ? b.y2 > lo - reach && b.y1 < hi + reach : b.x2 > lo - reach && b.x1 < hi + reach;
        if (!overlaps) continue;
        const [n1, n2] = axis === 'v' ? [b.x1, b.x2] : [b.y1, b.y2];
        if (n2 <= coord) minus = Math.min(minus, coord - n2 - 3);
        if (n1 >= coord) plus = Math.min(plus, n1 - coord - 3);
      }
      // El triángulo del kernel también limita el carril (borde real)
      for (let k = 0; k <= 48; k++) {
        const span = hullSpan(axis === 'v' ? 'y' : 'x', lo + ((hi - lo) * k) / 48);
        if (!span) continue;
        if (span[0] >= coord) plus = Math.min(plus, span[0] - coord - 3);
        if (span[1] <= coord) minus = Math.min(minus, coord - span[1] - 3);
      }
      const count = cluster.length;
      // Las pistas caben siempre en el canal: si no entran a 1,5 de separación, se comprimen antes que invadir una
      // figura.
      const room = Math.max(0, minus + plus);
      const spacing = Math.min(TRACK, (room / (count + 1)) < 1.5 && 1.5 * (count - 1) > room ? room / Math.max(1, count - 1) : Math.max(1.5, room / (count + 1)));
      const width = spacing * (count - 1);
      let start = -width / 2;
      start = Math.max(start, -minus);
      start = Math.min(start, plus - width);
      cluster.sort((x, y) => x.key - y.key || x.route.from.owner.localeCompare(y.route.from.owner));
      cluster.forEach((s, idx) => {
        const offset = start + idx * spacing;
        const pts = s.route.points;
        if (axis === 'v') { pts[s.i].x = coord + offset; pts[s.i + 1].x = coord + offset; }
        else { pts[s.i].y = coord + offset; pts[s.i + 1].y = coord + offset; }
      });
    }
  }
}

/* -------------------------------------------------------------------------
 * Trazo SVG con esquinas redondeadas
 * ------------------------------------------------------------------------- */

export function roundedPath(pts: Pt[]): string {
  if (pts.length < 2) return '';
  const parts = [`M ${r1(pts[0].x)} ${r1(pts[0].y)}`];
  for (let i = 1; i < pts.length - 1; i++) {
    const a = pts[i - 1], b = pts[i], c = pts[i + 1];
    const l1 = Math.hypot(b.x - a.x, b.y - a.y), l2 = Math.hypot(c.x - b.x, c.y - b.y);
    const rad = Math.min(CORNER, l1 / 2, l2 / 2);
    if (rad < 0.5) { parts.push(`L ${r1(b.x)} ${r1(b.y)}`); continue; }
    const p1 = { x: b.x - ((b.x - a.x) / l1) * rad, y: b.y - ((b.y - a.y) / l1) * rad };
    const p2 = { x: b.x + ((c.x - b.x) / l2) * rad, y: b.y + ((c.y - b.y) / l2) * rad };
    parts.push(`L ${r1(p1.x)} ${r1(p1.y)}`, `Q ${r1(b.x)} ${r1(b.y)} ${r1(p2.x)} ${r1(p2.y)}`);
  }
  const last = pts[pts.length - 1];
  parts.push(`L ${r1(last.x)} ${r1(last.y)}`);
  return parts.join(' ');
}

/* -------------------------------------------------------------------------
 * Entrada principal
 * ------------------------------------------------------------------------- */

// RC-F3: orden exhaustivo. El grupo 0 conserva la precedencia recibida de los tipos antes omitidos; los tipos
// ajenos al contrato pasan al final. Las afinidades elementales, invisibles en reposo, se siguen trazando al
// final de los tipos admitidos. Cambiar estas prioridades altera el trazado.
const KIND_PRIORITY = {
  'fork-proposed': 0, configures: 0, documents: 0, interfaces: 0,
  circulates: 0, represents: 0, containment: 0,
  'reading-sequence': 1, fork: 2, lineage: 3, sustains: 4, transforms: 5,
  executes: 6, manifests: 7, leaks: 8, reactivates: 9, 'opens-to': 10,
  tension: 11, analogy: 12, situates: 13, imbues: 14
} satisfies Record<ProjectedEdge['kind'], number>;

export function routingKindPriority(kind: string): number {
  return Object.hasOwn(KIND_PRIORITY, kind)
    ? KIND_PRIORITY[kind as keyof typeof KIND_PRIORITY] : Number.MAX_SAFE_INTEGER;
}

export interface RoutingReport {
  cacheHit: boolean;
  cacheEntries: number;
  routedIds: string[];
  recoveredIds: string[];
  retained: Array<{ edgeId: string; reason: 'no-path' | 'no-ports' | 'missing-node' }>;
}
interface CachedRoutes {
  paths: Map<string, { path: string; start: Pt; end: Pt }>;
  retained: RoutingReport['retained'];
  recoveredIds: string[];
}
const cache = new Map<string, CachedRoutes>();
const report = (entry: CachedRoutes, cacheHit: boolean): RoutingReport => ({
  cacheHit, cacheEntries: cache.size, routedIds: [...entry.paths.keys()],
  recoveredIds: [...entry.recoveredIds],
  retained: entry.retained.map(r => ({ ...r }))
});

/**
 * Traza las aristas y escribe `path`, `sourceX/Y` y `targetX/Y`. Las que no
 * encuentren recorrido conservan su geometría previa y se declaran en el
 * informe. Las aristas internas y los radios se excluyen deliberadamente.
 */
export function routeOrthogonal(nodes: ProjectedNode[], edges: ProjectedEdge[], kernel: KernelGeometry): RoutingReport {
  const cacheKey = JSON.stringify([
    nodes.map((n) => [n.id, n.x, n.y, n.width, n.height, n.group]),
    edges.map((e) => [e.id, e.sourceId, e.targetId, e.kind, !!e.internal, !!e.spoke]),
    [...kernel.pins].map(([id, pins]) => [id, pins.map((p) => [p.key, r1(p.x), r1(p.y)])])
  ]);
  const cached = cache.get(cacheKey);
  if (cached) {
    for (const e of edges) {
      const r = cached.paths.get(e.id);
      if (!r) continue;
      e.path = r.path;
      e.sourceX = r.start.x; e.sourceY = r.start.y;
      e.targetX = r.end.x; e.targetY = r.end.y;
    }
    return report(cached, true);
  }

  const byId = new Map(nodes.map((n) => [n.id, n]));
  // Los patrones viven dentro del triángulo: el obstáculo es el triángulo entero.
  const solid = nodes.filter((n) => n.group !== 'kernel' && n.group !== 'kernel-core');
  // El tallo de un kernel externo sube recto desde su vértice hasta la figura en que corre. No pasa por A*, y su
  // obstáculo se prolonga hasta esa figura para que ninguna otra pista se cuele entre ambas ni atraque en ese lado.
  // También el I/O sube recto hasta el kernel externo del que es entrada y salida.
  const stems = edges.filter((e) => {
    const g = byId.get(e.sourceId)?.group;
    return (g === 'ext-kernel' && byId.has(e.targetId)) || (g === 'io' && e.kind === 'interfaces' && byId.get(e.targetId)?.group === 'ext-kernel');
  });
  const stemTop = new Map(stems.map((e) => { const h = byId.get(e.targetId)!; return [e.sourceId, h.y + h.height] as const; }));
  const inflated: Box[] = solid.map((n) => ({ id: n.id, x1: n.x - MARGIN, y1: (stemTop.get(n.id) ?? n.y - MARGIN), x2: n.x + n.width + MARGIN, y2: n.y + n.height + MARGIN }));
  const raw: Box[] = solid.map((n) => ({ id: n.id, x1: n.x, y1: n.y, x2: n.x + n.width, y2: n.y + n.height }));

  // Las aristas internas del kernel (entre dos patrones) se dibujan por dentro.
  const retained: RoutingReport['retained'] = [];
  const requests = edges
    .map((e) => {
      if (e.internal || e.spoke || stems.includes(e)) return null;
      const s = byId.get(e.sourceId), t = byId.get(e.targetId);
      if (!s || !t) { retained.push({ edgeId: e.id, reason: 'missing-node' }); return null; }
      const from = portsFor(s, t, kernel), to = portsFor(t, s, kernel);
      if (!from.length || !to.length) { retained.push({ edgeId: e.id, reason: 'no-ports' }); return null; }
      return { edge: e, from, to };
    })
    .filter((r): r is NonNullable<typeof r> => !!r);

  // Rejilla: bordes inflados, puertos, caja del kernel y puntos medios de los canales
  const xsSet = new Set<number>(), ysSet = new Set<number>();
  const addX = (x: number) => xsSet.add(r1(x)), addY = (y: number) => ysSet.add(r1(y));
  for (const b of inflated) { addX(b.x1); addX(b.x2); addY(b.y1); addY(b.y2); }
  for (const r of requests) for (const p of [...r.from, ...r.to]) { addX(p.s.x); addY(p.s.y); }
  const hb = hullBox();
  const kb = { x1: hb.minX - MARGIN, x2: hb.maxX + MARGIN, y1: hb.minY - MARGIN, y2: hb.maxY + MARGIN };
  addX(kb.x1); addX(kb.x2); addY(kb.y1); addY(kb.y2);
  const minX = Math.min(...inflated.map((b) => b.x1), kb.x1) - 30;
  const maxX = Math.max(...inflated.map((b) => b.x2), kb.x2) + 30;
  const minY = Math.min(...inflated.map((b) => b.y1), kb.y1) - 30;
  const maxY = Math.max(...inflated.map((b) => b.y2), kb.y2) + 30;
  addX(minX); addX(maxX); addY(minY); addY(maxY);
  const withMids = (set: Set<number>) => {
    const sorted = [...set].sort((a, b) => a - b);
    const out = [...sorted];
    for (let i = 0; i + 1 < sorted.length; i++) if (sorted[i + 1] - sorted[i] > 22) out.push(r1((sorted[i] + sorted[i + 1]) / 2));
    return [...new Set(out)].sort((a, b) => a - b);
  };
  const grid = new Grid(withMids(xsSet), withMids(ysSet), inflated);
  // RC-F3: las cajas con 12 px de holgura pueden cerrar los canales entre
  // subnodos separados por 20 px. Una segunda búsqueda mantiene puertos y
  // obstáculos sólidos, con 6 px de holgura. Se construye solo si hace falta.
  let recoveryGrid: Grid | undefined;
  const recover = (from: Port[], to: Port[]) => {
    if (!recoveryGrid) {
      const boxes = inflated.map(b => ({ ...b, x1: b.x1 + 6, y1: b.y1 + 6, x2: b.x2 - 6, y2: b.y2 - 6 }));
      const xs = new Set(xsSet), ys = new Set(ysSet);
      for (const b of boxes) { xs.add(r1(b.x1)); xs.add(r1(b.x2)); ys.add(r1(b.y1)); ys.add(r1(b.y2)); }
      recoveryGrid = new Grid(withMids(xs), withMids(ys), boxes);
    }
    return search(recoveryGrid, from, to);
  };

  // Orden: la espina y la trama primero; los hilos de los planos al final
  const order = [...requests].sort((a, b) =>
    routingKindPriority(a.edge.kind) - routingKindPriority(b.edge.kind) || a.edge.id.localeCompare(b.edge.id));

  const routed: { edge: ProjectedEdge; route: Route }[] = [];
  const recoveredIds: string[] = [];
  for (const req of order) {
    let route = search(grid, req.from, req.to);
    if (!route) {
      route = recover(req.from, req.to);
      if (route) recoveredIds.push(req.edge.id);
    }
    if (route) routed.push({ edge: req.edge, route });
    else retained.push({ edgeId: req.edge.id, reason: 'no-path' });
  }

  // Reparto de puertos por lado (orden según el otro extremo).
  const ends: EndRef[] = [];
  for (const { edge, route } of routed) {
    for (const atStart of [true, false]) {
      const port = atStart ? route.from : route.to;
      const node = byId.get(atStart ? edge.sourceId : edge.targetId)!;
      const otherNode = byId.get(atStart ? edge.targetId : edge.sourceId)!;
      const other = center(otherNode);
      const pts = atStart ? route.points : [...route.points].reverse();
      const far = pts[Math.min(3, pts.length - 1)];
      const axis = lateralAxisOfSide(port.side);
      const key = axis === 'x' ? far.x * 0.7 + other.x * 0.3 : far.y * 0.7 + other.y * 0.3;
      ends.push({ route, atStart, port, node, key, layer: edge.kind === 'imbues' ? 'imbues' : 'circuit' });
    }
  }
  // Un tramo desplazado no puede entrar en una figura ajena ni en el triángulo.
  const circles = new Map(solid.filter(isCircle).map((n) => [n.id, { c: center(n), r: n.width / 2 + 1 }]));
  const blocked: Blocked = (a, b, ignore) => {
    for (let t = 0; t <= 16; t++) {
      const x = a.x + ((b.x - a.x) * t) / 16, y = a.y + ((b.y - a.y) * t) / 16;
      if (hullDistance(x, y) < 1) return true;
      for (const box of raw) {
        if (ignore.has(box.id)) continue;
        const circle = circles.get(box.id);
        if (circle ? Math.hypot(x - circle.c.x, y - circle.c.y) < circle.r : x > box.x1 - 1 && x < box.x2 + 1 && y > box.y1 - 1 && y < box.y2 + 1) return true;
      }
    }
    return false;
  };
  distributePorts(ends, blocked);
  for (const { route } of routed) route.points = orthogonalize(route);
  // El circuito visible y las afinidades (invisibles en reposo) se separan cada uno en sus carriles: la capa oculta
  // no mueve las pistas que se ven.
  separateTracks(routed.filter((r) => r.edge.kind !== 'imbues').map((r) => r.route), raw);
  separateTracks(routed.filter((r) => r.edge.kind === 'imbues').map((r) => r.route), raw);

  const out = new Map<string, { path: string; start: Pt; end: Pt }>();
  const emit = (edge: ProjectedEdge, points: Pt[]) => {
    const pts = simplify(points);
    const start = { x: r1(pts[0].x), y: r1(pts[0].y) };
    const end = { x: r1(pts[pts.length - 1].x), y: r1(pts[pts.length - 1].y) };
    const path = roundedPath(pts);
    out.set(edge.id, { path, start, end });
    edge.path = path;
    edge.sourceX = start.x; edge.sourceY = start.y;
    edge.targetX = end.x; edge.targetY = end.y;
  };

  for (const { edge, route } of routed) emit(edge, route.points);
  for (const e of stems) {
    const s = byId.get(e.sourceId)!, t = byId.get(e.targetId)!;
    const x = s.x + s.width / 2;
    emit(e, [{ x, y: s.y - GAP }, { x, y: t.y + t.height + GAP }]);
  }
  const entry = { paths: out, retained, recoveredIds };
  cache.set(cacheKey, entry);
  return report(entry, false);
}
