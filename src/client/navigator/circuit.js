import { wirePorts } from '../../domain/circuit-wire.mjs';
import { el, svg, button, pickable, fold } from "./mode-dom.js";
import { reciprocal } from '../../domain/relation-direction.mjs';
import * as codex from "./codex.js";
import { layoutLabels, shorter, zonesOf, zoneSpots, LEADING, SUB } from "./circuit-labels.js";
import { arrange, stacked } from "./circuit-drawers.js";
import { arrowheads, pathTips } from "./circuit-arrows.js";
import { named as titled } from "./search.js";
import { opening } from "./opens-with.js";

export function makeCircuit(data, { choose, flow, selection, filtered }) {
  // Familias y tintas llegan con los datos del circuito (colores, formas y rótulos distinguen cada categoría)
  const lanes = new Map(), pairs = new Map();
  for (const edge of data.circuit.edges) {
    const key = [edge.a, edge.b].sort().join("/");
    if (!pairs.has(key)) pairs.set(key, []);
    pairs.get(key).push(edge);
  }
  for (const pair of pairs.values()) pair.forEach((edge, i) => lanes.set(edge, 8 * (i - (pair.length - 1) / 2)));
  const d = data.circuit,
    families = d.families,
    worldInk = d.inks,
    family = (n) =>
      families.find((f) => f[1].split(" ").includes(n.group)) ?? families.at(-1),
    // Lo cifrado se distingue también de oído, por su familia y su lugar en ella
    sealedNames = new Map(),
    sealedName = (n) => {
      if (!sealedNames.size) for (const f of families) {
        const all = d.nodes.filter((m) => family(m) === f);
        all.forEach((m, i) => sealedNames.set(m.id, `Sin decodificar. ${f[0]}, ${i + 1} de ${all.length}`));
      }
      return sealedNames.get(n.id);
    },
    root = document.querySelector("#circuit-view").content.firstElementChild.cloneNode(true),
    parts = document.querySelector("#circuit-parts").content,
    bar = root.querySelector(".nav-mode-tools"),
    search = bar.querySelector("input"),
    [chips, all] = bar.querySelectorAll("[data-families],[data-unfold]"),
    relationKeys = bar.querySelector("[data-relations]"),
    status = root.querySelector(".nav-mode-status"),
    board = root.querySelector("svg"),
    s = { root, zoom: 1, x: 0, y: 0, scroll: 0 },
    opened = new Set(), folded = new Set();
  // La familia elegida en «Filtros»; "all" es el circuito entero
  let zone = "all", relation = "all";
  const byId = new Map(d.nodes.map((n) => [n.id, n])),
    clusterOf = new Map(
      d.clusters.flatMap((c) => c.memberIds.map((id) => [id, c.ownerId])),
    ),
    // Las figuras del circuito y, bajo el chasis, el índice de las entradas; en un visor alto, los lados bajan al pie
    figures = d.nodes.filter((n) => !clusterOf.has(n.id)),
    wide = new Map(d.clusters.map((c) => ["@" + c.ownerId, { x: c.x, y: c.y, w: c.width, h: c.height }]));
  let column = null;
  const colours = new Map(
    d.nodes.filter((n) => n.v).map((n, i) => [n.id, worldInk[i % 8]]),
  );
  // Sin decodificar, token dinámico `--c-undecoded` por acabado; con señal, color apagado
  let undecoded = "#75897f";
  const readUndecoded = () => {
    if (!root.isConnected) return;
    const v = getComputedStyle(root).getPropertyValue("--c-undecoded").trim();
    undecoded = v || "#75897f";
  };
  const ctm = (el) => { const m = el.getScreenCTM?.(); return m && m.a ? m : null; };
  const fullInk = (n) => colours.get(n.id) ?? d.layers[n.layer]?.ink ?? family(n)[2];
  const ink = (n) => {
    const st = n.group === "drawer" ? 2 : codex.nodeState(n.owner ?? n.id);
    return st === 2 ? fullInk(n) : st === 1 ? fullInk(n) + "88" : undecoded;
  };
  const nameOf = (id) => codex.title(id);
  const textOf = (id) => codex.nodeText(id);
  const drawerIndex = new Map(d.clusters.map((c, i) => [c.ownerId, i + 1]));
  const drawerLabel = (n) => {
    const verb = n.isOpen ? "Plegar" : "Desplegar";
    return textOf(n.owner) ? `${verb} entradas de ${n.title}` : `${verb} entradas sin decodificar, grupo ${drawerIndex.get(n.owner) ?? 1} de ${d.clusters.length}`;
  };
  all.onclick = () => {
    const full = all.getAttribute("aria-pressed") === "true";
    opened.clear(); folded.clear();
    for (const c of d.clusters) (full ? folded : opened).add(c.ownerId);
    render(true);
  };
  const setZone = (value) => { zone = value; folded.clear(); opened.clear(); render(true); };
  chips.onclick = e => {
    const b = e.target.closest("button");
    if (b) setZone(zone === b.value ? "all" : b.value);
  };
  const mini = root.querySelector(".nav-circuit-mini");
  const map = mini.firstElementChild, background = map.firstElementChild, frame = map.lastElementChild;
  let mapDirty = true, miniFrame = 0, resizing = false, boardRect = null, miniRect = null, statusOverlayH = 0, fontSig = "";
  let divideObserver = null, lastDivideTick = 0;
  const isDividing = () => Boolean(root.closest("[data-dividing]"));
  function miniView() {
    if (!mini.clientWidth) return;
    if (mapDirty && !isDividing()) {
      mapDirty = false;
      map.setAttribute("viewBox", extent(visible).join(" "));
      background.replaceChildren(...groups.map(({n,match}) => svg("rect", {
        x:n.x, y:n.y, width:n.w, height:n.h, fill:ink(n), opacity:match ? 1 : .25,
      })));
    }
    const v = board.viewBox.baseVal;
    for (const key of ["x","y","width","height"]) frame.setAttribute(key, v[key]);
  }
  const scheduleMini = () => { if (!miniFrame) miniFrame = requestAnimationFrame(() => { miniFrame = 0; miniView(); }); };
  // El minimapa mueve el encuadre; el ratón o el dedo ponen el centro donde tocan
  const steer = e => {
    const m = ctm(map);
    if (!m) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()), v = board.viewBox.baseVal;
    s.x += p.x - v.x - v.width / 2; s.y += p.y - v.y - v.height / 2;
    camera();
  };
  mini.onpointerdown = e => { if (e.button) return; e.preventDefault(); mini.setPointerCapture(e.pointerId); steer(e); };
  mini.onpointermove = e => { if (mini.hasPointerCapture(e.pointerId)) steer(e); };
  let lent = null;
  const sheet = () => coarse.matches && Boolean(root.closest('[data-sheet][data-tab="visor"]'));
  function readFontAndRects() {
    boardRect = board.getBoundingClientRect();
    miniRect = mini.clientWidth ? mini.getBoundingClientRect() : null;
    const st = getComputedStyle(root);
    const nextUnit = Math.max(1, parseFloat(st.getPropertyValue("--u")) || 1);
    const nextFont = "500 100px " + st.getPropertyValue("--font-sans");
    const nextSig = nextUnit + "|" + nextFont;
    if (nextSig !== fontSig) {
      fontSig = nextSig;
      unit = nextUnit;
      pen.font = nextFont;
      widths.clear();
      stale = true;
    }
    statusOverlayH = board.clientHeight > 0 && board.clientHeight < 360 && getComputedStyle(status).position === "absolute" ? (status.offsetHeight || 22) + 18 : 0;
  }
  function onResize(force = false) {
    if (!board.clientWidth || !visible.length) return;
    const consoleRoot = root.closest(".mc-n4");
    if (consoleRoot && !divideObserver) {
      divideObserver = new MutationObserver(() => { if (!isDividing()) onResize(true); });
      divideObserver.observe(consoleRoot, { attributes: true, attributeFilter: ["data-dividing"] });
    }
    const dividing = !force && isDividing();
    const now = performance.now();
    if (dividing && now - lastDivideTick < 67) return;
    if (dividing) lastDivideTick = now;
    readFontAndRects();
    mapDirty = true;
    resizing = true;
    try {
      // En el teléfono, la ficha de lo tocado le quita alto al dibujo: se acerca a la pieza y, al cerrarla, vuelve
      // adonde estaba
      const half = sheet(), at = half && positions.get(selection().id);
      if (at && !lent) {
        lent = seen;
        const kin = zones.find(z => z.members.includes(at.id))?.members.map(id => positions.get(id)).filter(m => m && Math.abs(m.x - at.x) < 1.2 * at.w && Math.abs(m.y - at.y) < 3 * at.h);
        return fit(kin?.length ? kin : [at], 40);
      }
      if (!half && lent) {
        const back = lent;
        lent = null;
        if (tall === isTall()) return fit(...back);
      }
      // con la vista sin mover, el dibujo vuelve a llenar su lugar; si ya se acercó o se arrastró, se queda donde está
      if (!half && !dividing && tall !== isTall()) render(true);
      else if (seen && s.zoom === 1 && !s.x && !s.y) { const slide = glide; glide = false; fit(...seen); glide = slide; }
      else camera();
    } finally {
      resizing = false;
      if (!dividing) scheduleMini();
    }
  }
  const resize = new ResizeObserver(() => onResize(false));
  resize.observe(board);
  resize.observe(mini);
  document.addEventListener("mcs-acabado", () => {
    readUndecoded();
    if (groups.length) s.refresh();
  });
  // la escala desde la que una entrada en columnas se lee entera
  const LEAST = .5;
  let fresh = null, seen = null;
  let bounds = [-570, -180, 2400, 1600],
    visible = [],
    positions = new Map(),
    edges = [],
    groups = [],
    drawers = [];
  const camera = () => {
    board.setAttribute(
      "viewBox",
      `${bounds[0] + s.x} ${bounds[1] + s.y} ${bounds[2] / s.zoom} ${bounds[3] / s.zoom}`,
    );
    root.dataset.zoom = String(s.zoom);
    if (!board.clientWidth) return;
    if (resizing || isDividing()) scheduleMini();
    else miniView();
    refresh();
  };

  // Los nombres, por niveles de acercamiento
  let unit = 0, frameId = 0, hovered = null, zones = [], over, wires, hits, quiet = new Set();
  const coarse = matchMedia("(pointer:coarse)"), heads = new Map(), labels = new Map(), widths = new Map(), pen = document.createElement("canvas").getContext("2d");
  const measure = text => {
    if (!widths.has(text)) widths.set(text, pen.measureText(text).width / 100);
    return widths.get(text);
  };
  // sin la letra cargada, el ancho medido sería el de otra
  document.fonts?.load("500 100px 'IBM Plex Sans'", "Aá").then(() => { widths.clear(); if (groups.length) relabel(); }, () => {});
  // desplazarse no recalcula nombres: solo muestra los que entran en la vista y guarda los que salen
  let stale = true, named = 0;
  const refresh = () => { frameId ||= requestAnimationFrame(() => { frameId = 0; label(); }); };
  const relabel = () => { stale = true; refresh(); };
  const shapeOf = g => g.dataset.shape;
  // la cifra no es una palabra: si no cabe entera, se acorta
  const cut = cipher => [cipher, cipher.slice(0, 6), cipher.slice(0, 4)].map(text => ({ text: text.trim() }));
  /** Lo que puede decir una pieza, de lo más completo a lo más breve. */
  function variantsOf({ n }, scale) {
    const known = textOf(n.id), title = nameOf(n.id), out = [];
    if (!known) return cut(title);
    if (scale > .8 * unit && !clusterOf.has(n.id)) out.push({ head: family(n)[0].toUpperCase(), text: title, foot: known.g });
    if (known.g && scale > .45 * unit) out.push({ text: title, foot: known.g });
    out.push({ text: title });
    // el kernel y la entrada de cada dependencia cuelgan de su ciudad: con el circuito entero basta su clase
    const brief = n.group === "ext-kernel" || n.group === "io" ? title.split(" ")[0] : shorter(title);
    if (brief) out.push({ text: brief, brief: true });
    if (known.g) out.push({ text: known.g, brief: true });
    return out;
  }
  function label() {
    if (!board.clientWidth || !groups.length) return;
    const mat = ctm(board);
    if (!mat) return;
    const scale = mat.a;
    if (!stale && unit && scale === named) { settle(scale); return; }
    stale = false; named = scale;
    if (!unit) readFontAndRects();
    // Grosores y puntas, uno por grupo y en píxeles de pantalla. Se ajustan por escalones: entre dos, el trazo varía menos de
    // un 9 %, que no se ve, y el navegador no recalcula cientos de trazos en cada cuadro
    const close = scale >= .5 * unit, step = 2 ** (Math.round(4 * Math.log2(scale)) / 4), weight = [step, close, coarse.matches, unit].join();
    if (board.dataset.weight !== weight) {
      board.dataset.weight = weight;
      root.classList.toggle("nav-close", close);
      wires.style.strokeWidth = (close ? 1.3 : 1) / step;
      hits.style.strokeWidth = (coarse.matches ? 22 : 12) / step;
      const arrow = board.querySelector("marker"), head = (close ? 8.5 : 7) * unit / step;
      arrow.setAttribute("markerWidth", head); arrow.setAttribute("markerHeight", head);
      for (const { p, tips } of heads.values()) p.setAttribute("d", close ? arrowheads(tips, head) : "");
    }
    // Ningún nombre baja de 11 píxeles, tampoco el renglón menor
    const px = Math.round(4 * Math.min(15, Math.max(11, 8.6 + 3.2 * scale / unit))) / 4 * unit, minor = Math.max(SUB, 11 * unit / px);
    const sel = selection(), near = new Set(), ends = new Set(), solid = [], flowing = flow().relations;
    // con una circulación, una búsqueda o un filtro que deja pocas piezas, todas dicen su nombre
    const matched = groups.filter(x => x.match), few = matched.length < groups.length && matched.length <= 24;
    for (const row of edges) {
      const { e, ids, shown } = row;
      if (!shown) continue;
      // los nombres exteriores esquivan los trazos que se están leyendo
      if (flowing || row.p.classList.contains("nav-connected")) solid.push(...trail(row));
      if (sel.kind === "relation") { if (ids.includes(sel.id)) { ends.add(e.a); ends.add(e.b); } }
      else if (e.a === sel.id) near.add(e.b);
      else if (e.b === sel.id) near.add(e.a);
    }
    // de lejos, el título de cada familia va primero, aunque cubra sus piezas: es lo que se toca para acercarla
    const items = [], mono = text => text.length * .645, map = scale < .3 * unit;
    for (const row of groups) {
      const { n, g, match } = row, shape = shapeOf(g), body = shape === "tri" || shape === "itri" ? { ...n, h: n.h - 18 } : n;
      if (shape !== "hull" && (match || !few)) solid.push(body);
      if (!match) continue;
      const told = n.id === sel.id || ends.has(n.id) || n.id === hovered, tagged = Boolean(n.v), known = codex.nodeState(n.id) === 2;
      if (shape === "hull" && !told) continue;
      // las diecinueve piezas del Pachaboard dicen su nombre juntas, cuando caben; antes, la que se toca
      if (n.group === "kernel" && !told && !few && scale < .62 * unit) continue;
      items.push({ id: n.id, shape: shape === "hull" ? null : shape, x: body.x, y: body.y, w: body.w, h: body.h, variants: variantsOf(row, scale),
        slack: near.has(n.id) ? .2 : n.v === 1 ? .4 : 0, force: (told || few) && known, badge: tagged && known,
        around: (near.has(n.id) && !map || n.v === 1) && known || (shape === "tri" || shape === "itri") && scale > .62 * unit && "column",
        rank: n.id === hovered ? 0 : told ? 1 : near.has(n.id) && known ? 3 : tagged ? 4 : known ? 10 - Math.min(4, n.w * n.h / 4000) : 20 });
    }
    for (const { n } of drawers) {
      const text = textOf(n.owner), count = (n.found === n.total ? "" : n.found + " de ") + n.total + " entradas", version = text?.g ? text.g + " · " : "";
      // una entrada que ya se lee en la lista no repite su nombre en el índice
      if (n.muted || !n.panel && n.isOpen) continue;
      solid.push(n.panel ? { ...n, h: n.head } : n);
      items.push({ id: "@" + n.id, shape: "rect", x: n.x, y: n.y, w: n.w, h: n.panel ? n.head : n.h, rank: 5,
        variants: !text ? cut(n.title) : [{ text: version + n.title + " · " + count, one: true }, { text: n.title, foot: version + count }, { text: n.title + " · " + count, one: true }, ...(n.found < n.total ? [{ text: n.title + " · " + n.found + " de " + n.total }] : []), { text: n.title }] });
    }
    zones.forEach((z, i) => items.push({
      id: "zone" + i, x: z.x, y: z.y, w: z.w, h: z.h,
      rank: (z.core && scale >= .62 * unit ? 11 : map ? 2.5 : 6) + i / 100,
      max: (map ? 98 : 152) * unit, measure: mono, calm: true, pad: 6,
      own: z.core ? (scale < .62 * unit ? z.members : null) : map ? (z.members.length ? z.members : z.ids) : null,
      spots: z.spots ?? zoneSpots(z), variants: [{ text: z.name }],
    }));
    const line = sel.kind === "relation" && edges.find(x => x.shown && x.ids.includes(sel.id));
    const said = line && codex.relationText(sel.id)?.l;
    if (said) items.push({ id: "told", x: 0, y: 0, w: 0, h: 0, rank: 2, force: true, variants: [{ text: said }],
      spots: (b, k) => { const length = line.p.getTotalLength(); return [.5, .4, .6, .3, .7, .2, .8, .1, .9].flatMap(t => { const p = line.p.getPointAtLength(length * t), up = b.h / 2 + 5; return [0, -up, up].map(v => [p.x * k, p.y * k + v]); }); } });
    const placed = layoutLabels(items, solid, scale, px, measure, s.zoom === 1 ? bounds : null, minor);
    for (const [id, own] of labels) {
      const at = placed.get(id), { text } = own;
      // una pieza sin nombre a la vista es una pastilla llena, no una caja vacía
      const bare = Boolean(own.g) && own.g.dataset.shape !== "hull" && (!at || at.loose && !at.lines.some(l => l.at));
      if (own.g && own.bare !== bare) { own.bare = bare; own.g.classList.toggle("nav-bare", bare); quiet[bare ? "add" : "delete"](id); }
      if (!at) { if (own.shown) { own.shown = false; text.style.display = "none"; } continue; }
      if (!own.shown) { own.shown = true; text.style.display = ""; }
      own.at = at;
      const key = at.lines.map(l => (l.sub ? "\u0001" : "") + (l.size ?? "") + l.t + (l.at ? l.at.map(Math.round) : "")).join("\n") + "|" + at.loose + minor;
      if (own.key !== key) {
        own.key = key;
        text.classList.toggle("nav-loose", at.loose || id[0] === "@");
        const stacked = at.lines.filter(l => !l.at).length;
        // renglones fijos: al acercarse solo cambian texto y posición, nunca los elementos del circuito
        own.rows.forEach((row, i) => {
          const l = at.lines[i];
          row.firstChild.data = l?.t ?? "";
          row.setAttribute("class", l?.sub ? "nav-sub" : "");
          row.style.fontSize = l?.sub ? minor * 10 + "px" : l?.size ? l.size * 10 + "px" : "";
          row.setAttribute("x", l?.at ? (l.at[0] / px * 10).toFixed(2) : 0);
          if (l) row.setAttribute("y", ((l.at ? l.at[1] / px * 10 : (i - (stacked - 1) / 2) * LEADING * 10) + 3.5 * (l.sub ? minor : l.size ?? 1)).toFixed(2));
        });
      }
      const place = `translate(${at.x.toFixed(2)} ${at.y.toFixed(2)}) scale(${(px / scale / 10).toFixed(6)})`;
      if (own.place !== place) { own.place = place; text.setAttribute("transform", place); }
    }
    root.classList.toggle("nav-hushed", quiet.size > 0 && zones.length > 0 && !drawers.some(({ n }) => n.panel));
    settle(scale);
  }
  function settle(scale) {
    const all = boardRect ?? board.getBoundingClientRect();
    const vb = board.viewBox.baseVal, across = (all.width / 2 + 240 * unit) / scale, down = (all.height / 2 + 60 * unit) / scale;
    for (const own of labels.values()) if (own.shown) {
      const off = Math.abs(own.at.x - vb.x - vb.width / 2) > across || Math.abs(own.at.y - vb.y - vb.height / 2) > down;
      if (own.off !== off) own.text.toggleAttribute("data-off", own.off = off);
    }
    // El minimapa se aparta si tapa la pieza elegida
    const pick = groups.find(({ n }) => n.id === selection().id)?.n;
    const box = miniRect ?? (mini.clientWidth ? mini.getBoundingClientRect() : null);
    if (pick && box && box.width) {
      const m = ctm(board);
      if (!m) return;
      const x = pick.x * m.a + m.e, y = pick.y * m.d + m.f, under = side => x < side + box.width + 14 && x + pick.w * m.a > side && y + pick.h * m.d > box.top;
      root.classList.toggle("nav-mini-left", under(all.right - box.width - 14) && !under(all.left));
    } else if (!vb.width || !pick) root.classList.remove("nav-mini-left");
  }
  /** Un rótulo listo para escribirse: sus renglones existen desde el principio. */
  function write(id, ink, cls, g) {
    const text = parts.getElementById("circuit-label").cloneNode(true), rows = [];
    text.removeAttribute("id");
    text.dataset.label = id;
    text.style.setProperty("--ink", ink);
    if (cls) {
      text.classList.add(cls);
      if (cls === "nav-zone") {
        text.style.strokeWidth = "5.5px";
        text.style.pointerEvents = "bounding-box";
      }
    }
    for (let i = 0; i < 6; i++) {
      const row = svg("tspan", { x: 0 });
      row.append("");
      rows.push(row);
    }
    text.append(...rows);
    text.style.display = "none";
    over.append(text);
    labels.set(id, { text, rows, shown: false, g });
    return text;
  }
  /** Un trazo como una fila de puntos, para que los nombres no le pasen por encima. */
  function trail(row) {
    if (!row.trail) {
      row.trail = [];
      const length = row.p.getTotalLength();
      for (let t = 0; t <= length; t += 16) { const p = row.p.getPointAtLength(t); row.trail.push({ x: p.x - 8, y: p.y - 8, w: 16, h: 16, wire: true }); }
    }
    return row.trail;
  }
  // La disposición que deje ver el circuito entero a mayor tamaño
  let tall = false;
  const isTall = () => {
    const w = board.clientWidth, h = board.clientHeight;
    // en un visor angosto, como el de una tableta de pie, la disposición alta gana antes: sus entradas dicen el nombre
    return Boolean(w && h) && (w < 480 ? .98 : 1.15) * w < h;
  };
  /* Caja de una lista de piezas; con `air`, deja además esos píxeles para los nombres que van por fuera. */
  function extent(list, air = 0) {
    const x = Math.min(...list.map(n => n.x)), y = Math.min(...list.map(n => n.y));
    const w = Math.max(...list.map(n => n.x + n.w)) - x, h = Math.max(...list.map(n => n.y + n.h)) - y;
    const scale = air && Math.min(board.clientWidth / w, board.clientHeight / h) || 1, pad = Math.max(24, air / scale);
    const padB = air && statusOverlayH && list.length >= 25 ? Math.max(pad, (air + statusOverlayH) / scale) : pad;
    const W = Math.max(200, w + 2 * pad), H = Math.max(160, h + pad + padB);
    return [x + w / 2 - W / 2, y + h / 2 - H / 2 + (padB - pad) / 2, W, H];
  }
  const fit = (list, air = 26, least = 0) => {
    if (!list.length) return;
    seen = [list, air, least];
    const from = glide && board.clientWidth ? ctm(board) : null;
    bounds = extent(list, air);
    // lo que no cabe legible empieza por arriba a la izquierda, a su tamaño, y se recorre arrastrando
    if (least && board.clientWidth && Math.min(board.clientWidth / bounds[2], board.clientHeight / bounds[3]) < least) {
      const pad = 14 / least;
      bounds = [Math.min(...list.map(n => n.x)) - pad, Math.min(...list.map(n => n.y)) - pad, board.clientWidth / least, board.clientHeight / least];
    }
    s.x = s.y = 0;
    s.zoom = 1;
    camera();
    ease(from);
  };
  // El encuadre final queda puesto de una vez; el dibujo llega hasta él deslizándose
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let glide = false;
  function ease(from, time = 260) {
    if (!from || still.matches || !board.isConnected) return;
    const cur = ctm(board);
    if (!cur) return;
    const m = cur.inverse().multiply(from);
    if (Math.abs(m.a - 1) < .002 && Math.hypot(m.e, m.f) * cur.a < 1) return;
    // un salto grande empieza cerca del final: pintar el circuito entero a la escala de salida trabaría la llegada
    const k = Math.max(.55, Math.min(1.6, m.a)), v = board.viewBox.baseVal;
    const [e, f] = k === m.a ? [m.e, m.f] : [(v.x + v.width / 2) * (1 - k), (v.y + v.height / 2) * (1 - k)];
    for (const layer of board.querySelectorAll(":scope > g"))
      layer.animate([{ transform: `matrix(${k},0,0,${k},${e},${f})` }, { transform: "matrix(1,0,0,1,0,0)" }], { duration: time, easing: "cubic-bezier(.2,.7,.2,1)" });
  }
  const incident = document.getElementById("circuit-incident"), options = document.getElementById("circuit-options");
  const list = options.querySelector("div"), back = options.lastElementChild;
  let previous, origin, seat, alternatives = [];
  function dismiss() {
    options.hidden = true;
    alternatives = [];
    list.replaceChildren();
  }
  s.leave = () => {
    dismiss();
    if (typing) { clearTimeout(typing); typing = 0; s.dirty = 2; }
  };
  function showChoices(matches, target) {
    const items = new Map();
    for (const edge of matches) for (const id of edge.ids) items.set(id, edge.e);
    if (!items.size) return;
    previous = selection();
    origin = target;
    seat = [s.x, s.y, s.zoom, bounds, seen];
    alternatives = [...items.keys()];
    list.replaceChildren();
    for (const [id,e] of items) {
      const text = codex.relationText(id);
      const label = text ? text.l + " · " + nameOf(e.a) + " → " + nameOf(e.b) : "Conexión cifrada · " + codex.cipher(id);
      // Si un extremo de la conexión queda fuera del encuadre, la vista se abre hasta mostrar los dos
      const b = button(label, () => {
        choose("relation", id);
        const v = board.viewBox.baseVal, ends = [e.a, e.b].map((id) => positions.get(id) ?? positions.get("@" + clusterOf.get(id))).filter(Boolean);
        if (ends.some((n) => n.x < v.x || n.y < v.y || n.x + n.w > v.x + v.width || n.y + n.h > v.y + v.height)) fit(ends);
      });
      if (text) b.append(el("small", id));
      b.dataset.relation = id;
      list.append(b);
    }
    options.hidden = false;
    list.firstChild.focus();
  }
  back.onclick = () => {
    dismiss();
    choose(previous.kind, previous.id);
    [s.x, s.y, s.zoom, bounds, seen] = seat;
    camera();
    (origin?.isConnected ? origin : board).focus({preventScroll:true});
  };
  incident.onclick = () => showChoices(neighbours(selection().id), incident);
  const neighbours = id => edges.filter(x => x.shown && (x.e.a === id || x.e.b === id) && x.ids.length);
  function render(refit = false) {
    readUndecoded();
    if (board.clientWidth) readFontAndRects();
    if (options.contains(document.activeElement)) board.focus({preventScroll:true});
    dismiss();
    const focus = board.contains(document.activeElement) ? document.activeElement.closest("[data-record],[data-cluster]")?.dataset : null;
    board.replaceChildren();
    edges = [];
    groups = [];
    drawers = [];
    labels.clear();
    heads.clear();
    delete board.dataset.weight;
    hovered = null;
    positions = new Map();
    board.append(parts.getElementById("circuit-defs").cloneNode(true));
    // Se busca también en alias, con tolerancia y en lo que sigue en cifra
    const needle = fold(search.value.trim()),
      keys = needle && titled(needle, () => { if (needle === fold(search.value.trim())) render(true); }),
      currentFlow = flow(),
      matches = (n) =>
        (zone === "all" || zone.split(" ").includes(n.group)) &&
        (!needle || keys?.has("n-" + n.id) ||
          (textOf(n.id) && fold(textOf(n.id).t + " " + (textOf(n.id).k ?? "") + " " + n.id).includes(needle))) &&
        (!currentFlow.nodes || currentFlow.nodes.has(n.id));
    const scoped = Boolean(needle || currentFlow.nodes || zone !== "all"), wanted = scoped ? d.nodes.filter(matches) : d.nodes;
    // Hasta veinticuatro piezas, todas se abren y dicen su nombre. Una capa mayor se lee sobre el circuito: cada
    // entrada cuenta cuántas tiene y las abre en columnas; si casi todo está en las entradas, se abren de una vez
    const large = wanted.length > 24, within = wanted.filter((n) => clusterOf.has(n.id)), listed = scoped && large && (wanted.length - within.length) * 4 < within.length;
    const active = new Set(opened);
    if (scoped && (!large || listed)) for (const n of within) if (!folded.has(clusterOf.get(n.id))) active.add(clusterOf.get(n.id));
    all.setAttribute("aria-pressed", active.size === d.clusters.length ? "true" : active.size ? "mixed" : "false");
    // En un visor alto (teléfono) lo encontrado va en dos columnas bajo el circuito, y todo se ve más grande
    tall = isTall();
    const places = tall ? column ??= stacked(figures, d.clusters) : wide;
    const base = [...figures.map((n) => places.get(n.id) ?? n), ...d.clusters.map((c) => places.get("@" + c.ownerId))];
    const baseTop = Math.min(...base.map((n) => n.y)), baseRight = Math.max(...base.map((n) => n.x + n.w)), baseBottom = Math.max(...base.map((n) => n.y + n.h));
    const lanesY = tall ? [baseBottom + 80, baseBottom + 80] : [baseTop];
    // Una búsqueda, un filtro o una circulación abren la entrada solo con lo que encontraron: en lista y con el nombre a la vista
    const inScope = (c) => c.memberIds.map((id) => byId.get(id)).filter((n) => n && (!scoped || matches(n)));
    const found = new Set(large ? [] : d.clusters.filter((c) => active.has(c.ownerId) && !opened.has(c.ownerId)));
    // con muchas, la entrada va sin encabezado y cada nombre tiene dos renglones
    const crowd = [...found].reduce((sum, c) => sum + inScope(c).length, 0) > 7;
    const panels = [];
    d.clusters.forEach((c) => {
      const isOpen = active.has(c.ownerId), members = inScope(c);
      positions.set("@" + c.ownerId, { id: c.ownerId, ...places.get("@" + c.ownerId), title: nameOf(c.ownerId), group: "drawer", owner: c.ownerId, isOpen,
        found: scoped ? members.length : c.memberIds.length, total: c.memberIds.length, muted: scoped && !members.length });
      if (isOpen && !found.has(c)) panels.push({ c, members: opened.has(c.ownerId) && !members.length ? c.memberIds.map((id) => byId.get(id)) : members });
    });
    const place = (c, box, members, cell) => {
      positions.set("#" + c.ownerId, { ...positions.get("@" + c.ownerId), id: c.ownerId + "#", ...box, head: cell.head, panel: true });
      members.forEach((n, i) => positions.set(n.id, { ...n, x: box.x + 16 + (i % cell.per) * (cell.w + 14), y: box.y + cell.head + Math.floor(i / cell.per) * (cell.h + 12), w: cell.w, h: cell.h }));
    };
    [...found].forEach((c, i) => {
      const lane = i % lanesY.length, members = inScope(c),
        cell = tall ? { w: 658, h: 170, per: 1, head: 76 } : crowd ? { w: 820, h: 170, per: 1, head: 14 } : { w: 680, h: 126, per: 1, head: 62 },
        h = cell.head + 10 + members.length * (cell.h + 12);
      place(c, { x: tall ? -62 + lane * 714 : baseRight + 60, y: lanesY[lane], w: cell.w + 32, h }, members, cell);
      lanesY[lane] += h + 24;
    });
    const { boxes, cell } = arrange(panels.map((x) => x.members.length), board.clientWidth || 900, board.clientHeight || 600);
    panels.forEach(({ c, members }, i) => place(c, { ...boxes[i], x: baseRight + 120 + boxes[i].x, y: baseTop + boxes[i].y }, members, cell));
    for (const n of d.nodes)
      if (!clusterOf.has(n.id)) positions.set(n.id, { ...n, ...places.get(n.id) });
    visible = [...positions.values()];
    const reads = (e, a, b) =>
      ((!needle && zone === "all") || matches(a) || matches(b)) &&
      (!currentFlow.nodes || currentFlow.relations || (matches(a) && matches(b))) &&
      (relation === "all" || relation === e.kind) &&
      (!currentFlow.relations || e.ids.some((id) => currentFlow.relations.has(id)));
    let plates;
    const backgrounds = svg("g"),
      cards = svg("g");
    wires = svg("g");
    hits = svg("g");
    over = svg("g", { class: "nav-circuit-over" });
    board.append(backgrounds, wires, hits, cards, over);
    plates = svg("g", { class: "nav-plates", "aria-hidden": "true" });
    backgrounds.append(plates);
    for (const n of visible.filter((n) => n.group === "drawer")) {
      write("@" + n.id, fullInk(byId.get(n.owner)));
      if (n.panel) {
        drawers.push({ n, g: null });
        backgrounds.append(svg("rect", { x: n.x, y: n.y, width: n.w, height: n.h, rx: 12, class: "nav-panel", stroke: fullInk(byId.get(n.owner)) }));
        continue;
      }
      const g = parts.getElementById("circuit-drawer").cloneNode(true);
      g.removeAttribute("id");
      g.dataset.cluster = n.owner;
      if (n.muted) g.classList.add("nav-muted");
      g.classList.toggle("nav-out", n.isOpen);
      g.setAttribute("transform", `translate(${n.x} ${n.y})`);
      const shape = g.firstElementChild;
      shape.setAttribute("width", n.w);
      shape.setAttribute("height", n.h);
      shape.setAttribute("stroke", fullInk(byId.get(n.owner)));
      g.setAttribute("aria-expanded", String(n.isOpen));
      pickable(g, drawerLabel(n), () => unfold(n.owner, !n.isOpen));
      backgrounds.append(g);
      drawers.push({ n, g });
    }
    for (const e of d.edges) {
      const a = positions.get(e.a),
        b = positions.get(e.b);
      if (!a || !b) continue;
      const moved = clusterOf.has(e.a) || clusterOf.has(e.b) || places.has(e.a) || places.has(e.b) || lanes.get(e);
      const colour = currentFlow.relations && currentFlow.ink || ink(a),
        p = svg("path", {
          d: moved ? wirePorts(a, b, lanes.get(e)) : e.path,
          fill: "none",
          stroke: colour,
          "marker-start": reciprocal(e.kind) ? "url(#nav-circuit-arrow)" : "",
          "marker-end": e.ids.length ? "url(#nav-circuit-arrow)" : "",
          "data-a": e.a,
          "data-b": e.b,
          "data-record": e.ids[0] ?? "",
          "data-rel-kind": e.kind,
        });
      p.classList.add("nav-edge");
      p.dataset.relations = e.ids.join(" ");
      if (
        ["tension", "analogy", "fork-proposed", "imbues", "situates"].includes(
          e.kind,
        )
      )
        p.setAttribute(
          "stroke-dasharray",
          e.kind === "tension" ? "7 3" : "2 4",
        );
      const label = (e.ids.length && codex.relationText(e.ids[0])?.l) || (codex.relationState(e.ids[0]) === 2 ? d.relationKinds[e.kind] ?? e.kind : codex.cipher(e.ids[0] ?? e.a + e.b, 4, 10));
      p.dataset.decoded = String(e.ids.length ? codex.relationState(e.ids[0]) : 2);
      p.append(svg("title"));
      p.firstChild.textContent = label;
      const ids = e.ids.filter(id => !currentFlow.relations || currentFlow.relations.has(id));
      const shown = reads(e, a, b);
      p.style.display = shown ? "" : "none";
      wires.append(p);
      let tips = null;
      if (shown && !currentFlow.relations) {
        const [end, start] = pathTips(p.getAttribute("d"));
        tips = [e.ids.length && end, reciprocal(e.kind) && start].filter(Boolean);
        if (!heads.has(colour)) heads.set(colour, { p: svg("path", { class: "nav-heads", fill: colour, "aria-hidden": "true" }), tips: [] });
        heads.get(colour).tips.push(...tips);
      }
      let hit;
      if (shown && ids.length) {
        hit = svg("path", {d:p.getAttribute("d"), class:"nav-wire-hit", "aria-hidden":"true", "data-wire":ids[0]});
        hits.append(hit);
        // la circulación elegida recorre sus trazos unos segundos y queda quieta
        if (refit && currentFlow.ink && !still.matches) wires.append(svg("path", {d:p.getAttribute("d"), class:"nav-run", "aria-hidden":"true"}));
      }
      edges.push({ e, p, hit, ids, shown, tips });
    }
    for (const { p } of heads.values()) wires.append(p);
    for (const n of visible
      .filter((n) => n.group !== "drawer")
      .sort((a, b) => b.w * b.h - a.w * a.h)) {
      const inside = clusterOf.has(n.id), own = byId.get(n.id), glyph = [n.group === "kernel" ? n.layer : n.group, ...(inside ? [208, 78] : [own.w, own.h])].join(":");
      const g = parts.getElementById(glyph).cloneNode(true), known = textOf(n.id);
      if (inside && n.w !== 208 || places.has(n.id)) {
        const [shape, ...ports] = g.children;
        shape.setAttribute("width", n.w); shape.setAttribute("height", n.h);
        ports.forEach((port, i) => { port.setAttribute("x", i < 2 ? -3 : n.w + 1); port.setAttribute("y", n.h * (i % 2 ? .65 : .35)); });
      }
      g.removeAttribute("id");
      g.setAttribute("transform", `translate(${n.x} ${n.y})`);
      g.dataset.record = n.id;
      g.dataset.group = n.group;
      g.dataset.decoded = codex.nodeState(n.id);
      g.style.setProperty("--ink", ink(n));
      // El nombre que se oye incluye lo que la pieza muestra: su nombre y su versión o su sigla
      const label = known ? [nameOf(n.id), known.g].filter(Boolean).join(", ") : sealedName(n);
      write(n.id, ink(n), "", g);
      const match = matches(n);
      pickable(g, label, (e) => {
        if (!match) return;
        // Con el dedo, tocar elige siempre; si la pieza todavía no decía su nombre, además se acerca su familia, o lo que
        // tiene alrededor cuando la familia ya ocupa todo el ancho
        const near = coarse.matches && e && quiet.has(n.id) && zones.find(z => z.members.includes(n.id));
        choose("node", n.id);
        if (near) near.far() ? near.go() : fit(near.members.map(id => positions.get(id)).filter(m => m && Math.abs(m.x - n.x) < 1.2 * n.w));
      });
      if (known) g.setAttribute("aria-description", family(n)[0]);
      else g.addEventListener("focus", () => g.setAttribute("aria-description", opening("node", n.id).text), { once: true });
      if (!match) { g.classList.add("nav-muted"); g.setAttribute("aria-disabled", "true"); }
      // el triángulo del Pachaboard va detrás de los trazos: por dentro corren las guías de cada pieza
      (g.dataset.shape === "hull" ? backgrounds : cards).append(g);
      groups.push({ n, g, match });
    }
    const hit = groups.filter((g) => g.match).map((g) => g.n), away = within.length - hit.filter((n) => clusterOf.has(n.id)).length;
    const counted = scoped && large ? d.edges.filter((e) => e.ids.length && reads(e, byId.get(e.a), byId.get(e.b))).length : edges.filter((e) => e.shown).length;
    status.firstElementChild.textContent = `${currentFlow.name ? currentFlow.name + ": " : ""}${scoped ? wanted.length : hit.length} piezas · ${counted} trazos` +
      (scoped && large && away ? ` · ${wanted.length - within.length} en el circuito y ${within.length} en las entradas` : "");
    chips.querySelectorAll("button").forEach((b, i) => {
      b.setAttribute("aria-pressed", String(zone === families[i][1]));
      const members = d.nodes.filter((n) => families[i][1].split(" ").includes(n.group));
      b.textContent = families[i][0] + " " + members.filter((n) => codex.nodeState(n.id) === 2).length + "/" + members.length;
    });
    // Una sola parada de tabulación; las flechas recorren las piezas
    const sel = focus ? focus.record : selection().id;
    let first = null;
    for (const { g, n } of groups) { g.tabIndex = -1; if (n.id === sel && !g.hasAttribute("aria-disabled")) first = g; }
    (first ?? groups.find(x => x.match)?.g)?.setAttribute("tabindex", "0");
    zones = [];
    if (!scoped || large) for (const f of families) {
      const own = groups.filter(({ n, g }) => f === family(n) && shapeOf(g) !== "hull" && !clusterOf.has(n.id) && n.group !== "subnode").map(x => x.n);
      const core = f[1].includes("kernel-core") && groups.find(({ g }) => shapeOf(g) === "hull")?.n;
      // PACHABOARD fijo al centroide de su triángulo en todos los anchos/resizes (y al hueco interior inferior al
      // acercar mucho)
      if (core) {
        const spots = (_b, k) => [[(core.x + core.w / 2) * k, (core.y + core.h * .618) * k], [(core.x + core.w / 2) * k, (core.y + core.h * .83) * k]];
        zones.push({ ...core, core: true, ids: [core.id], members: own.map(n => n.id), name: f[0].toUpperCase(), ink: f[2], spots });
        continue;
      }
      zonesOf(own).filter((z, i) => !i || z.size > 1).forEach(z => {
        // GLITCHES se coloca a la izquierda/arriba de su diagonal para no tocar el triángulo Pachaboard ni DEPENDENCIAS
        const spots = f[1] === "glitch"
          ? (b, k) => [
              [z.x * k + b.w / 2, z.y * k - b.h / 2 - 8],
              [z.x * k - b.w / 2 - 8, (z.y + z.h * .5) * k],
              [z.x * k + b.w / 2, (z.y + z.h * .25) * k],
              [(z.x + z.w * .35) * k, z.y * k - b.h / 2 - 8],
              [z.x * k + b.w / 2, (z.y + z.h) * k + b.h / 2 + 8],
            ]
          : undefined;
        zones.push({ ...z, members: z.ids, name: f[0].toUpperCase(), ink: f[2], plate: z.size > 1, spots });
      });
      const index = drawers.filter(({ n }) => !n.panel).map(x => x.n);
      if (f[1] === "subnode" && index.length) zones.push({ ...zonesOf(index)[0], members: [], boxes: index, name: f[0].toUpperCase(), ink: f[2] });
    }
    zones.forEach((z, i) => {
      const text = write("zone" + i, z.ink, "nav-zone");
      const members = z.boxes ?? z.ids.map(id => positions.get(id)).filter(Boolean);
      z.go = () => { if (members.length) fit(members); };
      z.far = () => members.length > 0 && board.viewBox.baseVal.width > 1.25 * extent(members, 26)[2];
      text.onclick = z.go;
      // una placa tenue reúne cada familia; donde otra se cruza, solo queda el título
      const box = { x: z.x - 12, y: z.y - 12, w: z.w + 24, h: z.h + 24 };
      const crossed = z.plate && groups.some(({ n, g }) => !z.ids.includes(n.id) && shapeOf(g) !== "hull" && n.x < box.x + box.w && n.x + n.w > box.x && n.y < box.y + box.h && n.y + n.h > box.y);
      if (z.plate && !crossed) plates.append(svg("rect", { x: box.x, y: box.y, width: box.w, height: box.h, rx: 14, fill: z.ink }));
    });
    write("told", "", "nav-told");
    root.classList.toggle("nav-flowing", Boolean(currentFlow.relations));
    root.classList.toggle("nav-many", Boolean(currentFlow.relations) && large);
    root.classList.toggle("nav-tall", tall);
    mapDirty = true;
    filtered();
    if (refit && hit.length) frameUp(scoped, large, hit);
    else camera();
    fresh = null;
    glide = true;
    s.highlight(selection());
    if (focus) {
      const owner = focus.cluster ?? clusterOf.get(focus.record);
      (first ?? board.querySelector('[data-cluster="' + CSS.escape(owner ?? "") + '"]') ?? board).focus({preventScroll:true});
    }
  }
  /** A dónde mira la cámara después de dibujar: a lo encontrado, a la entrada que se acaba de abrir o al circuito entero. */
  function frameUp(scoped, large, hit) {
    const panels = drawers.filter(({ n }) => n.panel).map(({ n }) => n);
    const just = panels.find(n => n.owner === fresh);
    if (just) fit([just], 14, LEAST * unit);
    else if (scoped && !large) fit(hit);
    else if (panels.length) fit(panels, 14, LEAST * unit);
    else s.home();
  }
  /** Abre o pliega las entradas de una versión; al abrirlas, la cámara va a ellas. */
  function unfold(owner, open) {
    if (open) { folded.delete(owner); opened.add(owner); fresh = owner; }
    else { opened.delete(owner); folded.add(owner); }
    render(true);
  }
  s.highlight = (selected) => {
    if (alternatives.length && selected !== previous && !alternatives.includes(selected.id)) dismiss();
    const near = selected.kind === "node" ? neighbours(selected.id) : [];
    relabel();
    incident.hidden = !near.length;
    for (const g of board.querySelectorAll("[data-cluster]"))
      g.classList.toggle("nav-contains", g.getAttribute("aria-expanded") === "false" && g.dataset.cluster === clusterOf.get(selected.id));
    const linked = new Set(near.flatMap(({e}) => [e.a,e.b]));
    const ends = new Set();
    for (const row of edges) {
      const exact = row.shown && selected.kind === "relation" && row.ids.includes(selected.id);
      if (exact) { ends.add(row.e.a); ends.add(row.e.b); }
      row.p.classList.toggle("nav-connected", exact || near.includes(row));
      row.p.classList.toggle("nav-chosen-edge", exact);
    }
    status.lastElementChild.textContent = [...ends].map(nameOf).join(" → ");
    for (const b of list.children) b.setAttribute("aria-pressed", String(b.dataset.relation === selected.id));
    for (const { g, n } of groups) {
      g.classList.toggle("nav-selected", n.id === selected.id);
      g.classList.toggle("nav-end", ends.has(n.id));
      g.classList.toggle("nav-near", linked.has(n.id) && n.id !== selected.id);
      g.setAttribute("aria-pressed", String(n.id === selected.id));
    }
  };
  s.locate = (selected) => {
    // una pieza se encuadra con sus vecinas del circuito; una conexión, con sus dos extremos; una entrada, con las de su versión.
    // Si las conexiones de una entrada llegan a una sola versión más, las de esa también se despliegan
    const inner = clusterOf.has(selected.id), ends = (hit) => d.edges.filter(hit).flatMap((e) => [e.a, e.b]);
    const joined = ends((e) => e.ids.length && (e.a === selected.id || e.b === selected.id));
    const own = selected.kind === "node" ? [selected.id] : ends((e) => e.ids.includes(selected.id));
    const owners = (ids) => [...new Set(ids.map((id) => clusterOf.get(id)).filter(Boolean))];
    const far = inner ? owners([...own, ...joined]) : [], open = far.length === 2 ? far : owners(own);
    for (const owner of open) { folded.delete(owner); opened.add(owner); }
    render(false);
    const group = inner ? [positions.get("#" + clusterOf.get(selected.id))] : [...own, ...joined.filter((id) => !clusterOf.has(id))].map((id) => positions.get(id));
    if (group.some(Boolean)) fit(group.filter(Boolean), inner ? 14 : 26);
  };
  // el circuito entero con su índice; con pocas piezas elegidas, también la lista de lo encontrado
  s.home = () => {
    fit(visible.filter(n => !n.panel && !(clusterOf.has(n.id) && opened.has(clusterOf.get(n.id)))), 12);
  };
  s.pan = (dx, dy) => {
    s.x += ((dx * bounds[2]) / s.zoom) * 0.1;
    s.y += ((dy * bounds[3]) / s.zoom) * 0.1;
    camera();
  };
  s.scale = (k, point) => {
    const cur = ctm(board);
    const smooth = !point, from = smooth && board.clientWidth ? cur : null;
    const next = Math.min(18, Math.max(0.3, s.zoom * k)),
      vb = board.viewBox.baseVal;
    const anchor = point && cur ? new DOMPoint(...point).matrixTransform(cur.inverse())
      : { x: vb.x + vb.width / 2, y: vb.y + vb.height / 2 };
    s.x += (anchor.x - vb.x) * (1 - s.zoom / next);
    s.y += (anchor.y - vb.y) * (1 - s.zoom / next);
    s.zoom = next;
    camera();
    if (smooth) ease(from, 170);
  };
  let drag = null,
    moved = false, touchHandled = false;
  const pointers = new Map();
  const distance = (a,b) => Math.hypot(a[0]-b[0], a[1]-b[1]);
  let pinch = 0;
  board.onpointerdown = (e) => {
    if (e.button !== 0) return;
    if (!pointers.size) { moved = false; touchHandled = false; }
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    if (pointers.size === 2) {
      pinch = distance(...pointers.values());
      moved = true;
    }
    drag = [e.clientX, e.clientY];
  };
  board.onpointermove = (e) => {
    if (!pointers.has(e.pointerId)) return;
    // El botón se soltó fuera, antes de capturar el puntero
    if (e.pointerType === "mouse" && !e.buttons) return up(e);
    const prev = pointers.get(e.pointerId);
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()],
        dist = distance(a,b);
      if (pinch) s.scale(dist / pinch, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
      pinch = dist;
      return;
    }
    if (
      !drag ||
      (Math.hypot(e.clientX - drag[0], e.clientY - drag[1]) < 4 && !moved)
    )
      return;
    moved = true;
    board.setPointerCapture(e.pointerId);
    const m = ctm(board);
    if (!m) return;
    const scale = m.a;
    s.x -= (e.clientX - prev[0]) / scale;
    s.y -= (e.clientY - prev[1]) / scale;
    camera();
  };
  function chooseWire(x, y) {
    const under = new Set(document.elementsFromPoint(x, y));
    const hits = edges.filter(x => under.has(x.hit));
    const matches = edges.filter(x => x.hit && hits.some(({e}) =>
      (e.a === x.e.a && e.b === x.e.b) || (e.b === x.e.a && e.a === x.e.b)));
    if (matches.length === 1 && matches[0].ids.length === 1) choose("relation", matches[0].ids[0]);
    else showChoices(matches, board);
  }
  const up = (e) => {
    // WebKit may redirect its later synthetic click to a nearby card.
    if (e.type === "pointerup" && e.pointerType === "touch" && !moved) {
      const target = document.elementFromPoint(e.clientX, e.clientY);
      if (target?.matches(".nav-wire-hit")) { touchHandled = true; chooseWire(e.clientX, e.clientY); }
      else {
        const card = target?.closest("g[role=button]");
        if (card && board.contains(card)) { touchHandled = true; card.onclick(e); }
      }
    }
    pointers.delete(e.pointerId);
    if (!pointers.size) {
      drag = null;
      pinch = 0;

    }
  };
  board.onpointerup = up;
  board.onpointercancel = up;
  board.addEventListener(
    "click",
    (e) => {
      if (((moved || touchHandled) && e.detail) || e.target.closest(".nav-muted")) {
        e.preventDefault();
        e.stopImmediatePropagation();
        return;
      }
      if (e.target.matches(".nav-wire-hit")) chooseWire(e.clientX, e.clientY);
    },
    true,
  );
  // el nombre de lo que está bajo el puntero o el foco se lee siempre, también con el circuito entero
  const point = id => { if (id !== hovered) { hovered = id; relabel(); } };
  board.onpointerover = e => { if (e.pointerType === "mouse") point(e.target.closest("[data-record][data-group]")?.dataset.record ?? null); };
  board.onpointerleave = () => point(null);
  board.addEventListener("focusin", e => { if (e.target.matches(":focus-visible")) point(e.target.dataset?.record ?? null); });
  board.addEventListener("focusout", () => point(null));
  board.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      s.scale(Math.exp(-e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? board.clientHeight : 1) * 0.002), [e.clientX, e.clientY]);
    },
    { passive: false },
  );
  board.onkeydown = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const card = e.target.closest?.("[data-record][data-group]");
    const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (card && dir) {
      e.preventDefault();
      const from = groups.find((g) => g.g === card), c = [from.n.x + from.n.w / 2, from.n.y + from.n.h / 2];
      let best = null, score = Infinity;
      for (const g of groups) {
        if (!g.match || g === from) continue;
        const dx = g.n.x + g.n.w / 2 - c[0], dy = g.n.y + g.n.h / 2 - c[1], along = dx * dir[0] + dy * dir[1];
        if (along <= 1) continue;
        const v = along + 2.5 * Math.abs(dx * dir[1] - dy * dir[0]);
        if (v < score) { score = v; best = g; }
      }
      if (best) { card.tabIndex = -1; best.g.tabIndex = 0; best.g.focus(); const vb = board.viewBox.baseVal; if (best.n.x < vb.x || best.n.y < vb.y || best.n.x > vb.x + vb.width || best.n.y > vb.y + vb.height) { s.x += best.n.x - (vb.x + vb.width / 2); s.y += best.n.y - (vb.y + vb.height / 2); camera(); } }
      return;
    }
    if (dir) {
      e.preventDefault();
      s.pan(...dir);
    }
    if (e.key === "+" || e.key === "-") {
      e.preventDefault();
      s.scale(e.key === "+" ? 1.2 : 1 / 1.2);
    }
    if (e.key === "Home") {
      e.preventDefault();
      s.home();
    }
  };
  let typing = 0;
  search.oninput = () => { folded.clear(); clearTimeout(typing); typing = setTimeout(() => { typing = 0; render(true); }, 140); };
  search.onkeydown = e => {
    if (e.key !== "Enter" || !search.value) return;
    clearTimeout(typing);
    if (typing) { render(true); typing = 0; }
    const hits = groups.filter(x => x.match), i = hits.findIndex(x => x.n.id === selection().id);
    if (hits.length) choose("node", hits[(i + 1) % hits.length].n.id);
  };
  function setRelation(value) {
    relation = value;
    for (const b of relationKeys.querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.value === value));
    render(false);
  }
  relationKeys.onclick = e => {
    const b = e.target.closest("button");
    if (b) setRelation(relation === b.value ? "all" : b.value);
  };
  const shut = () => { opened.clear(); render(true); };
  s.filters = () => [
    search.value.trim() && { name: "«" + search.value.trim() + "»", clear: () => { search.value = ""; folded.clear(); render(true); } },
    zone !== "all" && { name: families.find((f) => f[1] === zone)[0], clear: () => setZone("all") },
    relation !== "all" && { name: relationKeys.querySelector(`[value="${relation}"]`).textContent, clear: () => setRelation("all") },
    opened.size && { name: opened.size === 1 ? "Entradas de " + nameOf([...opened][0]) : "Entradas abiertas", clear: shut },
  ].filter(Boolean);
  /* Acerca una familia por su nombre o una capa del núcleo; si un filtro la tapa, lo quita. */
  s.place = ({ family, layer }) => {
    const spot = () => layer ? groups.filter(({ n }) => n.layer === layer).map(({ n }) => n) : zones.find(z => z.name === family.toUpperCase());
    let at = spot();
    if (!at || at.length === 0) { search.value = ""; setRelation("all"); setZone("all"); at = spot(); }
    if (layer && at.length) fit(at, 60);
    else if (at?.go) at.go();
    else s.home();
  };
  // Ruta rápida cuando no cambia el conjunto filtrado ni desplegado (decodificación o cambio de acabado)
  function updateColorsAndText() {
    readUndecoded();
    const currentFlow = flow();
    for (const { n, g } of groups) {
      const col = ink(n), known = textOf(n.id), st = String(codex.nodeState(n.id));
      if (g.dataset.decoded !== st) g.dataset.decoded = st;
      g.style.setProperty("--ink", col);
      const lbl = known ? [nameOf(n.id), known.g].filter(Boolean).join(", ") : sealedName(n);
      if (g.getAttribute("aria-label") !== lbl) g.setAttribute("aria-label", lbl);
      if (known) g.setAttribute("aria-description", family(n)[0]);
      labels.get(n.id)?.text.style.setProperty("--ink", col);
    }
    for (const { n, g } of drawers) {
      n.title = nameOf(n.owner);
      if (g) {
        const lbl = drawerLabel(n);
        if (g.getAttribute("aria-label") !== lbl) g.setAttribute("aria-label", lbl);
      }
    }
    let headsChanged = false;
    const nextHeads = new Map();
    for (const row of edges) {
      const { e, p, shown, tips } = row, a = positions.get(e.a);
      if (!a) continue;
      const colour = (currentFlow.relations && currentFlow.ink) || ink(a);
      if (p.getAttribute("stroke") !== colour) { p.setAttribute("stroke", colour); headsChanged = true; }
      const st = String(e.ids.length ? codex.relationState(e.ids[0]) : 2);
      if (p.dataset.decoded !== st) p.dataset.decoded = st;
      const titleText = (e.ids.length && codex.relationText(e.ids[0])?.l) || (codex.relationState(e.ids[0]) === 2 ? d.relationKinds[e.kind] ?? e.kind : codex.cipher(e.ids[0] ?? e.a + e.b, 4, 10));
      if (p.firstChild && p.firstChild.textContent !== titleText) p.firstChild.textContent = titleText;
      if (shown && !currentFlow.relations && tips?.length) {
        let entry = nextHeads.get(colour);
        if (!entry) nextHeads.set(colour, (entry = []));
        entry.push(...tips);
      }
    }
    if (headsChanged && wires && !currentFlow.relations) {
      for (const { p } of heads.values()) p.remove();
      heads.clear();
      for (const [colour, tips] of nextHeads) {
        const p = svg("path", { class: "nav-heads", fill: colour, "aria-hidden": "true" });
        wires.append(p);
        heads.set(colour, { p, tips });
      }
      delete board.dataset.weight;
    }
    chips.querySelectorAll("button").forEach((b, i) => {
      const members = d.nodes.filter((n) => families[i][1].split(" ").includes(n.group));
      b.textContent = families[i][0] + " " + members.filter((n) => codex.nodeState(n.id) === 2).length + "/" + members.length;
    });
    const sel = selection();
    if (sel.kind === "relation") {
      const ends = new Set();
      for (const row of edges) if (row.shown && row.ids.includes(sel.id)) { ends.add(row.e.a); ends.add(row.e.b); }
      status.lastElementChild.textContent = [...ends].map(nameOf).join(" → ");
    }
    mapDirty = true;
    scheduleMini();
    relabel();
  }
  s.apply = () => { folded.clear(); render(true); };
  s.refresh = () => (groups.length && !search.value.trim() ? updateColorsAndText() : render(false));
  return s;
}
