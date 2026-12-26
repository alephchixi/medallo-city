// La entrada libre empieza en Aná. Las direcciones explícitas conservan su destino.
export function openingNode(q) {
  return ['circuit', 'machine'].includes(q.get('mode') ?? 'circuit') &&
    !['node', 'nodo', 'mundo', 'relation', 'event', 'file', 'aislar'].some(key => q.has(key))
    ? 'init-ana-metellinum' : null;
}
