/* Medallo City — Detección de ciclos en subgrafos dirigidos Compartida por el validador de semilla y el validador
 * del grafo. */

export interface CycleEdge {
  sourceId: string;
  targetId: string;
}

/**
 * DFS sobre aristas dirigidas. Devuelve el ciclo como lista de IDs o null.
 * Recursión acotada por el tamaño del grafo (unos cien nodos: sin riesgo de pila).
 */
export function detectCycle(edges: CycleEdge[]): string[] | null {
  const adj = new Map<string, string[]>();
  for (const e of edges) {
    if (!adj.has(e.sourceId)) adj.set(e.sourceId, []);
    adj.get(e.sourceId)!.push(e.targetId);
  }

  const visited = new Set<string>();
  const inStack = new Set<string>();
  const parent = new Map<string, string>();

  function dfs(nodeId: string): string[] | null {
    visited.add(nodeId);
    inStack.add(nodeId);

    const neighbors = adj.get(nodeId) || [];
    for (const neighbor of neighbors) {
      if (!visited.has(neighbor)) {
        parent.set(neighbor, nodeId);
        const cycle = dfs(neighbor);
        if (cycle) return cycle;
      } else if (inStack.has(neighbor)) {
        const cyclePath: string[] = [neighbor];
        let curr = nodeId;
        while (curr !== neighbor) {
          cyclePath.push(curr);
          const p = parent.get(curr);
          if (p === undefined) break;
          curr = p;
        }
        cyclePath.push(neighbor);
        return cyclePath.reverse();
      }
    }

    inStack.delete(nodeId);
    return null;
  }

  for (const nodeId of adj.keys()) {
    if (!visited.has(nodeId)) {
      const cycle = dfs(nodeId);
      if (cycle) return cycle;
    }
  }

  return null;
}
