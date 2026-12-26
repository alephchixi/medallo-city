// npm run construir [-- otro.json]   Deja en salida/ un sitio de archivos fijos, para subirlo a cualquier alojamiento.
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { archivoDelGrafo, RAIZ, sitio } from './ciudad.mjs';
const { archivos, errores } = sitio(archivoDelGrafo(process.argv[2])), salida = join(RAIZ, 'salida');
if (errores.length) { for (const x of errores) console.error('Falta: ' + x); process.exit(1); }
// Solo se vacía una carpeta que hizo este mismo guion
if (existsSync(salida)) { if (!existsSync(join(salida, 'ciudad.json'))) { console.error('salida/ tiene otra cosa. Muévela antes de construir.'); process.exit(1); } rmSync(salida, { recursive: true }); }
for (const [nombre, contenido] of archivos) { mkdirSync(dirname(join(salida, nombre)), { recursive: true }); writeFileSync(join(salida, nombre), contenido); }
console.log(`${archivos.size} archivos en ${salida}`);
