import { defaultRepository as repo } from '../../graph/repository';

export const paths: Record<string, { editions:string[], edges:string[], steps:[string,string][] }> = {
  'metrallo-data': {
    editions:['ed-miseria','ed-medallo','ed-plomo'],
    edges:['rel-f11-fork-metrallo-podrida','rel-f11-open-podrida-mierdallo'],
    steps:[['b04','Metrallo reúne los nombres que el habla de la calle dejó en la novela y en la prensa.'],['mod-ciudad-podrida','La bifurcación lleva el asedio hasta el nombre de otra ciudad.'],['b05','En Mierdallo el derrumbe le da nombre a una versión entera.']]
  },
  'primavera-data': {
    editions:['ed-uray','ed-concierto'],
    edges:['rel-isc3-primaveras','rel-seq-b02-b03','rel-opt-detroit-eterna'],
    steps:[['mod-ciudad-primavera','El concierto toma la primavera como nombre de escenario.'],['b03-silleteros','En la pieza del silletero la flor pesa sobre quien la carga.'],['b03','La bahía entera lleva el nombre de La Eterna.'],['b03-flor','De vuelta al producto se ve quién cultiva la flor, quién la compra y quién puede competir.']]
  },
  'ana-data': {
    editions:['ed-pensando'], edges:[], steps:[],
  }
};
export const crossingMembers = Object.fromEntries(Object.entries(paths).map(([id, route]) => {
  const ids = new Set(route.steps.map(([key]) => key));
  if (id === 'primavera-data') ids.add('b03-clima');
  for (const key of route.edges) {
    const edge = repo.getAllRelations().find(r => r.id === key);
    if (!edge) throw Error('Relación desconocida en el recorrido ' + key);
    [edge.id, edge.sourceId, edge.targetId].forEach(k => ids.add(k));
  }
  const current = id === 'metrallo-data' ? 'version-parabellum-madre-muerte' : id === 'ana-data' ? 'version-uray' : id;
  return [current, [...ids]];
}));
