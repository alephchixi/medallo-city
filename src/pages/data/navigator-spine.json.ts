import { defaultRepository as repo } from "../../graph/repository";
import { espina, packVolumes, hullOf } from "../../graph/navigator-pack";
// @ts-ignore módulo de la consola: los cubos fijos de los mecanismos, que se suman a la escena
import { mounted } from "../../client/navigator/motion.js";
import { versionRelations } from '../../graph/version-view';
import { buildFlows } from "../../graph/flows";
// @ts-ignore módulo compartido con el cliente
import { sceneZones } from "../../graph/navigator-zones.mjs";
// @ts-ignore
import { KITS } from "../../graph/navigator-kits.mjs";
export const GET = () => {
  const nodes = repo.getAllNodes();
  // La escena se arma una vez (navigator-pack.ts); el detalle por reglas va en su propio archivo
  const geometry = { ...espina() };
  delete geometry.detail;
  delete geometry.rules;
  // Las reglas que siembran viajan con el detalle, no dos veces.
  delete geometry.seeds;
  // A la flota le basta el centímetro para recorrer una ruta; los volúmenes conservan su precisión
  geometry.routes = geometry.routes.map((r: any) => ({ ...r, points: r.points.map((p: number[]) => p.map((v) => Math.round(v * 100) / 100)) }));
  // Las ocho zonas como esferas, para los tramos de cada elemento y el aislamiento
  geometry.zones = sceneZones(geometry);
  // Los puntos extremos, calculados aquí con lo que la consola dibuja fijo (la escena y los cubos de los
  // mecanismos)
  geometry.hull = hullOf([...geometry.items, ...mounted(geometry.mechanisms ?? []).still]);
  Object.assign(geometry, packVolumes(geometry.items));
  delete geometry.pockets;
  delete geometry.items;
  delete geometry.relations;
  // El mapa de recorrido de la flor se queda en el modelo (su prueba de conectividad) y deja de enviarse; los
  // vehículos viajan como juegos declarados
  delete geometry.walkGraph;
  geometry.kits = KITS;
  return new Response(
    JSON.stringify({
      // Solo identidades; los textos llegan con la llave de cada pieza (/data/codice/).
      nodes: nodes.map((n) => ({ id: n.id, kind: n.kind, parentId: n.parentId, worldIds: n.worldIds })),
      flows: buildFlows().map((f) => ({ ...f, relations: f.relations.map(({ id, sourceId, targetId, kind }) => ({ id, sourceId, targetId, kind })), nodes: f.nodes.map(({ id, kind, parentId }) => ({ id, kind, parentId })) })),
      relations: repo.getAllRelations().map(({ id, sourceId, targetId, kind }) => ({ id, sourceId, targetId, kind })),
      cityLinks: versionRelations(repo.getAllRelations()).filter(r => r.sourceId === 'b07' || r.targetId === 'b07')
        .map(({ id, sourceId, targetId }) => ({ id, sourceId, targetId })),
      events: repo.getISCExtension()?.events.map(({ id }) => ({ id })),
      scenes: { espina: geometry },
    }),
    { headers: { "Content-Type": "application/json; charset=utf-8" } },
  );
};
