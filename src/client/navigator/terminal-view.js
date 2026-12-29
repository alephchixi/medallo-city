import { relationArrow } from '../../domain/relation-direction.mjs';
import { versionFile, versionId, worldKey } from '../../domain/console-address.mjs';
import { el, fold, roving } from "./mode-dom.js";
import * as codex from "./codex.js";
import { foreground } from "./foreground";
import { compactConsole } from "./layout";
import { readSession } from "./reader-clock.js";
import { opening, signals as songs, keyOf, songName } from "./opens-with.js";
import { arrive } from "./net.js";
import * as index from "./search.js";
// Nombre, título y búsqueda de cada archivo llegan con su llave; los directorios se ven siempre. La Terminal
// convive con el Lector en un solo módulo sin pestañas.
const known = (e) => codex.entryText(e);
const nameOf = (e) => known(e)?.n ?? codex.cipher(e.anchor, 4, 9);
export function makeTerminalView(data, { host, open, route, pickStep, choose, releaseScope, flow, selection, locked, missing, setExplorer, onDirectory }) {
  const template = id => document.querySelector("#terminal-" + id).content;
  const root = host ?? document.querySelector(".sp-terminal-shell");
  const bar = root.querySelector(".nav-terminal-prompt");
  const q = bar.querySelector("input"), group = bar.querySelector("select");
  const explorer = root.querySelector("#sp-explorer");
  const tree = explorer.querySelector(".nav-terminal-tree");
  const main = explorer.querySelector(".nav-terminal-main");
  const status = main.querySelector(".nav-mode-status");
  const intro = main.querySelector(".nav-terminal-intro");
  const list = main.querySelector(".nav-terminal-files");
  const outWrap = root.querySelector(".nav-terminal-out-wrap");
  const out = outWrap.querySelector(".nav-terminal-out");
  const manualWrap = root.querySelector(".nav-terminal-manual-wrap");
  const manual = manualWrap.querySelector(".nav-terminal-manual");
  const clearOutBtn = outWrap.querySelector("[data-clear-out]");
  const closeManualBtn = manualWrap.querySelector("[data-close-manual]");
  const compact = matchMedia(compactConsole);
  const row = template("file").firstElementChild,
    s = { root, scroll: 0, font: 12 },
    history = [];
  const { files, groups } = data.index;
  const messages = data.messages;
  const searchText = new Map(), fileRows = new Map();
  function searchable(e) {
    if (!searchText.has(e)) {
      const t = known(e);
      searchText.set(e, t ? fold(t.q + " " + t.t + " " + e.kind) : "");
    }
    return searchText.get(e);
  }
  // Lo que coincide en todo el texto, con el índice a la mano; mientras llega, en nombres y títulos
  let asked = {}, missed = false, liveFuzzy = true;
  function lookup(query, { fuzzy = true } = {}) {
    if (!index.ready()) return null;
    if (asked.query !== query || asked.fuzzy !== fuzzy) {
      const result = index.find(query, { fuzzy });
      asked = { query, fuzzy, result, files: new Set(result.hits.filter((h) => h.kind === "file").map((h) => h.key)) };
    }
    return asked;
  }
  addEventListener("online", () => {
    if (missed) {
      missed = false;
      if (query.trim()) { lastNeedle = null; render(); }
    }
  });
  const inScope = (e, f = flow()) => !f.nodes || (f.exact ? e.anchor.startsWith("n-") && f.nodes.has(e.anchor.slice(2)) : (e.decode.all ?? e.decode.any ?? []).some((id) => f.nodes.has(id)));
  const isOpen = (e) => codex.entryState(e) === 2;
  let countsDirty = true, historyAt = 0,
    query = "", commandEpoch = 0, pendingFile = null, lastNeedle, lastGroup, lastScope, summary, readingSession = null;
  document.addEventListener("mcs-version-progress", (e) => { readingSession = e.detail; });
  document.addEventListener("mcs-lector-avance", (e) => { readingSession = e.detail; });
  void readSession().then((r) => { if (r) readingSession = r; }).catch(() => {});
  // La salida se pliega en una línea al abrir una lectura y se recupera con un toque; lo que llega mientras está
  // plegada se dice en esa línea y no empuja lo que se lee
  const foldKey = outWrap.querySelector("[data-fold-out]"), foldLast = foldKey.lastElementChild;
  let last = "";
  function foldOutput(on) {
    out.hidden = on;
    outWrap.toggleAttribute("data-folded", on);
    foldKey.setAttribute("aria-expanded", String(!on));
    foldLast.textContent = on ? last : "";
  }
  foldKey.onclick = () => {
    foldOutput(!out.hidden);
    if (!out.hidden) out.scrollTop = seen;
  };
  let seen = 0, fresh = false, held = null;
  // «Volver al resultado» despliega la salida antes de devolver el foco a su renglón
  document.addEventListener("mcs-output", () => { if (!outWrap.hidden && out.hidden) foldKey.click(); });
  out.addEventListener("scroll", () => { if (!out.hidden) seen = out.scrollTop; }, { passive: true });
  let foundTimer = 0, foundNode = null, foundReading = null;
  function clearFound() {
    clearTimeout(foundTimer);
    foundTimer = 0;
    foundNode?.classList.remove("nav-found");
    foundNode = foundReading = null;
    if (globalThis.Highlight) CSS.highlights?.delete("nav-found");
  }
  // La lectura que ya estaba pedida al responder, o que se repinta sola, no pliega la respuesta
  const reader = document.querySelector(".sp-reading");
  for (const type of ["click", "keydown"]) document.addEventListener(type, () => { held = null; }, true);
  new MutationObserver(() => {
    const current = reader.dataset.file || reader.dataset.reading;
    if (foundNode && current !== foundReading) clearFound();
    if (!outWrap.hidden && !fresh && current !== held) foldOutput(true);
  }).observe(reader, { attributes: true, attributeFilter: ["data-reading", "data-file"] });
  function clearOutput() {
    out.replaceChildren();
    out.hidden = true;
    outWrap.hidden = true;
    outWrap.removeAttribute("data-folded");
    last = "";
  }
  function closeManual() {
    manual.hidden = true;
    manualWrap.hidden = true;
  }
  if (clearOutBtn) clearOutBtn.onclick = clearOutput;
  if (closeManualBtn) closeManualBtn.onclick = closeManual;
  // La salida se acumula como en una terminal, con su prompt; se queda con las últimas 120 líneas
  function append(lines) {
    for (const line of lines) {
      const p = typeof line === "string" ? el("p", line, line.startsWith("mcs:~$") ? "nav-out-cmd" : undefined) : line;
      out.append(p);
      if (!p.matches(".nav-hits,.vm-results,button")) last = p.textContent;
    }
    while (out.childElementCount > 120) out.firstElementChild.remove();
    outWrap.hidden = false;
  }
  function print(...lines) {
    append(lines);
    foldOutput(false);
    held = s.file || selection()?.id;
    fresh = true;
    setTimeout(() => { fresh = false; });
    const hits = lines.at(-1);
    if (hits?.classList?.contains("vm-results")) hits.scrollIntoView({ block: "start" });
    else if (hits?.classList?.contains("nav-hits")) out.scrollTop += hits.previousElementSibling.getBoundingClientRect().top - out.getBoundingClientRect().top - 24;
    else out.scrollTop = out.scrollHeight;
  }
  // lo que la escucha abre se anota sin desplegar la salida: quien lee sigue en su línea
  function note(...lines) {
    const shut = outWrap.hidden || out.hidden;
    append(lines);
    foldOutput(shut);
    if (!shut) out.scrollTop = out.scrollHeight;
  }
  document.addEventListener('mcs-lector', ({ detail }) => {
    if (detail.kind === 'reinicio') {
      commandEpoch++;
      clearOutput();
    }
  });
  codex.on((reason, detail) => {
    if (reason === "reset") commandEpoch++;
    searchText.clear();
    countsDirty = true;
    if (reason === "unlock") {
      for (const { key, opened } of codex.history().slice(-detail.keys.length)) {
        const src = songs().find(x => keyOf(x) === key);
        note("decode: «" + (src ? songName(src) : key) + "» abre " + opened + (opened === 1 ? " pieza" : " piezas"));
      }
    }
  });
  const directories = [...tree.querySelectorAll("[data-directory]")];
  for (const b of directories) b.onclick = () => directory(b.dataset.directory, true);
  tree.firstElementChild.onclick = () => directory("", true);
  tree.lastElementChild.onclick = () => { if (compact.matches) setExplorer?.(false); help(); };
  tree.lastElementChild.previousElementSibling.onclick = () => { if (compact.matches) setExplorer?.(false); showManual(""); };
  list.onclick = event => {
    const b = event.target.closest("[data-file]");
    if (b) {
      if (compact.matches && b.dataset.file.includes("#")) setExplorer?.(false);
      s.openFile(b.dataset.file);
    }
  };
  /** La búsqueda muestra el índice filtrado; si estaba cerrado, lo abre prestado hasta que se elige un hallazgo. */
  function lend() {
    if (!explorer.hidden) return;
    setExplorer?.(true);
    explorer.dataset.lent = "1";
  }
  // El índice es una sola parada de tabulación; las flechas recorren sus archivos
  const settleStop = roving(list, () => [...list.querySelectorAll("[data-file]")]);
  function directory(key, openExplorer = true) {
    cancelInputTimers();
    liveFuzzy = true;
    commandEpoch++;
    pendingFile = null;
    group.value = key;
    query = q.value = "";
    if (openExplorer) setExplorer?.(true);
    onDirectory?.(key);
    render();
    main.scrollTop = 0;
  }
  function help() {
    manualWrap.hidden = false;
    manual.hidden = false;
    manual.replaceChildren(template("help").cloneNode(true));
    out.scrollTop = out.scrollHeight;
    status.textContent = data.helpNote;
  }
  function showManual(term) {
    const needle = fold(term), box = [el("h3", term ? "man " + term : messages.manual)];
    const found = data.glossary.filter((g) => !term || g.keys.includes(needle) || fold(g.term).includes(needle));
    let family = "";
    for (const g of found) {
      if (g.family !== family) box.push(el("h4", family = g.family), el("dl"));
      box.at(-1).append(el("dt", g.term), el("dd", g.limits ? g.text + " " + g.limits : g.text));
    }
    if (!found.length) box.push(el("p", messages.manualEmpty));
    manual.replaceChildren(...box);
    manualWrap.hidden = false;
    manual.hidden = false;
    status.textContent = found.length + (found.length === 1 ? " palabra" : " palabras");
    manual.scrollTop = 0;
  }
  function render() {
    closeManual();
    const needle = fold(query), f = flow(), key = group.value;
    const sameView = lastNeedle === needle && lastGroup === key && lastScope === f;
    if (sameView && !countsDirty) {
      status.textContent = summary;
      return;
    }
    lastNeedle = needle;
    lastGroup = key;
    lastScope = f;
    // Una apertura cambia permisos y nombres, pero solo la búsqueda depende de ellos.
    // Conservar las secciones y el foco cuando el conjunto visible no cambia.
    const keep = sameView && !needle;
    if (!keep) list.replaceChildren();
    const seen = needle ? lookup(query, { fuzzy: liveFuzzy }) : null;
    if (needle.length >= 2 && !seen && !missed) index.load().then(() => { if (fold(query) === needle) { lastNeedle = null; render(); } }, () => { missed = true; });
    const g = data.groups.find(g => g.key === key);
    intro.firstElementChild.textContent = g ? "~/" + key : "~/ medallo-city";
    intro.querySelector('p').textContent = g?.hint ?? Object.entries(data.totals).map(([k, v]) => v + " " + k).join(" · ");
    for (const b of directories) {
      const entries = groups.get(b.dataset.directory) ?? [];
      if (countsDirty) b.lastElementChild.textContent = entries.filter(e => codex.entryState(e) === 2).length + "/" + entries.length;
      b.setAttribute("aria-current", String(b.dataset.directory === key));
    }
    countsDirty = false;
    let matches = 0, decoded = 0;
    for (const category of data.groups) {
      if (key && key !== category.key) continue;
      const entries = (groups.get(category.key) ?? []).filter(e =>
        (!needle || seen?.files.has(e.anchor) || searchable(e).includes(needle)) && inScope(e, f));
      if (!entries.length) continue;
      matches += entries.length;
      const section = keep ? null : el("section");
      if (section) {
        section.dataset.directory = category.key;
        section.append(el("h3", category.label + " / " + entries.length));
      }
      for (const e of entries) {
        const t = known(e),
          b = fileRows.get(e) ?? row.cloneNode(true), meta = b.firstElementChild;
        if (!fileRows.has(e)) fileRows.set(e, b);
        b.dataset.record = e.anchor.replace(/^n-/, "");
        b.dataset.file = e.href;
        const state = codex.entryState(e);
        b.dataset.decoded = String(state);
        if (state === 2) decoded++;
        const how = needle && state !== 2 ? opening("file", e).text : "";
        if (!t) b.setAttribute("aria-label", ["Archivo cifrado en " + e.group + ".", how].filter(Boolean).join(" "));
        else b.removeAttribute("aria-label");
        const name = nameOf(e) + (t ? "" : ".enc");
        if (meta.firstElementChild.textContent !== name) meta.firstElementChild.textContent = name;
        const kind = t ? e.kind : how, label = t?.t ?? codex.cipher(e.anchor + "t", 8, 22);
        if (meta.lastElementChild.textContent !== kind) meta.lastElementChild.textContent = kind;
        if (b.lastElementChild.textContent !== label) b.lastElementChild.textContent = label;
        section?.append(b);
      }
      if (section) list.append(section);
    }
    status.textContent = summary = !matches
      ? "0 coincidencias con este filtro"
      : decoded + " de " + matches + " archivos decodificados en " + (key || data.groups.length + " directorios");
    if (!matches && !keep)
      list.append(el("p", messages.empty, "nav-empty"));
    if (!keep) settleStop();
    s.highlight(selection());
  }
  const HITS = 30, SHUT = 18;
  const plural = (n, one, many) => n + " " + (n === 1 ? one : many);
  const listen = (row) => {
    const b = el("button", undefined, "mc-key");
    b.type = "button";
    b.append(document.querySelector("[data-first-play] svg").cloneNode(true), messages.hear);
    b.querySelector("use").setAttribute("href", "#i-play");
    b.setAttribute("aria-label", messages.hear + " «" + songName(row) + "»");
    b.onclick = () => foreground.playHere(row);
    return b;
  };
  /** Un archivo cifrado dice qué lo abre y ofrece su señal. */
  function sealed(e) {
    const { text, row } = opening("file", e), p = el("p", "cat: " + (text || messages.catLocked), "nav-sealed");
    if (row) p.append(listen(row));
    return p;
  }
  /** Los aciertos de una búsqueda: primero lo que se puede leer y después lo cifrado, junto a la señal que lo abre. */
  function found(seen, names = false) {
    const f = flow(), key = group.value, all = [];
    const hits = seen?.result.hits ?? [];
    for (const h of hits) {
      if (h.kind === "relation") {
        const open = codex.relationState(h.key) === 2;
        all.push({ ...h, open, in: !key && (!f.nodes || !!f.relations?.has(h.key)) });
      } else {
        const e = files.get(h.key);
        if (e) all.push({ ...h, e, open: isOpen(e), in: (!key || e.group === key) && inScope(e, f) });
      }
    }
    if (!names) {
      const known = seen?.files ?? new Set(), needle = fold(query);
      for (const e of data.entries) if (!known.has(e.anchor) && searchable(e).includes(needle))
        all.push({ kind: "file", key: e.anchor, e, open: true, named: true, line: -1, in: (!key || e.group === key) && inScope(e, f) });
    }
    return all;
  }
  function hitButton(h, result) {
    const b = el("button");
    b.type = "button";
    b.dataset.hit = h.key;
    const entry = h.e && index.ready()?.index.files.find((x) => x[0] === h.key);
    const where = h.e ? h.e.group + "/ · " + h.e.kind : "conexión · " + codex.relationEnds(h.key).map(codex.title).join(" y ");
    if (!h.open) {
      b.dataset.decoded = "0";
      b.append(el("span", codex.cipher(h.key + "t", 8, 22)), el("small", (h.e ? h.e.group + "/" : "conexión") + " · " + (h.named ? messages.inName : messages.inText)));
      b.setAttribute("aria-label", messages.sealedHit.replace("{0}", h.e ? h.e.group : "conexión").replace("{1}", h.named ? messages.inName : messages.inText));
      b.firstElementChild.setAttribute("aria-hidden", "true");
    } else {
      const title = h.e ? known(h.e)?.t ?? entry?.[2] ?? nameOf(h.e) : codex.relationText(h.key)?.l ?? index.ready()?.index.relations.find((x) => x[0] === h.key)?.[1] ?? "";
      b.append(el("span", title), el("small", where));
      if (result && !h.named && index.ready().index.lines[h.line] !== title) {
        const said = el("em");
        for (const [text, on] of index.excerpt(index.ready(), result, h.line)) said.append(on ? el("mark", text) : text);
        if (said.childNodes.length) b.append(said);
      }
    }
    b.onclick = () => {
      foldOutput(true);
      if (explorer.dataset.lent) setExplorer?.(false); // El índice que abrió la búsqueda devuelve su sitio a la lectura
      if (h.kind === "relation") return choose("relation", h.key);
      if (!h.open) return s.openFile(h.e.href);
      commandEpoch++;
      pendingFile = null;
      const line = !h.named && result && index.ready().index.lines[h.line];
      open(h.e, true, false, true).then((x) => { if (x && line) seek(line, index.excerpt(index.ready(), result, h.line)); });
    };
    return b;
  }
  function normalizeWithMap(raw) {
    let norm = "";
    const starts = [], ends = [];
    for (let i = 0; i < raw.length;) {
      if (/\s/.test(raw[i])) {
        let j = i + 1;
        while (j < raw.length && /\s/.test(raw[j])) j++;
        norm += " ";
        starts.push(i);
        ends.push(j);
        i = j;
      } else {
        const cp = raw.codePointAt(i);
        let j = i + (cp > 0xffff ? 2 : 1);
        while (j < raw.length) {
          const next = raw.codePointAt(j);
          if (!/\p{M}/u.test(String.fromCodePoint(next))) break;
          j += next > 0xffff ? 2 : 1;
        }
        const chunk = raw.slice(i, j).normalize("NFC");
        for (let k = 0; k < chunk.length; k++) {
          starts.push(i);
          ends.push(j);
        }
        norm += chunk;
        i = j;
      }
    }
    return { norm, starts, ends };
  }
  /** Lleva la lectura a la frase encontrada y marca en ella las palabras buscadas. */
  function seek(line, parts) {
    clearFound();
    const start = line.slice(0, 60), snippet = parts.map(([t]) => t).join("").replace(/^… | …$/g, "");
    const rows = [...document.querySelectorAll("#summary,#sp-support :is(p,li,dd,td)")].map((x) => [x, x.textContent.normalize("NFC").replace(/\s+/g, " ")]);
    // la ficha reparte algunos párrafos entre sus conexiones: si la frase no empieza ahí, vale donde está lo buscado
    const words = parts.filter(([, on]) => on).map(([t]) => t), has = (test) => rows.find(([, t]) => test(t))?.[0];
    const at = has((t) => t.includes(start)) ?? has((t) => t.includes(snippet)) ?? has((t) => words.length && words.every((w) => t.includes(w)));
    if (!at) return;
    for (let up = at.parentElement; up; up = up.parentElement) if (up.localName === "details") up.open = true;
    at.tabIndex = -1;
    at.focus({ preventScroll: true });
    at.classList.add("nav-found");
    foundNode = at;
    foundReading = reader.dataset.file || reader.dataset.reading;
    const { norm, starts, ends } = normalizeWithMap(at.textContent ?? "");
    const normSnippet = snippet.normalize("NFC").replace(/\s+/g, " ");
    const from = normSnippet ? norm.indexOf(normSnippet) : -1, ranges = [];
    const addRange = (a, b) => {
      if (a >= 0 && b > a && b <= ends.length) ranges.push(rangeAt(at, starts[a], ends[b - 1]));
    };
    let place = Math.max(0, from);
    if (from < 0) for (const w of words) {
      const wn = w.normalize("NFC").replace(/\s+/g, " ");
      const i = wn ? norm.indexOf(wn) : -1;
      if (i >= 0) addRange(i, i + wn.length);
    } else for (const [text, on] of parts) {
      if (text === "… ") continue;
      const tn = text.normalize("NFC").replace(/\s+/g, " ");
      if (on) addRange(place, place + tn.length);
      place += tn.length;
    }
    if (globalThis.Highlight && ranges.length) CSS.highlights?.set("nav-found", new Highlight(...ranges));
    const pane = at.closest(".sp-reading-scroll");
    if (pane) {
      const spot = (ranges[0] ?? at).getBoundingClientRect(), view = pane.getBoundingClientRect();
      pane.scrollTop += spot.top - view.top - pane.clientHeight / 3;
    }
    foundTimer = setTimeout(clearFound, 6000);
  }
  function rangeAt(host, from, to) {
    const range = document.createRange(), walk = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
    let seen = 0;
    for (let node; (node = walk.nextNode()); seen += node.length) {
      if (from >= seen && from < seen + node.length) range.setStart(node, from - seen);
      if (to > seen && to <= seen + node.length) { range.setEnd(node, to - seen); break; }
    }
    return range;
  }
  function results(all, result) {
    const box = el("div", undefined, "nav-hits"), here = all.filter((h) => h.in);
    const open = here.filter((h) => h.open), shut = here.filter((h) => !h.open);
    const shown = open.slice(0, HITS).map((h) => hitButton(h, result));
    if (open.length > HITS) shown.push(el("p", messages.moreHits.replace("{}", open.length - HITS)));
    const ways = new Map();
    for (const h of shut.slice(0, SHUT)) {
      const way = opening(h.kind, h.e ?? h.key);
      if (!ways.has(way.text)) ways.set(way.text, { row: way.row, list: [] });
      ways.get(way.text).list.push(h);
    }
    const sealedRows = [...ways].flatMap(([text, { row, list }]) => {
      const p = el("p", text || messages.catLocked, "nav-opens");
      if (row) p.append(listen(row));
      return [p, ...list.map((h) => hitButton(h, result))];
    });
    if (shut.length > SHUT) sealedRows.push(el("p", messages.moreShut.replace("{}", shut.length - SHUT)));
    // si lo que se nombró sigue en cifra y nada abierto se llama así, eso es lo que se buscaba
    box.append(...(shut[0]?.named && !open.some((h) => h.named) ? [...sealedRows, ...shown] : [...shown, ...sealedRows]));
    return box;
  }
  const HITS_NAMES = 5;
  const commands = data.commands;
  function resolve(arg) {
    arg = versionId(arg);
    const direct = files.get(arg) ?? files.get(arg.replace(/^([ef])(\d+)$/, "$1-$2"));
    if (direct) return direct;
    const name = fold(arg);
    const node = files.get("n-" + arg);
    if (node && known(node)) return node;
    return data.entries.find(e => {
      const t = known(e);
      return t && (fold(t.n) === name || fold(t.t) === name);
    });
  }
  /** El archivo que se nombra aunque siga en cifra: por su identidad, su nombre, su título o uno de sus alias. */
  function named(arg) {
    const direct = resolve(arg) ?? files.get("n-" + versionId(arg));
    if (direct || !index.ready()) return direct;
    const name = fold(arg);
    const row = index.ready().index.files.find((x) => [x[1], x[2], ...x[3].split(" · ")].some((t) => fold(t) === name));
    return row && files.get(row[0]);
  }
  /** Con el índice a la mano, de una vez; si no ha llegado, al llegar, y si no llega, con lo que hay. */
  const withIndex = (current, fn) => index.ready() ? fn() : index.load().catch(() => {}).then(() => { if (current()) return fn(); });
  function run(line) {
    cancelInputTimers();
    liveFuzzy = true;
    if (typeof line === "string") q.value = line;
    const token = ++commandEpoch, current = () => token === commandEpoch;
    const value = q.value.trim();
    if (value) {
      history.push(value);
      historyAt = history.length;
    }
    const [first, ...parts] = value.split(/\s+/),
      // Las cuatro operaciones de la oída abren la pieza y dicen su línea
      op = Object.hasOwn(data.ops, first) && data.ops[first],
      cmd = first === "open" || op ? "cat" : first,
      arg = parts.join(" ").replace(/^['"]|['"]$/g, "");
    if (value) print("mcs:~$ " + value);
    // un comando no queda como filtro de búsqueda; grep y el texto suelto sí
    if (commands.includes(cmd) && cmd !== "grep") {
      query = q.value = "";
      if (!["cd", "ls", "clear"].includes(cmd)) render();
    }
    if (cmd === "concordancia") {
      print("Buscando en las lecturas abiertas…");
      return arrive(() => import('./terminal-concordance.js'))
        .then(({ concordance }) => concordance(parts.join(' '), groups.get('fuentes'), current, messages))
        .then(rows => { if (current()) print(...rows); }, () => {
          if (current()) print(messages.concordanceFailure);
        });
    }
    if (cmd === "pwd") return print("~/" + (group.value || "medallo-city"));
    if (cmd === "whoami") return print("oyente · " + codex.unlockedKeys().size + " llaves abiertas");
    if (cmd === "history") return print(...history.map((h, i) => String(i + 1).padStart(3) + "  " + h));
    if (cmd === "tree") {
      const lines = ["~/medallo-city"];
      for (const g of data.groups) {
        const list = groups.get(g.key), done = list.filter((e) => codex.entryState(e) === 2).length;
        lines.push("├── " + g.key + "/  " + done + "/" + list.length);
      }
      return print(...lines);
    }
    if (cmd === "status" || cmd === "decode") {
      const p = codex.progress(), open = codex.unlockedKeys();
      const lines = [p.nodes.done + "/" + p.nodes.total + " piezas · " + p.relations.done + "/" + p.relations.total + " conexiones · " + p.events.done + "/" + p.events.total + " acontecimientos"];
      if (cmd === "decode")
        for (const x of songs()) {
          const key = keyOf(x), trackId = x.dataset.readerVideo ?? key;
          const rec = readingSession?.rules.sources[trackId]?.recording;
          const frag = readingSession?.rules.fragments.find((f) => f.source === trackId);
          const isOpen = codex.isAll() || open.has(key) || !!(frag && readingSession.state.granted.includes(frag.id));
          const heard = rec ? (readingSession.state.audio[rec]?.seconds ?? 0) : codex.listened(key);
          const passed = isOpen && codex.unheard(key);
          lines.push((passed ? "[~] " : isOpen ? "[x] " : "[ ] ") + songName(x) + (passed ? " · sin oír" : isOpen ? "" : " · " + Math.round(heard) + " s escuchados"));
        }
      return print(...lines);
    }
    if (cmd === "listen" || cmd === "play") {
      const found = songs().find((x) => fold(songName(x)).includes(fold(arg)) && arg);
      if (!found) return print(messages.listenMissing.replace('{}', () => arg));
      foreground.playHere(found);
      return print("listen: «" + songName(found) + "»");
    }
    if (cmd === "help") return help();
    // La misma guía de las lecturas, con tres propuestas a la vez
    if (cmd === "sigue")
      return arrive(() => import("./guide.js")).then(async ({ installGuide }) => {
        const guide = installGuide();
        await guide.ready;
        if (!current()) return;
        print(...guide.proposals().slice(0, 3).map(({ text, label, act }) => {
          const p = el("p", text + " ");
          if (act) {
            const b = el("button", label, "mc-key");
            b.type = "button";
            b.onclick = act;
            p.append(b);
          }
          return p;
        }));
      }, () => { if (current()) print(messages.guideFailure); });
    if (cmd === "man") return showManual(arg);
    // Oir <pieza> pone a sonar la pista del mundo de esa pieza; no hay grabación por pieza
    if (cmd === "oir") {
      const e = resolve(arg) ?? named(arg);
      if (e && !isOpen(e)) {
        const { row, text } = opening("file", e);
        if (row) { foreground.playHere(row); return print("oir: " + text); }
      }
      const home = e?.anchor.startsWith("n-") ? codex.homeOf(e.anchor.slice(2)) : null;
      const lookup = worldKey(home);
      const s = home && known(e) && songs().find((x) => keyOf(x) === lookup || x.dataset.listeningKey === home);
      if (s) foreground.playHere(s);
      return print("oir: " + (s ? "«" + songName(s) + "». " + data.say[1] : data.say[0]));
    }
    // Ruta <a> <b> dice en fila las conexiones que llevan de una pieza a otra y filtra las vistas a ese camino
    if (cmd === "ruta") {
      const endpoints = parts.map(resolve);
      if (endpoints.length !== 2 || endpoints.some(e => !e?.anchor.startsWith("n-") || !known(e)))
        return print(messages.unknownRoute);
      return route(...endpoints.map(e => e.anchor.slice(2)), current).then(steps => {
        if (steps === undefined || !current()) return;
        if (!steps) return print(data.say[2], "Consulta cada pieza con cat para seguir su grupo.");
        if (!steps.length) return print("ruta: 0 pasos · " + codex.title(endpoints[0].anchor.slice(2)));
        for (const step of steps) {
          const row = el("p");
          const describe = edge => {
            const t = codex.relationText(edge.id);
            if (!t) return codex.cipher(edge.id);
            return [codex.title(edge.a), relationArrow(edge.kind), codex.title(edge.b)].join(" ") + " · " + t.l + ": " + t.x;
          };
          const label = el("span", describe(step.edge));
          row.append("Recorrido · " + codex.title(step.from) + " → " + codex.title(step.to), el("br"), "Conexión · ", label);
          if (step.choices.length > 1) {
            const picker = el("select");
            picker.setAttribute("aria-label", "Elegir conexión");
            for (const choice of step.choices) picker.add(new Option(codex.relationText(choice.id)?.l ?? codex.cipher(choice.id), choice.id));
            picker.onchange = () => {
              if (flow().steps !== steps) return;
              const edge = step.choices[picker.selectedIndex];
              label.textContent = describe(edge);
              pickStep(steps, step, edge);
            };
            row.append(el("br"), picker);
          }
          print(row);
        }
      }, () => { if (current()) print(messages.routeFailure); });
    }
    if (cmd === "cat") {
      const e = resolve(arg);
      if (e) {
        if (known(e) && op) open(e, true, false, true).then(x => {
          const line = x?.meta.find(l => l.mark === op);
          if (!line) return;
          print(first + ": " + line.text);
          if (op === "documentar") {
            const jump = el("button", "Ver fuentes de la pieza", "mc-key");
            jump.onclick = async () => {
              if (!known(e) || !await open(e)) return;
              const h = [...document.querySelectorAll("#sp-support h3")].find(x => /^(afirmaciones|fuentes) \([1-9]/i.test(x.textContent));
              if (h) { h.tabIndex = -1; h.focus(); h.scrollIntoView({ block: "nearest" }); }
            };
            print(jump);
          }
        });
        else { s.openFile(e.href); foldOutput(true); }
      } else {
        const hidden = data.entries.find((e) => !known(e) && fold(nameOf(e)) === fold(arg));
        if (hidden) return print(sealed(hidden));
        return withIndex(current, () => {
          const e = named(arg);
          if (e && isOpen(e)) { s.openFile(e.href); return foldOutput(true); }
          if (e) { s.openFile(e.href); return print(sealed(e)); }
          print("cat: " + arg + ": no existe");
          const result = arg && index.ready() && index.find(arg, { names: true });
          const near = result ? found({ result }, true).map((h) => ({ ...h, in: h.kind === "file" })).filter((h) => h.in).slice(0, HITS_NAMES) : [];
          if (near.length) print(messages.near, results(near));
        });
      }
      return;
    }
    if (cmd === "cd" || cmd === "ls") {
      let key = arg.replace(/^~?\//, "").replace(/\/$/, "");
      if (key === ".." || key === "~") key = "";
      if (key && !groups.has(key)) return print(cmd + ": " + arg + ": no existe el directorio");
      directory(key, true);
      if (cmd === "ls") {
        const entries = groups.get(key) ?? data.entries;
        print(entries.filter(known).length + " de " + entries.length + (entries.length === 1 ? " archivo decodificado en ~/" : " archivos decodificados en ~/") + key);
      }
      return;
    }
    if (cmd === "clear") {
      clearOutput();
      closeManual();
      releaseScope();
      directory("", false);
      return;
    }

    if (cmd === "grep") q.value = arg;
    query = q.value;
    if (query.trim()) missed = false;
    // en el teléfono no caben las dos: al enviar, los hallazgos se leen en la salida
    if (query.trim()) { if (compact.matches && value) setExplorer?.(false); else lend(); }
    render();
    if (!value) return;
    const said = cmd === "grep" ? "grep: " : "";
    if (!fold(query).trim()) return print(said + plural(list.querySelectorAll('[data-decoded="2"]').length, "archivo decodificado coincide", "archivos decodificados coinciden"));
    return withIndex(current, () => report(said));
  }
  /* Los hallazgos se leen y se abren en la salida, que es la columna ancha. */
  function report(said) {
    const seen = lookup(query), result = seen?.result, all = found(seen), here = all.filter((h) => h.in);
    lastNeedle = null;
    render();
    const count = (kind, open) => here.filter((h) => h.kind === kind && h.open === open).length;
    const shut = here.filter((h) => !h.open).length, open = here.length - shut;
    const line = said + (!here.length ? messages.nothing.replace("{}", () => query.trim()) : !open ? plural(shut, "coincidencia, todavía sin decodificar", "coincidencias, todavía sin decodificar") : [
      plural(count("file", true), "archivo decodificado coincide", "archivos decodificados coinciden"),
      count("relation", true) && plural(count("relation", true), "conexión", "conexiones"),
      shut && shut + " sin decodificar",
    ].filter(Boolean).join(" · "));
    const notes = [];
    if (!seen) notes.push(messages.noIndex);
    for (const [from, to] of result?.corrected ?? []) notes.push(messages.corrected.replace("{0}", () => from).replace("{1}", () => to));
    if (result?.loose) notes.push(messages.loose);
    const box = results(all, result), out = all.length - here.length;
    if (out) {
      const place = [group.value && group.value + "/", flow().nodes && (flow().name ?? messages.layer)].filter(Boolean).join(" · ");
      const p = el("p", messages.outside.replace("{0}", () => place).replace("{1}", out), "nav-opens"), b = el("button", messages.everywhere, "mc-key");
      b.type = "button";
      const text = query;
      b.onclick = () => { group.value = ""; onDirectory?.(""); releaseScope(); run("grep " + text); };
      p.append(b);
      box.append(p);
    }
    print(...notes, line, ...(box.childElementCount ? [box] : []));
  }
  bar.onsubmit = (e) => {
    e.preventDefault();
    run();
  };
  let offered, inputTimer = 0, fuzzyTimer = 0;
  function cancelInputTimers() {
    clearTimeout(inputTimer);
    clearTimeout(fuzzyTimer);
    inputTimer = fuzzyTimer = 0;
  }
  function handleInput() {
    offered = null;
    const word = q.value.trimStart().split(/\s+/)[0];
    commandEpoch++;
    if (!word || !(commands.includes(word) || word === q.value && commands.some(cmd => cmd.startsWith(word)))) {
      const next = q.value;
      cancelInputTimers();
      if (!next.trim()) {
        query = next;
        liveFuzzy = true;
        render();
        return;
      }
      missed = false;
      inputTimer = setTimeout(() => {
        inputTimer = 0;
        query = q.value;
        liveFuzzy = false;
        if (query.trim()) lend();
        render();
        if (fold(query).trim().length >= 4) {
          fuzzyTimer = setTimeout(() => {
            fuzzyTimer = 0;
            if (query !== q.value || !query.trim()) return;
            liveFuzzy = true;
            lastNeedle = null;
            render();
          }, 250);
        }
      }, 120);
    } else {
      cancelInputTimers();
    }
  }
  q.oninput = handleInput;
  group.onchange = () => directory(group.value, true);
  q.onkeydown = (e) => {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      historyAt = Math.max(
        0,
        Math.min(history.length, historyAt + (e.key === "ArrowUp" ? -1 : 1)),
      );
      q.value = history[historyAt] ?? "";
    }
    if (e.key === "Tab" && !e.shiftKey && offered !== q.value) {
      const parts = q.value.trimStart().split(/\s+/),
        head = parts[0],
        prefix = parts.at(-1);
      let pool = null;
      if (head === "cat" || head === "open" || Object.hasOwn(data.ops, head)) {
        pool = data.entries.filter(known).map((e) => known(e).n);
      } else if (head === "man") {
        pool = data.glossary.flatMap((g) => g.keys);
      } else if (head === "cd" || head === "ls") {
        pool = data.groups.map((g) => g.key);
      } else if (head === "ruta" || head === "oir") {
        pool = data.entries.filter((e) => e.anchor.startsWith("n-") && known(e)).map((e) => known(e).n);
      } else if (head === "listen" || head === "play") {
        pool = songs().map((x) => songName(x));
      }
      if (pool && parts.length > 1 && prefix) {
        const needle = fold(prefix);
        const found = pool.filter((item) => (head === "listen" || head === "play" ? fold(item).startsWith(needle) : item.startsWith(prefix)));
        if (found.length === 1 && found[0] !== prefix) {
          e.preventDefault();
          parts[parts.length - 1] = found[0];
          q.value = parts.join(" ");
        } else if (found.length > 1) {
          e.preventDefault();
          offered = q.value;
          print(found.slice(0, 24).join("  ") + (found.length > 24 ? "  …" : ""));
        }
      }
    }
  };
  s.highlight = (selected) => {
    list.querySelectorAll("[data-record]").forEach((b) => {
      const active =
        b.dataset.record === selected.id || b.dataset.file === s.file;
      b.classList.toggle("nav-selected", active);
      if (b.getAttribute("aria-pressed") !== String(active)) b.setAttribute("aria-pressed", String(active));
    });
  };
  s.openFile = (href, push = true, play = push) => {
    href = versionFile(href);
    commandEpoch++;
    const u = new URL(href, location.href);
    if (!u.hash) {
      // Un directorio o un archivo que no existe lo dice
      const key = u.pathname.match(/^\/terminal\/(?:([^/]+)\/?)?$/);
      const valid = key && (!key[1] || groups.has(key[1]));
      directory(valid && key[1] || "", true);
      if (!valid) { missing(href); return false; }
      s.file = href;
      return true;
    }
    const e = files.get(href);
    if (!e) { missing(href); return false; }
    href = e.href;
    pendingFile = e;
    if (known(e)) {
      pendingFile = null;
      open(e, push, false, play);
      return true;
    }
    s.file = href;
    locked(e, push, play);
    status.textContent = codex.entryState(e) === 2 ? messages.pending : messages.locked;
    return false;
  };
  s.locate = (selected) => {
    setExplorer?.(true);
    const selector = s.file ? '[data-file="' + CSS.escape(s.file) + '"]' : '[data-record="' + CSS.escape(selected.id) + '"]';
    if (!list.querySelector(selector)) directory(files.get(s.file)?.group ?? "", true);
    const b = list.querySelector(selector);
    if (b) {
      main.scrollTop = b.offsetTop - main.offsetTop;
      b.focus({ preventScroll: true });
    }
  };
  s.home = () => (main.scrollTop = 0);
  s.pan = (_dx, dy) => (main.scrollTop += dy * 180);
  s.scale = (k) => {
    s.font = Math.max(11, Math.min(19, s.font * k));
    root.style.setProperty("--terminal-font", s.font + "px");
  };
  s.directory = directory;
  s.filters = () => {
    if (!group.value) return [];
    const label = data.groups.find((g) => g.key === group.value)?.label ?? group.value;
    return [{
      name: "Grupo: " + label,
      clear: () => {
        group.value = "";
        onDirectory?.("");
        render();
      },
    }];
  };
  s.apply = render;
  s.submit = run;
  s.onInput = handleInput;
  s.help = help;
  s.showManual = showManual;
  s.focusPrompt = () => q.focus({ preventScroll: true });
  s.cancelPending = (keepFile) => { commandEpoch++; pendingFile = null; if (!keepFile) s.file = null; };
  s.refresh = () => {
    const top = main.scrollTop;
    const note = manual.hidden ? null : status.textContent;
    render();
    if (note !== null) { manualWrap.hidden = false; manual.hidden = false; status.textContent = note; }
    main.scrollTop = top;
  };
  s.syncFile = (reason) => {
    if ((pendingFile && (reason !== "text" || known(pendingFile))) || (reason === "reset" && s.file?.includes("#"))) s.openFile(s.file, false);
  };
  return s;
}
