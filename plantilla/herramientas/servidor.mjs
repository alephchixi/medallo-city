// npm start [-- otro.json]   Solo se ve desde este equipo. PUERTO=8080 npm start cambia el puerto.
import { createServer } from 'node:http';
import { extname } from 'node:path';
import { archivoDelGrafo, leer, sitio } from './ciudad.mjs';
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.m4a': 'audio/mp4', '.flac': 'audio/flac' };
const archivo = archivoDelGrafo(process.argv[2]), puerto = Number(process.env.PUERTO ?? 4400);
const servidor = createServer((pide, da) => {
  let nombre; try { nombre = decodeURIComponent(new URL(pide.url, 'http://x').pathname.slice(1)) || 'index.html'; } catch { da.writeHead(400).end(); return; }
  // Se lee de nuevo cada vez: basta guardar ciudad.json y recargar
  const cuerpo = sitio(archivo).archivos.get(nombre);
  if (!cuerpo) { da.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('No está.'); return; }
  const tipo = TIPOS[extname(nombre).toLowerCase()] ?? 'application/octet-stream', texto = /text|json/.test(tipo) ? '; charset=utf-8' : '';
  const cabeza = { 'Content-Type': tipo + texto, 'Cache-Control': 'no-store', 'Accept-Ranges': 'bytes' };
  const tramo = /^bytes=(\d*)-(\d*)$/i.exec((pide.headers.range ?? '').trim());
  if (tramo && (tramo[1] || tramo[2])) {
    const a = tramo[1] ? Number(tramo[1]) : Math.max(0, cuerpo.length - Number(tramo[2]));
    const b = tramo[1] && tramo[2] ? Math.min(Number(tramo[2]), cuerpo.length - 1) : cuerpo.length - 1;
    if (a >= cuerpo.length || a > b || (!tramo[1] && Number(tramo[2]) === 0)) {
      da.writeHead(416, { ...cabeza, 'Content-Range': `bytes */${cuerpo.length}`, 'Content-Length': 0 }).end();
      return;
    }
    da.writeHead(206, { ...cabeza, 'Content-Range': `bytes ${a}-${b}/${cuerpo.length}`, 'Content-Length': b - a + 1 }).end(cuerpo.subarray(a, b + 1));
    return;
  }
  da.writeHead(200, { ...cabeza, 'Content-Length': cuerpo.length }).end(cuerpo);
});
servidor.on('error', (error) => { console.error(error.code === 'EADDRINUSE' ? `El puerto ${puerto} está ocupado. Prueba PUERTO=${puerto + 1} npm start` : error.message); process.exit(1); });
servidor.listen(puerto, '127.0.0.1', () => { const { g, errores } = leer(archivo); console.log(`${g?.titulo ?? 'Grafo'}: http://127.0.0.1:${puerto}/`); for (const x of errores) console.error('Falta: ' + x); });
