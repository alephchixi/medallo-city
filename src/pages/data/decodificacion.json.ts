// Qué llaves abren cada pieza y cada acontecimiento; solo identidades, sin textos.
import { decodingBuild } from '../../domain/decoding-build';
export const GET = () => new Response(JSON.stringify(decodingBuild().map), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
