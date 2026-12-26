// npm test
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { abierta, cifrar, ficha, indexar, lectura, porFecha, validar } from './web/grafo.js';
import { sitio, archivoDelGrafo } from './herramientas/ciudad.mjs';

const nuevo = () => JSON.parse(readFileSync(archivoDelGrafo(), 'utf8'));
test('la ciudad de ciudad.json se puede abrir', () => { assert.deepEqual(validar(nuevo()).errores, []); });
test('validar encuentra lo que falta', () => {
  const caso = (cambia, dice) => { const g = nuevo(); cambia(g); assert.ok(validar(g).errores.some((x) => x.includes(dice)), `${dice}\n${validar(g).errores.join('\n')}`); };
  caso((g) => { g.piezas[0].estatuto = 'cierta'; }, 'no existe');
  caso((g) => { g.piezas.push(g.piezas[0]); }, 'repetido');
  caso((g) => { g.conexiones.push({ ...g.conexiones[0], id: 'x', hacia: 'nada' }); }, 'nombra «nada»');
  caso((g) => { delete g.senales[0].tono; delete g.senales[0].archivo; delete g.senales[0].pagina; }, 'no hay dónde oírla');
  caso((g) => { g.afirmaciones.push({ id: 'x', texto: 'x', clase: 'hecho', estatuto: 'apoyada', apoyos: [] }); }, 'le falta un pasaje');
  caso((g) => { g.piezas[0].abre_con = [{ senales: [g.senales[0].id], cuantas: 2 }]; }, 'pide 2 señales de 1');
  caso((g) => { delete g.glosario; }, '«glosario»');
  assert.ok(validar(null).errores.length);
});
test('todas las piezas se abren cuando se ha oído todo', () => {
  const g = nuevo(), oidas = new Set(g.senales.map((s) => s.id));
  assert.deepEqual(g.piezas.filter((p) => !abierta(p, oidas)).map((p) => p.id), []);
});
test('la cifra guarda el largo y los espacios, y no repite el texto', () => {
  const t = 'Barrio de las Redes', c = cifrar(t);
  assert.equal([...c].length, [...t].length); assert.equal(c.indexOf(' '), t.indexOf(' ')); assert.doesNotMatch(c, /[a-z]/i); assert.equal(c, cifrar(t));
});
test('las fechas van en orden, también las anteriores a nuestra era', () => {
  assert.deepEqual(porFecha({ acontecimientos: [{ id: 'sin' }, { id: 'b', desde: '1541-08' }, { id: 'a', desde: '-300' }, { id: 'c', desde: '1541-08-24' }, { id: 'd', desde: '-1200' }] }).map((x) => x.id), ['d', 'a', 'b', 'c', 'sin']);
});
test('un grafo ajeno no mete código en la página', () => {
  const g = nuevo(); g.piezas[0].titulo = '<img src=x onerror=alert(1)>'; g.piezas[0].fuentes = [g.fuentes[0].id]; g.fuentes[0].url = 'javascript:alert(1)';
  const html = lectura(g) + ficha(indexar(g), g.piezas[0], { ir: (id) => '#' + id });
  assert.doesNotMatch(html, /<img|href="javascript/);
});
test('el sitio lleva la lectura y ningún sonido que el grafo no nombre', () => {
  const { archivos, errores } = sitio(archivoDelGrafo());
  assert.deepEqual(errores, []);
  for (const f of ['index.html', 'app.js', 'grafo.js', 'estilo.css', 'ciudad.json', 'lectura.html']) assert.ok(archivos.has(f), f);
  const nombrados = new Set(nuevo().senales.filter((s) => s.archivo).map((s) => 'sonido/' + s.archivo));
  assert.deepEqual([...archivos.keys()].filter((f) => f.startsWith('sonido/') && !nombrados.has(f)), []);
});
