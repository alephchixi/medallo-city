/* Los nombres sobre la máquina. Reparte unos rótulos alrededor del dibujo y traza su guía hasta lo que nombran.
 * Son botones: el nombre lleva a la versión o a la pieza. Tres repartos: a los costados, arriba (en un Visor
 * angosto) y al pie de cada conjunto (en el despiece mayor, donde ya están separados). */
const NS = "http://www.w3.org/2000/svg", GAP = 4;

/** Lugares sin pisarse a lo largo de un eje: cada uno cerca de donde pide y en el mismo orden. */
export function spread(wanted, step, from, to) {
  const at = [];
  for (const v of wanted) at.push(Math.max(v, at.length ? at.at(-1) + step : from));
  for (let k = at.length - 1, top = to - step; k >= 0 && at[k] > top; k--, top = at[k + 1] - step) at[k] = top;
  if (at.length > 1 && at[0] < from) {
    const span = Math.max(0, to - step - from);
    for (let k = 0; k < at.length; k++) at[k] = from + (span * k) / (at.length - 1);
  } else if (at.length === 1 && at[0] < from) {
    at[0] = from;
  }
  return at;
}

/** El costado de cada rótulo: el de su punto. Al girar la máquina no cambia hasta que el punto pasa bien del centro, y
 * ninguna columna recibe más de los que le caben. `was` es el costado anterior (0, 1 o nada). */
export function sides(points, w, room) {
  const out = points.map(({ x, was }) => +(x > w * (was === 1 ? 0.44 : was === 0 ? 0.56 : 0.5)));
  for (const full of [0, 1]) {
    const own = [...points.keys()].filter(k => out[k] === full).sort((a, b) => (points[a].x - points[b].x) * (full ? 1 : -1));
    while (own.length > room) out[own.shift()] = 1 - full;
  }
  return out;
}

export function makeNames(host, { go, hover }) {
  const lines = host.firstElementChild, tags = new Map();
  let kind = "";
  function tag(item) {
    let t = tags.get(item.id);
    if (!t) {
      const b = document.createElement("button"), line = document.createElementNS(NS, "line");
      b.type = "button";
      b.className = "sp-name";
      b.dataset.id = item.id;
      b.append(document.createElement("small"), document.createElement("span"));
      b.onclick = () => go(item.id);
      b.onpointerenter = b.onpointerleave = b.onfocus = b.onblur = () => { const on = b.matches(":hover,:focus-visible"); line.classList.toggle("on", on); hover(on ? item.id : null); };
      tags.set(item.id, (t = { b, line }));
    }
    const key = [item.pad, item.text, item.open, item.color].join("|");
    if (t.key !== key) {
      t.key = key;
      t.b.firstChild.textContent = item.pad ?? "";
      t.b.firstChild.hidden = !item.pad;
      t.b.lastChild.textContent = t.b.title = item.text;
      t.b.dataset.decoded = String(item.open);
      t.b.style.setProperty("--zone", item.color);
      t.width = 0;
    }
    return t;
  }
  /** Pone los rótulos de `set` (`{kind, items, inner}`) en un lienzo de `w` por `h` que empieza en `top`; sin `set`, ninguno. */
  return function names(set, w, h, top) {
    host.hidden = !set?.items.length;
    if (host.hidden) return;
    const fresh = set.items.map(tag), moved = kind !== set.kind;
    if (moved || host.childElementCount !== fresh.length + 1 || fresh.some(t => t.b.parentNode !== host)) {
      kind = host.dataset.kind = set.kind;
      for (const t of fresh) { delete t.b.dataset.side; t.width = 0; }
      host.replaceChildren(lines, ...fresh.map(t => t.b));
      lines.replaceChildren(...fresh.map(t => t.line));
    }
    // se mide una vez por texto; el alto es el mismo en todos
    for (const t of fresh) if (!t.width || t.view !== w) { t.width = t.b.offsetWidth; t.height = t.b.offsetHeight; t.view = w; }
    const step = Math.max(...fresh.map(t => t.height)) + GAP;
    const put = (k, x, y, side, ex, ey) => {
      const { b, line } = fresh[k], { x: px, y: py, current } = set.items[k];
      b.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
      b.dataset.side = side;
      if (current) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
      line.classList.toggle("own", !!current);
      line.style.display = ex === undefined ? "none" : "";
      if (ex !== undefined) { line.setAttribute("x1", Math.round(ex)); line.setAttribute("y1", Math.round(ey)); line.setAttribute("x2", Math.round(px)); line.setAttribute("y2", Math.round(py)); }
    };
    if (set.kind === "under") {
      const done = [], minY = top + 4, maxY = top + h - step;
      [...set.items.keys()].sort((a, b) => set.items[a].y - set.items[b].y).forEach(k => {
        const { width } = fresh[k], x = Math.max(4, Math.min(w - width - 4, set.items[k].x - width / 2));
        const hitAt = (cand) => done.find(d => x < d.x + d.width + GAP && x + width + GAP > d.x && Math.abs(cand - d.y) < step);
        let y = Math.max(minY, Math.min(set.items[k].y, maxY));
        let tries = 0, hit;
        while (tries++ <= done.length && (hit = hitAt(y))) y = hit.y + step;
        if (y > maxY) {
          y = Math.max(minY, Math.min(set.items[k].y, maxY));
          tries = 0;
          while (tries++ <= done.length && (hit = hitAt(y))) y = hit.y - step;
          y = Math.max(minY, Math.min(maxY, y));
        }
        done.push({ x, y, width });
        put(k, x, y, "");
      });
      return;
    }
    if (set.kind === "top") {
      // tres renglones arriba: lo que está más alto, abajo, cerca de lo suyo; en cada uno, de izquierda a derecha
      const order = [...set.items.keys()].sort((a, b) => set.items[b].y - set.items[a].y), rows = [];
      for (const k of order) {
        const row = rows.find(r => r.width + fresh[k].width + GAP * 2 <= w - 12);
        if (row) { row.width += fresh[k].width + GAP * 2; row.own.push(k); } else rows.push({ width: fresh[k].width, own: [k] });
      }
      rows.forEach((row, i) => {
        const free = Math.max(0, w - 12 - row.width) / (row.own.length + 1);
        let x = 6 + free;
        for (const k of row.own.sort((a, b) => set.items[a].x - set.items[b].x)) {
          put(k, x, top + 6 + i * step, "", x + fresh[k].width / 2, top + 6 + i * step + step - GAP);
          x += fresh[k].width + GAP * 2 + free;
        }
      });
      return;
    }
    const from = top + (set.from ?? 10), to = top + h - 8, room = Math.max(1, Math.floor((to - from) / step));
    const side = sides(set.items.map((p, k) => ({ x: p.x, was: fresh[k].b.dataset.side ? +fresh[k].b.dataset.side : undefined })), w, room);
    for (const s of [0, 1]) {
      const own = [...set.items.keys()].filter(k => side[k] === s).sort((a, b) => set.items[a].y - set.items[b].y);
      const at = spread(own.map(k => set.items[k].y - step / 2), step, from, to);
      own.forEach((k, j) => {
        // cada rótulo se arrima al dibujo cuando sobra ancho; si no, se queda en el borde
        const x = s ? Math.min(w - 8 - fresh[k].width, (set.inner?.[1] ?? w) + 14) : Math.max(8, (set.inner?.[0] ?? 0) - 14 - fresh[k].width);
        put(k, x, at[j], s, s ? x : x + fresh[k].width, at[j] + (step - GAP) / 2);
      });
    }
  };
}
