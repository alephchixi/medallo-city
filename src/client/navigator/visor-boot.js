// Arranque ligero del Visor y del Lector con Circuito por defecto. El motor WebGL 3D de Maquinaria (`./spine.js`)
// y `/data/navigator-spine.json` se cargan bajo demanda.
import { reciprocal, relationArrow } from '../../domain/relation-direction.mjs';
import { versionId, worldNodeId, resolveConsoleParams } from '../../domain/console-address.mjs';
import { createModes } from "./modes.js";
import * as codex from "./codex.js";
import { versionTrack } from "./section-playback.js";
import { opening as opensWith } from "./opens-with.js";
import { arrive, part, renew } from "./net.js";

import { termDoc, loadTermDoc, terminalGroup as fetchTerminalGroup } from "./terminal-doc.js";
let readingGraphMod = null, readingGraphPromise = null;
const loadReadingGraph = () => readingGraphMod
  ? Promise.resolve(readingGraphMod)
  : (readingGraphPromise ??= arrive(() => import("./reading.js"))
      .then((m) => (readingGraphMod = m.readingGraph))
      .catch((err) => { readingGraphPromise = null; throw err; }));

const errors = JSON.parse(document.getElementById("error").dataset.messages);
const WORLDS = ["init-ana-metellinum", "b01", "b02", "b03", "b04", "b05", "b06", "b07"];

function sceneUnavailable(message) {
  const scene = document.querySelector(".sp-scene"), img = scene.querySelector(".sp-fallback"), error = scene.querySelector("#error");
  if (!img.src) img.src = img.dataset.src;
  scene.dataset.ready = "fallback";
  let link = error.querySelector("a");
  if (!link) {
    link = document.createElement("a");
    link.href = "/?mode=terminal";
    link.textContent = errors.terminal;
    error.replaceChildren(document.createTextNode(""), link);
  }
  error.firstChild.textContent = message + " ";
  error.hidden = document.querySelector(".mc-n4").dataset.navMode !== "machine";
}

function fromModesCatalog(c) {
  if (!c) return null;
  return {
    nodes: c.nodes.map(([id, kind, parentId, worldIds]) => ({ id, kind, parentId: parentId || undefined, worldIds })),
    relations: c.relations.map(([id, sourceId, targetId, kind]) => ({ id, sourceId, targetId, kind })),
    cityLinks: c.cityLinks.map(([id, sourceId, targetId]) => ({ id, sourceId, targetId })),
    events: c.events.map((id) => ({ id })),
  };
}

export function bootVisor() {
  const $ = (s) => document.querySelector(s);
  const canvas = $("#scene"), summary = $("#summary"), copy = JSON.parse(summary.dataset.messages);
  const initialQuery = new URLSearchParams(location.search);
  const missing = $("#sp-missing"), absent = JSON.parse(missing.dataset.messages);
  missing.querySelector("button").onclick = () => { missing.hidden = true; };
  const reduceMotion = matchMedia("(prefers-reduced-motion:reduce)");
  let termRenderToken = 0;
  let readingGraphToken = 0;

  let booting = true;
  let catalog = null;
  let catalogApplied = false;
  let machine3d = null;
  let machinePromise = null;
  let locateOnLoad = false;
  let playbackSelection = false;
  let picked = null;
  let reading = { kind: "home" };
  let resumeScene = null;
  const scroll = $(".sp-reading-scroll");
  let returning = null;
  let loadingRecord = false;

  // Portada inicial compacta (CTAs en fila horizontal + acceso directo a lo abierto desde el principio)
  const firstListen = $(".sp-first-listen");
  if (firstListen && !firstListen.querySelector(".sp-landing-actions")) {
    const ctaButtons = [...firstListen.querySelectorAll(":scope > button.mc-key")];
    if (ctaButtons.length) {
      const actions = document.createElement("div");
      actions.className = "sp-landing-actions";
      ctaButtons[0].before(actions);
      actions.append(...ctaButtons);
    }
    const openLinks = [...document.querySelectorAll("#sp-home ul li a")];
    if (openLinks.length && !firstListen.querySelector(".sp-landing-open")) {
      const openBar = document.createElement("nav");
      openBar.className = "sp-landing-open";
      openBar.setAttribute("aria-label", "Abierto desde el principio");
      const lead = document.createElement("span");
      lead.textContent = "Abierto desde el principio: ";
      openBar.append(lead);
      openLinks.forEach((a, i) => {
        if (i) openBar.append(" · ");
        openBar.append(a.cloneNode(true));
      });
      firstListen.append(openBar);
    }
  }
  const incidentBtn = $("#circuit-incident");
  const isColdLanding = () => {
    const box = $(".sp-reading");
    return box.hasAttribute("data-entry") && box.dataset.reading === "init-ana-metellinum" && box.dataset.decoded !== "2" && !box.dataset.file;
  };
  const syncColdIncident = () => {
    if (incidentBtn && !incidentBtn.hidden && isColdLanding()) incidentBtn.hidden = true;
  };
  if (incidentBtn) {
    new MutationObserver(syncColdIncident).observe(incidentBtn, { attributes: true, attributeFilter: ["hidden"] });
    new MutationObserver(syncColdIncident).observe($(".sp-reading"), { attributes: true, attributeFilter: ["data-entry", "data-reading", "data-decoded", "data-file"] });
  }

  const worldOf = (n) => {
    if (!n) return null;
    if (typeof n === "string") {
      const id = versionId(n);
      if (WORLDS.includes(id)) return id;
      const obj = catalog?.nodes.find((x) => x.id === id);
      if (obj) return worldOf(obj);
      const home = codex.homeOf(id);
      return home ? worldNodeId(home.split(":")[0]) : null;
    }
    return WORLDS.includes(n.id)
      ? n.id
      : WORLDS.includes(n.parentId)
        ? n.parentId
        : (n.worldIds ?? []).find((w) => WORLDS.includes(w))
          ?? (n.id.startsWith("framework-") && WORLDS.includes(n.id.slice(10)) ? n.id.slice(10) : null);
  };

  // Un solo Atrás, el del navegador. Cada paso recuerda dónde iba la lectura y qué se había tocado.
  const places = new Map();
  const place = () => {
    const step = history.state?.mcsPosition ?? 0;
    if (!places.has(step)) places.set(step, {});
    return places.get(step);
  };
  scroll.addEventListener("scroll", () => { place().top = scroll.scrollTop; }, { passive: true });
  document.addEventListener("click", (e) => {
    returning = null;
    Object.assign(place(), { top: scroll.scrollTop, origin: e.target.closest("a,button,summary,[data-record]") });
    // al dejar una vista por sus pestañas, el foco vuelve a lo último que se tenía en ella (modes.js) y no a la pestaña
    if (e.target.closest(".mc-modes")) place().origin = null;
  }, true);
  addEventListener("popstate", () => { returning = { ...place(), url: location.href }; }, true);

  function remember(r) { $(".sp-reading").dataset.reading = r.id; }

  function restorePlace() {
    const entry = returning;
    if (entry?.url !== location.href) return;
    queueMicrotask(() => {
      if (returning !== entry) return;
      returning = null;
      const source = entry.origin;
      const selector = source?.dataset.record;
      const target = source?.isConnected ? source : selector ? document.querySelector('[data-record="' + CSS.escape(selector) + '"]:not([hidden])') : null;
      // El renglón de una búsqueda vuelve con su salida, que se había plegado al leer
      if (target?.closest(".nav-terminal-out")) document.dispatchEvent(new CustomEvent("mcs-output"));
      target?.focus({ preventScroll: true });
      scroll.scrollTop = entry.top ?? 0;
    });
  }

  // Qué objeto técnico es lo que se mira y qué hace, encima de su nombre. No nombra la ciudad: se lee en cifra
  const object = $("#sp-object"), objectName = document.createElement("b"), objectLine = document.createElement("span");
  object.append(objectName, " ", objectLine);
  function showObject(kind, id) {
    const line = kind ? codex.objectOf(kind, id) : null;
    object.hidden = !line;
    objectName.textContent = line ? line[0][0].toUpperCase() + line[0].slice(1) : "";
    objectLine.textContent = line?.[1] ?? "";
  }
  /** Lo que se está leyendo: una pieza, una conexión, un acontecimiento o un grupo aislado; el mapa puede llegar después. */
  function currentObject() {
    const box = $(".sp-reading"), anchor = box.dataset.file?.split("#")[1] ?? "";
    if (box.hasAttribute("data-parts")) return;
    if (anchor.startsWith("n-")) showObject("node", anchor.slice(2));
    else if (anchor.startsWith("e-")) showObject("acontecimiento");
    else if (box.dataset.file || box.hasAttribute("data-home")) showObject();
    else showObject(reading.kind === "event" ? "acontecimiento" : reading.kind, reading.id);
  }

  function lector() {
    const box = $(".sp-reading");
    delete box.dataset.home;
    return box;
  }

  function terminalReading(e) {
    loadingRecord = false;
    remember({ id: e.href, file: true });
    lector().removeAttribute("data-parts");
    $(".sp-reading").dataset.file = e.href || "archivo";
    const box = $(".sp-reading");
    if (e.pending) delete box.dataset.decoded;
    else box.dataset.decoded = String(e.decoded ?? 2);
    $("#name").textContent = e.title;
    currentObject();
    summary.textContent = e.body ?? e.subtitle ?? "";
    $("#sp-connections").replaceChildren();
    const support = $("#sp-support");
    delete support.dataset.record;
    const renderToken = ++termRenderToken;
    const mountRetry = () => {
      if (!e.retry) return;
      const again = document.createElement("button");
      again.type = "button";
      again.className = "mc-key";
      again.textContent = "Reintentar";
      again.onclick = e.retry;
      support.append(again);
    };
    const hasStructured = Boolean(e.sections?.length || e.links?.length || e.meta?.length || e.note);
    if (!hasStructured) {
      support.replaceChildren();
      mountRetry();
      if (!e.pending) { resumeScene?.(); restorePlace(); }
      return;
    }
    if (termDoc()) {
      termDoc().terminalBody(support, e);
      mountRetry();
      if (!e.pending) { resumeScene?.(); restorePlace(); }
      return;
    }
    support.replaceChildren();
    void loadTermDoc().then(({ terminalBody }) => {
      if (renderToken !== termRenderToken) return;
      terminalBody(support, e);
      mountRetry();
      if (!e.pending) { resumeScene?.(); restorePlace(); }
    }, () => {
      if (renderToken !== termRenderToken) return;
      mountRetry();
    });
  }

  let restored = false;
  const versionAudio = (id, stage = 0, play = true, readingFlag = true) => {
    if (readingFlag) $(".sp-reading").dataset.sectionTrack = versionTrack(id, stage) ?? '';
    if (play && !playbackSelection && id) document.dispatchEvent(new CustomEvent("mcs-version-audio", { detail: { id, stage } }));
  };

  // Mientras algo siga en cifra, su señal es la que falta, en orden, y no siempre la última de su versión
  function nextSignal(kind, value, play = false) {
    const { track } = opensWith(kind, value);
    if (!track) return;
    $(".sp-reading").dataset.sectionTrack = track;
    if (play && !playbackSelection) document.dispatchEvent(new CustomEvent("mcs-section-route", { detail: track }));
  }
  const locked = (lead, kind, value) => [lead, opensWith(kind, value).text].filter(Boolean).join(" ");

  function nodeAudio(n, play) {
    const id = typeof n === "string" ? n : n?.id;
    worldAudio(n, play);
    if (id && codex.nodeState(id) !== 2) nextSignal("node", id, play);
  }
  function worldAudio(n, play) {
    const id = typeof n === "string" ? n : n?.id;
    const track = ['metodo-escucha', 'acerca'].includes(id) ? 'debora-cara-a-cara'
      : ['kernel', 'programa-medellin', 'cpu', 'zero-day-bugs'].includes(id) ? 'gonzalo-mi-vida' : '';
    const world = !track && worldOf(n);
    if (world) return versionAudio(world, WORLDS.includes(id) || n?.kind === 'framework' ? 0 : 2, play);
    $(".sp-reading").dataset.sectionTrack = track;
    if (play && !playbackSelection && track) document.dispatchEvent(new CustomEvent('mcs-section-route', { detail: track }));
  }

  function fileAudio(entry, play) {
    const version = entry?.decode?.version;
    if (version) {
      // Una entrada del Método lleva a la señal que le falta a su versión; completa, a la primera
      const next = ["", ":flujos", ":partes"].findIndex((stage) => !codex.hasKey(version + stage));
      return versionAudio(worldNodeId(version), Math.max(0, next), play);
    }
    const ids = entry?.anchor?.startsWith('n-') ? [entry.anchor.slice(2)] : entry?.decode?.all ?? entry?.decode?.any ?? [];
    if (ids.length <= 1) {
      const n = catalog?.nodes.find((x) => x.id === ids[0]) ?? ids[0];
      return nodeAudio(n, play);
    }
    const worlds = new Set(ids.map((id) => worldOf(catalog?.nodes.find((x) => x.id === id) ?? id)));
    versionAudio(worlds.size === 1 ? worlds.values().next().value : null, 2, play);
    if (codex.entryState(entry) !== 2) nextSignal("file", entry, play);
  }

  function describe(n) {
    remember({ id: n.id });
    const t = codex.nodeText(n.id), st = codex.nodeState(n.id), box = lector();
    box.removeAttribute("data-parts");
    delete box.dataset.file;
    box.dataset.decoded = String(st);
    $("#name").textContent = t?.t ?? codex.cipher(n.id);
    showObject("node", n.id);
    summary.textContent = t ? (t.s ?? t.u ?? "") : st === 2 ? copy.unlocking : locked(st ? copy.partial : copy.piece, "node", n.id);
    const graphToken = ++readingGraphToken;
    if (catalog && WORLDS.includes(n.id) && (st > 0 || !replaced.has(n.id))) {
      const rels = n.id === 'b07'
        ? catalog.cityLinks.map((r) => ({ ...r, kind: catalog.relations.find((e) => e.id === r.id)?.kind }))
        : catalog.relations.filter((r) => r.sourceId === n.id || r.targetId === n.id);
      const paintGraph = (fn) => {
        if (graphToken !== readingGraphToken || reading.id !== n.id || $(".sp-reading").dataset.file) return;
        fn($("#sp-connections"), n, rels, catalog.nodes, (id, kind) => kind ? modes.choose(kind, id) : selectNode(id, true));
      };
      if (readingGraphMod) paintGraph(readingGraphMod);
      else void loadReadingGraph().then(paintGraph, () => {});
    } else $("#sp-connections").replaceChildren();
    if (st === 2 && !replaced.has(n.id)) void fullRecord(n.id, codex.fileOf(n.id));
    else bareRecord();
  }

  // Tocar una pieza abre su ficha entera, debajo del resumen; no hay que pedirla
  const replaced = new Set($(".sp-reading").dataset.replaces.split(" "));
  function bareRecord() {
    loadingRecord = false;
    delete $("#sp-support").dataset.record;
    $("#sp-support").replaceChildren();
  }
  async function fullRecord(id, href) {
    const host = $("#sp-support");
    if (host.dataset.record === id && host.childElementCount) {
      loadingRecord = false;
      restorePlace();
      return;
    }
    bareRecord();
    if (!href) return;
    host.dataset.record = id;
    loadingRecord = true;
    const still = () => host.dataset.record === id && reading.id === id && !$(".sp-reading").dataset.file;
    try {
      const [{ terminalBody }, group] = await Promise.all([loadTermDoc(), fetchTerminalGroup(href.split("/")[2])]);
      const entry = group.get(href.split("#")[1]);
      if (!still() || !entry) { if (still()) loadingRecord = false; return; }
      terminalBody(host, entry);
      loadingRecord = false;
      document.dispatchEvent(new CustomEvent("mcs-record"));
      restorePlace();
    } catch {
      if (!still()) return;
      loadingRecord = false;
      const again = document.createElement("button");
      again.type = "button";
      again.className = "mc-key";
      again.textContent = copy.retry;
      again.onclick = () => { bareRecord(); void fullRecord(id, href); };
      host.replaceChildren(again);
      restorePlace();
    }
  }

  // Una dirección que pide lo que no existe lo dice, sigue abierta y se corrige sola
  function notify(kind, value) {
    missing.firstElementChild.textContent = absent.lead.replace("{}", absent[kind]).replace("{}", String(value).slice(0, 60));
    missing.hidden = false;
    scroll.scrollTop = 0;
    document.dispatchEvent(new CustomEvent("mcs-terminal-focus", { detail: {} }));
  }
  function verify(q) {
    codex.ready.then((map) => {
      const resolved = resolveConsoleParams(q);
      const { kind, id } = resolved;
      if (id && !map[kind + "s"].some(([known]) => known === id)) {
        // lo que se haya elegido mientras llegaba el mapa se queda
        if (modes.selection.id === id) {
          modes.choose("node", null, "replace");
          if (q.has("file")) modes.navigateFile(q.get("file"), false);
        }
        notify(kind, id);
      }
      const group = resolved.isolate;
      if (group && !WORLDS.includes(group) && !["codigo", "todo"].includes(group) && !(map.elements ?? []).some(([e]) => "elemento:" + e === group)) dropParam("aislar", group);
      if (resolved.rawWorld && !resolved.worldNode) dropParam("mundo", resolved.rawWorld);
    });
  }
  function dropParam(name, value) {
    const u = new URL(location.href);
    u.searchParams.delete(name);
    history.replaceState({ navigator: true }, "", u);
    modes.clean();
    notify(name, value);
  }

  function goHome(push = null) {
    picked = null;
    reading = { kind: "home" };
    const box = $(".sp-reading");
    for (const k of ["nodeId", "file", "parts", "decoded", "reading"]) delete box.dataset[k];
    delete box.dataset.sectionTrack;
    box.dataset.home = "";
    // Inicio no deja restos de la lectura anterior
    $("#name").textContent = summary.textContent = "";
    showObject();
    bareRecord();
    $("#sp-connections").replaceChildren();
    $(".sp-reading-scroll").scrollTop = 0;
    machine3d?.onHome();
    modes?.notify("node", null, push);
    document.dispatchEvent(new CustomEvent("mcs-home"));
  }

  // Una circulación a la vez, en la vista activa y sin ponerla a sonar. En Circuito e Historial es su capa; en
  // Maquinaria, su recorrido; y acompaña al cambiar de vista. La que no tiene capa solo corre en Maquinaria
  let circulation = null;
  const layerOf = (flow) => $(`#mc-elements [data-flow="${flow}"]`)?.dataset.layer ?? "";
  const tellCirculation = (layer = "", only = "") => document.dispatchEvent(new CustomEvent("mcs-circulation", { detail: { flow: circulation, layer, mode: modes.mode, only } }));
  // La circulación aislada también es la circulación en curso; otra la reemplaza
  let isolatedFlow = null;
  const flowOf = (group) => (group?.startsWith("elemento:") && codex.elementList().find((e) => e[0] === group.slice(9))?.[2]) || null;
  document.addEventListener("mcs-isolated", ({ detail }) => {
    const was = isolatedFlow;
    isolatedFlow = flowOf(detail?.group);
    if (isolatedFlow === was) return;
    if (isolatedFlow) { circulation = isolatedFlow; tellCirculation(layerOf(circulation)); }
    else if (circulation === was) dropCirculation();
  });
  function showFlow(m, flow) {
    if (isolatedFlow === flow) return;
    if (isolatedFlow) return m.isolate("elemento:" + codex.elementList().find((e) => e[2] === flow)[0]);
    if (m.isolated) m.release(true);
    circulation = flow;
    m.focusElement(flow);
  }
  function runCirculation() {
    const flow = circulation;
    if (modes.mode !== "machine") return void modes.setFlow(layerOf(flow), flow);
    void ensureMachine3D().then((m) => { if (m && circulation === flow && modes.mode === "machine") showFlow(m, flow); });
  }
  function dropCirculation() {
    if (!circulation) return;
    const layer = layerOf(circulation);
    circulation = null;
    machine3d?.focusOff();
    if (layer && modes.layer === layer) modes.clearLayer(); // la capa que se quita avisa por su cuenta
    else tellCirculation();
  }

  function selectNode(id, locate = false, announce = true, read = true, silent = false) {
    id = versionId(id);
    const n = catalog ? catalog.nodes.find((x) => x.id === id) : { id };
    if (catalog && !n) return;
    picked = id;
    reading = { kind: "node", id };
    $(".sp-reading").dataset.nodeId = id;
    if (read) { describe(n); nodeAudio(n, announce && !booting && !silent); }
    if (announce && !booting && !silent) {
      document.dispatchEvent(new CustomEvent("mcs-machine-node", { detail: { id } }));
    }
    if (machine3d) machine3d.onSelect(id, locate, booting || silent);
    else if (locate) locateOnLoad = true;
    if (!booting && !silent) modes?.notify("node", id);
    if (announce && !booting && !silent) document.dispatchEvent(new CustomEvent("mcs-signal", { detail: { from: "scene", to: "reading" } }));
  }

  // Una conexión se lee en una sola ficha: lo que une, sus dos piezas y su fuente
  function relationCard(r, t) {
    const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
    const doc = (text, href) => { const e = el("a", text); e.href = e.dataset.doc = href; return e; };
    const ends = el("ul", "", "sp-ends"), both = reciprocal(r.kind);
    for (const [end, id] of [["Sale de", r.sourceId], ["Llega a", r.targetId]]) {
      const li = el("li"), piece = codex.nodeText(id), b = el("button", codex.title(id), "reading-edge");
      b.type = "button";
      b.onclick = () => selectNode(id, true, false, true);
      li.append(el("small", both ? "Une a" : end), b);
      if (piece?.s) li.append(el("p", piece.s.slice(0, piece.m)));
      ends.append(li);
    }
    const from = el("p", "", "sp-from");
    t.f?.forEach(([text, href], i) => from.append(i ? "; " : "Según ", doc(text, href)));
    from.append(t.f ? ". " : "", doc("Leer la conexión entera", "/data/lecturas/relaciones/" + encodeURIComponent(r.id) + "/"));
    return [ends, from];
  }

  function record(kind, id, read = true, play = true) {
    if (!id) { goHome(); return; }
    if (kind === "node") {
      selectNode(id, true, play, read);
      return;
    }
    if (!catalog) {
      reading = { kind, id };
      if (read) {
        remember(reading);
        nextSignal(kind, id);
        const box = lector();
        delete box.dataset.nodeId;
        delete box.dataset.parts;
        delete box.dataset.file;
        const t = kind === "relation" ? codex.relationText(id) : codex.eventText(id);
        const st = kind === "relation" ? codex.relationState(id) : codex.eventState(id);
        box.dataset.decoded = String(st);
        $("#name").textContent = (kind === "relation" ? t?.l : t?.t) ?? codex.cipher(id);
        currentObject();
        summary.textContent = (kind === "relation" ? t?.x : t?.n) ?? (st === 2 ? copy.unlocking : locked(st ? copy.endpoint : copy.unknown, kind, id));
        $("#sp-connections").replaceChildren();
        if (kind === "event" && st === 2) void fullRecord(id, codex.eventFile(id));
        else bareRecord();
      }
      return;
    }
    const r = kind === "relation"
      ? catalog.relations.find((x) => x.id === id)
      : catalog.events.find((x) => x.id === id);
    if (!r) return;
    const endpoints = kind === 'relation' ? [r.targetId, r.sourceId] : codex.eventEndpoints(id);
    const world = endpoints.map((endpoint) => worldOf(catalog.nodes.find((n) => n.id === endpoint))).find(Boolean);
    versionAudio(world, 2, play);
    nextSignal(kind, id, play);
    reading = { kind, id };
    remember(reading);
    const box = lector();
    delete box.dataset.nodeId;
    delete box.dataset.parts;
    delete $(".sp-reading").dataset.file;
    const t = kind === "relation" ? codex.relationText(id) : codex.eventText(id),
      st = kind === "relation" ? codex.relationState(id) : codex.eventState(id);
    $(".sp-reading").dataset.decoded = String(st);
    $("#name").textContent = (kind === "relation" ? t?.l : t?.t) ?? codex.cipher(id);
    currentObject();
    summary.textContent = (kind === "relation" ? t?.x : t?.n) ?? (st === 2 ? copy.unlocking : locked(st ? copy.endpoint : copy.unknown, kind, id));
    $("#sp-connections").replaceChildren();
    const a = document.createElement("p");
    a.textContent = kind === "relation" ? codex.title(r.sourceId) + " " + relationArrow(r.kind) + " " + codex.title(r.targetId) : (t?.d ?? "");
    // la fecha de un acontecimiento abierto encabeza su ficha
    if (kind === "relation" || st !== 2) $("#sp-connections").append(...(kind === "relation" && st === 2 && t ? relationCard(r, t) : [a]));
    if (kind === "event" && st === 2) void fullRecord(id, codex.eventFile(id));
    else bareRecord();
  }

  function applyInitialSelection() {
    if (catalogApplied || !catalog) return;
    catalogApplied = true;
    const { kind, id } = modes.selection;
    const hasFile = !!$(".sp-reading").dataset.file;
    // la pieza que no existe la corrige `verify`, con su aviso
    if (id && !(kind === "node" && !catalog.nodes.some((node) => node.id === id))) {
      if (kind === "node") {
        selectNode(id, locateOnLoad, false, !hasFile, true);
        const nodeObj = catalog.nodes.find((node) => node.id === id);
        const world = worldOf(nodeObj);
        const isCore = !world || (nodeObj?.worldIds?.length ?? 0) > 1 || ["kernel", "programa-medellin", "cpu", "zero-day-bugs"].includes(id);
        const askedNode = initialResolved.kind === "node" ? initialResolved.id : null;
        if (!opening) {
          if (isCore) document.dispatchEvent(new CustomEvent("mcs-version-audio", { detail: "codigo" }));
          else if (!locateOnLoad && askedNode === id) versionAudio(world);
        }
      } else if (!hasFile) record(kind, id, true, false);
    }
  }

  function setCatalog(next) {
    if (!next || catalog) return;
    catalog = next;
    applyInitialSelection();
  }

  function ensureMachine3D() {
    if (machine3d) return Promise.resolve(machine3d);
    if (!machinePromise) {
      const sc = $(".sp-scene");
      if (sc.dataset.ready === "idle") sc.dataset.ready = "loading";
      $(".sp-loading").hidden = modes.mode !== "machine" || sc.dataset.ready !== "loading";
      machinePromise = arrive(() => import("./spine.js"))
        .then(({ mountMachine3D }) => mountMachine3D({
          modes, canvas, summary, copy, initialQuery, reduceMotion, errors, sceneUnavailable,
          WORLDS, worldOf, versionAudio, nodeAudio, lector, describe, record, selectNode, goHome, setCatalog, showObject,
          getPicked: () => picked,
          getReading: () => reading,
          getLocateOnLoad: () => locateOnLoad,
          clearLocateOnLoad: () => { locateOnLoad = false; },
          setResumeScene: (fn) => { resumeScene = fn; },
          isBooting: () => booting,
        }))
        .then((api) => {
          machine3d = api;
          return api;
        })
        .catch((err) => {
          machinePromise = null;
          console.error(err);
          sceneUnavailable(errors.retry);
          void renew(); // para que recargar la página la traiga, también en Safari
          return null;
        });
    }
    return machinePromise;
  }

  const modes = createModes({
    versionAudio,
    fileAudio,
    select(kind, id, read) {
      missing.hidden = true;
      locateOnLoad = false;
      if (catalog || machine3d) record(kind, id, read);
      else if (read) {
        const box = $(".sp-reading");
        delete box.dataset.file;
        box.toggleAttribute("data-home", !id);
        if (id) {
          reading = { kind, id };
          if (kind === "node") { picked = id; box.dataset.nodeId = id; }
          remember({ kind, id });
          if (kind === "node") versionAudio(id, 0, restored);
        } else {
          picked = null;
          reading = { kind: "home" };
          delete box.dataset.reading;
          delete box.dataset.nodeId;
        }
        const rel = kind === "relation" && codex.relationText(id);
        const ev = kind === "event" && codex.eventText(id);
        const node = kind === "node" && codex.nodeText(id);
        $("#name").textContent = rel?.l ?? ev?.t ?? (id ? codex.title(id) : "");
        currentObject();
        summary.textContent = rel?.x ?? ev?.n ?? node?.s ?? "";
        bareRecord();
        $("#sp-connections").replaceChildren();
      }
    },
    onReading: terminalReading,
    onAddress: verify,
    onMissing: notify,
    onHistory(q) {
      if (q.has("aislar")) void ensureMachine3D().then((m) => m?.restoreGroup(q));
      else machine3d?.restoreGroup(q);
      if (!q.has("file") && !loadingRecord) restorePlace();
    },
    onMode: (mode) => {
      machine3d?.onMode();
      // Cambio de modo como cambio de marcha: un obturador breve en la pantalla
      const sc = $(".sp-scene");
      if (!booting && !reduceMotion.matches) { sc.classList.remove("mc-shutter"); void sc.offsetWidth; sc.classList.add("mc-shutter"); }
      if (mode === "machine") void ensureMachine3D();
      if (circulation) (mode === "machine" || layerOf(circulation) ? runCirculation : dropCirculation)();
      canvas.hidden = mode !== "machine" || sc.dataset.ready !== "true";
      $(".sp-fallback").hidden = mode !== "machine";
      $("#locate").disabled = false;
      const locate = $("#locate");
      locate.title = mode === "machine" ? "Orientar hacia la pieza" : "Localizar la selección";
      locate.setAttribute("aria-label", locate.title);
      locate.dataset.tip = locate.title;
      locate.lastElementChild.textContent = locate.title.split(" ")[0];
      for (const id of ["spin", "pause", "relations"])
        $("#" + id).disabled = mode !== "machine";
      $("#angle").textContent = mode === "machine" ? "" : mode;
      $(".sp-loading").hidden = mode !== "machine" || sc.dataset.ready !== "loading";
      const label = {
        circuit: "Circuito",
        git: "Historial",
        machine: "Maquinaria",
      }[mode] ?? "Circuito";
      sc.setAttribute("aria-label", label);
      const target = { circuit: "el circuito", git: "el historial", machine: "la maquinaria" }[mode] ?? "el circuito";
      const expanded = $(".mc-n4").classList.contains("scene-expanded");
      $("[data-scene-expand]").setAttribute("aria-label", expanded ? "Cerrar ampliación" : "Ampliar " + target);
      for (const [id, verb] of [["home", "Centrar"], ["plus", "Acercar"], ["minus", "Alejar"]]) {
        const button = $("#" + id), text = verb + " " + target;
        button.setAttribute("aria-label", text);
        button.dataset.tip = text;
      }
      $("#error").hidden = sc.dataset.ready !== "fallback" || mode !== "machine";
    },
  });

  modes.onModesData((data) => {
    if (data?.catalog) setCatalog(fromModesCatalog(data.catalog));
  });

  $(".sp-tools").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b && modes.mode !== "machine" && ["home", "plus", "minus", "locate"].includes(b.id)) {
      modes.control(b.id);
      e.stopImmediatePropagation();
    }
  }, true);

  document.addEventListener("mcs-navigator-mode", (e) => modes.activate(e.detail.mode));
  document.addEventListener("mcs-part", (e) => { if (!e.detail.flows) void modes.place(e.detail); });
  document.addEventListener("mcs-reader-select", ({ detail }) => {
    if (detail.file) return modes.navigateFile(detail.file);
    playbackSelection = !!detail.source;
    try { modes.choose(detail.target?.kind ?? "node", detail.target?.id ?? detail); }
    finally { playbackSelection = false; }
    if (detail.source) {
      $(".sp-reading").dataset.sectionTrack = detail.source;
      document.dispatchEvent(new CustomEvent('mcs-section-route', { detail: detail.source }));
    }
  });
  document.addEventListener("mcs-play-zone", ({ detail: id }) => {
    if (!id) return;
    if (machine3d?.isolated && machine3d.isolated !== id) machine3d.release();
    document.dispatchEvent(new CustomEvent("mcs-world-selection", { detail: { id, playback: true } }));
  });
  document.addEventListener("mcs-world-selection", (e) => {
    playbackSelection = !!e.detail.playback;
    try {
      if (catalog) selectNode(e.detail.id, true, false, !e.detail.playback || reading.id !== e.detail.id);
      else modes.choose("node", e.detail.id);
    } finally {
      playbackSelection = false;
    }
    if (!machine3d) locateOnLoad = true;
  });
  document.addEventListener("mcs-isolate", (e) => {
    const g = e.detail.group;
    if (!g) { machine3d?.release(); return; }
    if (modes.mode !== "machine") void modes.activate("machine");
    void ensureMachine3D().then((m) => m?.isolate(g));
  });
  document.addEventListener("mcs-focus-element", ({ detail: { flow } }) => {
    if (!flow) { if (isolatedFlow) machine3d.release(); else if (circulation) dropCirculation(); else modes.clearLayer(); return; }
    const id = layerOf(flow), only = !id && modes.mode !== "machine" ? copy.machineOnly : "";
    if (modes.layer && modes.layer !== id && (!id || modes.mode === "machine")) modes.clearLayer();
    circulation = flow;
    if (only) void modes.activate("machine"); else runCirculation();
    tellCirculation(id, only);
  });
  // en Maquinaria, elegir una pieza o soltar el foco también suelta la circulación; en Circuito se eligen piezas dentro de ella
  for (const name of ["mcs-focus-cleared", "mcs-machine-node"])
    document.addEventListener(name, () => { if (modes.mode === "machine" && !isolatedFlow) dropCirculation(); });
  document.addEventListener("mcs-layer", ({ detail: { id } }) => {
    if (circulation && layerOf(circulation) !== id) { circulation = null; machine3d?.focusOff(); }
    if (!circulation) tellCirculation(id);
  });
  document.addEventListener("mcs-main", async ({ detail }) => {
    // soltar el grupo aislado ya escribe un paso; volver a Inicio lo completa en lugar de sumar otro
    const push = !detail?.replace && !(machine3d?.isolated && new URLSearchParams(location.search).has("aislar"));
    if (machine3d) {
      if (machine3d.isolated) machine3d.release(true);
      machine3d.focusOff();
    }
    if (modes.mode !== "circuit") await modes.activate("circuit", false);
    modes.control("home");
    modes.clearLayer();
    missing.hidden = true;
    goHome(push);
  });

  codex.ready.then(() => {
    currentObject();
    if (!catalog && reading.id && !$(".sp-reading").dataset.file && !$(".sp-reading").hasAttribute("data-parts")) {
      if (reading.kind === "node") describe({ id: reading.id });
      else record(reading.kind, reading.id, true, false);
    }
  });
  codex.on((reason) => {
    if (reason !== "text" && !playbackSelection && reading.id && !$(".sp-reading").dataset.file && !$(".sp-reading").hasAttribute("data-parts")) nextSignal(reading.kind, reading.id);
    if (reading.kind === "node" && !$(".sp-reading").hasAttribute("data-parts") && !$(".sp-reading").dataset.file) {
      const n = catalog?.nodes.find((x) => x.id === reading.id) ?? (reading.id ? { id: reading.id } : null);
      if (n) describe(n);
    }
    if ((reading.kind === "relation" || reading.kind === "event") && !$(".sp-reading").dataset.file) {
      record(reading.kind, reading.id, true, false);
    }
  });

  const emptyRenderer = { gl: null, stats: () => ({ instances: 0, drawCalls: 0 }) };
  window.NavigatorSpine = {
    modes,
    ensure3D: ensureMachine3D,
    select: (id, locate, announce, read) => selectNode(id, locate, announce, read),
    get selected() { return picked; },
    get quality() { return machine3d?.quality ?? null; },
    get governor() { return machine3d?.governor ?? null; },
    get camera() { return machine3d?.camera ?? null; },
    get scene() { return machine3d?.scene ?? null; },
    get elapsed() { return machine3d?.elapsed ?? 0; },
    get paused() { return machine3d?.paused ?? false; },
    get lastDraw() { return machine3d?.lastDraw ?? 0; },
    get draws() { return machine3d?.draws ?? 0; },
    get flow() { return machine3d?.flow ?? "all"; },
    get relations() { return machine3d?.relations ?? true; },
    get fleet() { return machine3d?.fleet ?? null; },
    get motion() { return machine3d?.motion ?? null; },
    get detail() { return machine3d?.detail ?? []; },
    get volumes() { return machine3d?.volumes ?? { scene: null, detail: null }; },
    get overlay() { return machine3d?.overlay ?? []; },
    get renderer() { return machine3d?.renderer ?? emptyRenderer; },
    get access() { return machine3d?.access ?? "surface"; },
    get probe() { return machine3d?.probe ?? null; },
    stats: () => (machine3d ? machine3d.stats() : emptyRenderer.stats()),
    decoding: () => machine3d?.decoding() ?? null,
    fragmentTexel: (...args) => machine3d?.fragmentTexel(...args) ?? -1,
    focus: (kind, id) => {
      if (!kind) { machine3d?.focusOff(); return; }
      if (machine3d) return machine3d.focus(kind, id);
      if (modes.mode !== "machine") void modes.activate("machine");
      return ensureMachine3D().then((m) => m?.focus(kind, id));
    },
    focusZones: () => machine3d?.focusZones() ?? [],
    isolate: (group) => {
      if (!group) { machine3d?.release(); return; }
      if (machine3d) return machine3d.isolate(group);
      if (modes.mode !== "machine") void modes.activate("machine");
      return ensureMachine3D().then((m) => m?.isolate(group));
    },
    explode: (on) => {
      if (machine3d) return machine3d.explode(on);
      if (modes.mode !== "machine") void modes.activate("machine");
      return ensureMachine3D().then((m) => m?.explode(on));
    },
    get isolated() { return machine3d?.isolated ?? null; },
    get isolation() { return machine3d?.isolation ?? null; },
    project: (...args) => machine3d?.project(...args) ?? [0, 0],
  };

  const initialResolved = resolveConsoleParams(initialQuery);
  const opening = initialResolved.opening;
  function restoreInitial() {
    if (opening) {
      initialQuery.set("node", opening);
      $(".sp-reading").dataset.entry = "";
      history.replaceState({ ...history.state, cover: true }, "", location.href);
    }
    modes.restore(initialQuery);
    restored = true;
    booting = false;
    // «Sigue» no hace falta para abrir la consola; llega cuando el navegador descansa
    const guide = () => part("Sigue", () => import("./guide.js").then(({ installGuide }) => installGuide()), guide);
    (window.requestIdleCallback ?? ((f) => setTimeout(f, 400)))(guide);
  }
  return { restoreInitial };
}
