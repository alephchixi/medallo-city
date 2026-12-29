import { defaultRepository as repo } from "../../graph/repository";
import { versionId } from '../../domain/console-address.mjs';
import { versionRelations } from '../../graph/version-view';
import { projectGraph } from "../../graph/project-view";
import { attachedPath } from "../../graph/wire-attach";
import { buildLayers } from "../../graph/layers";
import { FLOW_DEFINITIONS } from "../../data/flows";
import { CIRCUIT_FAMILIES, CIRCUIT_WORLD_INKS } from "../../domain/circuit-families";
import { RELATION_KIND_LABEL } from "../../domain/editorial";
import { KERNEL_LAYER_PRESENTATION, WORLD_VERSION_TAG } from "../../domain/presentation";
export const GET = () => {
  const p = projectGraph({ mode: "full-system", includeSubnodes: true }, repo),
    placed = new Map(p.nodes.map((n) => [n.id, n])),
    allNodes = repo.getAllNodes(),
    allRelations = repo.getAllRelations(),
    relations = versionRelations(allRelations);
  return new Response(
    JSON.stringify({
      // Catálogo ligero de identidades para Lector/Circuito/Historial sin cargar el modelo 3D.
      catalog: {
        nodes: allNodes.map((n) => [n.id, n.kind, n.parentId ?? "", n.worldIds ?? []]),
        relations: allRelations.map((r) => [r.id, r.sourceId, r.targetId, r.kind]),
        cityLinks: relations
          .filter((r) => r.sourceId === "b07" || r.targetId === "b07")
          .map((r) => [r.id, r.sourceId, r.targetId]),
        events: (repo.getISCExtension()?.events ?? []).map((e) => e.id),
      },
      circuit: {
        nodes: p.nodes.map((n) => ({
          id: n.id,
          x: n.x,
          y: n.y,
          w: n.width,
          h: n.height,
          group: n.group,
          layer: n.node.kernelLayer,
          // pieza con número de versión (forma redonda y tinta propia); el número mismo llega con su llave
          v: WORLD_VERSION_TAG[n.id] ? (/^v/.test(WORLD_VERSION_TAG[n.id]) ? 2 : 1) : undefined,
        })),
        edges: p.edges.map((e) => ({
          ids: e.relationIds,
          a: e.sourceId,
          b: e.targetId,
          path: attachedPath(e, placed.get(e.sourceId)!, placed.get(e.targetId)!),
          kind: e.kind,
        })),
        bounds: p.boundingBox,
        clusters: p.clusters,
        layers: KERNEL_LAYER_PRESENTATION,
        relationKinds: RELATION_KIND_LABEL,
        families: CIRCUIT_FAMILIES,
        inks: CIRCUIT_WORLD_INKS,
      },
      // Las circulaciones documentadas y las capas de estatuto, procedencia y asimetría, con la misma forma
      flows: buildLayers().map((f) => ({ id: f.id, ink: FLOW_DEFINITIONS.find((d) => d.id === f.id)?.color, nodes: [...new Set(f.nodes.map(versionId))].map(id => ({ id })), relations: f.relations.map((id) => ({ id })) })),
    }),
    { headers: { "Content-Type": "application/json" } },
  );
};
