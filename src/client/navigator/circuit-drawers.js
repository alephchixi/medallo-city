/* Las entradas abiertas, en columnas. Reparte uno o varios grupos en bloques de celdas del mismo tamaño y elige
 * cuántas columnas y cuántas celdas por renglón dejan ver todo más grande en un visor de W × H píxeles. Cálculo
 * puro, en unidades del circuito y desde (0, 0). */
export const CELL = { w: 300, h: 84, head: 58, gapX: 14, gapY: 12, side: 16, between: 28 };

export function arrange(counts, W, H) {
  let best = { scale: 0, boxes: [], cell: { ...CELL, per: 1 } };
  if (!counts.length) return best;
  const most = Math.max(...counts);
  for (let per = 1; per <= Math.min(4, most); per++) {
    const w = 2 * CELL.side + per * CELL.w + (per - 1) * CELL.gapX;
    const heights = counts.map((n) => CELL.head + Math.ceil(n / per) * (CELL.h + CELL.gapY) + 6);
    for (let columns = 1; columns <= counts.length; columns++) {
      const down = Array(columns).fill(0), boxes = heights.map((h) => {
        const k = down.indexOf(Math.min(...down)), box = { x: k * (w + CELL.between), y: down[k], w, h };
        down[k] += h + CELL.between;
        return box;
      });
      const width = columns * w + (columns - 1) * CELL.between, height = Math.max(...down) - CELL.between;
      const scale = Math.min(W / width, H / height);
      if (scale > best.scale) best = { scale, boxes, cell: { ...CELL, per } };
    }
  }
  return best;
}

/**
 * El circuito en un visor más alto que ancho (el teléfono): las columnas de los lados y el índice de las entradas bajan al pie,
 * en dos repisas de dos familias, y todo se ve más grande. Ninguna familia ocupa el ancho entero, así que su título siempre
 * puede acercarla. Devuelve el lugar nuevo de cada pieza movida y de cada entrada.
 */
export function stacked(nodes, clusters) {
  const users = ["user", "profile", "profile-tag"], east = Math.max(...nodes.filter((n) => n.group === "api").map((n) => n.x + n.w));
  const side = (n) => users.includes(n.group) ? 0 : n.group === "territory" ? 1 : n.x > east ? 2 : -1;
  const groups = [[], [], []], rest = [];
  for (const n of nodes) { const k = side(n); (k < 0 ? rest : groups[k]).push(n); }
  for (const list of groups) list.sort((a, b) => a.y - b.y || a.x - b.x);
  const from = Math.min(...rest.map((n) => n.x)), to = Math.max(...rest.map((n) => n.x + n.w)), width = Math.max(1960, to - from);
  const gap = 12, between = 56, left = (from + to - width) / 2, places = new Map(), room = width - between - 3 * gap;
  let y = Math.max(...rest.map((n) => n.y + n.h));
  /** Una repisa: cada bloque lleva encima 130 unidades para el título de su familia. */
  const shelf = (...blocks) => {
    y += 130;
    let x = left, deep = 0;
    for (const { list, per, w, h } of blocks) {
      list.forEach((n, i) => places.set(n.id, { x: x + (i % per) * (w + gap), y: y + Math.floor(i / per) * (h + gap), w, h }));
      x += per * w + (per - 1) * gap + between;
      deep = Math.max(deep, Math.ceil(list.length / per) * (h + gap) - gap);
    }
    y += deep;
  };
  shelf({ list: groups[0], per: 3, w: room / 5, h: 72 }, { list: groups[1], per: 2, w: room / 5, h: 72 });
  // una entrada dice siempre su nombre y se toca con el dedo: pide más ancho y más alto que una pieza
  const wide = room * .225;
  shelf({ list: clusters.map((c) => ({ id: "@" + c.ownerId })), per: 3, w: wide, h: 142 }, { list: groups[2], per: 2, w: (room - 3 * wide) / 2, h: 100 });
  return places;
}
