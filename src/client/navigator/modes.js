import { circuitParams, methodParams, legacyAnchor, versionId, versionFile, resolveConsoleParams } from '../../domain/console-address.mjs';
// Controladores comunes sobre Circuito y Git (en el Visor) y la Terminal unificada en el módulo Terminal · Lector.
import { readSession } from "./reader-clock.js";
import { el } from "./mode-dom.js";
import { compactConsole } from "./layout";
import { on as onCodex, title as nodeTitle, entryText, nodeByHref, entryState, nodeText, relationText, eventText, isAll, methodOpen, openMethod } from "./codex.js";
import { arrive, once, retrying, settled } from "./net.js";
import { METHOD_TRANCHES } from "../../domain/method-tranches";
import { opening } from "./opens-with.js";
import { filterChips } from "./filter-chips.js";
import { loadTermDoc, terminalGroup as group } from "./terminal-doc.js";
export function createModes({ select, onMode, onReading, onHistory, onAddress, onMissing, versionAudio, fileAudio }) {
  const host = document.querySelector("#navigator-mode-view"),
    readerRoot = document.querySelector("#sp-reader"),
    termShell = readerRoot.querySelector(".sp-terminal-shell"),
    explorer = termShell.querySelector("#sp-explorer"),
    treeToggle = readerRoot.querySelector("#sp-tree-toggle"),
    promptForm = termShell.querySelector(".nav-terminal-prompt"),
    promptInput = promptForm.querySelector("input"),
    promptSelect = promptForm.querySelector("select"),
    termTree = explorer.querySelector(".nav-terminal-tree"),
    compact = matchMedia(compactConsole),
    states = new Map(),
    modeFocus = new Map();
  const defaultMode = (q) => (q.has("aislar") ? "machine" : "circuit");
  let mode = "circuit",
    selected = { kind: "node", id: null },
    epoch = 0,
    selecting = false,
    term = null,
    termPromise = null;
  let modesArrived = false;
  const modeListeners = new Set();
  let readEpoch = 0, requestedFile = null, followFile = false;
  let scope = { nodes: null, relations: null };
  const messages = JSON.parse(host.dataset.messages), { labels } = messages;
  const load = file => once("/data/" + file + ".json", data => {
    if (file === "navigator-modes") {
      modesArrived = true;
      for (const fn of modeListeners) fn(data);
    }
    return data;
  });
  const get = () => load("navigator-modes");
  const views = {
    circuit: () => arrive(() => import("./circuit.js")).then(m => m.makeCircuit),
    git: () => arrive(() => import("./git.js")).then(m => m.makeGit),
  };
  async function terminal() {
    const [data, { indexFiles }] = await Promise.all([load("navigator-terminal"), arrive(() => import("./terminal-index.js"))]);
    data.index ??= indexFiles(data.entries, data.moved);
    return data;
  }
  const explorerOpen = () => !explorer.hidden;
  function setExplorer(open) {
    explorer.hidden = !open;
    delete explorer.dataset.lent;
    termShell.dataset.explorer = open ? "open" : "closed";
    treeToggle.setAttribute("aria-expanded", String(open));
    treeToggle.setAttribute("aria-label", open ? "Ocultar el índice de directorios y archivos" : "Mostrar el índice de directorios y archivos");
    if (open) void ensureTerminal().catch(() => {});
  }
  async function ensureTerminal(preloadFile = null) {
    if (term) return term;
    if (!termPromise) {
      const status = explorer.querySelector(".nav-mode-status");
      if (status && !status.textContent) status.textContent = messages.loadingView + "Terminal…";
      termPromise = Promise.all([terminal(), arrive(() => import("./terminal-view.js")).then(m => m.makeTerminalView)])
        .then(([data, makeView]) => {
          settled("Terminal");
          output.querySelectorAll("[data-term-retry]").forEach((n) => n.remove());
          if (!output.childElementCount && !waiting.length) output.hidden = output.parentElement.hidden = true;
          const candidate = preloadFile || requestedFile;
          if (candidate) {
            const entry = data.index.files.get(candidate);
            if (entry && entryState(entry) === 2) group(entry.group).catch(() => {});
          }
          term = makeTerminal(data, makeView);
          term.apply();
          showFilters();
          openRequested();
          if (waiting.length) void drain(term);
          return term;
        })
        .catch(error => {
          termPromise = null;
          console.error(error);
          const action = retrying("Terminal", () => void ensureTerminal(preloadFile).catch(() => {}));
          const runRetry = () => {
            if (!action.reload) {
              document.getElementById("mc-retry")?.querySelector('[data-missing="Terminal"]')?.remove();
              output.querySelectorAll("[data-term-retry]").forEach((n) => n.remove());
            }
            void action.run();
          };
          if (status) {
            status.replaceChildren(el("span", messages.viewFailed + " "));
            const retry = el("button", action.reload ? "Recargar" : messages.retry, "mc-key");
            retry.type = "button";
            retry.onclick = runRetry;
            status.append(retry);
          }
          if (explorer.hidden) {
            const retryHost = document.getElementById("mc-retry");
            if (retryHost) {
              const old = retryHost.querySelector('[data-missing="Terminal"]');
              const btn = old ?? el("button", "", "mc-key");
              btn.type = "button";
              btn.dataset.missing = "Terminal";
              btn.textContent = (action.reload ? "Recargar · " : "Reintentar · ") + "Terminal";
              btn.onclick = runRetry;
              if (!old) retryHost.append(btn);
            }
            output.querySelectorAll("[data-term-retry]").forEach((n) => n.remove());
            const note = el("p", messages.viewFailed + " ");
            note.dataset.termRetry = "";
            note.setAttribute("role", "alert");
            const retryOut = el("button", action.reload ? "Recargar" : messages.retry, "mc-key");
            retryOut.type = "button";
            retryOut.onclick = runRetry;
            note.append(retryOut);
            output.append(note);
            output.hidden = output.parentElement.hidden = false;
          }
          throw error;
        });
    }
    return termPromise;
  }
  treeToggle.addEventListener("click", () => setExplorer(!explorerOpen()));
  explorer.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !e.defaultPrevented && explorerOpen()) {
      e.preventDefault();
      e.stopPropagation();
      setExplorer(false);
      treeToggle.focus({ preventScroll: true });
    }
  });
  const bootTerm = (fn) => { if (!term) void ensureTerminal().then(fn, () => {}); };
  // Lo que se escribe antes de que lleguen los datos espera su turno y corre en orden, una línea tras otra
  const waiting = [], output = termShell.querySelector(".nav-terminal-out");
  let draining = false;
  async function drain(t) {
    draining = true;
    const draft = promptInput.value;
    output.querySelectorAll("[data-wait]").forEach((p) => p.remove());
    while (waiting.length) await t.submit(waiting.shift());
    draining = false;
    if (draft && !promptInput.value) { promptInput.value = draft; t.onInput(); }
  }
  promptForm.addEventListener("submit", (e) => {
    if (term) return;
    e.preventDefault();
    const line = promptInput.value.trim();
    if (!line) return;
    promptInput.value = "";
    const echo = el("p", "mcs:~$ " + line, "nav-out-cmd");
    echo.dataset.wait = "";
    output.append(echo);
    output.hidden = output.parentElement.hidden = false;
    waiting.push(line);
    ensureTerminal().catch(() => {}); // si los datos fallan, la Terminal ofrece reintentar y la cola espera
  });
  promptInput.addEventListener("focus", () => bootTerm(() => {}), { once: true });
  promptInput.addEventListener("input", () => bootTerm(t => { if (!draining) t.onInput(); })); // No cancela la línea que acaba de salir de la espera
  promptSelect.addEventListener("change", () => { if (!term) { setExplorer(true); bootTerm(t => t.directory(promptSelect.value, true)); } });
  termTree.addEventListener("click", (e) => {
    const b = !term && e.target.closest("button");
    if (b) bootTerm(t => b.dataset.directory ? t.directory(b.dataset.directory, true) : b === termTree.firstElementChild ? t.directory("", true) : b === termTree.lastElementChild ? t.help() : t.showManual(""));
  });
  // Record focus before a mode button takes it, including controls moved to the toolbar and the unified terminal.
  document.addEventListener("focusin", ({ target }) => {
    const s = states.get(mode);
    if (s?.bar?.contains(target)) s.bar.lastFocus = target;
    if (s && (s.root.contains(target) || s.bar?.contains(target))) s.focus = target;
    if (term?.root.contains(target)) term.focus = target;
    if (readerRoot.contains(target) || s?.root.contains(target) || s?.bar?.contains(target)) modeFocus.set(mode, target);
  });
  function restoreFocus(s) {
    let target = s?.focus ?? modeFocus.get(mode);
    if (!target) return;
    if (!target.isConnected && target.dataset?.record)
      target = (s?.root ?? termShell).querySelector('[data-record="' + CSS.escape(target.dataset.record) + '"]');
    if (target?.closest("[hidden]")) target = document.querySelector("[data-pop-open=tools]");
    target?.focus({ preventScroll: true });
  }
  function save() {
    const s = states.get(mode);
    if (s) {
      s.scroll = host.scrollTop;
    }
  }
  let activeFileTitle = null, activeDirectoryTitle = null;
  function title() {
    const name = activeFileTitle
      ? activeFileTitle
      : selected.kind === "node" && selected.id
        ? nodeText(selected.id)?.t
        : selected.kind === "relation" && selected.id
          ? relationText(selected.id)?.l
          : selected.kind === "event" && selected.id
            ? eventText(selected.id)?.t
            : activeDirectoryTitle;
    // El artículo abierto dice su nombre y nada más
    document.title = methodOpen() && !isAll() && !selected.id && !activeFileTitle && (requestedFile || term?.file) === "/terminal/metodo/" ? "Método · Medallo City Navigator"
      : [name, labels[mode], "Visaje Decoder", "Medallo City Navigator"].filter(Boolean).join(" · ");
  }
  // Cada lectura y cada vista es un paso del historial; una corrección reemplaza el suyo
  const reads = (q) => (q.get("file") ?? "") + "|" + (["relation", "event", "node", "nodo"].map((k) => q.get(k)).find(Boolean) ?? "") + "|" + (q.get("mode") ?? defaultMode(q));
  function address(push) {
    const u = new URL(location.href), before = reads(u.searchParams);
    u.pathname = "/";
    const def = defaultMode(u.searchParams);
    const file = requestedFile || term?.file || "";
    if (mode === def) u.searchParams.delete("mode");
    else u.searchParams.set("mode", mode);
    if (file) u.searchParams.set("file", file);
    else u.searchParams.delete("file");
    // La dirección de una entrada leída sin escuchar se puede copiar y vuelve a abrirse
    if (methodOpen() && !isAll() && /^\/terminal\/metodo\/(?:#t-log-\d\d)?$/.test(file)) u.searchParams.set("metodo", "completo");
    else u.searchParams.delete("metodo");
    for (const kind of ["node", "relation", "event", "nodo"]) u.searchParams.delete(kind);
    // En Inicio no hay pieza elegida y la dirección no nombra ninguna
    if (selected.id) u.searchParams.set(selected.kind, selected.id);
    const step = push && before !== reads(u.searchParams);
    history[step ? "pushState" : "replaceState"]({ ...history.state, navigator: true, ...(step && { cover: false }) }, "", u);
  }
  // Los mandos propios de Circuito y Git (buscar, filtros) van al panel «Buscar y filtrar» de la barra.
  const dock = (s) => {
    const bar = s && (s.bar ??= s.root.querySelector(".nav-mode-tools")), tools = document.querySelector(".mc-mode-tools");
    if (tools) tools.replaceChildren(...(bar && !bar.classList.contains("nav-terminal-prompt") ? [bar] : []));
  };
  // A scope change also refits the diagram. A codex change preserves its camera.
  function update(s) {
    if (!s?.dirty) return false;
    const focused = s.root.contains(document.activeElement);
    (s.dirty === 2 ? s.apply : s.refresh)();
    s.dirty = 0;
    if (focused) restoreFocus(s);
    return true;
  }
  function invalidate(level) {
    for (const s of states.values()) s.dirty = Math.max(s.dirty || 0, level);
    if (term) term.dirty = Math.max(term.dirty || 0, level);
  }
  let early = "";
  async function activate(next, push = true) {
    if (!Object.hasOwn(labels, next)) next = "circuit";
    save();
    if (mode !== next) { states.get(mode)?.leave?.(); }
    mode = next;
    const token = ++epoch;
    onMode(next);
    title();
    host.hidden = next === "machine";
    document.querySelector(".mc-n4").dataset.navMode = next;
    document.querySelector("#navigator-mode-label").textContent =
      "Modo · " + labels[next];
    document
      .querySelectorAll("a[data-nav-mode]")
      .forEach((a) =>
        a.setAttribute(
          "aria-current",
          a.dataset.navMode === next ? "page" : "false",
        ),
      );
    if (push) address(true);
    showFilters();
    if (next === "machine") {
      dock();
      if (!push && modeFocus.get("machine")) restoreFocus(null);
      return;
    }
    let state = states.get(next);
    if (state) {
      if (host.firstChild !== state.root) host.replaceChildren(state.root);
      dock(state);
      host.scrollTop = state.scroll;
      if (!update(state)) highlight();
      restoreFocus(state);
      return;
    }
    dock();
    host.textContent = messages.loadingView + labels[next] + "…";
    try {
      const [data, makeView, gitData] = await Promise.all([
        get(),
        views[next](),
        next === "git" ? load("navigator-git") : Promise.resolve(null),
      ]);
      if (token !== epoch) return;
      state = makeDiagram(gitData ? { ...data, git: gitData } : data, makeView);
      states.set(next, state);
      host.replaceChildren(state.root);
      dock(state);
      state.apply();
      showFilters();
      // «Localizar» pulsado antes del dibujo se cumple al llegar
      if (early === "locate") state.locate?.(selected);
      early = "";
    } catch (error) {
      console.error(error);
      if (token !== epoch) return;
      host.replaceChildren(el("p", messages.viewFailed));
      const retry = el("button", messages.retry);
      retry.onclick = retrying(next, () => activate(next, false)).run;
      host.append(retry);
    }
  }
  function openRequested() {
    if (!term || !requestedFile) return;
    const file = requestedFile;
    requestedFile = null;
    term.openFile(file, false, followFile);
  }
  function highlight() {
    states.get(mode)?.highlight(selected);
    term?.highlight(selected);
  }
  function choose(kind, id, push = true, read = true) {
    requestedFile = null;
    activeFileTitle = null;
    activeDirectoryTitle = null;
    term?.cancelPending();
    if (kind === 'node') id = versionId(id);
    selected = { kind, id };
    title();
    readEpoch++;
    selecting = true;
    try {
      select(kind, id, read);
    } finally {
      selecting = false;
    }
    highlight();
    if (push) address(push !== "replace");
  }
  function makeDiagram(data, makeView) {
    return makeView(data, {
      choose,
      flow: () => scope,
      selection: () => selected,
      versionAudio,
      releaseScope,
      filtered: showFilters,
    });
  }
  function makeTerminal(data, makeView) {
    const s = makeView(data, {
      host: termShell,
      setExplorer,
      onDirectory(key) {
        const raw = key ? (data.groups.find(g => g.key === key)?.label ?? key) : "Terminal";
        activeDirectoryTitle = raw[0].toUpperCase() + raw.slice(1);
        title();
        showFilters();
      },
      open: openEntry,
      locked(e, push, play) {
        fileAudio(e, play);
        const token = ++readEpoch;
        if (push) address(true);
        const pending = entryState(e) === 2;
        const pad = METHOD_TRANCHES.find(t => t.version === e.decode?.version)?.pad;
        onReading({ ...e, title: messages.locked, decoded: 0, pending,
          body: pending ? messages.pending : pad ? messages.method.replace("{}", pad) + " " + opening("file", e).text : opening("file", e).text,
          links: pad && !pending ? [{ label: messages.readMethod, href: "/metodo/#" + e.anchor }] : [] });
        if (!pending) readSession().then(view => {
          if (token !== readEpoch || s.file !== e.href) return;
          if (view?.rules.fragments.some(f => view.state.granted.includes(f.id) &&
            f.mode === 'data' && (f.document === e.href || f.references?.includes(e.href)))) {
            return openEntry(e, push, true);
          }
        }).catch(() => {});
      },
      missing(href) {
        s.file = requestedFile = null;
        onMissing(href.includes("#") ? "file" : "directory", href.replace(/^\/terminal\//, ""));
        address(false);
      },
      route, pickStep, choose, releaseScope,
      flow: () => scope,
      selection: () => selected,
    });
    async function openEntry(e, push = true, granted = false, play = false) {
      s.cancelPending();
      const id = e.anchor.startsWith("n-") ? e.anchor.slice(2) : null;
      const moved = id && selected.id !== id;
      if (moved) choose("node", id, false, false);
      s.file = e.href;
      s.highlight(selected);
      fileAudio(e, play);
      if (push || moved) address(push);
      const token = ++readEpoch;
      try {
        const reader = document.querySelector(".sp-reading").dataset;
        if (reader.file !== e.href || reader.decoded !== "2") onReading({ ...e, pending: true, title: messages.loadingFile });
        const [data] = await Promise.all([group(e.group), loadTermDoc()]);
        if (token !== readEpoch) return;
        if (!granted && !entryText(e)) return;
        const entry = data.get(e.anchor);
        if (entry) {
          activeFileTitle = entry.title ?? entryText(e)?.t ?? null;
          title();
          onReading(entry);
        }
        return entry;
      } catch {
        if (token === readEpoch)
          onReading({
            ...e, pending: true, title: messages.unavailable,
            body: messages.fileFailed,
            meta: [],
            sections: [],
            links: [],
            retry: () => void openEntry(e, false, granted, play),
          });
      }
    }
    return s;
  }
  document.querySelectorAll("a[data-nav-mode]").forEach((a) =>
    a.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      const d = a.closest("details");
      if (d) d.open = false;
      activate(a.dataset.navMode);
    }),
  );
  document.addEventListener("click", (e) => {
    const a = e.target.closest?.(".sp-reading a,#mc-explain a,#mc-keymap a,#error a");
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.getAttribute("aria-disabled") === "true") { e.preventDefault(); return; }
    if (a.dataset.crossMode || a.dataset.compare) { e.preventDefault(); activate(a.dataset.crossMode || 'git'); return; }
    if (a.classList.contains("vm-related")) { e.preventDefault(); choose("node", a.dataset.target); return; }
    const url = new URL(a.href);
    if (url.origin !== location.origin) return;
    if (url.hash.startsWith('#version-') && document.getElementById(url.hash.slice(1))) {
      document.dispatchEvent(new CustomEvent('mcs-section-route', { detail: url.hash.slice(9) }));
      return;
    }
    const q = url.searchParams;
    const path = url.pathname.replace(/\/?$/, "/");
    if (path === "/arquitectura/" || path === "/circuito/") circuitParams(new URLSearchParams(q), legacyAnchor(url), q);
    else if (path === "/metodo/" || path === "/acerca/") {
      methodParams(legacyAnchor(url), q, path === "/metodo/");
      if (mode !== "circuit") q.set("mode", mode);
      else q.delete("mode");
    } else if (path.startsWith("/terminal/")) {
      q.set("file", url.pathname + url.hash);
      if (mode !== "circuit") q.set("mode", mode);
    } else if (url.pathname !== "/") {
      const node = nodeByHref(url.pathname + url.hash) ?? nodeByHref(url.pathname);
      if (!node) return;
      q.set("node", node);
    }
    if (q.has("file") && !q.has("node") && !q.has("event") && !q.has("relation") && selected.id) q.set(selected.kind, selected.id);
    if (a.dataset.doc || q.has("aislar") || q.has("decodificado")) return; // El arranque de la bahía lee su dirección completa.
    e.preventDefault();
    a.closest("dialog")?.close();
    restore(q, true);
  });
  let repaint = 0;
  onCodex((reason) => {
    if (reason === "reset" && scope.steps) setScope("", null);
    if (scope.group) showFilters();
    title();
    invalidate(1);
    // Only reconsider a file on a permission change or when its missing text arrives.
    term?.syncFile(reason);
    if (!repaint) repaint = requestAnimationFrame(() => {
      repaint = 0;
      update(states.get(mode));
      update(term);
    });
  });
  document.addEventListener('mcs-lector', ({ detail }) => {
    const reader = document.querySelector('.sp-reading').dataset;
    if (term?.file && reader.file === term.file &&
        (detail.kind === 'reinicio' || reader.decoded === '0')) term.openFile(term.file, false);
  });
  /* Una capa (circulación, estatuto, procedencia o asimetría) filtra a la vez Circuito, Git y Terminal. */
  // Cada capa es una tecla, reunida por la pregunta que contesta
  const layerBox = document.querySelector("#nav-layer"), layerKeys = [...layerBox.querySelectorAll("button")];
  const flowKeys = layerKeys.filter(k => k.dataset.flow), routeKey = layerKeys.find(k => k.dataset.layer === "ruta");
  function markLayer(id) {
    layerBox.dataset.value = id;
    routeKey.hidden = id !== "ruta";
    for (const k of layerKeys) if (!k.dataset.flow) k.setAttribute("aria-pressed", String(k.dataset.layer === id));
  }
  /** El nombre de una capa; cuando varias circulaciones la comparten, también lo dice. */
  function layerName(id, flow) {
    const own = flowKeys.filter(k => k.dataset.layer === id), key = own.find(k => k.dataset.flow === flow) ?? own[0] ?? layerKeys.find(k => k.dataset.layer === id);
    return own.length > 1 ? layerBox.dataset.shared.replace("{}", key.dataset.name) : key?.dataset.name;
  }
  let filterEpoch = 0;
  function scopeChanged() {
    invalidate(2);
    update(states.get(mode));
    update(term);
    showFilters();
  }
  // Lo que está filtrando se dice donde se mira y se lee, con su × para quitarlo
  function releaseScope() {
    if (scope.group) document.dispatchEvent(new CustomEvent("mcs-isolate", { detail: { group: null } }));
    else if (scope.nodes) document.dispatchEvent(new CustomEvent("mcs-focus-element", { detail: { flow: null } }));
  }
  const chips = filterChips(messages.filters);
  function showFilters() {
    const base = scope.nodes ? [{ name: scope.group ? messages.group : scope.name, clear: releaseScope }] : [];
    const reading = [...base, ...(term?.filters?.() ?? [])];
    chips(reading, mode === "machine" ? [] : [...base, ...(states.get(mode)?.filters?.() ?? [])]);
  }
  const routeInfo = document.querySelector("#nav-route-info");
  const context = routeInfo.querySelector("input"), layerCount = document.querySelector("#nav-layer-count");
  let appliedLayer = "";
  function routeScope(steps) {
    const nodes = new Set(steps.flatMap(s => [s.from, s.to]));
    const relations = new Set(steps.map(s => s.edge.id));
    scope = { nodes, relations, steps, exact: !context.checked };
    routeInfo.hidden = false;
    layerCount.replaceChildren();
    routeInfo.firstElementChild.textContent = nodes.size + " piezas · " + relations.size + " conexiones";
    markLayer(appliedLayer = "ruta");
    scope.name = messages.route.replace("{0}", nodeTitle(steps[0].from)).replace("{1}", nodeTitle(steps.at(-1).to));
    scopeChanged();
    told();
  }
  /* Quien lleva las circulaciones sabe qué capa quedó puesta, venga de donde venga. */
  const told = () => document.dispatchEvent(new CustomEvent("mcs-layer", { detail: { id: appliedLayer } }));
  context.onchange = () => routeScope(scope.steps);
  function pickStep(steps, step, edge) {
    if (scope.steps !== steps) return;
    step.edge = edge;
    routeScope(steps);
    choose("relation", edge.id);
  }
  function setScope(id, nodes, relations = null, ink = null, flow = null) {
    markLayer(appliedLayer = id);
    routeInfo.hidden = true;
    layerCount.replaceChildren();
    if (nodes && relations) {
      layerCount.append(nodes.size + " piezas · " + relations.size + " conexiones en la capa");
      if (!relations.size) for (const node of nodes) {
        const button = document.createElement("button");
        button.textContent = nodeTitle(node);
        button.className = "mc-key";
        button.onclick = () => choose("node", node);
        layerCount.append(button);
      }
    }
    scope = { nodes, relations, ink, name: id && layerName(id, flow) };
    scopeChanged();
    told();
  }
  async function setFlow(id, flow = null) {
    const token = ++filterEpoch;
    if (!id) return setScope("", null);
    markLayer(id);
    try {
      const f = (await get()).flows.find(f => f.id === id);
      if (token !== filterEpoch) return;
      if (f) setScope(id, new Set(f.nodes.map(n => n.id)), new Set(f.relations.map(r => r.id)), f.ink, flow);
      else markLayer(appliedLayer);
    } catch {
      if (token === filterEpoch) markLayer(appliedLayer);
    }
  }
  // una circulación se enfoca como en el Decodificador, en la vista activa; una capa filtra; la misma tecla la suelta
  const focusFlow = flow => document.dispatchEvent(new CustomEvent("mcs-focus-element", { detail: { flow } }));
  layerBox.onclick = e => {
    const key = e.target.closest("button"), on = key?.getAttribute("aria-pressed") === "true";
    if (!key) return;
    if (key.dataset.flow) focusFlow(on ? null : key.dataset.flow);
    else if (key.dataset.layer && !on) setFlow(key.dataset.layer);
    else if (scope.nodes) releaseScope();
    else focusFlow(null);
  };
  document.addEventListener("mcs-circulation", ({ detail: { flow, layer } }) => {
    for (const k of flowKeys) k.setAttribute("aria-pressed", String(flow ? k.dataset.flow === flow : Boolean(layer) && k.dataset.layer === layer));
    if (!appliedLayer) layerKeys[0].setAttribute("aria-pressed", String(!flow));
  });
  /* La ruta más corta entre dos piezas por las conexiones del circuito; las vistas quedan filtradas a ella. */
  let findRoute;
  async function route(a, b, current) {
    const token = ++filterEpoch;
    const active = () => current() && token === filterEpoch;
    markLayer(appliedLayer);
    try {
      const [data, { routeFinder }] = await Promise.all([get(), arrive(() => import("./terminal-route.js"))]);
      if (!active()) return;
      findRoute ??= routeFinder(data.circuit);
    } catch (error) {
      if (active()) throw error;
      return;
    }
    const steps = findRoute(a, b);
    if (steps?.length) { context.checked = false; routeScope(steps); }
    return steps;
  }
  /* La lectura completa de una pieza en el monitor. */
  async function readFile(href) {
    href = versionFile(href);
    const token = ++readEpoch;
    try {
      const index = (await terminal()).index.files.get(href);
      if (!index || token !== readEpoch || !entryText(index)) return;
      const [data] = await Promise.all([group(index.group), loadTermDoc()]);
      const entry = data.get(index.anchor);
      if (entry && token === readEpoch && entryText(index)) onReading(entry);
    } catch {
      if (token === readEpoch) onReading({
        title: messages.unavailable, body: messages.readFailed, href,
        retry: () => void readFile(href),
      });
    }
  }
  function restore(q, push = false) {
    const resolved = resolveConsoleParams(q);
    const rawMode = resolved.mode;
    const wantTerminal = rawMode === "terminal";
    const badMode = rawMode && !wantTerminal && !Object.hasOwn(labels, rawMode);
    if (q.get("metodo") === "completo") openMethod();
    const fallbackMachine = wantTerminal && mode === "machine" && document.querySelector(".sp-scene")?.dataset.ready === "fallback";
    const nextMode = wantTerminal ? (fallbackMachine ? "circuit" : mode) : (rawMode ?? defaultMode(q));
    const { kind, rawId: asked, id, rawFile, file } = resolved;
    if (!file || (id ?? null) !== selected.id) choose(kind, id ?? null, false, !file);
    requestedFile = file;
    followFile = push;
    if (!file) {
      activeFileTitle = null;
      activeDirectoryTitle = null;
      term?.cancelPending(false);
      title();
    }
    activate(nextMode, push);
    const isDir = !!(file && !file.includes("#"));
    if (isDir || (wantTerminal && (!file || !compact.matches))) setExplorer(true);
    if (wantTerminal || file) {
      document.dispatchEvent(new CustomEvent("mcs-terminal-focus", { detail: { file, wantTerminal } }));
      void ensureTerminal(file).then(t => {
        openRequested();
        if (wantTerminal && !file && document.activeElement === document.body) t.focusPrompt?.();
      }, () => {});
    }
    if (badMode || !push && (asked === 'b06' || (asked && id !== asked) || rawFile !== file)) address(false);
    // elegido dentro de la consola, el artículo entero se abre para leerlo de corrido; en el arranque lo abre la carcasa
    if (push && file === "/terminal/metodo/" && q.has("metodo")) document.dispatchEvent(new CustomEvent("mcs-method"));
    if (badMode) onMissing("mode", rawMode);
    onAddress(q);
  }
  addEventListener("popstate", (e) => {
    ++filterEpoch;
    markLayer(appliedLayer);
    const q = new URLSearchParams(location.search);
    // Volver al primer paso repone la portada con su invitación, y no Inicio
    const cover = e.state?.cover && resolveConsoleParams(q).opening;
    if (cover) q.set("node", cover);
    restore(q);
    onHistory(q);
  });
  function navigateFile(file, push = true) {
    requestedFile = versionFile(file);
    followFile = true;
    const isDir = !!(requestedFile && !requestedFile.includes("#"));
    if (isDir) setExplorer(true);
    document.dispatchEvent(new CustomEvent("mcs-terminal-focus", { detail: { file: requestedFile } }));
    address(push);
    void ensureTerminal(requestedFile).then(() => openRequested(), () => {});
  }
  return {
    activate, choose, restore, navigateFile, readFile, setExplorer, ensureTerminal,
    onModesData(fn) { modeListeners.add(fn); if (modesArrived) void get().then(fn); },
    get selection() { return selected; },
    notify(kind, id, push = true) {
      if (!selecting && push !== null) {
        requestedFile = null;
        activeFileTitle = null;
        activeDirectoryTitle = null;
        term?.cancelPending();
      }
      readEpoch++;
      selected = { kind, id };
      title();
      if (!selecting) highlight();
      if (!selecting && push !== null) address(push);
    },
    get mode() {
      return mode;
    },
    /* Una parte de la máquina, en su sitio del Circuito; lo que se está leyendo no cambia. */
    async place(part) {
      if (mode !== "circuit" || !states.has("circuit")) await activate("circuit");
      if (mode === "circuit") states.get("circuit")?.place(part);
    },
    openFile: (href) => term ? term.openFile(href) : ensureTerminal(href).then(t => t.openFile(href)).catch(() => false),
    directory: (dir) => term ? term.directory(dir) : ensureTerminal().then(t => t.directory(dir)).catch(() => {}),
    locateTerminal: () => term ? term.locate(selected) : ensureTerminal().then(t => t.locate(selected)).catch(() => {}),
    control(id) {
      if (id === "locate" && term?.file && readerRoot.querySelector(".sp-reading")?.dataset.file === term.file) {
        term.locate(selected);
        return true;
      }
      if (mode === "machine") return false;
      const s = states.get(mode);
      if (!s) { early = id; return true; }
      if (id === "home") s.home?.();
      if (id === "locate") s.locate?.(selected);
      if (id === "plus" || id === "minus")
        s.scale?.(id === "plus" ? 1.2 : 1 / 1.2);
      if (["left", "right", "up", "down"].includes(id))
        s.pan?.(
          id === "left" ? -1 : id === "right" ? 1 : 0,
          id === "up" ? -1 : id === "down" ? 1 : 0,
        );
      return true;
    },
    /* Aislar filtra también Circuito, Git y Terminal a las piezas del grupo. */
    setGroup(ids) {
      ++filterEpoch;
      setScope("", ids ? new Set(ids) : null);
      scope.group = !!ids;
      showFilters();
    },
    setFlow,
    /* Inicio suelta también la capa; y una dirección corregida vuelve a escribirse. */
    get layer() { return appliedLayer; },
    clearLayer() { if (appliedLayer || scope.nodes) { ++filterEpoch; setScope("", null); } },
    clean: () => address(false),
    snapshot: () => ({
      mode,
      explorer: explorerOpen(),
      states: [...states, ...(term ? [["terminal", term]] : [])].map(([k, s]) => ({
        mode: k,
        zoom: s.zoom,
        x: s.x,
        y: s.y,
        scroll: s.scroll,
      })),
    }),
  };
}
