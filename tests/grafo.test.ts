import { describe, expect, it } from 'vitest';
import { defaultRepository as repo } from '../src/graph/repository';
import { cell, columnsOf, csv, FIELDS, graphFiles, openGraph, STATUS, TABLES, VALUES } from '../src/graph/open-graph';

/* Lo que se descarga cuadra con lo que la consola lee, y el diccionario lo explica entero. */
const g = openGraph(repo), files = graphFiles(repo), ext = repo.getISCExtension()!;
const parse = (text: string) => {
  const rows: string[][] = [[]]; let value = '', quoted = false;
  for (let i = 1; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c !== '"') value += c; else if (text[i + 1] === '"') { value += c; i++; } else quoted = false; }
    else if (c === '"') quoted = true;
    else if (c === ',') { rows.at(-1)!.push(value); value = ''; }
    else if (c === '\r') { rows.at(-1)!.push(value); value = ''; rows.push([]); i++; }
    else value += c;
  }
  return rows.slice(0, -1);
};

describe('el grafo abierto', () => {
  it('trae las mismas piezas, conexiones, afirmaciones, fuentes y acontecimientos, en su orden', () => {
    const ids = (list: readonly { id: string }[]) => list.map((x) => x.id);
    expect(ids(g.piezas)).toEqual(ids(repo.getAllNodes()));
    expect(ids(g.conexiones)).toEqual(ids(repo.getAllRelations()));
    expect(ids(g.afirmaciones)).toEqual(ids(repo.getAllClaims()));
    expect(ids(g.fuentes)).toEqual(ids(repo.getAllSources()));
    expect(ids(g.acontecimientos)).toEqual(ids(ext.events));
    for (const n of repo.getAllNodes()) expect(g.piezas.find((p) => p.id === n.id)).toMatchObject({ titulo: n.title, resumen: n.summary, estatuto: STATUS[n.status], versiones: [...n.worldIds] });
    for (const r of repo.getAllRelations()) expect(g.conexiones.find((c) => c.id === r.id)).toMatchObject({ desde: r.sourceId, hacia: r.targetId, tipo: r.kind });
  });
  it('cada referencia existe', () => {
    const set = (list: readonly { id: string }[]) => new Set(list.map((x) => x.id));
    const piezas = set(g.piezas), versiones = set(g.versiones), afirmaciones = set(g.afirmaciones), fuentes = set(g.fuentes), conexiones = set(g.conexiones), senales = set(g.senales);
    const missing: string[] = [], all = (from: string, list: readonly string[], where: Set<string>) => { for (const id of list) if (!where.has(id)) missing.push(`${from} → ${id}`); };
    for (const s of g.senales) if (s.version) all(s.id, [s.version], versiones);
    all('versiones', [...versiones], piezas);
    for (const p of g.piezas) { all(p.id, p.versiones, versiones); if (p.parte_de) all(p.id, [p.parte_de], piezas); all(p.id, p.afirmaciones, afirmaciones); all(p.id, p.fuentes, fuentes); for (const r of p.abre_con) { all(p.id, r.senales, senales); expect(r.cuantas, p.id).toBeGreaterThan(0); } }
    for (const c of g.conexiones) { all(c.id, [c.desde, c.hacia], piezas); all(c.id, c.afirmaciones, afirmaciones); all(c.id, c.fuentes, fuentes); }
    for (const c of g.afirmaciones) all(c.id, c.apoyos.map((a) => a.fuente), fuentes);
    for (const e of g.acontecimientos) { all(e.id, e.piezas, piezas); all(e.id, e.conexiones, conexiones); all(e.id, e.afirmaciones, afirmaciones); }
    expect(missing).toEqual([]);
  });
  it('el diccionario y los archivos nombran los mismos campos y los mismos valores', () => {
    for (const t of TABLES.filter((t) => t !== 'apoyos')) {
      const fields = FIELDS.filter((f) => f.archivo === t).map((f) => f.campo);
      for (const row of g[t]) expect(Object.keys(row).sort(), t).toEqual([...fields].sort());
    }
    expect(Object.keys(g.afirmaciones.find((c) => c.apoyos.length)!.apoyos[0]).sort()).toEqual(columnsOf('apoyos').filter((c) => c !== 'afirmacion').sort());
    const undocumented = FIELDS.filter((f) => f.valores).flatMap((f) => {
      const rows = (f.archivo === 'apoyos' ? g.afirmaciones.flatMap((c) => c.apoyos) : g[f.archivo as 'piezas']) as unknown as Record<string, unknown>[];
      const used = new Set(rows.flatMap((r) => { const v = r[f.campo]; return v && typeof v === 'object' ? Object.keys(v) : v ? [v as string] : []; }));
      return [...used].filter((v) => !VALUES[f.valores!][v]).map((v) => `${f.archivo}.${f.campo}: ${v}`);
    });
    expect(undocumented).toEqual([]);
  });
  it('cada CSV se lee entero: mismas filas, mismas columnas y mismo texto', () => {
    for (const t of TABLES.filter((t) => t !== 'apoyos')) {
      const [head, ...rows] = parse(files.get(t + '.csv')!.body);
      expect(head, t).toEqual(columnsOf(t));
      expect(rows.length, t).toBe(g[t].length);
      rows.forEach((row, i) => expect(row).toEqual(head.map((c) => cell((g[t][i] as Record<string, unknown>)[c]))));
    }
    expect(parse(files.get('apoyos.csv')!.body).length - 1).toBe(g.afirmaciones.reduce((n, c) => n + c.apoyos.length, 0));
    expect(parse(csv([{ a: 'uno, "dos"\ntres', b: ['x', 'y'] }], ['a', 'b']))).toEqual([['a', 'b'], ['uno, "dos"\ntres', 'x | y']]);
  });
  it('el GraphML tiene un nodo por pieza y una arista por conexión, y declara cada campo que usa', () => {
    const xml = files.get('medallo-city.graphml')!.body, keys = new Set([...xml.matchAll(/<key id="([^"]+)"/g)].map((m) => m[1]));
    expect([...xml.matchAll(/<node id=/g)].length).toBe(g.piezas.length);
    expect([...xml.matchAll(/<edge id=/g)].length).toBe(g.conexiones.length);
    expect([...new Set([...xml.matchAll(/<data key="([^"]+)"/g)].map((m) => m[1]))].filter((k) => !keys.has(k))).toEqual([]);
  });
  it('no deja valores sin escribir', () => {
    for (const [name, { body }] of files) {
      expect(body, name).not.toMatch(/undefined|\[object/);
    }
  });
});
