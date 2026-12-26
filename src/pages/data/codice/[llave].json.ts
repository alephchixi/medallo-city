// Los textos de las piezas, conexiones, acontecimientos y archivos que abre cada llave.
import { decodingBuild } from '../../../domain/decoding-build';
// Las etapas «:flujos» y «:partes» abren el códice de su mundo. Son
// llaves de escucha sin documento propio, y Astro no puede servirlas como rutas.
export const getStaticPaths = () => [...decodingBuild().codex].flatMap(([llave, textos]) => {
  if (!llave.endsWith(':flujos') && !llave.endsWith(':partes')) return [{ params: { llave } }];
  if (Object.values(textos).some(grupo => Object.keys(grupo).length)) {
    throw new Error('La etapa ' + llave + ' tiene textos y necesita una ruta de códice propia');
  }
  return [];
});
export const GET = ({ params }: { params: { llave?: string } }) =>
  new Response(JSON.stringify(decodingBuild().codex.get(params.llave!) ?? {}), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
