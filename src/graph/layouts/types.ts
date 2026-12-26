/* Medallo City — Tipos para Proyecciones y Layouts de Grafo */

import type { NodeRecord, RelationRecord, RelationKind, WorldId, KernelId } from '../../domain/types';
import type { KernelPin } from '../kernel-geometry';

export type ProjectionMode =
  | 'full-system'
  | 'world-focus'
  | 'transversal-kernel'
  | 'material-territory';

export interface ProjectedNode {
  id: string;
  node: NodeRecord;
  x: number;
  y: number;
  width: number;
  height: number;
  state: 'active' | 'dimmed' | 'selected' | 'highlighted';
  group: 'world' | 'origin' | 'framework' | 'kernel' | 'kernel-core' | 'territory' | 'model' | 'subnode' | 'cosmogram' | 'method' | 'api' | 'gateway' | 'runtime' | 'ext-kernel' | 'element' | 'glitch' | 'psu' | 'gpu' | 'gui' | 'mod' | 'io' | 'user' | 'profile' | 'profile-tag';
}

export interface ProjectedEdge {
  relationIds: string[];
  structural: boolean;
  id: string;
  relation: RelationRecord | null;
  sourceId: string;
  targetId: string;
  sourceX: number;
  sourceY: number;
  targetX: number;
  targetY: number;
  path: string; // SVG path data (d="...")
  kind: RelationKind | 'containment';
  state: 'normal' | 'dimmed' | 'highlighted';
  /* Arista entre dos patrones del kernel; se dibuja por dentro del triángulo, a través de la RAM. */
  internal?: boolean;
  /* Rayo recto de la PSU a un elemento, dentro del pentágono (no pasa por el enrutador). */
  spoke?: boolean;
}

export interface GraphBoundingBox {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
  viewBox: string; // "minX minY width height"
}

export interface GraphProjectionResult {
  mode: ProjectionMode;
  nodes: ProjectedNode[];
  edges: ProjectedEdge[];
  boundingBox: GraphBoundingBox;
  /** Readable camera for temporary legacy links; never the complete-fit bounds. */
  readableViewBox?: string;
  /* Piezas en coordenadas propias, plegadas en el encuadre inicial. */
  collapsedNodeIds?: string[];
  bundles?: Array<{ownerId:string;memberIds:string[];relationIds:string[]}>;
  /* El desglose en clusters, uno por dueño; sus piezas se despliegan debajo, en un mismo lugar. */
  clusters?: Array<{ownerId:string;memberIds:string[];x:number;y:number;width:number;height:number}>;
  /* Pines del kernel sobre el borde del triángulo (patrones con aristas hacia afuera y bocas). */
  kernelPins?: KernelPin[];
  compactList?: {
    groups: Array<{
      title: string;
      items: Array<{
        id: string;
        title: string;
        kind: string;
        href: string;
      }>;
    }>;
  };
}

export interface ProjectionOptions {
  includeSubnodes?: boolean;
  mode?: ProjectionMode;
  focusWorldId?: WorldId;
  focusKernelId?: KernelId;
  selectedNodeId?: string;
  isCompact?: boolean;
}
