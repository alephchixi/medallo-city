// Las bahías, más ciudad. A lo largo de cada circulación va lo que la hace calle, vía o conducto: en las
// carreteras, la línea del centro, los postes de la baranda, las farolas de cada época y los rótulos con glifos;
// en las vías, los durmientes, los postes del telégrafo o de la catenaria y las señales; en los caminos de
// herradura, las lajas y las matas del borde; en los conductos, sus bridas, aisladores, grapas y repetidoras. Es
// presentación. Nada es una ruta nueva ni cambia un tramo: todo cuelga de las 35 rutas que ya había, lleva la
// identidad de su circulación y va por reglas que siembran a lo largo de la ruta, en el archivo de detalle. Una
// carretera no deja nada suyo en el Sitio de Aná ni en la Villa. Nada se dibuja en el nivel con que arranca el
// teléfono.
import { resample, at, conduitId } from "../client/navigator/motion.js";
import { FLOW_ORDER } from "./navigator-zones.mjs";

const r3 = (v) => Math.round(v * 1000) / 1000, r4 = (v) => Math.round(v * 10000) / 10000;
const IRON = 0x34433f, STEEL = 0x7c8a8a, WARM = 0xffe7a3;
/** La farola de cada bahía (8: fuera de ellas). `s`: de qué lado de la calzada está; el brazo mira hacia la calzada.
 * Un molde es [centro, tamaño, color, material, malla] en el marco de la ruta: x, de lado; y, hacia arriba; z, adelante. */
export const FAROLAS = {
  2: (s) => [[[0, 0.31, 0], [0.035, 0.62, 0.035], IRON, 5, 0], [[-s * 0.07, 0.62, 0], [0.16, 0.02, 0.02], IRON, 5, 0], [[-s * 0.14, 0.56, 0], [0.085, 0.085, 0.085], WARM, 9, 3]], // Detroit: hierro y globo
  3: (s) => [[[0, 0.3, 0], [0.03, 0.6, 0.03], 0x2f6a45, 0, 0], [[0, 0.63, 0], [0.075, 0.075, 0.075], WARM, 9, 3], [[-s * 0.08, 0.42, 0], [0.12, 0.09, 0.12], 0xde4f9e, 4, 3]], // La Eterna: farol con su canasta de flores
  4: (s) => [[[0, 0.38, 0], [0.04, 0.76, 0.04], 0x8f9590, 16, 0], [[-s * 0.09, 0.75, 0], [0.2, 0.02, 0.02], STEEL, 5, 0], [[-s * 0.17, 0.725, 0], [0.09, 0.03, 0.05], 0xffc86b, 9, 0], [[0, 0.66, 0], [0.02, 0.02, 0.22], 0x2b302b, 8, 0]], // Metrallo: poste de concreto con su cruceta
  5: (s) => [[[0, 0.22, 0], [0.035, 0.44, 0.035], 0x7a3b22, 5, 0], [[-s * 0.05, 0.43, 0], [0.12, 0.02, 0.02], 0x7a3b22, 5, 0], [[-s * 0.1, 0.4, 0], [0.07, 0.03, 0.05], 0x2b302b, 8, 0]], // Mierdallo: el poste oxidado, apagado
  6: (s) => [[[0, 0.33, 0], [0.028, 0.66, 0.028], 0x20262a, 8, 0], [[-s * 0.03, 0.54, 0], [0.02, 0.22, 0.02], 0xde4f9e, 15, 0]], // Medallo City: un poste con su barra de luz
  7: (s) => [[[0, 0.32, 0], [0.024, 0.64, 0.024], 0xcfd6d8, 5, 0], [[0, 0.65, 0], [0.13, 0.012, 0.09], 0x153b4d, 15, 0], [[-s * 0.04, 0.56, 0], [0.04, 0.04, 0.04], 0x52c8d1, 7, 2]], // Medellinnovation: poste con panel y sensor
  8: (s) => [[[0, 0.3, 0], [0.03, 0.6, 0.03], IRON, 5, 0], [[-s * 0.06, 0.59, 0], [0.08, 0.03, 0.05], 0xffc86b, 9, 0]],
};
/** La mata del borde de un camino de herradura, por bahía. */
const MATAS = [0x5c8a3a, 0x6a8a4a, 0x59664a, 0x3e9c54, 0x59664a, 0x9dbd37, 0x3e9c54, 0x3e9c54, 0x59664a];
/** Lo que lleva un conducto cada tanto: [paso, molde(ancho)]. */
export const HERRAJES = {
  water: [0.8, (w) => [[[0, 0, 0], [w + 0.08, w + 0.08, 0.03], STEEL, 5, 7]]], // bridas
  energy: [0.55, (w) => [[[0, 0, 0], [w + 0.07, w + 0.07, 0.025], 0xe9e2cf, 0, 1]]], // aisladores
  signal: [1.6, () => [[[0, 0, 0], [0.05, 0.05, 0.07], 0x20262a, 8, 0], [[0, 0.035, 0], [0.02, 0.02, 0.02], 0x52c8d1, 10, 0]]], // repetidoras
  money: [0.9, (w) => [[[0, 0, 0], [w + 0.06, w + 0.06, 0.02], 0xcfd6d8, 5, 7]]], // grapas de plata
  blood: [1.0, (w) => [[[0, 0, 0], [w + 0.07, w + 0.07, 0.03], 0x7a1f2a, 5, 7]]], // abrazaderas
  gold: [0.9, (w) => [[[0, w / 2 + 0.03, 0], [0.07, 0.07, 0.07], 0xe4ac42, 7, 2]]], // pepitas
  fire: [0.9, (w) => [[[0, 0, 0], [w + 0.07, w + 0.07, 0.03], 0x2b302b, 8, 7]]], // aros de hollín
};

export function ciudad(T, { routes, items, copies, zoneAt, kept, as, colors }) {
  const tables = routes.map(resample), stats = { reglas: 0, copias: 0, porClase: {} };
  // lo que ya hay, por celdas, para no clavar un poste en otra cosa
  const half3 = (o) => [0, 1, 2].map((k) => [0, 1, 2].reduce((t, j) => t + (Math.abs(o.m[j * 3 + k]) * o.s[j]) / 2, 0));
  const all = [...items, ...copies].map((o) => ({ p: o.p, h: half3(o), flow: o.flow })), cells = new Map(), key = (i, j, k) => `${i},${j},${k}`;
  all.forEach((b, n) => { for (let i = Math.floor(b.p[0] - b.h[0]); i <= Math.floor(b.p[0] + b.h[0]); i++) for (let j = Math.floor(b.p[1] - b.h[1]); j <= Math.floor(b.p[1] + b.h[1]); j++) for (let k = Math.floor(b.p[2] - b.h[2]); k <= Math.floor(b.p[2] + b.h[2]); k++) { const c = key(i, j, k); if (!cells.has(c)) cells.set(c, []); cells.get(c).push(n); } });
  const blocked = (q, rad, own) => {
    for (let i = Math.floor(q[0] - rad); i <= Math.floor(q[0] + rad); i++) for (let j = Math.floor(q[1] - rad); j <= Math.floor(q[1] + rad); j++) for (let k = Math.floor(q[2] - rad); k <= Math.floor(q[2] + rad); k++)
      for (const n of cells.get(key(i, j, k)) ?? []) { const b = all[n]; if (b.flow !== own && [0, 1, 2].every((a) => Math.abs(q[a] - b.p[a]) < rad + b.h[a])) return true; }
    return false;
  };
  /** Los tramos de una ruta (en fase) donde `ok` da la misma clave seguida; `ok` recibe el punto con su marco y su zona. */
  const spans = (ri, ok, pad = 0) => {
    const tb = tables[ri], n = Math.max(12, Math.ceil(tb.sum / 0.35)), out = [];
    const seen = Array.from({ length: n }, (_, k) => { const f = at(tb, (k + 0.5) / n); return ok(f, zoneAt(f.p)); });
    // (con `pad`, un tramo no llega hasta la muestra vecina de un lugar vedado: lo sembrado tampoco lo pisa)
    const vals = pad ? seen.map((v, k) => (seen[(k + n - 1) % n] == null || seen[(k + 1) % n] == null ? null : v)) : seen;
    let run = null;
    for (let k = 0; k < n; k++) {
      const v = vals[k];
      if (run && v === run[2] && v != null) run[1] = (k + 1) / n;
      else { if (run && run[2] != null) out.push(run); run = [k / n, (k + 1) / n, v]; }
    }
    if (run && run[2] != null) out.push(run);
    return out;
  };
  /** Siembra un molde a lo largo de un tramo, cada `step`, con la identidad de la circulación de la ruta. */
  const along = (ri, [from, to], step, side, lift, mold, lv = 2, shift = 0) => {
    const r = routes[ri], len = tables[ri].sum * (to - from), n = Math.floor(len / step + 0.5 - shift);
    if (n < 1 || !mold.length) return;
    const d = (shift * step) / tables[ri].sum;
    as(conduitId(FLOW_ORDER.indexOf(r.kind)), -1, () => T.sowAlong(ri, n, () => mold.forEach((q) => T.shape(...q)), lv, r4(from + d), r4(to), r3(side), r3(lift)));
    stats.reglas++; stats.copias += n * mold.length; stats.porClase[r.kind] = (stats.porClase[r.kind] ?? 0) + n * mold.length;
  };
  const world = (f, x, y) => f.p.map((v, k) => v + f.m[k] * x + f.m[3 + k] * y);
  routes.forEach((r, ri) => {
    const w = r.width;
    if (r.kind === "road") {
      // La calzada: línea del centro y postes de la baranda, fuera del Sitio de Aná y de la Villa
      const modern = (f, x) => [-x - 0.2, -x, x, x + 0.2].every((u) => [0.1, 0.8].every((y) => zoneAt(world(f, u, y)) > 1));
      for (const s of spans(ri, (f, z) => (z > 1 && modern(f, w * 0.48) ? 1 : null), 1)) {
        along(ri, s, 0.55, 0, 0.064, [[[0, 0, 0], [0.035, 0.006, 0.2], 0xe8dcb0, 0, 0]]);
        for (const sign of [-1, 1]) along(ri, s, 0.45, sign * w * 0.48, 0, [[[0, 0.11, 0], [0.025, 0.2, 0.025], 0xb8862f, 5, 0]]);
      }
      // las farolas de la época de cada bahía, alternadas a los dos lados, donde nada las estorba
      for (const sign of [-1, 1]) {
        // (en la línea de la baranda: sobre el tablero, no en el aire)
        const x = sign * w * 0.48;
        for (const s of spans(ri, (f, z) => (z <= 1 || !modern(f, w * 0.48) || kept(world(f, x, 0.4)) || blocked(world(f, x, 0.36), 0.05, "road") || blocked(world(f, x, 0.62), 0.07, "road") ? null : z), 1))
          along(ri, s, 2.8, x, 0.06, (FAROLAS[s[2]] ?? FAROLAS[8])(sign), 2, sign > 0 ? 0 : 0.5);
      }
      // los rótulos: un poste con su placa de glifos, del color de la bahía
      const x = -w * 0.48;
      for (const s of spans(ri, (f, z) => (z <= 1 || z > 7 || !modern(f, w * 0.48) || kept(world(f, x, 0.4)) || blocked(world(f, x, 0.36), 0.05, "road") || blocked(world(f, x, 0.56), 0.12, "road") ? null : z), 1))
        along(ri, s, 9, x, 0.06, [[[0, 0.24, 0], [0.025, 0.48, 0.025], STEEL, 5, 0], [[0, 0.52, 0], [0.26, 0.14, 0.014], colors[s[2]], 11, 0]], 2, 0.3);
    } else if (r.kind === "rail") {
      const metro = r.id === "linea-metro";
      // los durmientes, bajo los rieles
      for (const s of spans(ri, () => 1)) along(ri, s, 0.3, 0, 0.066, [[[0, 0, 0], [w * 1.25, 0.02, 0.07], metro ? 0x8f9590 : 0x5a4632, metro ? 16 : 0, 0]]);
      // la catenaria del metro o los postes del telégrafo de las demás vías
      const x = w * 0.48;
      for (const s of spans(ri, (f) => (kept(world(f, x, 0.4)) || blocked(world(f, x, 0.36), 0.05, "rail") || blocked(world(f, x, 0.62), 0.08, "rail") ? null : 1))) {
        if (metro) along(ri, s, 2.6, x, 0.06, [[[0, 0.36, 0], [0.03, 0.72, 0.03], STEEL, 5, 0], [[-(x / 2 + 0.02), 0.7, 0], [x + 0.06, 0.02, 0.02], STEEL, 5, 0], [[-x, 0.66, 0], [0.05, 0.05, 0.05], 0x2f9a6c, 0, 3]]);
        else along(ri, s, 3.4, x, 0.06, [[[0, 0.3, 0], [0.03, 0.6, 0.03], 0x5a4632, 0, 0], [[0, 0.55, 0], [0.18, 0.02, 0.02], 0x5a4632, 0, 0], [[0.07, 0.575, 0], [0.025, 0.03, 0.025], 0xe9e2cf, 0, 0], [[-0.07, 0.575, 0], [0.025, 0.03, 0.025], 0xe9e2cf, 0, 0]]);
        // una señal cada tanto
        along(ri, s, 9, x, 0.06, [[[0, 0.2, 0.3], [0.025, 0.4, 0.025], IRON, 5, 0], [[0, 0.42, 0.3], [0.05, 0.11, 0.035], 0x20262a, 8, 0], [[0, 0.45, 0.28], [0.03, 0.03, 0.02], 0xd94929, 10, 0], [[0, 0.4, 0.28], [0.03, 0.03, 0.02], 0x6dff8a, 10, 0]], 2, 0.5);
      }
    } else if (r.kind === "mule") {
      // el camino de herradura: lajas al paso y matas en los dos bordes
      for (const s of spans(ri, () => 1)) { along(ri, s, 0.84, 0.05, 0.03, [[[0, 0, 0], [0.11, 0.02, 0.1], 0x8a8f86, 1, 0]]); along(ri, s, 0.84, -0.05, 0.03, [[[0, 0, 0], [0.1, 0.02, 0.11], 0x7d857c, 1, 0]], 2, 0.5); }
      for (const sign of [-1, 1]) {
        const x = sign * (w / 2 + 0.04);
        for (const s of spans(ri, (f, z) => (blocked(world(f, x, 0.09), 0.05, "mule") ? null : Math.min(8, z)))) along(ri, s, 1.1, x, 0.02, [[[0, 0.05, 0], [0.1, 0.09, 0.1], MATAS[s[2]], 4, 3]], 2, sign > 0 ? 0 : 0.5);
      }
    } else if (HERRAJES[r.kind]) {
      const [step, mold] = HERRAJES[r.kind];
      for (const s of spans(ri, () => 1)) along(ri, s, step, 0, 0, mold(w));
    }
  });
  return stats;
}
