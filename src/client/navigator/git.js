import { el, svg, button, fold, roving } from "./mode-dom.js";
import * as codex from "./codex.js";
import { sectionPlayback, versionTrack } from './section-playback.js';
import { named as titled } from './search.js';
import { yearOf } from './years.js';
import { spread } from './names.js';
// Título, fecha y referencias de cada registro llegan con su llave; antes, cifra y token `--c-undecoded`
const stateOf = (c) => (c.type === "event" ? codex.eventState(c.id) : codex.nodeState(c.id));
const textOf = (c) => (c.type === "event" ? codex.eventText(c.id) : codex.nodeText(c.id));
export function makeGit(data, { choose, flow, selection, versionAudio, releaseScope, filtered }) {
  const d = data.git;
  const root = document.querySelector("#git-view").content.firstElementChild.cloneNode(true);
  let undecoded = "#75897f";
  const readUndecoded = () => {
    if (!root.isConnected) return;
    const v = getComputedStyle(root).getPropertyValue("--c-undecoded").trim();
    undecoded = v || "#75897f";
  };
  const markerTemplates = document.querySelector("#git-marks").content.firstElementChild.children;
  const rowTemplate = document.querySelector("#git-row").content.firstElementChild;
  const [tools, bar, body] = root.children;
  const [scroller, axis] = body.children, [orderKeys, track] = axis.children, band = track.firstElementChild;
  const [search, typeKeys, branches] = tools.children;
  let type = "all";
  function setType(value) {
    type = value;
    for (const b of typeKeys.querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.value === value));
    changeFilters();
  }
  typeKeys.onclick = e => { const b = e.target.closest("button"); if (b) setType(b.value); };
  const [summary, status, log] = scroller.children;
  const [board, rows] = log.children;
  const connections = document.querySelector("#git-links");
  const [connectionTitle, links, returnContext] = connections.children;
  const s = { root, zoom: 1, x: 0, y: 0, scroll: 0 };
  const checks = [...branches.querySelectorAll("input")];
  checks.forEach(check => { check.onchange = changeFilters; });
  branches.querySelector("button").onclick = () => {
    checks.forEach(check => { check.checked = true; });
    changeFilters();
  };
  // Las versiones van en una sola fila; las ramas, la búsqueda y el tipo, en «Filtros»
  const everyVersion = bar.firstElementChild, versionButtons = [...bar.lastElementChild.children];
  const inks = new Map(data.circuit.nodes.filter(n => n.v).map((n, i) => [n.id, data.circuit.inks[i % data.circuit.inks.length]]));
  let version = -1;
  // «Todas» quita también la capa; con una puesta, no son todas
  everyVersion.onclick = () => { version = -1; releaseScope(); changeFilters(); };
  versionButtons.forEach((b, i) => {
    b.style.setProperty("--ink", inks.get(d.versions[i].id) ?? d.lanes[0].color);
    b.onclick = () => { version = i; changeVersion(); };
  });
  const byId = new Map(d.commits.map(c => [c.id, c]));
  const incident = new Map(), relations = new Map();
  function index(map, id, edge) {
    if (!map.has(id)) map.set(id, []);
    map.get(id).push(edge);
  }
  for (const e of d.edges) {
    index(incident, e.a, e);
    index(incident, e.b, e);
    if (e.relationId) index(relations, e.relationId, e);
  }
  // el tronco va encima de lo que sale de él y de lo que llega
  const drawn = [...d.edges].sort((a, b) => (a.kind === "lane") - (b.kind === "lane") || b.lane - a.lane);
  const opRelationIds = new Set(d.edges.filter(e => e.kind === "op" && e.relationId).map(e => e.relationId));
  const edgesOf = ({ kind, id }) => (kind === "relation" ? relations : incident).get(id) ?? [];
  const extras = new Set(), rowCache = new Map();
  let context, focusLayer = null, focusPaths = new Map();
  function clearContext() {
    context = null;
    extras.clear();
  }
  /** Una rama corre junto al tronco (columna 0) y se separa, o se funde, en el tramo que da a su registro. */
  function turn(xa, ya, xb, yb) {
    const step = Math.min(ROW, Math.abs(yb - ya)) * Math.sign(yb - ya), leaves = xa < xb;
    const y = leaves ? yb - step : ya + step, m = leaves ? y + step / 2 : ya + step / 2;
    return leaves ? `M${xa} ${ya}V${y}C${xa} ${m} ${xb} ${m} ${xb} ${yb}` : `M${xa} ${ya}C${xa} ${m} ${xb} ${m} ${xb} ${y}V${yb}`;
  }
  function changeFilters() {
    clearContext();
    render();
  }
  function changeVersion() {
    changeFilters();
    versionAudio(d.versions[version].id, 2, true, false);
  }
  // Por versión, como corre la máquina, o por fecha; lo que no tiene fecha va al final
  let order = "version";
  orderKeys.onclick = ({ target }) => {
    if (!target.value || target.value === order) return;
    order = target.value;
    for (const b of orderKeys.children) b.setAttribute("aria-pressed", String(b.value === order));
    changeFilters();
    const row = positions.get(selection().id);
    scroller.scrollTop = row === undefined ? 0 : log.offsetTop + (row - 1) * rowHeight;
  };
  const ROW = 68, LANES = 112;
  let shown = [], positions = new Map(), paths = new Map(), buttons = [];
  let current, lit = new Set(), renderedScope;
  const blocked = new Map();
  // Los registros son una sola parada de tabulación; las flechas los recorren
  const settleStop = roving(rows, () => buttons, b => focusRecord(b.dataset.record));
  let rowHeight = ROW, lastU = 1, lastBoardW = 0, lastMy = 0, logTop = 0, viewH = 0;
  const unitScale = () => (root.isConnected ? parseFloat(getComputedStyle(root).getPropertyValue("--u")) || 1 : 1);
  const setRow = height => { for (const part of [log, rows]) part.style.setProperty("--git-row", height + "px"); };
  setRow(ROW);
  band.style.height = "1px";
  band.style.transformOrigin = "0 0";
  // El alto de fila escala con `--u` y el acercamiento; las marcas SVG se recalculan al cambiar el tamaño del
  // tablero
  function measure() {
    const u = unitScale();
    if (u !== lastU) {
      lastU = u;
      setRow(Math.round(ROW * u * s.zoom * 4) / 4);
    }
    const nextH = rows.querySelector(".nav-git-row")?.getBoundingClientRect().height || rowHeight;
    const nextW = board.clientWidth;
    if (nextH !== rowHeight || !lastMy) {
      rowHeight = nextH;
      lastMy = ROW / rowHeight;
      board.style.setProperty("--git-my", lastMy);
    }
    if (nextW && nextW !== lastBoardW) {
      lastBoardW = nextW;
      board.style.setProperty("--git-mx", LANES / nextW);
    }
    logTop = log.offsetTop;
    viewH = scroller.clientHeight;
  }
  function anchor() {
    measure();
    const y = scroller.scrollTop - logTop;
    const commit = shown[Math.floor(y / rowHeight)];
    return commit && [commit, -(y % rowHeight)];
  }
  function restore(anchor, top) {
    if (!anchor || !shown.length) { scroller.scrollTop = top; return; }
    const [commit, offset] = anchor;
    let row = positions.get(commit.id);
    if (row === undefined) {
      const next = shown.findIndex(c => c.row > commit.row);
      row = next < 0 ? shown.length - 1 : next;
      if (row > 0 && commit.row - shown[row - 1].row <= shown[row].row - commit.row) row--;
    }
    scroller.scrollTop = logTop + row * rowHeight - Math.max(offset, 1 - rowHeight);
  }
  const edgeLabel = e => codex.relationText(e.relationId)?.l ??
    ({ lane: "rama", fork: "bifurcación", merge: "fusión", rel: "conexión" })[e.kind] ?? e.kind;
  const yOf = c => (positions.get(c.id) + 0.5) * ROW;
  const xOf = c => 11 + c.lane * 10;
  function makeEdgePath(e, activeFlow) {
    const a = byId.get(e.a), b = byId.get(e.b);
    const xa = xOf(a), xb = xOf(b), ya = yOf(a), yb = yOf(b), bend = Math.min(LANES + 6, Math.max(xa, xb) + 16);
    const p = svg("path", {
      d: e.kind === "lane"
        ? `M${xa} ${ya}V${yb}`
        : e.kind === "fork" || e.kind === "merge"
          ? turn(xa, ya, xb, yb)
          : `M${xa} ${ya}C${bend} ${ya} ${bend} ${yb} ${xb} ${yb}`,
      stroke: d.lanes[e.lane].color,
      "data-a": e.a,
      "data-b": e.b,
      "data-git-edge": e.kind,
    });
    if (e.lane === 0 && e.kind === "lane") p.classList.add("nav-git-trunk");
    if (e.relationId) p.dataset.relation = e.relationId;
    p.append(svg("title"));
    p.firstChild.textContent = edgeLabel(e);
    if (activeFlow?.steps && !activeFlow.relations.has(e.relationId)) p.style.opacity = "0.28";
    return p;
  }
  function render() {
    readUndecoded();
    const saved = anchor(), top = scroller.scrollTop, previous = shown;
    const activeFlow = flow(), scope = activeFlow.nodes, needle = fold(search.value.trim());
    const keys = needle && titled(needle, () => { if (needle === fold(search.value.trim())) changeFilters(); });
    blocked.clear();
    shown = d.commits.filter(c => {
      const text = needle && textOf(c);
      const filters = [
        !checks[c.lane].checked,
        version >= 0 && c.version !== version,
        type !== "all" && c.type !== type,
        needle && !keys?.has((c.type === "event" ? "" : "n-") + c.id) && (!text || !fold([text.t, c.hash || c.id, text.d, ...(text.r ?? [])].join(" ")).includes(needle)),
        scope && !scope.has(c.id) && (activeFlow.exact || !incident.get(c.id)?.some(e => scope.has(e.a) || scope.has(e.b))),
      ];
      if (filters.some(Boolean)) blocked.set(c.id, filters);
      return !blocked.has(c.id) || extras.has(c.id);
    });
    if (order === "date") shown.sort((a, b) => (a.order ?? 1e6 + a.row) - (b.order ?? 1e6 + b.row));
    mark(current, false);
    positions = new Map(shown.map((c, i) => [c.id, i]));
    board.setAttribute("viewBox", `0 0 ${LANES} ${Math.max(1, shown.length * ROW)}`);
    // El trazado depende del filtro y del orden. Una nueva llave solo cambia tinta y texto.
    const keep = shown.length && renderedScope === activeFlow && previous.length === shown.length &&
      shown.every((c, i) => previous[i] === c);
    renderedScope = activeFlow;
    if (!keep) {
      board.replaceChildren();
      rows.replaceChildren();
      paths.clear();
      focusPaths.clear();
      lit.clear();
    }
    current = null;
    buttons = [];
    // por fecha, cada familia es una sola línea: sus ramas pertenecen al orden de las versiones
    if (order === "date" && !keep) d.lanes.forEach((lane, i) => {
      const own = shown.filter(c => c.lane === i);
      if (own.length > 1) board.append(svg("path", { d: `M${xOf(own[0])} ${yOf(own[0])}V${yOf(own.at(-1))}`, stroke: lane.color, "data-git-edge": "lane" }));
    });
    // En reposo se omiten las aristas `rel` fantasma (salvo las emparejadas con `op` o las de una capa/ruta activa);
    // las `rel` de la selección activa se dibujan dinámicamente en `focusLayer` dentro de `s.highlight()`
    const hasLayer = Boolean(activeFlow.relations);
    for (const e of drawn) {
      if (order === "date" && ["lane", "fork", "merge"].includes(e.kind)) continue;
      if (activeFlow.exact && e.relationId && !activeFlow.relations.has(e.relationId)) continue;
      if (!positions.has(e.a) || !positions.has(e.b)) continue;
      const staticRel = e.kind !== "rel" || (hasLayer && e.relationId && activeFlow.relations.has(e.relationId)) || (e.relationId && opRelationIds.has(e.relationId));
      if (!staticRel) continue;
      if (keep) {
        const p = paths.get(e);
        if (p) {
          const title = p.firstChild, lbl = edgeLabel(e);
          if (title.textContent !== lbl) title.textContent = lbl;
        }
        continue;
      }
      const p = makeEdgePath(e, activeFlow);
      board.append(p);
      paths.set(e, p);
    }
    if (!keep) {
      focusLayer = svg("g", { "data-git-focus": "" });
      board.append(focusLayer);
    } else if (focusLayer) {
      for (const [e, p] of focusPaths) {
        const lbl = edgeLabel(e);
        if (p.firstChild.textContent !== lbl) p.firstChild.textContent = lbl;
      }
    }
    everyVersion.setAttribute("aria-pressed", String(version < 0 && !scope));
    d.versions.forEach((v, i) => {
      const text = codex.nodeText(v.id), b = versionButtons[i];
      b.textContent = text?.g ?? "v?";
      b.title = text?.t ?? "";
      b.setAttribute("aria-label", text ? `${text.g}, ${text.t}` : `v?, versión ${i + 1} sin decodificar`);
      b.setAttribute("aria-pressed", String(version === i));
    });
    for (const c of shown) {
      const st = stateOf(c), t = textOf(c),
        onTitle = (c.on && codex.nodeText(c.on)?.t) ?? null,
        colour = st === 2 ? d.lanes[c.lane].color : st === 1 ? d.lanes[c.lane].color + "88" : undecoded,
        mark = c.type === "event" ? 2 : Number(c.lane === 0),
        cached = rowCache.get(c);
      if (keep && cached && (cached.st !== st || (st === 0 && cached.undecoded !== undecoded))) {
        cached.marker.setAttribute("stroke", colour);
        if (c.lane !== 0) cached.marker.setAttribute("fill", colour);
      }
      const marker = keep ? cached.marker : svg("g", { transform: `translate(${xOf(c)} ${yOf(c)})`, stroke: colour,
        fill: c.lane === 0 ? "#102822" : colour });
      if (!keep) {
        marker.append(markerTemplates[mark].cloneNode(true));
        board.append(marker);
      }
      if (cached && cached.st === st && cached.t === t && cached.onTitle === onTitle && cached.undecoded === undecoded) {
        cached.row.toggleAttribute("data-context", extras.has(c.id) && blocked.has(c.id));
        cached.marker = marker;
        if (!keep) rows.append(cached.row);
        buttons.push(cached.row.firstElementChild);
        continue;
      }
      const row = rowTemplate.cloneNode(true), b = row.firstElementChild;
      rowCache.set(c, { row, st, t, onTitle, undecoded, marker });
      const [top, title, message] = b.children, [time, kind] = top.children;
      b.onclick = () => choose(c.type, c.id);
      b.dataset.record = c.id;
      b.dataset.recordKind = c.type;
      b.dataset.decoded = String(st);
      if (!t) b.setAttribute("aria-label", (c.type === "event" ? "Acontecimiento" : "Pieza") + " sin decodificar");
      row.style.setProperty("--ink", colour);
      row.toggleAttribute("data-context", extras.has(c.id) && blocked.has(c.id));
      row.toggleAttribute("data-opens", c.lane === 0 && c.type === "node");
      time.textContent = t ? t.d ?? "" : codex.cipher(c.id + "#", 7, 7);
      // un acontecimiento dice en qué pieza ocurre; una pieza, qué es
      kind.textContent = t ? onTitle ?? c.kind : "";
      for (const r of t?.r ?? []) top.append(el("span", r, "nav-git-ref"));
      title.textContent = t?.t ?? codex.cipher(c.id);
      message.textContent = t?.s?.slice(0, t.m) ?? "";
      if (keep) cached.row.replaceWith(row);
      else rows.append(row);
      buttons.push(b);
    }
    const v = d.versions[version];
    const vt = v && codex.nodeText(v.id);
    summary.hidden = !v;
    if (v) {
      const [heading, description, ops] = summary.children, [title, play] = heading.children;
      title.textContent = vt ? vt.g + " · " + vt.t : codex.cipher(v.id);
      const track = versionTrack(v.id, 2);
      const key = track && document.querySelector(`.xp-worlds [data-track-id="${CSS.escape(track)}"]`)?.dataset.listeningKey;
      sectionPlayback(play, key && codex.hasKey(key) ? track : undefined);
      description.textContent = vt ? (codex.nodeText("framework-" + v.id)?.t ?? vt.s ?? "") : "Versión sin decodificar.";
      ops.replaceChildren(...d.operations.filter(op => op.a === v.id || op.b === v.id).map(op => {
        const outgoing = op.a === v.id;
        const label = `${op.label} ${outgoing ? "→" : "←"} ${codex.title(outgoing ? op.b : op.a)}`;
        return button(label, () => choose("relation", op.id));
      }));
    }
    const open = checks.filter(check => check.checked).length;
    status.firstElementChild.textContent = (shown.length === d.commits.length ? shown.length : `${shown.length} de ${d.commits.length}`) +
      " registros" + (open < checks.length ? ` · ${open} de ${checks.length} familias` : "");
    if (!shown.length)
      rows.append(el("li", "No hay registros con estos filtros.", "nav-empty"));
    filtered();
    settleStop(buttons[positions.get(selection().id)]);
    s.highlight(selection());
    restore(saved, top);
    drawAxis();
  }
  let ticks = [], epochTicks = [], followFrame = 0;
  /** La escala del eje: pares de fila y altura, siempre crecientes. Pasa por el centro de cada marca de versión o de siglo, así que
   * la banda, el arrastre y los años dicen lo mismo que las marcas aunque estas se corran para caber. */
  let knots = [[0, 0], [1, 1]];
  const along = (v, from, to) => {
    let k = 1;
    while (k < knots.length - 1 && knots[k][from] <= v) k++;
    const a = knots[k - 1], b = knots[k], wide = b[from] - a[from];
    return wide > 0 ? a[to] + Math.max(0, Math.min(1, (v - a[from]) / wide)) * (b[to] - a[to]) : b[to];
  };
  const place = i => along(i, 0, 1), rowAt = y => along(y, 1, 0);
  /** Las marcas del eje, desde lo que ya se puede leer: una fecha en cifra no aparece. Las versiones y los siglos primero; los
   * años entran donde quedan a un renglón o más de otra marca. */
  function drawAxis() {
    const height = track.clientHeight;
    if (!height) return;
    logTop = log.offsetTop;
    viewH = scroller.clientHeight;
    const gap = 24 * (parseFloat(getComputedStyle(track).fontSize) / 11), main = [], years = [], total = shown.length || 1;
    // por fecha, lo fechado ocupa casi todo el alto: el resto no tiene año
    const dated = order === "date" ? shown.filter(c => c.order !== undefined).length : 0;
    knots = [[0, 0], ...(dated && dated < total ? [[dated, .92 * height]] : []), [total, height]];
    let century = null, undated = false;
    shown.forEach((c, i) => {
      const text = textOf(c), when = yearOf(text?.d);
      if (order === "version" && c.lane === 0 && c.type === "node") main.push({ i, text: text?.g ?? "v?", say: text ? `${text.g}, ${text.t}` : "una versión sin decodificar", ink: inks.get(c.id) });
      if (order === "date" && c.order === undefined && !undated) { undated = true; main.push({ i, text: "sin fecha", say: "los registros sin fecha" }); }
      if (!when) return;
      if (order === "date" && when.century !== century) main.push({ i, text: when.century, say: `${when.label}, ${text.t}` });
      century = when.century;
      years.push({ i, text: when.label, say: `${when.label}, ${text.t}` });
    });
    // cada marca mide 24 píxeles, para tocarla; las versiones y los siglos se corren lo justo para caber todos
    const at = m => Math.max(0, Math.min(place(m.i) - gap / 2, height - gap));
    const fits = main.length * gap <= height, tops = spread(main.map(at), gap, 0, height), placed = [];
    main.forEach((m, k) => { const top = fits ? tops[k] : at(m); if (!placed.length || top - placed.at(-1).top >= gap - .5) placed.push({ ...m, top, big: true }); });
    knots = [[0, 0], ...placed.map(m => [m.i, m.top + gap / 2]), [total, height]];
    for (const m of years) { const top = at(m); if (placed.every(p => Math.abs(p.top - top) >= gap)) placed.push({ ...m, top, big: false }); }
    placed.sort((a, b) => a.top - b.top);
    const focused = track.contains(document.activeElement) && document.activeElement.dataset.say;
    ticks = placed.map(m => {
      const b = button(m.text, () => { scroller.scrollTop = logTop + m.i * rowHeight; }, m.big ? "nav-git-epoch" : "");
      b.setAttribute("aria-label", "Ir a " + m.say);
      b.dataset.say = m.say;
      b.dataset.row = m.i;
      b.style.top = m.top + "px";
      if (m.ink) b.style.setProperty("--ink", m.ink);
      return b;
    });
    epochTicks = ticks.filter(b => b.classList.contains("nav-git-epoch"));
    track.replaceChildren(band, ...ticks);
    const again = ticks.find(b => b.dataset.say === focused);
    settleTick(again);
    again?.focus({ preventScroll: true });
    paintFollow();
  }
  const settleTick = roving(track, () => ticks);
  /* La banda del eje se actualiza en rAF con medidas cacheadas y solo con `transform`. */
  function paintFollow() {
    followFrame = 0;
    const vh = viewH || scroller.clientHeight;
    const first = Math.max(0, scroller.scrollTop - logTop) / rowHeight, last = Math.min(shown.length, first + vh / rowHeight), top = place(first);
    const bandH = Math.max(6, place(last) - top);
    band.style.transform = `translateY(${top - 3}px) scaleY(${bandH})`;
    const row = first + .5;
    let here = null;
    for (let i = epochTicks.length - 1; i >= 0; i--) if (+epochTicks[i].dataset.row <= row) { here = epochTicks[i]; break; }
    for (const b of ticks) if (b.hasAttribute("aria-current") !== (b === here)) b.toggleAttribute("aria-current", b === here);
  }
  const follow = () => { if (!followFrame) followFrame = requestAnimationFrame(paintFollow); };
  scroller.addEventListener("scroll", follow, { passive: true });
  new ResizeObserver(drawAxis).observe(track);
  new ResizeObserver(() => measure()).observe(board);
  document.addEventListener("mcs-acabado", () => {
    readUndecoded();
    if (shown.length) render();
  });
  // Si la hoja del teléfono le quita alto a la lista, el registro elegido sigue a la vista
  let tall = 0;
  new ResizeObserver(() => {
    logTop = log.offsetTop;
    viewH = scroller.clientHeight;
    const row = positions.get(selection().id), end = logTop + (row + 1) * rowHeight - scroller.scrollTop;
    if (viewH < tall && end > viewH && end <= tall) scroller.scrollTop += end - viewH + rowHeight;
    tall = viewH;
  }).observe(scroller);
  // arrastrar por el eje recorre el Historial
  const steer = e => {
    const box = track.getBoundingClientRect();
    scroller.scrollTop = logTop + rowAt(Math.max(0, Math.min(box.height, e.clientY - box.top))) * rowHeight;
  };
  track.onpointerdown = e => { if (e.button || e.target.closest("button")) return; e.preventDefault(); track.setPointerCapture(e.pointerId); steer(e); };
  track.onpointermove = e => { if (track.hasPointerCapture(e.pointerId)) steer(e); };
  function mark(selected, active) {
    const row = buttons[positions.get(selected?.id)];
    if (!row) return;
    row.classList.toggle("nav-selected", active);
    row.setAttribute("aria-pressed", String(active));
  }
  function clearFocusPaths() {
    if (focusPaths.size) {
      for (const p of focusPaths.values()) lit.delete(p);
      focusPaths.clear();
      focusLayer?.replaceChildren();
    }
  }
  s.highlight = selected => {
    if (current && current.id === selected.id && current.kind === selected.kind) return;
    mark(current, false);
    mark(selected, true);
    clearFocusPaths();
    const activeFlow = flow();
    const next = new Set();
    for (const e of edgesOf(selected)) {
      let p = paths.get(e);
      if (!p && focusLayer && e.kind === "rel" && positions.has(e.a) && positions.has(e.b) &&
          (!activeFlow.exact || !e.relationId || activeFlow.relations.has(e.relationId))) {
        p = makeEdgePath(e, activeFlow);
        focusLayer.append(p);
        focusPaths.set(e, p);
      }
      if (p) next.add(p);
    }
    for (const path of lit) if (!next.has(path)) path.classList.remove("nav-connected");
    for (const path of next) if (!lit.has(path)) path.classList.add("nav-connected");
    lit = next;
    current = selected;
    showConnections(selected);
  };
  function showConnections(selected) {
    const wasFocused = links.contains(document.activeElement);
    const related = edgesOf(selected);
    links.replaceChildren();
    if (selected.kind === "relation" && related.length) {
      const { a, b } = related[0];
      connectionTitle.textContent = "Las piezas que une, en el Historial";
      for (const id of new Set([a, b])) {
        const reason = blocked.get(id)?.map((on, i) => on && ["familia", "versión", "tipo", "búsqueda", "capa"][i]).filter(Boolean).join(", ");
        const label = codex.title(id);
        const control = button(positions.has(id) ? label : `Revelar ${label} · ${reason}`, () => openRecord(id));
        control.dataset.endpoint = id;
        links.append(control);
      }
    } else {
      connectionTitle.textContent = "Conexiones de la selección";
      const ids = new Set();
      for (const e of related) {
        const id = e.relationId, other = e.a === selected.id ? e.b : e.a;
        if (!id && e.kind === "rel" && !ids.has(other)) {
          ids.add(other);
          links.append(button((byId.get(other).type === "event" ? "acontecimiento · " + (codex.eventText(other)?.t ?? codex.cipher(other)) : "ocurre en · " + codex.title(other)), () => openRecord(other)));
        }
        if (!id || ids.has(id)) continue;
        ids.add(id);
        const label = codex.relationText(e.relationId)?.l ?? codex.cipher(e.relationId, 4, 9);
        links.append(button(label + " · " + codex.title(e.a === selected.id ? e.b : e.a), () => choose("relation", e.relationId)));
      }
    }
    returnContext.hidden = !context;
    connections.hidden = !links.children.length && !context;
    if (wasFocused) (links.firstElementChild ?? returnContext).focus();
  }
  function focusRecord(id) {
    const row = positions.get(id);
    if (row === undefined) return false;
    scroller.scrollTop = log.offsetTop + row * rowHeight;
    buttons[row].focus({ preventScroll: true });
    return true;
  }
  function openRecord(id) {
    if (!positions.has(id)) {
      context ??= { anchor: anchor(), top: scroller.scrollTop, left: scroller.scrollLeft, selected: selection() };
      extras.add(id);
      render();
    }
    choose(byId.get(id).type, id);
    focusRecord(id);
  }
  returnContext.onclick = () => {
    const saved = context;
    clearContext();
    render();
    choose(saved.selected.kind, saved.selected.id);
    restore(saved.anchor, saved.top);
    scroller.scrollLeft = saved.left;
    (links.firstElementChild ?? board).focus({ preventScroll: true });
  };
  s.leave = () => {
    connections.hidden = true;
    mark(current, false);
    clearFocusPaths();
    current = null;
    if (typing) { clearTimeout(typing); typing = 0; }
  };
  s.pan = (dx, dy) => {
    scroller.scrollTop += dy * 200;
    scroller.scrollLeft += dx * 100;
    s.y = scroller.scrollTop;
    s.x = scroller.scrollLeft;
  };
  s.locate = selected => {
    if (selected.kind === "relation") {
      const edge = edgesOf(selected)[0];
      if (edge && !focusRecord(edge.a) && !focusRecord(edge.b)) links.firstElementChild?.focus();
    } else if (!focusRecord(selected.id) && byId.has(selected.id)) {
      openRecord(selected.id);
    }
  };
  s.home = () => {
    scroller.scrollTop = 0;
    s.y = 0;
  };
  s.scale = (k) => {
    const saved = anchor(), top = scroller.scrollTop, before = s.zoom;
    s.zoom = Math.max(0.85, Math.min(1.6, s.zoom * k));
    if (s.zoom === before) return;
    const u = unitScale();
    lastU = u;
    const row = z => Math.round(ROW * u * z * 4) / 4;
    // filas y marcas cambian de una vez, con un solo cálculo de estilos
    rowHeight *= row(s.zoom) / row(before);
    setRow(row(s.zoom));
    lastMy = ROW / rowHeight;
    board.style.setProperty("--git-my", lastMy);
    restore(saved, top);
    follow();
  };
  board.onclick = ({ target }) => {
    if (target.dataset.relation) choose("relation", target.dataset.relation);
  };
  board.onkeydown = e => {
    if (e.altKey || e.metaKey || e.ctrlKey || !["ArrowDown", "ArrowUp"].includes(e.key)) return;
    e.preventDefault();
    s.pan(0, e.key === "ArrowDown" ? 1 : -1);
  };
  let typing = 0;
  search.oninput = () => {
    clearTimeout(typing);
    typing = setTimeout(() => { typing = 0; changeFilters(); }, 140);
  };
  search.onkeydown = e => {
    if (e.key === "Enter" && typing) { clearTimeout(typing); typing = 0; changeFilters(); }
  };
  s.apply = () => { clearTimeout(typing); typing = 0; changeFilters(); };
  s.filters = () => {
    const off = checks.filter(check => !check.checked);
    return [
      search.value.trim() && { name: "«" + search.value.trim() + "»", clear() { search.value = ""; changeFilters(); } },
      version >= 0 && { name: codex.title(d.versions[version].id), clear() { version = -1; changeFilters(); } },
      type !== "all" && { name: typeKeys.querySelector(`[value=${type}]`).textContent, clear: () => setType("all") },
      off.length && { name: `${checks.length - off.length} de ${checks.length} familias`, clear() { off.forEach(check => { check.checked = true; }); changeFilters(); } },
    ].filter(Boolean);
  };
  s.refresh = render;
  return s;
}
