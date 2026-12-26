import { defaultRepository as repo } from '../graph/repository';
import { resolveNavigation } from '../graph/resolve-navigation';
import LOG from '../texts/metodo/log-de-reversa.md?raw';
import { decodingData, type DecodingData } from './decoding-map';
// @ts-ignore geometría del build, nunca código del cliente
import { makeScene } from '../graph/navigator-model.mjs';
// @ts-ignore
import { sceneZones, flowZones, CORE } from '../graph/navigator-zones.mjs';

let cached: DecodingData | null = null;
export function decodingBuild(): DecodingData {
  if (cached) return cached;
  const nodes = repo.getAllNodes(), map = new Map(nodes.map((n) => [n.id, n] as const));
  // Por qué zonas pasa cada circulación de la escena; cada par elemento × zona es un tramo
  const scene = makeScene('espina', nodes, repo.getAllRelations()), zones = sceneZones(scene), flows = flowZones(scene, zones) as Record<string, number[]>;
  const sectorIds: string[] = scene.sectors.map((s: { id: string }) => s.id);
  cached = decodingData(repo, LOG, (id) => resolveNavigation(map.get(id)!, map).href, { flows, sectorIds, core: CORE });
  return cached;
}
