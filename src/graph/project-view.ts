/* Medallo City — Motor de Proyección y Layouts del Grafo Layouts matemáticos estrictamente deterministas (sin
 * simulación física). */

import { versionNodes, versionRelations } from './version-view';
import { versionId } from '../domain/console-address.mjs';
import type { NodeRecord, RelationRecord, WorldId } from '../domain/types';
import type {
  ProjectedNode,
  ProjectedEdge,
  GraphBoundingBox,
  GraphProjectionResult,
  ProjectionOptions
} from './layouts/types';
import { defaultRepository } from './repository';
import { resolveNavigation } from './resolve-navigation';
import { routeOrthogonal, EXT_KERNEL } from './orthogonal-router';
import {
  KERNEL_TRI, RING_ORDER, LAYER_SHAPE, ringPositions, hullBox, hullDistance, assignPins, mouthPins, memberHeight, memberRim,
  type KernelPin, type RingLayer
} from './kernel-geometry';

export { EXT_KERNEL, KERNEL_TRI };

const NODE_WIDTH_WORLD = 140;
const NODE_HEIGHT_WORLD = 60;
const NODE_WIDTH_SUBNODE = 120;
const NODE_HEIGHT_SUBNODE = 48;
const NODE_WIDTH_KERNEL = 110;
const NODE_HEIGHT_KERNEL = 44;
const NODE_WIDTH_TERRITORY = 140;
const NODE_HEIGHT_TERRITORY = 54; // Dos líneas de título a 14 u
const NODE_WIDTH_ELEMENT = 108;
const NODE_HEIGHT_ELEMENT = 42;
const NODE_WIDTH_GLITCH = 222;
const NODE_HEIGHT_GLITCH = 72;
/* Con el circuito entero en un visor de escritorio, una unidad mide unos 0,41 px y la letra, 11 px. Cada caja
 * lleva el ancho que pide su nombre a ese tamaño, en uno o dos renglones, y cada familia ocupa un lugar propio
 * con sitio para su título. Los lugares relativos no cambian: el Pachaboard al centro, las versiones encima, las
 * dependencias debajo, los usuarios a la izquierda y el chasis a la derecha. */
const FULL = {
  /** Techo del dibujo: la corona de Medallo City y los títulos de las columnas. */
  top: -216,
  /** Alto que se reserva encima de cada familia para su título. */
  title: 44,
  version: 150,
  usersX: -532, usersW: 336, usersH: 62, usersPitch: 74,
  apiX: 1012, apiW: 244, apiH: 60, apiPitch: 102,
  chassisX: 1296, chassisW: 212, chassisGap: 14, chassisH: 76, chassisPitch: 88,
  modelW: 216, modelH: 52, modelPitch: 240,
  modW: 216, modH: 72
} as const;

/* El método Oída ch’ixi sale de la vista principal (sigue en el corpus y en las fichas). Sus relaciones tampoco
 * se reagregan a los mundos. */

/* El kernel es un triángulo con tres aros y la RAM en el medio (src/graph/kernel-geometry.ts). Cada patrón se
 * coloca en su aro, en el orden de la semilla; la RAM ocupa el centro y el nodo `kernel` es el triángulo entero. */
function placeKernel(nodes: ProjectedNode[]): void {
  const members = nodes.filter((n) => n.group === 'kernel');
  for (const layer of RING_ORDER) {
    const list = members.filter((n) => n.node.kernelLayer === layer);
    ringPositions(layer as RingLayer, list.length).forEach((c, i) => {
      const n = list[i];
      n.width = KERNEL_TRI.memberSize[layer]; n.height = memberHeight(layer);
      n.x = c.x - n.width / 2; n.y = c.y - n.height / 2;
    });
  }
  for (const n of members.filter((m) => m.node.kernelLayer === 'ram')) {
    n.width = KERNEL_TRI.ramR * 2; n.height = KERNEL_TRI.ramR * 2;
    n.x = KERNEL_TRI.cx - KERNEL_TRI.ramR; n.y = KERNEL_TRI.cy - KERNEL_TRI.ramR;
  }
}

/** Rayo recto de la PSU a un elemento, de borde a borde (cajas redondeadas). */
function spokePath(source: ProjectedNode, target: ProjectedNode) {
  const sc = nodeCenter(source), tc = nodeCenter(target);
  const edgePoint = (n: ProjectedNode, from: { x: number; y: number }, to: { x: number; y: number }, gap: number) => {
    const dx = to.x - from.x, dy = to.y - from.y;
    const t = Math.min((n.width / 2) / Math.abs(dx || 1e-9), (n.height / 2) / Math.abs(dy || 1e-9));
    const l = Math.hypot(dx, dy) || 1;
    return { x: round1(from.x + dx * t + (dx / l) * gap), y: round1(from.y + dy * t + (dy / l) * gap) };
  };
  const a = edgePoint(source, sc, tc, 1), b = edgePoint(target, tc, sc, EDGE_GAP);
  return { sourceX: a.x, sourceY: a.y, targetX: b.x, targetY: b.y, path: `M ${a.x} ${a.y} L ${b.x} ${b.y}` };
}

/** Arista interna: de pieza a pieza, curvada a través de la RAM (el taypi). */
function internalPath(source: ProjectedNode, target: ProjectedNode) {
  const c = { x: KERNEL_TRI.cx, y: KERNEL_TRI.cy };
  const rim = (n: ProjectedNode) => {
    const nc = nodeCenter(n);
    const dx = c.x - nc.x, dy = c.y - nc.y, l = Math.hypot(dx, dy) || 1;
    const r = memberRim(LAYER_SHAPE[n.node.kernelLayer ?? 'program'], n.width, Math.atan2(dy, dx)) + EDGE_GAP;
    return { x: round1(nc.x + (dx / l) * r), y: round1(nc.y + (dy / l) * r) };
  };
  const s = rim(source), t = rim(target);
  return { sourceX: s.x, sourceY: s.y, targetX: t.x, targetY: t.y, path: `M ${s.x} ${s.y} Q ${c.x} ${c.y}, ${t.x} ${t.y}` };
}

/* Pentágono de los cinco elementos (centro y radio), arriba a la izquierda. */
export const PENTAGON = { cx: 24, cy: -43, r: 108 } as const;

/* Techo del índice de entradas, bajo los mods de comunidades y el metro. */
const INDEX_TOP = PENTAGON.cy - FULL.chassisH / 2 + 4 * FULL.chassisPitch + 2 * FULL.title + 196;

/* Separación entre un kernel externo y su I/O en espejo. */
export const IO_GAP = 20;

/** Separación horizontal entre un glitch y el lado del triángulo al que se adhiere. */
export const GLITCH_GAP = 44;

/** Abscisa del lado izquierdo del triángulo a la altura y (borde real, por bisección). */
export function hullLeftAt(y: number): number {
  let inside: number = KERNEL_TRI.cx, outside = hullBox().minX - 40;
  if (hullDistance(inside, y) >= 0) return inside;
  for (let k = 0; k < 40; k++) {
    const m = (inside + outside) / 2;
    if (hullDistance(m, y) < 0) inside = m; else outside = m;
  }
  return inside;
}

/* Margen del encuadre centrado en el kernel. */
const FRAME_PADDING = 24;

/** Holgura entre la punta de la arista y el borde de la figura destino. */
const EDGE_GAP = 2.5;
/** Separación lateral entre aristas paralelas del mismo par de nodos. */
const PARALLEL_SPACING = 9;

export function projectGraph(
  options: ProjectionOptions = {},
  repository = defaultRepository
): GraphProjectionResult {
  const mode = options.mode || 'full-system';
  options = { ...options, focusWorldId: versionId(options.focusWorldId), selectedNodeId: versionId(options.selectedNodeId) };
  const visible = versionNodes(repository.getAllNodes());
  const nodes = new Map(visible.map(n => [n.id, n]));

  const result = mode === 'world-focus' ? projectWorldFocus(options, repository)
    : mode === 'transversal-kernel' ? projectTransversalKernel(options, repository)
    : mode === 'material-territory' ? projectMaterialTerritory(options, repository)
    : projectFullSystem(options, repository);
  // Los patrones ocupan sus aros en toda proyección (el visor los dibuja ahí).
  placeKernel(result.nodes);
  // El kernel como programa completo (nodo contenedor `kernel`): el triángulo entero. Kay Pacha lo sitúa entero, no
  // a un patrón.
  const kernelContainer = repository.getNode('kernel');
  if (kernelContainer && result.nodes.some(n => n.group === 'kernel')) {
    const hb = hullBox();
    result.nodes.push({
      id: 'kernel',
      node: kernelContainer,
      x: hb.minX,
      y: hb.minY,
      width: hb.maxX - hb.minX,
      height: hb.maxY - hb.minY,
      state: options.selectedNodeId === 'kernel' ? 'selected' : 'active',
      group: 'kernel-core'
    });
  }
  // El encuadre y las coordenadas de entrada son estables. El desglose tiene piezas reales en una banda propia; un
  // filtro no recalcula el layout.
  result.nodes = result.nodes.filter(n => nodes.has(n.id)).map(n => ({ ...n, node: nodes.get(n.id)! }));
  const baseNodes=[...result.nodes];
  const baseIds=new Set(baseNodes.map(n=>n.id));
  const missing=visible.filter(n=>!baseIds.has(n.id));
  const ownerOf=(n:NodeRecord)=>n.worldIds.find(id=>baseIds.has(id))??(n.parentId&&baseIds.has(n.parentId)?n.parentId:'kernel');
  const owners=[...new Set(missing.map(ownerOf))].sort();
  result.bundles=owners.map(ownerId=>{const memberIds=missing.filter(n=>ownerOf(n)===ownerId).map(n=>n.id);return {ownerId,memberIds,relationIds:repository.getAllRelations().filter(r=>memberIds.includes(r.sourceId)||memberIds.includes(r.targetId)).map(r=>r.id)};});
  // El desglose en clusters, en una columna vertical, uno por dueño. Las piezas de un cluster se despliegan a su
  // derecha, a su altura; se abre uno a la vez. El esquema deja de bajar por cuatro columnas de piezas.
  const clusterOf=new Map<string,string>();
  if(options.includeSubnodes&&mode==='full-system'){
    // Los clusters son un índice bajo el chasis, en la esquina que el circuito deja libre.
    const COLS=3,GX=232,GY=128,right=Math.max(...baseNodes.map(n=>n.x+n.width))+120;
    result.clusters=result.bundles.map((b,i)=>({ownerId:b.ownerId,memberIds:b.memberIds,x:FULL.chassisX,y:INDEX_TOP+i*74,width:2*FULL.chassisW+FULL.chassisGap,height:62}));
    result.bundles.forEach((bundle,k)=>{
      const members=bundle.memberIds.map(id=>nodes.get(id)!).sort((a,b)=>a.id.localeCompare(b.id));
      members.forEach((node,i)=>{clusterOf.set(node.id,bundle.ownerId);result.nodes.push({id:node.id,node,x:right+(i%COLS)*GX,y:-20+k*GY+Math.floor(i/COLS)*88,width:212,height:72,state:'active',group:'subnode'});});
    });
    result.collapsedNodeIds=missing.map(n=>n.id);
  }
  const positions = new Map(result.nodes.map(n => [n.id, n]));
  // las piezas de otro cluster ocupan el mismo lugar, pero nunca se ven a la vez: no son obstáculo
  const around=(s:string,t:string)=>clusterOf.size?[...positions.values()].filter(n=>{const c=clusterOf.get(n.id);return !c||c===clusterOf.get(s)||c===clusterOf.get(t);}):positions.values();
  // Un registro, una arista, dos extremos reales. Las piezas plegadas se
  // enumeran en un puerto; nunca se sustituye su extremo por otro nodo.
  const edges = new Map<string, ProjectedEdge>();
  for (const rel of versionRelations(repository.getAllRelations())) {
    const source=positions.get(rel.sourceId),target=positions.get(rel.targetId);
    if(!source||!target)continue;
    edges.set(rel.id,createProjectedEdge(rel,source,target,undefined,obstaclesFor(source.id,target.id,around(source.id,target.id))));
  }
  // Containment is an editorial structure, never documentary lineage.
  for (const edge of result.edges.filter(e => e.id.startsWith('struct-'))) {
    edge.structural = true;
    edge.relationIds = [];
    edge.relation = null;
    edge.kind = 'containment';
    edges.set(`struct|${edge.id}`, edge);
  }
  result.edges = [...edges.values()];
  // Entre dos patrones del kernel, la arista va por dentro, a través de la RAM.
  for (const edge of result.edges) {
    const s = positions.get(edge.sourceId), t = positions.get(edge.targetId);
    if (s?.group === 'kernel' && t?.group === 'kernel') {
      edge.internal = true;
      Object.assign(edge, internalPath(s, t));
    }
  }
  // La PSU abastece a cada elemento por un rayo recto, dentro del pentágono.
  for (const edge of result.edges) {
    const s = positions.get(edge.sourceId), t = positions.get(edge.targetId);
    if (s?.node.kind === 'hardware' && s.id === 'psu' && t?.group === 'element') {
      edge.spoke = true;
      Object.assign(edge, spokePath(s, t));
    }
  }
  // Pines del borde: uno por patrón con aristas hacia afuera; la RAM y el
  // kernel entero salen por las tres bocas.
  const external = new Set<string>();
  for (const e of result.edges) if (!e.internal && !e.structural && !e.spoke) { external.add(e.sourceId); external.add(e.targetId); }
  const members = result.nodes.filter(n => n.group === 'kernel');
  const pins = assignPins(
    members.filter(n => n.node.kernelLayer && n.node.kernelLayer !== 'ram').map(n => ({ id: n.id, layer: n.node.kernelLayer!, ...nodeCenter(n) })),
    external
  );
  const mouths = mouthPins();
  const pinMap = new Map<string, KernelPin[]>([...pins].map(([id, pin]) => [id, [pin]] as const));
  for (const n of result.nodes) {
    if (n.group === 'kernel-core' || (n.group === 'kernel' && n.node.kernelLayer === 'ram')) pinMap.set(n.id, mouths);
  }
  result.kernelPins = [...pins.values(), ...mouths];
  if (mode === 'full-system') {
    // Pistas ortogonales que rodean las figuras, con puertos repartidos por lado.
    const routing = routeOrthogonal(result.nodes, result.edges, { pins: pinMap });
    if (!routing.cacheHit && routing.retained.length) {
      console.warn('[Medallo City/router] Geometría previa conservada:',
        routing.retained.map(r => `${r.edgeId} (${r.reason})`).join(', '));
    }
  } else {
    separateParallelEdges(result.edges.filter(e => !e.internal && !e.spoke), positions);
  }
  // Additional pieces retain coordinates and are included in the full frame.
  result.boundingBox = mode === 'full-system'
    ? kernelCentricBox(result.nodes, FRAME_PADDING)
    : computeBoundingBox(result.nodes, 80);
  if(mode==='full-system')result.readableViewBox=kernelCentricBox(baseNodes,FRAME_PADDING).viewBox;
  return result;
}

/* Encuadre simétrico alrededor del centro del kernel: la pantalla queda centrada en el triángulo sin mover ningún
 * nodo. */
export function kernelFrameCenter() {
  const hb = hullBox();
  return { x: (hb.minX + hb.maxX) / 2, y: (hb.minY + hb.maxY) / 2 };
}

function kernelCentricBox(nodes: ProjectedNode[], padding: number): GraphBoundingBox {
  const box = computeBoundingBox(nodes, 0);
  const k = kernelFrameCenter();
  // Simétrico en horizontal alrededor del triángulo; en vertical, lo justo para el contenido (el I/O bajo los
  // kernels externos haría el encuadre enorme).
  const halfW = Math.max(k.x - box.minX, box.maxX - k.x) + padding;
  const minX = k.x - halfW, minY = box.minY - padding;
  const width = Math.ceil(halfW * 2), height = Math.ceil(box.maxY - box.minY + padding * 2);
  return {
    minX, minY, maxX: minX + width, maxY: minY + height, width, height,
    viewBox: `${Math.floor(minX)} ${Math.floor(minY)} ${width} ${height}`
  };
}

/**
 * Aristas del mismo par de nodos (p. ej. b05–b06: secuencia, linaje y
 * reactivación) se dibujaban superpuestas. Se reparten a ambos lados de la
 * cuerda con una separación fija, de forma determinista.
 */
function separateParallelEdges(edges: ProjectedEdge[], positions: Map<string, ProjectedNode>): void {
  const groups = new Map<string, ProjectedEdge[]>();
  for (const edge of edges) {
    const key = [edge.sourceId, edge.targetId].sort().join('|');
    const list = groups.get(key) ?? [];
    list.push(edge);
    groups.set(key, list);
  }
  for (const list of groups.values()) {
    if (list.length < 2) continue;
    list.forEach((edge, index) => {
      const source = positions.get(edge.sourceId);
      const target = positions.get(edge.targetId);
      if (!source || !target) return;
      // Orientación canónica del par, para que A→B y B→A se repartan igual.
      const flip = edge.sourceId > edge.targetId ? -1 : 1;
      const offset = (index - (list.length - 1) / 2) * PARALLEL_SPACING * flip;
      Object.assign(edge, edgeGeometry(source, target, offset, obstaclesFor(source.id, target.id, positions.values())));
    });
  }
}

/**
 * 1. Proyección 'full-system': Tronco principal, B05 quebrado, Forks foráneos, Kernel y Territorio
 */
function projectFullSystem(
  options: ProjectionOptions,
  repo = defaultRepository
): GraphProjectionResult {
  const projectedNodes: ProjectedNode[] = [];
  const selectedId = options.selectedNodeId;

  const push = (node: NodeRecord, x: number, y: number, width: number, height: number, group: ProjectedNode['group']) =>
    projectedNodes.push({ id: node.id, node, x, y, width, height, state: selectedId === node.id ? 'selected' : 'active', group });

  // 1. Columna vertebral: Sitio de Aná (init), las cuatro versiones en círculo, el crash (b05) y Medallo City v3.0
  // (b07) encima. El Sitio de Aná se corre a la izquierda para dejar el flanco del kernel a los glitches. Todo se
  // ordena alrededor del borde real del triángulo (hb).
  const hb = hullBox();
  const versionDiameter = FULL.version;
  // Los frameworks ocupan una banda propia sobre las versiones, cada uno sobre la suya.
  const versionY = Math.round(hb.minY - 22 - versionDiameter);
  const column = (i: number) => KERNEL_TRI.cx + (i - 1.5) * 204;
  const worldCoordinates: Record<string, { x: number; y: number; width: number; height: number }> = {
    'init-ana-metellinum': { x: 62, y: Math.round(hb.minY + 20), width: 168, height: 72 },
    ...Object.fromEntries(['b01', 'b02', 'b03', 'b04'].map((id, i) => [id, { x: column(i) - versionDiameter / 2, y: versionY, width: versionDiameter, height: versionDiameter }])),
    b05: { x: 372, y: FULL.top + 76, width: 190, height: 66 },
    b07: { x: KERNEL_TRI.cx - versionDiameter / 2, y: FULL.top, width: versionDiameter, height: versionDiameter }
  };
  for (const [id, pos] of Object.entries(worldCoordinates)) {
    const node = repo.getNode(id);
    if (node) push(node, pos.x, pos.y, pos.width, pos.height, node.kind === 'origin' ? 'origin' : 'world');
  }
  const over = (i: number, height: number) => ({ x: column(i) - 97, y: versionY - 22 - height, width: 194, height });
  const frameworkCoordinates: Record<string, { x: number; y: number; width: number; height: number }> = {
    'framework-b01': over(0, 74),
    'framework-b02': over(1, 134),
    'framework-b03': over(2, 74),
    'framework-b04': over(3, 74),
    'framework-b05': { x: 207, y: FULL.top + 76, width: 150, height: 66 },
    'framework-b06': { x: 740, y: FULL.top, width: 262, height: 74 },
    'framework-b07': { x: 740, y: FULL.top + 86, width: 262, height: 104 }
  };
  for (const [id, pos] of Object.entries(frameworkCoordinates)) {
    const node = repo.getNode(id);
    if (node) push(node, pos.x, pos.y, pos.width, pos.height, 'framework');
  }

  // 1c. Cosmograma como runtime a la izquierda (Hanan, Kay, Uku). La columna se estira con el kernel, y el
  // Meridiano psicotrópico corre bajo Kay Pacha, conectado a él.
  ['cosmograma-hanan', 'cosmograma-kay', 'cosmograma-uku'].forEach((id, i) => {
    const node = repo.getNode(id);
    if (node) push(node, -156, Math.round(hb.minY + 20) + i * 110, 184, 70, 'runtime');
  });
  for (const rt of repo.getRuntimeNodes()) push(rt, -156, Math.round(hb.minY + 20) + 3 * 110, 184, 72, 'runtime');

  // 1b. En su centro, la PSU; debajo, la GPU.
  const pent = PENTAGON;
  repo.getElementNodes().forEach((el, idx) => {
    const a = ((-90 + idx * 72) * Math.PI) / 180;
    const cx = pent.cx + pent.r * Math.cos(a), cy = pent.cy + pent.r * Math.sin(a);
    push(el, Math.round(cx - NODE_WIDTH_ELEMENT / 2), Math.round(cy - NODE_HEIGHT_ELEMENT / 2), NODE_WIDTH_ELEMENT, NODE_HEIGHT_ELEMENT, 'element');
  });
  // Sobre la GPU, la GUI (el Visaje): lo que se ve de la máquina.
  const guiY = Math.round(pent.cy + pent.r + 38);
  for (const gui of repo.getGuiNodes()) push(gui, pent.cx - 75, guiY, 150, 50, 'gui');
  for (const hw of repo.getHardwareNodes()) {
    if (hw.id === 'psu') push(hw, pent.cx - 42, pent.cy - 22, 84, 44, 'psu');
    else push(hw, pent.cx - 106, guiY + 50 + 30, 212, 72, 'gpu');
  }

  // 1d. Mods: La Ciudad Podrida, junto a Metrallo y Mierdallo. Los que corren bajo un I/O (MedaYork, Medetroit,
  // Ciudad Primavera) se colocan con él, más abajo.
  const modUnderIo = (id: string) => repo.getRelationsForNode(id).some((r) => r.targetId === id && r.kind === 'opens-to' && repo.getNode(r.sourceId)?.kind === 'io');
  // Los mods de comunidades, bajo el chasis territorial y alineados con sus dos columnas; el Valle de Aburrá queda
  // encima.
  const chassisAt = (row: number, col: number) => ({ x: FULL.chassisX + col * (FULL.chassisW + FULL.chassisGap), y: pent.cy - FULL.chassisH / 2 + row * FULL.chassisPitch });
  const underChassis = chassisAt(4, 0).y + FULL.title;
  const communityCoordinates: Record<string, { x: number; y: number }> = {
    'mod-chibcariwak': { x: chassisAt(0, 0).x, y: underChassis },
    'mod-san-andres-girardota': { x: chassisAt(0, 1).x, y: underChassis },
    'mod-karmata-rua': { x: chassisAt(0, 0).x, y: underChassis + 86 }
  };
  for (const mod of repo.getModNodes().filter((m) => !modUnderIo(m.id))) {
    const community = communityCoordinates[mod.id];
    if (community) { push(mod, community.x, community.y, FULL.chassisW, FULL.modH, 'mod'); continue; }
    push(mod, FULL.apiX + FULL.apiW - 196, versionY + 42, 196, FULL.modH, 'mod');
  }

  // 2. Centro: el kernel triangular. placeKernel() coloca cada patrón en su aro.
  for (const k of repo.getKernelPatterns()) push(k, KERNEL_TRI.cx, KERNEL_TRI.cy, KERNEL_TRI.memberD, KERNEL_TRI.memberD, 'kernel');

  // 2b. Glitches: en escalera a lo largo del lado izquierdo del triángulo, entre el Programa Medellín y la CPU, de
  // donde se fugan. Cada uno queda a la misma distancia horizontal del lado.
  repo.getGlitchNodes().forEach((g, idx) => {
    const cy = Math.round(hb.minY + 110 + idx * 96);
    const x2 = hullLeftAt(cy + NODE_HEIGHT_GLITCH / 2) - GLITCH_GAP;
    push(g, Math.round(x2 - NODE_WIDTH_GLITCH), cy - NODE_HEIGHT_GLITCH / 2, NODE_WIDTH_GLITCH, NODE_HEIGHT_GLITCH, 'glitch');
  });

  // 3. APIs a la derecha del kernel y cinco dependencias en fila bajo él. Kernels externos bajo su figura. Todo se
  // abre para dejar sitio al triángulo.
  const apiAt = (i: number) => ({ x: FULL.apiX, y: Math.round(hb.minY + 32) + i * FULL.apiPitch });
  const dependencyAt = (i: number) => ({ x: KERNEL_TRI.cx + (i - 2) * FULL.modelPitch - FULL.modelW / 2, y: Math.round(hb.maxY + 44) });
  const forkCoordinates: Record<string, { x: number; y: number }> = {
    ...Object.fromEntries(['api-rizoma-punk', 'api-medellificacion', 'mod-made-in-medellin', 'ext-miami', 'api-ultrarresistencia'].map((id, i) => [id, apiAt(i)])),
    ...Object.fromEntries(['ext-metellinum', 'ext-new-york', 'ext-detroit', 'ext-miami-dependency', 'ext-silicon-valley'].map((id, i) => [id, dependencyAt(i)]))
  };
  for (const m of repo.getExternalModels()) {
    const pos = forkCoordinates[m.id] || { x: 650, y: 1000 }, external = m.kind !== 'api' && m.kind !== 'api-gateway';
    push(m, pos.x, pos.y, external ? FULL.modelW : FULL.apiW, external ? FULL.modelH : FULL.apiH, m.kind === 'api' ? 'api' : m.kind === 'api-gateway' ? 'gateway' : 'model');
  }

  // 3b. Kernels externos: cada triángulo, centrado bajo la figura en que corre.
  const placed = new Map(projectedNodes.map((n) => [n.id, n]));
  for (const k of repo.getExternalKernels()) {
    const rel = repo.getRelationsForNode(k.id).find((r) => r.sourceId === k.id && r.kind === 'manifests');
    const host = rel ? placed.get(rel.targetId) : undefined;
    if (!host) continue;
    push(k, host.x + host.width / 2 - EXT_KERNEL.width / 2, host.y + host.height + EXT_KERNEL.gap, EXT_KERNEL.width, EXT_KERNEL.tri + EXT_KERNEL.caption, 'ext-kernel');
  }

  // 3c. I/O: en espejo bajo el kernel de cada dependencia (vértice abajo).
  const placedKernels = new Map(projectedNodes.map((n) => [n.id, n]));
  for (const io of repo.getIoNodes()) {
    const rel = repo.getRelationsForNode(io.id).find((r) => r.sourceId === io.id && r.kind === 'interfaces');
    const host = rel ? placedKernels.get(rel.targetId) : undefined;
    if (!host) continue;
    push(io, host.x + host.width / 2 - EXT_KERNEL.width / 2, host.y + host.height + IO_GAP, EXT_KERNEL.width, EXT_KERNEL.tri + EXT_KERNEL.caption, 'io');
  }
  // 3d. Mods bajo su I/O: MedaYork bajo New York, Medetroit bajo Detroit, Ciudad Primavera bajo Silicon Valley.
  const placedIo = new Map(projectedNodes.map((n) => [n.id, n]));
  for (const mod of repo.getModNodes().filter((m) => modUnderIo(m.id))) {
    const rel = repo.getRelationsForNode(mod.id).find((r) => r.targetId === mod.id && r.kind === 'opens-to' && placedIo.get(r.sourceId)?.group === 'io');
    const io = rel ? placedIo.get(rel.sourceId)! : undefined;
    if (!io) continue;
    push(mod, io.x + io.width / 2 - FULL.modW / 2, io.y + io.height + 48, FULL.modW, FULL.modH, 'mod');
  }

  // 4. Chasis territorial: ocho piezas en cuatro estratos unidos por un bus.
  // La primera pareja se alinea con el centro de la PSU.
  const TERRITORY_SECTION = [
    'territorio-aire', 'territorio-filos-cerros', 'territorio-montanas', 'territorio-quebrada-santa-elena',
    'territorio-valle-aburra', 'territorio-calles-edificios', 'territorio-rio-medellin', 'territorio-cloacas-tuneles'
  ];
  const rank = (id: string) => { const i = TERRITORY_SECTION.indexOf(id); return i < 0 ? TERRITORY_SECTION.length : i; };
  repo.getTerritoryNodes().sort((a, b) => rank(a.id) - rank(b.id)).forEach((t, idx) => {
    const at = chassisAt(Math.floor(idx / 2), idx % 2);
    push(t, at.x, at.y, FULL.chassisW, FULL.chassisH, 'territory');
  });

  // Infraestructura independiente de las ocho piezas del chasis.
  const metro = repo.getNode('infra-metro-medellin');
  if (metro) push(metro, chassisAt(0, 1).x, underChassis + 86, FULL.chassisW, FULL.modH, 'subnode');

  // Los usuarios, en una columna a la izquierda; roles y etiquetas conservan grupos propios.
  let userY = FULL.top + FULL.title;
  for (const [group, ids] of [
    ['user', ['usuarios', 'perfilamiento', 'perfiles-usuario', 'permisos-usuario']],
    ['profile', ['perfil-berraco', 'perfil-el-putas', 'perfil-emprendedor', 'perfil-capo']],
    ['profile-tag', ['etiqueta-guiso', 'etiqueta-guasca', 'etiqueta-mane', 'etiqueta-nea', 'etiqueta-montanero']]
  ] as Array<[ProjectedNode['group'], string[]]>) {
    for (const id of ids) {
      const node = repo.getNode(id);
      if (!node) continue;
      push(node, FULL.usersX, userY, FULL.usersW, FULL.usersH, group);
      userY += FULL.usersPitch;
    }
    userY += 26;
  }

  // 5. Proyectar aristas visibles
  const edges: ProjectedEdge[] = [];
  const boundingBox = computeBoundingBox(projectedNodes, 80);
  const compactList = buildCompactList(repo);

  return {
    mode: "full-system",
    nodes: projectedNodes,
    edges,
    boundingBox,
    compactList
  };
}

/**
 * 2. Proyección 'world-focus': Mundo central expandido con sus subnodos
 */
function projectWorldFocus(
  options: ProjectionOptions,
  repo = defaultRepository
): GraphProjectionResult {
  const worldId = (options.focusWorldId as WorldId) || 'b01';
  const worldNode = repo.getNode(worldId);
  const subnodes = worldId === 'b07' ? versionNodes(repo.getAllNodes()).filter(n => n.parentId === worldId) : repo.getSubnodesForWorld(worldId);
  const selectedId = options.selectedNodeId;

  const projectedNodes: ProjectedNode[] = [];

  // Nodo mundo central resaltado
  if (worldNode) {
    projectedNodes.push({
      id: worldNode.id,
      node: worldNode,
      x: 100,
      y: 200,
      width: NODE_WIDTH_WORLD + 20,
      height: NODE_HEIGHT_WORLD + 10,
      state: selectedId === worldNode.id ? 'selected' : 'highlighted',
      group: 'world'
    });
  }

  // Vecinos en la secuencia editorial (atenuados)
  const worldOrder: WorldId[] = ['b01', 'b02', 'b03', 'b04', 'b05', 'b07'];
  const currentIdx = worldOrder.indexOf(worldId);
  if (currentIdx > 0) {
    const prevId = worldOrder[currentIdx - 1];
    const prevNode = repo.getNode(prevId);
    if (prevNode) {
      projectedNodes.push({
        id: prevId,
        node: prevNode,
        x: 100,
        y: 80,
        width: NODE_WIDTH_WORLD,
        height: NODE_HEIGHT_WORLD - 10,
        state: 'dimmed',
        group: 'world'
      });
    }
  }
  if (currentIdx >= 0 && currentIdx < worldOrder.length - 1) {
    const nextId = worldOrder[currentIdx + 1];
    const nextNode = repo.getNode(nextId);
    if (nextNode) {
      projectedNodes.push({
        id: nextId,
        node: nextNode,
        x: 100,
        y: 350,
        width: NODE_WIDTH_WORLD,
        height: NODE_HEIGHT_WORLD - 10,
        state: 'dimmed',
        group: 'world'
      });
    }
  }

  // Subnodos en abanico / grid a la derecha
  const cols = 3;
  const startX = 320;
  const startY = 80;
  const gapX = 160;
  const gapY = 80;

  subnodes.forEach((sub, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = startX + col * gapX;
    const y = startY + row * gapY;

    projectedNodes.push({
      id: sub.id,
      node: sub,
      x,
      y,
      width: NODE_WIDTH_SUBNODE,
      height: NODE_HEIGHT_SUBNODE,
      state: selectedId === sub.id ? 'selected' : 'active',
      group: 'subnode'
    });
  });

  const activeIds = new Set(projectedNodes.map((n) => n.id));
  const nodePosMap = new Map(projectedNodes.map((n) => [n.id, n]));
  const edges: ProjectedEdge[] = [];

  // 1. Aristas relacionales directas
  for (const rel of repo.getAllRelations()) {
    if (activeIds.has(rel.sourceId) && activeIds.has(rel.targetId)) {
      const source = nodePosMap.get(rel.sourceId)!;
      const target = nodePosMap.get(rel.targetId)!;
      edges.push(createProjectedEdge(rel, source, target));
    }
  }

  // 2. Aristas de contención estructural entre el mundo central y sus subnodos
  if (worldNode) {
    const worldProj = nodePosMap.get(worldNode.id);
    if (worldProj) {
      for (const sub of subnodes) {
        const subProj = nodePosMap.get(sub.id);
        if (subProj) {
          const structRelId = `struct-${worldNode.id}-${sub.id}`;
          if (!edges.some((e) => e.id === structRelId)) {
            const relRecord: RelationRecord = {
              id: structRelId,
              sourceId: worldNode.id,
              targetId: sub.id,
              kind: 'lineage',
              label: `Entidad constituyente de ${worldNode.title}`,
              status: 'project-decision',
              explanation: `Vínculo estructural jerárquico dentro de la cartografía de ${worldNode.title}.`,
              claimIds: [],
              sourceIds: []
            };
            edges.push(createProjectedEdge(relRecord, worldProj, subProj, 'normal'));
          }
        }
      }
    }
  }

  const boundingBox = computeBoundingBox(projectedNodes, 80);
  const compactList = buildCompactList(repo);

  return {
    mode: 'world-focus',
    nodes: projectedNodes,
    edges,
    boundingBox,
    compactList
  };
}

/**
 * 3. Proyección 'transversal-kernel': los patrones del kernel y sus manifestaciones en los mundos
 */
function projectTransversalKernel(
  options: ProjectionOptions,
  repo = defaultRepository
): GraphProjectionResult {
  const projectedNodes: ProjectedNode[] = [];
  const focusKernelId = options.focusKernelId;
  const selectedId = options.selectedNodeId;

  // Carril izquierdo: los patrones del kernel
  const kernels = repo.getKernelPatterns();
  kernels.forEach((k, idx) => {
    projectedNodes.push({
      id: k.id,
      node: k,
      x: 120,
      y: 80 + idx * 70,
      width: NODE_WIDTH_KERNEL + 20,
      height: NODE_HEIGHT_KERNEL,
      state:
        focusKernelId === k.id || selectedId === k.id
          ? 'highlighted'
          : focusKernelId
            ? 'dimmed'
            : 'active',
      group: 'kernel'
    });
  });

  // Carril derecho: los mundos
  const worlds = repo.getWorlds();
  worlds.forEach((w, idx) => {
    projectedNodes.push({
      id: w.id,
      node: w,
      x: 600,
      y: 90 + idx * 90,
      width: NODE_WIDTH_WORLD + 40,
      height: NODE_HEIGHT_WORLD,
      state: 'active',
      group: 'world'
    });
  });

  const edges: ProjectedEdge[] = [];

  const boundingBox = computeBoundingBox(projectedNodes, 80);
  const compactList = buildCompactList(repo);

  return {
    mode: 'transversal-kernel',
    nodes: projectedNodes,
    edges,
    boundingBox,
    compactList
  };
}

/**
 * 4. Proyección 'material-territory': Hidrografía, cerros e infraestructuras técnicas
 */
function projectMaterialTerritory(
  options: ProjectionOptions,
  repo = defaultRepository
): GraphProjectionResult {
  const projectedNodes: ProjectedNode[] = [];
  const selectedId = options.selectedNodeId;

  // Nodos territoriales: columna izquierda
  const territories = repo.getTerritoryNodes();
  territories.forEach((t, idx) => {
    projectedNodes.push({
      id: t.id,
      node: t,
      x: 160,
      y: 100 + idx * 95,
      width: NODE_WIDTH_TERRITORY + 20,
      height: NODE_HEIGHT_TERRITORY,
      state: selectedId === t.id ? 'selected' : 'active',
      group: 'territory'
    });
  });

  // Infraestructuras y nodos transformados: columna derecha
  const territoryIds = new Set(territories.map(t => t.id));
  const infraNodeIds = [...new Set(repo.getAllRelations().flatMap(r =>
    territoryIds.has(r.sourceId) && !territoryIds.has(r.targetId) ? [r.targetId]
    : territoryIds.has(r.targetId) && !territoryIds.has(r.sourceId) ? [r.sourceId] : []))];

  infraNodeIds.forEach((id, idx) => {
    const node = repo.getNode(id);
    if (!node) return;

    projectedNodes.push({
      id: node.id,
      node,
      x: 580,
      y: 100 + idx * 95,
      width: NODE_WIDTH_SUBNODE + 40,
      height: NODE_HEIGHT_SUBNODE,
      state: selectedId === node.id ? 'selected' : 'active',
      group: 'subnode'
    });
  });

  const activeIds = new Set(projectedNodes.map((n) => n.id));
  const nodePosMap = new Map(projectedNodes.map((n) => [n.id, n]));
  const edges: ProjectedEdge[] = [];

  for (const rel of repo.getAllRelations()) {
    if (activeIds.has(rel.sourceId) && activeIds.has(rel.targetId)) {
      const source = nodePosMap.get(rel.sourceId)!;
      const target = nodePosMap.get(rel.targetId)!;
      edges.push(createProjectedEdge(rel, source, target));
    }
  }

  const boundingBox = computeBoundingBox(projectedNodes, 80);
  const compactList = buildCompactList(repo);

  return {
    mode: 'material-territory',
    nodes: projectedNodes,
    edges,
    boundingBox,
    compactList
  };
}

interface EdgeAnchor {
  x: number;
  y: number;
  /** Normal exterior del borde en el punto de anclaje (vector unitario). */
  nx: number;
  ny: number;
}

const round1 = (v: number) => Math.round(v * 10) / 10;

function nodeCenter(node: ProjectedNode) {
  return { x: node.x + node.width / 2, y: node.y + node.height / 2 };
}

function isCircleNode(node: ProjectedNode): boolean {
  return node.group === 'kernel' || (node.group === 'world' && node.node.worldMode === 'version' && node.width === node.height);
}

/**
 * Punto de conexión sobre el borde real de la figura, orientado hacia `toward`.
 * Rectángulos: intersección del rayo centro→destino con el lado; círculos de
 * versión: punto del perímetro; puertos del kernel: borde exterior de la torta
 * en el ángulo medio del sector (la arista sale radial, no desde dentro).
 */
type AnchorMode = 'h' | 'v' | 'ray';

function anchorOn(
  node: ProjectedNode,
  toward: { x: number; y: number },
  mode: AnchorMode,
  shift: { x: number; y: number } = { x: 0, y: 0 }
): EdgeAnchor {
  const c = nodeCenter(node);

  const dx = toward.x - c.x;
  const dy = toward.y - c.y;
  const hw = node.width / 2, hh = node.height / 2;

  if (isCircleNode(node)) {
    const r = hw + EDGE_GAP;
    const a0 = mode === 'h' ? (dx >= 0 ? 0 : Math.PI)
      : mode === 'v' ? (dy >= 0 ? Math.PI / 2 : -Math.PI / 2)
      : Math.atan2(dy, dx);
    const a = Math.atan2(r * Math.sin(a0) + shift.y, r * Math.cos(a0) + shift.x);
    const nx = Math.cos(a), ny = Math.sin(a);
    return { x: c.x + r * nx, y: c.y + r * ny, nx, ny };
  }

  let side: 'h' | 'v' = mode === 'ray'
    ? (Math.abs(dx) * hh >= Math.abs(dy) * hw ? 'h' : 'v')
    : mode;
  if (side === 'h') {
    const nx = Math.sign(dx) || 1;
    const ray = mode === 'ray' && Math.abs(dx) > 1e-9 ? (dy * hw) / Math.abs(dx) : 0;
    const y = Math.max(node.y + 6, Math.min(node.y + node.height - 6, c.y + ray + shift.y));
    return { x: c.x + nx * (hw + EDGE_GAP), y, nx, ny: 0 };
  }
  const ny = Math.sign(dy) || 1;
  const ray = mode === 'ray' && Math.abs(dy) > 1e-9 ? (dx * hh) / Math.abs(dy) : 0;
  const x = Math.max(node.x + 6, Math.min(node.x + node.width - 6, c.x + ray + shift.x));
  return { x, y: c.y + ny * (hh + EDGE_GAP), nx: 0, ny };
}

type Cubic = [number, number, number, number, number, number, number, number];

function cubicFor(s: EdgeAnchor, t: EdgeAnchor, factor: number, bow: { x: number; y: number }): Cubic {
  const arm = (a: EdgeAnchor, b: EdgeAnchor) => {
    const along = Math.abs((b.x - a.x) * a.nx + (b.y - a.y) * a.ny);
    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    return Math.max(14, Math.min(220, Math.max(along, dist * 0.25) * factor));
  };
  const ks = arm(s, t), kt = arm(t, s);
  return [
    s.x, s.y,
    s.x + s.nx * ks + bow.x, s.y + s.ny * ks + bow.y,
    t.x + t.nx * kt + bow.x, t.y + t.ny * kt + bow.y,
    t.x, t.y
  ];
}

/** Obstáculos de una arista: figuras ajenas a sus extremos (y el triángulo del kernel). */
interface Obstacles {
  nodes: ProjectedNode[];
  kernelDisk: boolean;
}

function cubicPoint(c: Cubic, t: number): [number, number] {
  const u = 1 - t;
  const a = u * u * u, b = 3 * u * u * t, d = 3 * u * t * t, e = t * t * t;
  return [a * c[0] + b * c[2] + d * c[4] + e * c[6], a * c[1] + b * c[3] + d * c[5] + e * c[7]];
}

function hitsNode(x: number, y: number, n: ProjectedNode): boolean {
  if (isCircleNode(n)) return Math.hypot(x - n.x - n.width / 2, y - n.y - n.height / 2) < n.width / 2 + 1;
  return x > n.x - 1 && x < n.x + n.width + 1 && y > n.y - 1 && y < n.y + n.height + 1;
}

/** Penalización determinista: cruces con figuras ajenas y paso por la torta, más longitud. */
function scoreCubic(c: Cubic, obstacles: Obstacles): number {
  const hit = new Set<string>();
  let kernelSamples = 0, length = 0;
  let [px, py] = cubicPoint(c, 0);
  for (let i = 1; i <= 48; i++) {
    const [x, y] = cubicPoint(c, i / 48);
    length += Math.hypot(x - px, y - py);
    px = x; py = y;
    for (const n of obstacles.nodes) if (!hit.has(n.id) && hitsNode(x, y, n)) hit.add(n.id);
    if (obstacles.kernelDisk && hullDistance(x, y) < 0) kernelSamples++;
  }
  return hit.size * 1000 + kernelSamples * 40 + length;
}

const ANCHOR_MODES: AnchorMode[] = ['ray', 'h', 'v'];
const CURVE_FACTORS = [0.5, 0.3, 0.8];

/**
 * Curva cúbica determinista entre dos anclajes de borde, con tangentes
 * perpendiculares a cada lado. Entre las combinaciones de lados y curvaturas
 * se elige la que menos figuras ajenas atraviesa (desempate: la más corta).
 * `offset` separa aristas paralelas en una dirección fija, perpendicular a la cuerda.
 */
function edgeGeometry(source: ProjectedNode, target: ProjectedNode, offset = 0, obstacles?: Obstacles) {
  const sc = nodeCenter(source), tc = nodeCenter(target);
  const clen = Math.hypot(tc.x - sc.x, tc.y - sc.y) || 1;
  const perp = { x: (-(tc.y - sc.y) / clen) * offset, y: ((tc.x - sc.x) / clen) * offset };
  const bow = { x: perp.x * 1.2, y: perp.y * 1.2 };

  let best: Cubic | null = null;
  let bestScore = Infinity;
  const modes = obstacles ? ANCHOR_MODES : (['ray'] as AnchorMode[]);
  const factors = obstacles ? CURVE_FACTORS : [0.5];
  for (const sm of modes) {
    for (const tm of modes) {
      const s = anchorOn(source, tc, sm, perp);
      const t = anchorOn(target, sc, tm, perp);
      for (const f of factors) {
        const c = cubicFor(s, t, f, bow);
        const score = obstacles ? scoreCubic(c, obstacles) : 0;
        if (score < bestScore - 1e-6) { best = c; bestScore = score; }
      }
    }
  }
  const c = best!.map(round1) as Cubic;
  return {
    sourceX: c[0],
    sourceY: c[1],
    targetX: c[6],
    targetY: c[7],
    path: `M ${c[0]} ${c[1]} C ${c[2]} ${c[3]}, ${c[4]} ${c[5]}, ${c[6]} ${c[7]}`
  };
}

function obstaclesFor(sourceId: string, targetId: string, nodes: Iterable<ProjectedNode>): Obstacles {
  const list: ProjectedNode[] = [];
  let kernelEndpoint = false;
  for (const n of nodes) {
    const isKernel = n.group === 'kernel' || n.group === 'kernel-core';
    if (n.id === sourceId || n.id === targetId) { if (isKernel) kernelEndpoint = true; continue; }
    if (isKernel) continue;
    list.push(n);
  }
  return { nodes: list, kernelDisk: !kernelEndpoint };
}

/**
 * Genera la arista proyectada. La geometría ya no une centros: parte y llega al
 * borde de cada figura, de modo que las puntas de flecha quedan visibles.
 */
function createProjectedEdge(
  rel: RelationRecord,
  source: ProjectedNode,
  target: ProjectedNode,
  forcedState?: 'normal' | 'dimmed' | 'highlighted',
  obstacles?: Obstacles
): ProjectedEdge {
  return {
    id: rel.id,
    relationIds: [rel.id],
    structural: false,
    relation: rel,
    sourceId: rel.sourceId,
    targetId: rel.targetId,
    ...edgeGeometry(source, target, 0, obstacles),
    kind: rel.kind,
    state: forcedState || 'normal'
  };
}

/* Calcula el bounding box con margen, integrando la geometría del Kernel */
function computeBoundingBox(
  nodes: ProjectedNode[],
  padding = 60
): GraphBoundingBox {
  if (nodes.length === 0) {
    return {
      minX: 0,
      minY: 0,
      maxX: 800,
      maxY: 600,
      width: 800,
      height: 600,
      viewBox: '0 0 800 600'
    };
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const n of nodes) {
    if (n.x < minX) minX = n.x;
    if (n.y < minY) minY = n.y;
    if (n.x + n.width > maxX) maxX = n.x + n.width;
    if (n.y + n.height > maxY) maxY = n.y + n.height;
  }

  // Integrar la geometría del kernel triangular si hay nodos kernel
  const hasKernel = nodes.some((n) => n.group === 'kernel');
  if (hasKernel) {
    const hb = hullBox();
    const pieMinX = hb.minX - 12;
    const pieMaxX = hb.maxX + 12;
    const pieMinY = hb.minY - 12;
    const pieMaxY = hb.maxY + 12;
    if (pieMinX < minX) minX = pieMinX;
    if (pieMaxX > maxX) maxX = pieMaxX;
    if (pieMinY < minY) minY = pieMinY;
    if (pieMaxY > maxY) maxY = pieMaxY;
  }

  minX -= padding;
  minY -= padding;
  maxX += padding;
  maxY += padding;

  const width = Math.ceil(maxX - minX);
  const height = Math.ceil(maxY - minY);

  return {
    minX,
    minY,
    maxX,
    maxY,
    width,
    height,
    viewBox: `${Math.floor(minX)} ${Math.floor(minY)} ${width} ${height}`
  };
}

/* Construye la lista compacta estructurada para degradación en mobile/accesibilidad. Garantiza la inclusión de
 * todos los nodos del catálogo. */
export function buildCompactList(repo = defaultRepository) {
  const allNodes = versionNodes(repo.getAllNodes());
  const nodeMap = new Map(allNodes.map((n) => [n.id, n]));
  const worlds = allNodes.filter(n => n.kind === 'world');

  const groups: Array<{
    title: string;
    items: Array<{ id: string; title: string; kind: string; href: string }>;
  }> = [];

  // 1. Origen y Manifiesto
  const origins = allNodes.filter((n) => n.kind === 'origin' || n.id === 'origen');
  if (origins.length > 0) {
    groups.push({
      title: 'Origen y Manifiesto',
      items: origins.map((n) => ({
        id: n.id,
        title: n.title,
        kind: n.kind,
        href: resolveNavigation(n, nodeMap).href
      }))
    });
  }

  // 2. Mundos Principales
  groups.push({
    title: 'Mundos Principales (Columna Vertebral)',
    items: worlds.map((n) => ({
      id: n.id,
      title: n.title,
      kind: n.kind,
      href: resolveNavigation(n, nodeMap).href
    }))
  });

  // 3. Subnodos por Mundo
  for (const w of worlds) {
    const subs = allNodes.filter(node => node.parentId === w.id);
    if (subs.length > 0) {
      groups.push({
        title: `Subnodos de ${w.title} (${w.id.toUpperCase()})`,
        items: subs.map((n) => ({
          id: n.id,
          title: n.title,
          kind: n.kind,
          href: resolveNavigation(n, nodeMap).href
        }))
      });
    }
  }

  const users = allNodes.filter(n => ['user-layer', 'profiling', 'user-profile', 'profile-tag', 'permissions'].includes(n.kind));
  groups.push({ title: 'Usuarios y perfilamiento', items: users.map(n => ({ id: n.id, title: n.title, kind: n.kind, href: resolveNavigation(n, nodeMap).href })) });

  // 3a. Los cinco elementos
  const elements = allNodes.filter((n) => n.kind === 'element' || n.id === 'elementos');
  if (elements.length > 0) {
    groups.push({
      title: 'Los Cinco Elementos',
      items: elements.map((n) => ({
        id: n.id,
        title: n.title,
        kind: n.kind,
        href: resolveNavigation(n, nodeMap).href
      }))
    });
  }

  // 3a''. El cosmograma y sus tres planos, en una sola clase
  const planes = allNodes.filter((n) => n.kind === 'cosmogram-plane' || n.id === 'cosmograma');
  if (planes.length > 0) {
    groups.push({
      title: 'Cosmograma: Hanan, Kay y Uku Pacha',
      items: planes.map((n) => ({ id: n.id, title: n.title, kind: n.kind, href: resolveNavigation(n, nodeMap).href }))
    });
  }

  // 3a'. Runtimes conectados al cosmograma
  const runtimes = allNodes.filter((n) => n.kind === 'runtime');
  if (runtimes.length > 0) {
    groups.push({
      title: 'Runtimes Conectados al Cosmograma',
      items: runtimes.map((n) => ({ id: n.id, title: n.title, kind: n.kind, href: resolveNavigation(n, nodeMap).href }))
    });
  }

  // 3b. Métodos Autónomos
  const methods = allNodes.filter((n) => n.kind === 'method');
  if (methods.length > 0) {
    groups.push({
      title: 'Métodos Autónomos del Sistema',
      items: methods.map((n) => ({
        id: n.id,
        title: n.title,
        kind: n.kind,
        href: resolveNavigation(n, nodeMap).href
      }))
    });
  }

  // 4. Kernel triangular: componentes, patrones de los tres aros, RAM y glitches
  const kernels = allNodes.filter(
    (n) => n.kind === 'kernel-pattern' || n.kind === 'kernel-component' || n.kind === 'glitch' || n.id === 'kernel'
  );
  if (kernels.length > 0) {
    groups.push({
      title: 'Kernel (CPU, Programa Medellín, Zero-day bugs, RAM y Glitch)',
      items: kernels.map((n) => ({
        id: n.id,
        title: n.title,
        kind: n.kind,
        href: resolveNavigation(n, nodeMap).href
      }))
    });
  }

  // 5. Chasis territorial
  const territories = allNodes.filter((n) => n.kind === 'territory');
  if (territories.length > 0) {
    groups.push({
      title: 'Chasis territorial',
      items: territories.map((n) => ({
        id: n.id,
        title: n.title,
        kind: n.kind,
        href: resolveNavigation(n, nodeMap).href
      }))
    });
  }

  // 6. Modelos Foráneos y Programas Matrices (forks ch’ixi, APIs y kernels externos)
  const models = allNodes.filter(
    (n) => n.kind === 'external-model' || n.kind === 'api' || n.kind === 'api-gateway' || n.kind === 'external-kernel' || n.id === 'modelos'
  );
  if (models.length > 0) {
    groups.push({
      title: 'Modelos Foráneos y Programas Matrices',
      items: models.map((n) => ({
        id: n.id,
        title: n.title,
        kind: n.kind,
        href: resolveNavigation(n, nodeMap).href
      }))
    });
  }

  // Fallback por seguridad para no dejar nodos huérfanos
  const includedIds = new Set(groups.flatMap((g) => g.items.map((i) => i.id)));
  const remaining = allNodes.filter((n) => !includedIds.has(n.id));
  if (remaining.length > 0) {
    groups.push({
      title: 'Otras Entidades del Sistema',
      items: remaining.map((n) => ({
        id: n.id,
        title: n.title,
        kind: n.kind,
        href: resolveNavigation(n, nodeMap).href
      }))
    });
  }

  return { groups };
}
