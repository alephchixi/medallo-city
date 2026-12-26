// El orden documental decide el desempate. Cada paso conserva todas las lecturas posibles.
export function routeFinder({ nodes, edges }) {
  const adjacent = new Map(nodes.map(n => [n.id, new Map()]));
  function add(x, y, edge) {
    const neighbors = adjacent.get(x);
    if (!neighbors.has(y)) neighbors.set(y, []);
    for (const id of edge.ids) neighbors.get(y).push({ id, a: edge.a, b: edge.b, kind: edge.kind });
  }
  for (const edge of edges) if (edge.ids.length) {
    add(edge.a, edge.b, edge);
    add(edge.b, edge.a, edge);
  }
  return (from, to) => {
    if (!adjacent.has(from) || !adjacent.has(to)) return null;
    if (from === to) return [];
    const previous = new Map([[from, null]]), queue = [from];
    for (const x of queue) {
      for (const [y, choices] of adjacent.get(x)) {
        if (previous.has(y)) continue;
        previous.set(y, { from: x, to: y, choices, edge: choices[0] });
        if (y === to) {
          const path = [];
          for (let step = previous.get(y); step; step = previous.get(step.from)) path.push(step);
          return path.reverse();
        }
        queue.push(y);
      }
    }
    return null;
  };
}
