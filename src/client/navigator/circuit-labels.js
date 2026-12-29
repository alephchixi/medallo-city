/* Los rótulos del circuito. Se leen siempre al mismo tamaño en pantalla y aparecen por niveles: con el circuito
 * entero, las zonas y las versiones; al acercar, cada pieza cuando su nombre completo cabe. Ningún rótulo parte
 * una palabra, cruza el borde de su figura ni pisa otro. Cálculo puro en píxeles: el resultado depende del
 * acercamiento y de la selección, no del encuadre, así que desplazarse no cambia ningún nombre. */
export const LEADING = 1.16, SUB = .86;

/** Ancho útil de una figura de w × h a la altura y, medida desde el centro de su caja. */
export function chord(shape, w, h, y) {
  const a = Math.abs(y);
  if (a > h / 2) return 0;
  if (shape === "circle") return 2 * Math.sqrt(Math.max(0, w * w / 4 - y * y)) - 1.5;
  if (shape === "pill") return w - h + 2 * Math.sqrt(Math.max(0, h * h / 4 - y * y)) - 5;
  if (shape === "hexagon") return w * (1 - a / h) - 5;
  if (shape === "diamond") return w * (1 - 2 * a / h) - 3;
  if (shape === "tri") return w * (y + h / 2) / h - 9;
  if (shape === "itri") return w * (h / 2 - y) / h - 9;
  return w - 7;
}
/** Alturas de prueba para el centro del texto: un triángulo solo tiene lugar hacia su base. */
const centres = (shape, h) => shape === "tri" ? [.16, .24, .3].map(v => v * h) : shape === "itri" ? [-.16, -.24, -.3].map(v => v * h) : [0];

function fill(words, width, count) {
  const lines = [];
  let i = 0;
  for (let n = 0; n < count && i < words.length; n++) {
    let line = "";
    while (i < words.length) {
      const next = line ? line + " " + words[i] : words[i];
      if (!width(next, n)) break;
      line = next; i++;
    }
    if (!line) return null;
    lines.push(line);
  }
  return i === words.length && lines.length === count ? lines : null;
}
/** El texto de una variante dentro de su figura, o null si no cabe entero. */
export function inside(shape, w, h, variant, px, measure, sub = SUB) {
  const words = variant.text.split(/\s+/), lh = px * LEADING, extra = (variant.head ? 1 : 0) + (variant.foot ? 1 : 0);
  // 1 renglón cabe en `px` de alto (sus bordes ±0.4*px siguen dentro de la figura); renglones extra suman `lh`
  const room = Math.min(variant.one ? 1 : 4, Math.floor((h + px * (LEADING - 1)) / lh) - extra);
  for (let count = 1; count <= Math.min(room, words.length); count++) for (const centre of centres(shape, h)) {
    const total = count + extra, y = n => centre + (n - (total - 1) / 2) * lh;
    const fits = (text, n, size = variant.size ?? 1) => {
      const reach = px * size * .4;
      return measure(text) * px * size <= Math.min(chord(shape, w, h, y(n) - reach), chord(shape, w, h, y(n) + reach));
    };
    const lead = variant.head ? 1 : 0;
    if (variant.head && !fits(variant.head, 0, sub)) continue;
    if (variant.foot && !fits(variant.foot, total - 1, sub)) continue;
    const lines = fill(words, (text, n) => fits(text, n + lead), count);
    if (lines) return block(variant, lines, px, measure, 0, centre, sub);
  }
  return null;
}
/** Bloque de renglones con su caja; dx y dy van del centro de la figura al centro del bloque. */
function block(variant, lines, px, measure, dx = 0, dy = 0, sub = SUB) {
  const all = [...(variant.head ? [{ t: variant.head, sub: true }] : []), ...lines.map(t => ({ t, size: variant.size })), ...(variant.foot ? [{ t: variant.foot, sub: true }] : [])];
  return { lines: all, dx, dy, w: Math.max(...all.map(l => measure(l.t) * px * (l.sub ? sub : 1))), h: all.length * px * LEADING };
}
/** El texto fuera de su figura, en hasta tres renglones de `max` píxeles; null si no cabe así. */
export function outside(variant, px, measure, max = 150) {
  const words = variant.text.split(/\s+/);
  for (let count = 1; count <= Math.min(3, words.length); count++) {
    const lines = fill(words, text => measure(text) * px <= max, count);
    if (lines) return block(variant, lines, px, measure);
  }
  return null;
}
const overlap = (a, b) => Math.max(0, Math.min(a.x2, b.x2) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y2, b.y2) - Math.max(a.y, b.y));
const boxAt = (cx, cy, b, pad = 2, padY = pad / 2) => {
  const x = cx - b.w / 2 - pad, y = cy - b.h / 2 - padY, w = b.w + 2 * pad, h = b.h + 2 * padY;
  return { x, y, w, h, x2: x + w, y2: y + h };
};

/* Items: { id, shape, x, y, w, h, rank, variants, force, around, slack, spots, measure, badge, pad } en unidades
 * del circuito, con `rank` menor primero. Una variante `one` va en un solo renglón. Una variante `brief` abrevia
 * y solo se usa si el nombre entero no tiene lugar. `around` permite salir de la figura si queda un sitio libre
 * («column», solo arriba o abajo; `slack`, cuánto puede rozar otra); `force` pone el nombre donde menos tape;
 * `spots` da los centros posibles de un rótulo sin figura (zonas y conexión elegida); `calm` no esquiva los
 * trazos encendidos, para que el título de una familia no cambie de lugar con cada pieza elegida; `own` son las
 * piezas que puede cubrir; `badge` asegura el rótulo breve de versiones/anclas en visores estrechos sin pisar
 * otros rótulos; `pad` añade margen de separación. Obstacles: cajas de las figuras. Limit: caja que ningún rótulo
 * exterior debe rebasar. Sub: tamaño del renglón menor. Devuelve un Map de id a { lines, x, y } con el centro en
 * unidades. */
export function layoutLabels(items, obstacles, scale, px, measure, limit, sub = SUB) {
  const out = new Map(), placed = [], solid = obstacles.map(o => {
    const x = o.x * scale, y = o.y * scale, w = o.w * scale, h = o.h * scale;
    return { id: o.id, wire: o.wire, x, y, w, h, x2: x + w, y2: y + h, stamp: 0 };
  });
  // Grilla uniforme 2D para filtrar obstáculos por AABB en O(1) amortizado (en capas grandes hay miles de trazos)
  const CELL = 64, useGrid = solid.length > 48, grid = useGrid ? new Map() : null;
  if (grid) {
    for (const o of solid) {
      const x0 = Math.floor(o.x / CELL), x1 = Math.floor(o.x2 / CELL), y0 = Math.floor(o.y / CELL), y1 = Math.floor(o.y2 / CELL);
      for (let gx = x0; gx <= x1; gx++) for (let gy = y0; gy <= y1; gy++) {
        const key = gx * 65536 + gy;
        let bucket = grid.get(key);
        if (!bucket) grid.set(key, (bucket = []));
        bucket.push(o);
      }
    }
  }
  let stamp = 0;
  const hitsPlaced = (box) => {
    for (const p of placed) if (box.x < p.x2 && box.x2 > p.x && box.y < p.y2 && box.y2 > p.y) return true;
    return false;
  };
  const frame = limit && (() => { const x = limit[0] * scale, y = limit[1] * scale, w = limit[2] * scale, h = limit[3] * scale; return { x, y, w, h, x2: x + w, y2: y + h }; })();
  for (const item of [...items].sort((a, b) => a.rank - b.rank)) {
    const w = item.w * scale, h = item.h * scale, cx = item.x * scale + w / 2, cy = item.y * scale + h / 2, own = item.measure ?? measure;
    const ownSet = item.own ? new Set(item.own) : null;
    const put = (b, x, y, box, loose) => { placed.push(item.pad ? { ...box, zone: true } : box); out.set(item.id, { lines: b.lines, x: x / scale, y: y / scale, loose }); return true; };
    // El nombre va fuera y la figura conserva su sigla (v0.1), si la tiene
    const putOutside = () => {
      const [b, x, y, box] = best, tag = item.shape && item.variants.filter(v => v.brief && !/\s/.test(v.text)).map(v => inside(item.shape, w, h, v, px, own, sub)).find(Boolean);
      if (tag) {
        const room = boxAt(cx, cy + tag.dy, tag, 0, 0);
        if (!hitsPlaced(room) && !(room.x < box.x2 && room.x2 > box.x && room.y < box.y2 && room.y2 > box.y)) {
          placed.push(room);
          b.lines.push({ ...tag.lines[0], at: [cx - x, cy + tag.dy - y] });
        }
      }
      return put(b, x, y, box, true);
    };
    const within = brief => item.shape && item.variants.some(variant => {
      if (Boolean(variant.brief) !== brief) return false;
      const b = inside(item.shape, w, h, variant, px, own, sub);
      if (!b) return false;
      const box = boxAt(cx, cy + b.dy, b, 0, 0);
      return !hitsPlaced(box) && put(b, cx, cy + b.dy, box, false);
    });
    if (within(false)) continue;
    let best = null, cost = Infinity;
    if (item.around || item.force || item.spots) {
      // Fuera de la figura va el nombre entero, sin rótulos menores: en un renglón largo o, si estorba, en dos cortos
      const text = item.variants.find(v => !v.brief).text;
      const widths = item.max ? [item.max] : [150, 110, 80, 11 * px * .55], blocks = widths.map(max => outside({ text }, px, own, max)).filter((b, i, all) => b && !all.slice(0, i).some(o => o?.w === b.w));
      const zPad = item.pad ?? 0;
      for (const b of blocks.length ? blocks : [outside({ text }, px, own, Infinity)]) {
        const gap = 3, side = (b.w - w) / 2, below = cy + h / 2 + b.h / 2 + gap, above = cy - h / 2 - b.h / 2 - gap;
        const over = [[cx, below], [cx, above], ...(item.force && side > 0 ? [[cx + side, below], [cx - side, below], [cx + side, above], [cx - side, above]] : [])];
        const spots = item.spots?.(b, scale) ?? (item.around === "column" ? over
          : [...over, [cx + w / 2 + b.w / 2 + gap + 2, cy], [cx - w / 2 - b.w / 2 - gap - 2, cy]]);
        for (const [x, y] of spots) {
          const box = boxAt(x, y, b);
          let c = frame ? 3 * (box.w * box.h - overlap(frame, box)) : 0;
          if (c < cost - .5) {
            for (const p of placed) {
              const g = zPad && p.zone ? zPad : 0;
              if (box.x - g < p.x2 && box.x2 + g > p.x && box.y - g < p.y2 && box.y2 + g > p.y) {
                c += 4 * (Math.min(box.x2 + g, p.x2) - Math.max(box.x - g, p.x)) * (Math.min(box.y2 + g, p.y2) - Math.max(box.y - g, p.y));
                if (c >= cost - .5) break;
              }
            }
          }
          if (c < cost - .5) {
            if (grid) {
              const mark = ++stamp;
              const x0 = Math.floor(box.x / CELL), x1 = Math.floor(box.x2 / CELL), y0 = Math.floor(box.y / CELL), y1 = Math.floor(box.y2 / CELL);
              outer: for (let gx = x0; gx <= x1; gx++) for (let gy = y0; gy <= y1; gy++) {
                const bucket = grid.get(gx * 65536 + gy);
                if (!bucket) continue;
                for (const o of bucket) {
                  if (o.stamp === mark) continue;
                  o.stamp = mark;
                  if (o.id !== item.id && !(item.calm && o.wire) && !ownSet?.has(o.id) && box.x < o.x2 && box.x2 > o.x && box.y < o.y2 && box.y2 > o.y) {
                    c += (Math.min(box.x2, o.x2) - Math.max(box.x, o.x)) * (Math.min(box.y2, o.y2) - Math.max(box.y, o.y));
                    if (c >= cost - .5) break outer;
                  }
                }
              }
            } else {
              for (const o of solid) {
                if (o.id !== item.id && !(item.calm && o.wire) && !ownSet?.has(o.id) && box.x < o.x2 && box.x2 > o.x && box.y < o.y2 && box.y2 > o.y) {
                  c += (Math.min(box.x2, o.x2) - Math.max(box.x, o.x)) * (Math.min(box.y2, o.y2) - Math.max(box.y, o.y));
                  if (c >= cost - .5) break;
                }
              }
            }
          }
          if (c < cost - .5) { cost = c; best = [b, x, y, box]; }
          if (c < .5) break;
        }
        if (cost < .5) break;
      }
      if (best && cost < Math.max(.5, (item.slack ?? 0) * best[3].w * best[3].h) && putOutside()) continue;
    }
    if (!item.force && within(true)) continue;
    // En visores estrechos (1280×720, 1180×820 al 40 %), las versiones (v0..v3.0, CRASH) muestran su sigla sobre la
    // figura si no pisa otro rótulo
    if (item.badge) {
      const brief = [...item.variants].reverse().find(v => v.brief) ?? item.variants.at(-1);
      const b = brief && outside({ text: brief.text }, px, own, Infinity);
      if (b) {
        const tries = [[cx, cy], [cx, cy - h / 2 - b.h / 2 - 2], [cx, cy + h / 2 + b.h / 2 + 2]];
        const spot = tries.find(([x, y]) => !hitsPlaced(boxAt(x, y, b, 1, 1)));
        if (spot && put(b, spot[0], spot[1], boxAt(spot[0], spot[1], b, 1, 1), false)) continue;
      }
    }
    if (item.force && best) putOutside();
  }
  return out;
}

/** Grupos de figuras vecinas de una misma familia: cada uno lleva el nombre de su zona. */
export function zonesOf(boxes, near = 54) {
  const left = new Set(boxes), out = [];
  while (left.size) {
    const seed = left.values().next().value, group = [seed];
    left.delete(seed);
    for (const a of group) for (const b of left) {
      const dx = Math.max(a.x - b.x - b.w, b.x - a.x - a.w, 0), dy = Math.max(a.y - b.y - b.h, b.y - a.y - a.h, 0);
      if (Math.hypot(dx, dy) <= near) { left.delete(b); group.push(b); }
    }
    const x = Math.min(...group.map(b => b.x)), y = Math.min(...group.map(b => b.y));
    out.push({ x, y, top: group.reduce((a, b) => b.y < a.y || b.y === a.y && b.x < a.x ? b : a), w: Math.max(...group.map(b => b.x + b.w)) - x, h: Math.max(...group.map(b => b.y + b.h)) - y, size: group.length, ids: group.map(b => b.id) });
  }
  return out.sort((a, b) => b.size - a.size || a.y - b.y);
}
/** Lugares para el nombre de una zona: encima de su placa o de su primera pieza, en su esquina libre, debajo, a los lados y, si
 * sus piezas todavía no dicen su nombre, sobre ellas. */
export const zoneSpots = zone => (b, scale) => {
  const x = zone.x * scale, y = zone.y * scale, w = zone.w * scale, h = zone.h * scale, up = y - b.h / 2 - 5, down = y + h + b.h / 2 + 5;
  const across = [x + b.w / 2, x + w / 2, x + w - b.w / 2], first = zone.plate || !zone.top ? [] : [zone.top.x * scale + b.w / 2];
  return [...[...first, ...across].map(v => [v, up]), [x + b.w / 2, y + b.h / 2], ...across.map(v => [v, down]),
    ...[.15, .5, .85].flatMap(v => [[x - b.w / 2 - 6, y + h * v], [x + w + b.w / 2 + 6, y + h * v]]), [x + w / 2, y + h / 2]];
};
/** Una variante corta del título, sin partirlo: lo que va antes de un paréntesis, una barra o un punto medio. */
export function shorter(title) {
  const cut = title.replace(/\s*\(.*\)$/, "").split(/ [/·] /)[0];
  return cut !== title && cut.length > 3 && !/ · mod$/.test(title) ? cut : null;
}
