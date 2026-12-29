/* Medallo City — Servidor estático local para pruebas de navegador (M01.4) Sirve el build recién generado en
 * dist/ con semántica de rutas de Astro: /x/ → dist/x/index.html · / → dist/index.html Las rutas inexistentes
 * responden 404 con el cuerpo de 404.html. Por defecto, solo loopback. */
import * as http from 'node:http';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

// MCS_DIST sirve otro build (p. ej. tmp/dist-p3) sin tocar dist/, que puede estar en uso por otra prueba.
const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', process.env.MCS_DIST || 'dist');
const PORT = Number(process.argv[2] || 4173);
// Host explícito opcional (p. ej. la IP de una red privada); por defecto, solo loopback.
const HOST = process.argv[3] || '127.0.0.1';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
  '.gz': 'application/gzip', // Recursos comprimidos que decodifica el renderer
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg', // Los loops de Experiencia
  '.mp4': 'video/mp4', '.webm': 'video/webm', // La valla de Medellinnovation
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8', '.graphml': 'application/xml; charset=utf-8', '.csv': 'text/csv; charset=utf-8' // El grafo abierto
};

function resolveFile(urlPath) {
  let p = decodeURIComponent(urlPath.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  const abs = path.join(DIST, p);
  if (abs !== DIST && !abs.startsWith(DIST + path.sep)) return null;
  const rel = path.relative(DIST, abs).split(path.sep).join('/');
  if (rel === '_headers' || rel === '_redirects') return null; // configuración del alojamiento: no se sirve
  if (fs.existsSync(abs) && fs.statSync(abs).isFile()) return abs;
  if (fs.existsSync(path.join(abs, 'index.html'))) return path.join(abs, 'index.html');
  if (!path.extname(p)) return null;
  return null;
}

// Las cabeceras de `_headers` (formato de Cloudflare: una ruta y, debajo, sus cabeceras con sangría); así las
// pruebas corren bajo la misma política que el sitio. Se leen todas las reglas, no solo la general: a cada
// archivo se le aplican, en orden, las de las rutas que lo cubren (`*` vale por cualquier tramo).
function headerRules() {
  const file = path.join(DIST, '_headers'), rules = [];
  if (!fs.existsSync(file)) return rules;
  let rule = null;
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (!/^\s/.test(line)) {
      rule = { test: new RegExp('^' + line.trim().replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$'), headers: {} };
      rules.push(rule);
      continue;
    }
    const i = line.indexOf(':');
    if (rule && i > 0) rule.headers[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return rules;
}
const RULES = headerRules();
/** Las cabeceras de una ruta. Sin regla de caché propia, se pide volver a preguntar antes de reusar lo guardado, para
 * que cada visita lea el build del momento; lo que lleva su hash en el nombre y el sonido traen la suya. */
function headersFor(urlPath) {
  const out = { 'Cache-Control': 'no-cache' }, p = urlPath.split('?')[0];
  for (const r of RULES) if (r.test.test(p)) Object.assign(out, r.headers);
  return out;
}

// Los reenvíos de `_redirects` (origen, destino y código por línea), como los aplica Cloudflare
const redirectsFile = path.join(DIST, '_redirects');
const REDIRECTS = new Map(!fs.existsSync(redirectsFile) ? [] : fs.readFileSync(redirectsFile, 'utf8').split('\n')
  .filter(line => line.trim() && !line.startsWith('#')).map(line => { const [from, to, code] = line.trim().split(/\s+/); return [from, { to, code: Number(code) || 302 }]; }));

const server = http.createServer((req, res) => {
  const moved = REDIRECTS.get((req.url || '/').split('?')[0]);
  if (moved) { res.writeHead(moved.code, { ...headersFor(req.url || '/'), Location: moved.to }); res.end(); return; }
  let file;
  try { file = resolveFile(req.url || '/'); } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Ruta no válida'); return;
  }
  if (file) {
    const size = fs.statSync(file).size;
    const head = { ...headersFor(req.url || '/'), 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Accept-Ranges': 'bytes' };
    const range = /^bytes=(\d*)-(\d*)$/.exec(String(req.headers.range || '').trim());
    if (range && (range[1] || range[2])) {
      // un solo tramo: «a-b», «a-» o los últimos «-n» bytes
      let start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
      let end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
      if (start >= size || start > end) {
        res.writeHead(416, { ...head, 'Content-Range': `bytes */${size}` });
        res.end(); return;
      }
      res.writeHead(206, { ...head, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': end - start + 1 });
      if (req.method === 'HEAD') { res.end(); return; }
      fs.createReadStream(file, { start, end }).pipe(res);
      return;
    }
    res.writeHead(200, { ...head, 'Content-Length': size });
    if (req.method === 'HEAD') { res.end(); return; }
    fs.createReadStream(file).pipe(res);
    return;
  }
  const notFound = path.join(DIST, '404.html');
  if (fs.existsSync(notFound)) {
    res.writeHead(404, { ...headersFor('/'), 'Content-Type': 'text/html; charset=utf-8' });
    res.end(fs.readFileSync(notFound));
  } else {
    res.writeHead(404);
    res.end('Not found');
  }
});

if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  console.error('[serve-dist] dist/index.html no existe. Ejecuta primero: npm run build');
  process.exit(1);
}

server.listen(PORT, HOST, () => {
  console.log(`[serve-dist] sirviendo dist/ en http://${HOST}:${PORT}/`);
});
