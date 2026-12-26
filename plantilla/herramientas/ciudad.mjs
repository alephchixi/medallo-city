// Lee el grafo y arma los archivos del sitio. El servidor y «construir» usan lo mismo: lo que se ve es lo que se publica.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lectura, validar } from '../web/grafo.js';

export const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const archivoDelGrafo = (dado) => (dado ? resolve(dado) : join(RAIZ, 'ciudad.json'));
export function leer(archivo) {
  let g;
  try { g = JSON.parse(readFileSync(archivo, 'utf8').replace(/^\uFEFF/, '')); } catch (error) { return { g: null, errores: [error.code === 'ENOENT' ? `No está ${archivo}.` : `${archivo} no es JSON válido: ${error.message}`], avisos: [] }; }
  const { errores, avisos } = validar(g), carpeta = join(dirname(archivo), 'sonido');
  for (const s of g.senales ?? []) if (s?.archivo) { const ruta = resolve(carpeta, s.archivo); if (!ruta.startsWith(carpeta + sep) || !existsSync(ruta)) errores.push(`senales ${s.id}: no está sonido/${s.archivo}.`); }
  return { g, errores, avisos };
}
/** Los archivos del sitio, por su nombre. De `sonido/` solo salen los que el grafo nombra. */
export function sitio(archivo) {
  const { g, errores } = leer(archivo), web = join(RAIZ, 'web');
  const archivos = new Map(readdirSync(web).filter((f) => !f.startsWith('.') && statSync(join(web, f)).isFile()).map((f) => [relative(web, join(web, f)), readFileSync(join(web, f))]));
  if (g) archivos.set('ciudad.json', Buffer.from(JSON.stringify(g)));
  if (!errores.length) { archivos.set('lectura.html', Buffer.from(lectura(g))); for (const s of g.senales) if (s.archivo) archivos.set('sonido/' + s.archivo, readFileSync(join(dirname(archivo), 'sonido', s.archivo))); }
  return { archivos, errores };
}
