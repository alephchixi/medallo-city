import { versionId } from '../../domain/console-address.mjs';
import { CIRCULATION_LAYER } from '../../domain/circulation-layer';
import { governor, startTier } from "./quality.js";
import { retry } from "./net.js";
import { conduitId } from "./motion.js";
import { createFleet, FLOW_ORDER } from "./fleet.js";
import { resample, motionTexture, followers, mounted, byLevel } from "./motion.js";
import { createRenderer } from "./renderer.js";
import { matrix, transform, frame as frameOf } from "./math.js";
import { spatialWeights } from "./spatial.js";
import { unpack, join, view, levels, STRIDE } from './unpack.js';
import { expand } from "./seed.js";
import * as codex from "./codex.js";
import { foreground } from "./foreground";
import { makeNames } from "./names.js";
import { songName } from "./opens-with.js";

export async function mountMachine3D(ctx) {
  const {
    modes, canvas, summary, initialQuery, reduceMotion, errors, sceneUnavailable,
    WORLDS, worldOf, versionAudio, lector, describe, selectNode, setCatalog, showObject,
    getPicked, getReading, getLocateOnLoad, clearLocateOnLoad, setResumeScene,
  } = ctx;
  const $ = (s) => document.querySelector(s);
  const DATA = await retry("/data/navigator-spine.json", async response => {
    // El arranque es telemetría de la carga real: el Ensamblaje dice cuánto de la ciudad ha llegado
    const loading = document.querySelector(".sp-loading"), total = +response.headers.get("content-length") || 0;
    let data;
    if (response.body && loading) {
      const reader = response.body.getReader(), parts = [];
      let got = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        parts.push(value);
        got += value.length;
        loading.firstChild.textContent = total ? `Ensamblando la ciudad · ${Math.min(99, Math.floor((got / total) * 100))} %` : `Ensamblando la ciudad · ${Math.round(got / 1024)} KB`;
      }
      data = JSON.parse(await new Blob(parts).text());
    } else data = await response.json();
    if (!data?.scenes?.espina || !Array.isArray(data.nodes) || !Array.isArray(data.relations)) throw Error("Modelo inválido");
    const packed = data.scenes.espina;
    // Los volúmenes quedan en una tabla de números (`volumes`), no en un objeto por volumen
    packed.V = await unpack(packed);
    delete packed.volumes; delete packed.palette; delete packed.flowNames;
    return data;
  }, () => sceneUnavailable(errors.recovering));
  const file = new URLSearchParams(location.search).get("file");
  if (file?.includes("#")) {
    await new Promise(done => {
      const finish = () => { setResumeScene(null); clearTimeout(deadline); done(); };
      const deadline = setTimeout(finish, 200);
      const resume = immediate => immediate ? finish() : requestAnimationFrame(() => setTimeout(finish));
      setResumeScene(resume);
      const reader = $(".sp-reading").dataset;
      if (reader.file === file && reader.decoded !== undefined) resume();
    });
  }
  document.querySelector("#error").hidden = true;
  DATA.scenes.espina.relations = DATA.relations;
  setCatalog(DATA);
  const camera = {
      yaw: -Math.PI / 4,
      elevation: Math.PI / 6,
      zoom: 1.1,
      target: [0, 0, 2],
      selected: 0,
      hovered: 0,
      sector: -1,
    };
  let overview,lastMix="",lastCam=[];
  let renderer,
    scene = DATA.scenes.espina,
    elapsed = 0,
    paused = reduceMotion.matches,
    spinning = false,
    showRelations = true,
    visible = true,
    dirty = true,
    last = 0,
    draws = 0,
    picked = getPicked();
  // Medidas del lienzo cacheadas en ResizeObserver (sin leer layout dentro del rAF)
  let cssWidth = 0, cssHeight = 0, canvasTop = 0;
  const viewW = () => cssWidth || canvas.clientWidth || 1;
  const viewH = () => cssHeight || canvas.clientHeight || 1;
  const viewTop = () => (cssWidth ? canvasTop : canvas.offsetTop);
  // Transición suave de iluminación solar (~250 ms) al cambiar de acabado
  const solarTarget = () => ({ solarpunk: 1, rockola: 0.6 }[document.documentElement.dataset.acabado] ?? 0);
  let solarNow = solarTarget(), solarFrom = solarNow, solarGoal = solarNow, solarAt = 0;
  function fallback(message) {
    sceneUnavailable(message + ".");
    canvas.hidden = true;
    renderer = {
      setItems() {}, setOverlay() {}, setState() {}, setZones() {}, setShift() {}, setSpin() {},
      setDetail() {}, setFollowers() {}, setMounts() {}, setMotion() {}, setMarked() {},
      setLight() {}, setLod() {}, setSize() {}, setSolar() {}, gpu() { return null; },
      get probeLevel() { return 0; },
      draw() {}, pick() { return 0; }, visibility() { return null; }, dispose() {},
      stats: () => ({ instances: V.n, drawCalls: 0 }),
    };
  }
  try {
    renderer = createRenderer(canvas);
    renderer.setSolar?.(solarNow);
    canvas.closest(".sp-scene").dataset.ready = "true";
  } catch {
    fallback(errors.no3d);
  }
  canvas.addEventListener("webglcontextlost", e => {
    e.preventDefault();
    fallback(errors.contextLost);
    wake();
    dirty = true;
  });
  canvas.addEventListener("webglcontextrestored", () => {
    try {
      renderer = createRenderer(canvas);
      renderer.setSolar?.(solarNow);
      canvas.closest(".sp-scene").dataset.ready = "true";
      canvas.hidden = modes?.mode !== "machine";
      $("#error").hidden = true;
      if (scene.zones) renderer.setZones(scene.zones);
      upload(); gpu(); size(); stateTargets(true); wake();
      if (iso) iso.set = 0;
      // Si había algo aislado, vuelven su traslado, su giro y su pedestal
      renderer.setShift(shift); spin(iso ? ease(iso.t) : 0); if (iso) renderer.setOverlay(overlayItems);
    } catch { fallback(errors.restoreFailed); }
  });
  function relationItems() {
    if (!showRelations || iso) return [];
    const a = scene.anchors.find((a) => a.id === picked);
    if (!a) return [];
    return scene.relations
      .filter((r) => r.sourceId === picked || r.targetId === picked)
      .map((r) => {
        const n = scene.anchors.find(
          (a) => a.id === (r.sourceId === picked ? r.targetId : r.sourceId),
        );
        if (!n) return null;
        const d = n.p.map((v, k) => v - a.p[k]),
          len = Math.hypot(...d);
        // Más evidentes: gruesas, encendidas si la conexión está decodificada; los pulsos dicen su sentido
        const open = codex.relationState(r.id) === 2;
        return {
          p: n.p.map((v, k) => (v + a.p[k]) / 2),
          s: [0.13, 0.13, len],
          c: open ? 0xf2c66d : 0x6f8a72,
          t: open ? 9 : 8,
          id: 255,
          g: -1,
          mesh: 1,
          m: matrix(0, Math.acos(d[2] / len), Math.atan2(d[1], d[0])),
        };
      })
      .filter(Boolean);
  }
  // El encuadre usa los puntos extremos de la máquina, que llegan calculados con la escena (antes se buscaban al
  // arrancar entre las ocho esquinas de cada volumen)
  const hull = [];
  for (let k = 0; k < scene.hull.length; k += 3) hull.push(scene.hull.slice(k, k + 3));
  // Los ejes de la vista (derecha, arriba)
  const axes = ({ yaw, elevation } = camera) => [[Math.cos(yaw), Math.sin(yaw), 0], [-Math.sin(yaw) * Math.sin(elevation), Math.cos(yaw) * Math.sin(elevation), Math.cos(elevation)]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  // el centro de giro es el centro de la máquina en sus tres ejes: al girar no se sale del cuadro
  const hullCenter = [0, 1, 2].map(k => (Math.min(...hull.map(p => p[k])) + Math.max(...hull.map(p => p[k]))) / 2);
  const reach = Math.max(...hull.map(p => Math.hypot(...p.map((v, k) => v - hullCenter[k]))));
  /* La vista que hace caber unos puntos en lo que el Visor deja libre (`free`: píxeles a la izquierda, arriba, a la
   * derecha y abajo). Mide lo que se ve desde ese rumbo, no una esfera: la máquina llena el alto. */
  function enclose(points, { yaw, elevation }, free, most = 4) {
    const [r, u] = axes({ yaw, elevation }), [w, h] = lens(), box = [Infinity, -Infinity, Infinity, -Infinity];
    for (const p of points) {
      const x = dot(p, r), y = dot(p, u);
      box[0] = Math.min(box[0], x); box[1] = Math.max(box[1], x); box[2] = Math.min(box[2], y); box[3] = Math.max(box[3], y);
    }
    const unit = Math.min((w - free[0] - free[2]) / Math.max(1, box[1] - box[0]), (h - free[1] - free[3]) / Math.max(1, box[3] - box[2]), (most * h) / 42);
    const mid = points[0].map((_, k) => points.reduce((s, p) => s + p[k], 0) / points.length);
    const dx = (box[0] + box[1]) / 2 + (free[2] - free[0]) / 2 / unit - dot(mid, r), dy = (box[2] + box[3]) / 2 + (free[1] - free[3]) / 2 / unit - dot(mid, u);
    return { yaw, elevation, zoom: (unit * 42) / h, target: mid.map((v, k) => v + r[k] * dx + u[k] * dy) };
  }
  const lens = () => {
    if (cssWidth && cssHeight) return [cssWidth, cssHeight];
    const panel = canvas.closest(".sp-scene");
    return [canvas.clientWidth || panel.clientWidth || 1, canvas.clientHeight || Math.max(1, panel.clientHeight - 28)];
  };
  // en un Visor angosto y alto, los nombres de las versiones van arriba y la máquina les deja su franja
  const tall = () => { const [w, h] = lens(); return w < 440 && h > w * 1.15; };
  function fit() {
    Object.assign(camera, enclose(hull, camera, tall() ? [6, 96, 6, 10] : [8, 14, 8, 12]));
    overview = { yaw: camera.yaw, elevation: camera.elevation, zoom: camera.zoom, target: [...camera.target] };
    dirty = true;
  }
  /** Si la vista es la de conjunto, sin acercar ni desplazar: al girar, el encuadre se rehace y nada sale del cuadro. */
  const whole = () => overview && !iso && !camera.focus && camera.zoom === overview.zoom && camera.target.every((v, k) => v === overview.target[k]);
  // la vista de conjunto (la máquina, o lo aislado) y su alcance: el centro nunca sale de ahí
  const home = () => (iso ? { ...frame(iso, iso.eg), reach: iso.radius * 0.8 } : { ...overview, reach: reach * 0.55 });
  function keep() {
    const h = home(), d = camera.target.map((v, k) => v - h.target[k]), l = Math.hypot(...d);
    if (l > h.reach) camera.target = h.target.map((v, k) => v + (d[k] * h.reach) / l);
    dirty = true;
  }
  // la inclinación tiene tope (±89°): la máquina nunca se da vuelta
  const tilt = (d) => { camera.elevation = Math.max(-1.55, Math.min(1.55, camera.elevation + d)); dirty = true; };
  // Lo que se mueve, en la tarjeta gráfica. Las rutas se vuelven a muestrear una vez; lo que las sigue y lo que
  // gira o brota en un mecanismo se sube una sola vez; los cubos de las ruedas van fijos, con la escena
  const tables = scene.routes.map(resample);
  const fleet = createFleet(scene, tables);
  // La escena, en su tabla. Los cubos fijos de los mecanismos se le suman; lo que fluye sin dueño toma la identidad
  // de su circulación (240 + índice), que es la que el shader decodifica por tramos
  const V = levels(join(scene.V, mounted(scene.mechanisms ?? []).still));
  delete scene.V;
  for (let k = 0; k < V.n; k++) { const f = V.flow[k] && !V.a[k * STRIDE + 16] ? FLOW_ORDER.indexOf(V.flowNames[V.flow[k]]) : -1; if (f >= 0) V.a[k * STRIDE + 16] = conduitId(f); }
  Object.defineProperty(scene, "items", { get: () => view(V) });
  // lo que se mueve se arma cuando se sube (y de nuevo si la tarjeta gráfica pierde el contexto): no se guarda
  const movers = () => ({ followers: byLevel(followers(scene, tables)).items, mounts: byLevel(mounted(scene.mechanisms ?? []).out).items });
  // El detalle por reglas llega después, en su propio archivo
  let detail = null, overlayItems = [];
  const orientations = new Map();
  let overlayOwner = null;
  function gpu() {
    const m = movers();
    renderer.setMotion?.(motionTexture(scene.routes, tables, scene.mechanisms ?? []));
    renderer.setFollowers?.(m.followers);
    renderer.setMounts?.(m.mounts);
    if (detail) renderer.setDetail?.(detail);
  }
  let detailRequest, scheduled = false;
  const inView = () => !disposed && visible && !document.hidden && modes.mode === "machine" && renderer.gl;
  function wake() {
    if (!inView()) { detailRequest?.abort(); return; }
    if (!scheduled) { scheduled = true; requestAnimationFrame(draw); }
  }
  async function loadDetail() {
    if (!inView() || detail || detailRequest) return;
    const request = detailRequest = new AbortController();
    try {
      const d = await retry("/data/navigator-detalle.json", async r => { const d = await r.json(); if (!d?.volumeCount) throw Error("Detalle inválido"); return expand(await unpack(d), d.rules, d.seeds, tables); }, undefined, request.signal);
      if (!inView() || request.signal.aborted) return;
      orientations.clear();
      detail = d;
      renderer.setDetail?.(detail);
      // (subir el detalle se lleva un cuadro largo: la cuenta del gobernador empieza de nuevo)
      if (!quality.pinned) quality.auto();
      dirty = true;
    } catch { /* Sigue la escena base. */ }
    finally { detailRequest = null; }
  }
  // El estado de cada pieza en el shader; al abrirse, cambia de tinta con un pulso, en cascada filas 0 (piezas) y 1
  // de la textura de estado; 2 y 3 son del aislamiento
  const stateBytes = new Uint8Array(4096), stateGoal = new Uint8Array(512), stateStart = new Float64Array(512);
  const ZONE_KEYS = scene.sectors.map((sec) => document.querySelector(`#experience-dec-worlds [data-node="${sec.id}"]`)?.dataset.key ?? sec.id);
  const fragmentTexel = (el, zone) => {
    const e = codex.elementList().find((x) => x[0] === el), f = e ? FLOW_ORDER.indexOf(e[2]) : -1, z = zone === "codigo" ? 8 : ZONE_KEYS.indexOf(zone);
    return f < 0 || z < 0 ? -1 : 256 + f * 9 + z;
  };
  if (scene.zones) renderer.setZones(scene.zones);
  // Mientras suena una pista, lo que abriría sube de color con el avance de la escucha
  let listening = null;
  document.addEventListener("mcs-listening", (e) => { listening = e.detail.done || e.detail.paused ? null : e.detail; stateTargets(false); });
  function stateTargets(initial) {
    const p = codex.progress(), share = p.nodes.total ? p.nodes.done / p.nodes.total : 0;
    stateGoal[0] = Math.round(255 * (0.25 + 0.75 * share));
    let order = 0;
    const now = performance.now();
    DATA.nodes.forEach((n, i) => {
      const s = codex.nodeState(n.id), goal = s === 2 ? 255 : s === 1 ? 110 : 0, k = i + 1;
      if (goal !== stateGoal[k] && goal > stateBytes[k * 4] && !initial) stateStart[k] = now + 28 * order++;
      stateGoal[k] = goal;
      if (initial || reduceMotion.matches) stateBytes[k * 4] = goal;
    });
    // Los elementos del código (agua, dinero…); cada uno por tramos (fila 1)
    FLOW_ORDER.forEach((flowName, i) => {
      const el = codex.elementList().find((e) => e[2] === flowName), goal = el && codex.elementState(el[0]) === 2 ? 255 : 0;
      for (const k of [224 + i, conduitId(i)]) { stateGoal[k] = goal; stateBytes[k * 4] = goal; }
    });
    const ahead = listening && listening.need ? codex.preview(listening.source) : null, heard = ahead ? Math.min(1, listening.seconds / listening.need) : 0;
    const soon = new Set(ahead?.fragments ?? []);
    for (const [el, zone] of codex.fragmentList()) {
      const k = fragmentTexel(el, zone);
      if (k < 0) continue;
      let goal = codex.fragmentState(el, zone) === 2 ? 255 : 0;
      if (!goal && soon.has(el + ":" + zone)) goal = Math.round(40 + 150 * heard);
      if (goal !== stateGoal[k] && goal > stateBytes[k * 4] && !initial && goal === 255) stateStart[k] = now + 20 * order++;
      stateGoal[k] = goal;
      if (initial || reduceMotion.matches) stateBytes[k * 4] = goal;
    }
    // las piezas que abriría la pista en curso, también
    for (const id of ahead?.nodes ?? []) {
      const k = DATA.nodes.findIndex((n) => n.id === id) + 1;
      if (k > 0 && stateGoal[k] < 255) stateGoal[k] = Math.max(stateGoal[k], Math.round(40 + 150 * heard));
    }
    stateGoal[255] = 255; stateBytes[1020] = 255; stateBytes[1022] = 255;
    // La estructura sigue el avance general, como lo ambiental
    stateGoal[253] = stateGoal[0];
    if (initial) stateBytes[253 * 4] = stateGoal[0];
    if (initial) stateBytes[0] = stateGoal[0];
    renderer.setState(stateBytes);
    dirty = true;
  }
  function stepStates(now, dt) {
    let moving = false;
    for (let k = 0; k < 512; k++) {
      const cur = stateBytes[k * 4], goal = stateGoal[k];
      let pulse = stateBytes[k * 4 + 1];
      if (cur !== goal && now >= stateStart[k]) {
        const next = cur < goal ? Math.min(goal, cur + dt * 210) : Math.max(goal, cur - dt * 400);
        if (cur < goal && k && goal === 255) pulse = 255;
        stateBytes[k * 4] = next;
        moving = true;
      } else if (cur !== goal) moving = true;
      if (pulse) { stateBytes[k * 4 + 1] = Math.max(0, pulse - dt * 160); moving = true; }
    }
    if (moving) { renderer.setState(stateBytes); dirty = true; }
  }
  // El foco: una pieza (con sus conexiones y, si es un mundo, sus piezas) o un elemento del código (su circulación
  // y las piezas de su flujo canónico) quedan en color; el resto, en gris
  const pickIds = new Map(DATA.nodes.map((node, index) => [node.id, index + 1]));
  let heldSelection = 0, held = null, lastSpot = null;
  function focusOff() {
    camera.focus = false;
    held = null;
    camera.depth = 0;
    if (heldSelection) { camera.selected = heldSelection; heldSelection = 0; }
    for (let k = 0; k < 256; k++) stateBytes[k * 4 + 2] = 0;
    for (let z = 0; z < 10; z++) stateBytes[(512 + z) * 4 + 2] = 0;
    renderer.setState(stateBytes);
    document.querySelector(".mc-n4")?.removeAttribute("data-focus");
    document.dispatchEvent(new CustomEvent("mcs-focus-cleared"));
    focusFlow = null;
    dirty = true;
  }
  function focusOn(kind, id) {
    for (let k = 0; k < 256; k++) stateBytes[k * 4 + 2] = 0;
    for (let z = 0; z < 10; z++) stateBytes[(512 + z) * 4 + 2] = 0;
    const put = (nodeId, value) => {
      const pickId = pickIds.get(nodeId);
      if (pickId) {
        const offset = pickId * 4 + 2;
        stateBytes[offset] = Math.max(stateBytes[offset], value);
      }
    };
    camera.depth = 0;
    if (kind === "node") {
      heldSelection = 0;
      put(id, 255);
      for (const r of id === 'b07' ? DATA.cityLinks : scene.relations) { if (r.sourceId === id) put(r.targetId, 170); if (r.targetId === id) put(r.sourceId, 170); }
      const isWorld = WORLDS.includes(id);
      for (const n of DATA.nodes) if (versionId(n.parentId) === id || (isWorld && n.worldIds?.some(w => versionId(w) === id))) put(n.id, 210);
      stateBytes[255 * 4 + 2] = 255;
      // Elegir un mundo deja en color su bahía entera (suelo, chasis, barrios y circulaciones), y lo demás baja de tono
      // sin llegar al gris plano (casilla 9). Con una pieza o una circulación, el resto sigue en gris
      const z = scene.anchors.find((a) => a.id === id)?.g ?? -1;
      if (z >= 0 && isWorld) stateBytes[(512 + z) * 4 + 2] = stateBytes[521 * 4 + 2] = 255;
      // Con una pieza, su bahía (o la base) queda a media tinta alrededor, y lo de delante, ralo
      else { stateBytes[(512 + (z < 0 ? 8 : z)) * 4 + 2] = 170; stateBytes[521 * 4 + 2] = 132; }
      if (id === 'b07') stateBytes[(512 + zoneIndex('b06')) * 4 + 2] = 255;
    } else {
      const i = FLOW_ORDER.indexOf(id);
      if (i < 0) return focusOff();
      // con un elemento en foco, la pieza elegida no lleva su contorno
      if (camera.selected) { heldSelection = camera.selected; camera.selected = 0; }
      stateBytes[(224 + i) * 4 + 2] = 255; stateBytes[conduitId(i) * 4 + 2] = 255;
      for (const n of DATA.flows.find((f) => f.id === CIRCULATION_LAYER[id])?.nodes ?? []) put(n.id, 190);
      // El resto de la máquina se dibuja ralo (la casilla del tono pasa de la mitad y `depth` lo pone todo delante del
      // centro): los conductos se ven también por dentro. La cámara viaja a abarcar la circulación
      stateBytes[521 * 4 + 2] = 132;
      camera.depth = 45;
      const pts = scene.routes.filter((r) => r.kind === id).flatMap((r) => r.points);
      if (pts.length) {
        const [w] = lens(), side = w < 440 ? 14 : Math.min(190, w * 0.2);
        const from = { yaw: camera.yaw, elevation: camera.elevation, zoom: camera.zoom, target: [...camera.target] }, to = enclose(pts, camera, [side, 60, side, 24], 2.6);
        if (reduceMotion.matches) Object.assign(camera, to);
        else travel = { from, to, start: performance.now() };
        lastMix = "";
      }
    }
    camera.focus = true;
    focusFlow = kind === "node" ? null : id;
    document.querySelector(".mc-n4")?.setAttribute("data-focus", kind === "node" ? "pieza" : id);
    renderer.setState(stateBytes);
    dirty = true;
  }
  function focusElement(flowId) {
    if (!flowId) return focusOff();
    focusOn("flow", flowId); // Enfocar una circulación no pone a sonar nada
  }
  const soundSources = [...document.querySelectorAll('[data-world-link]')].map(l => ({ id: l.dataset.nodeId, p: scene.assets.find(a => a.id === l.dataset.nodeId).center }));
  let flow = "all",
    access = "surface",
    probe = null;
  // La máquina se sube una vez (y al cambiar el flujo); las conexiones de la pieza, en su capa aparte
  function upload(all = true) {
    if (all) {
      orientations.clear();
      renderer.setItems(V);
    }
    overlayOwner = showRelations ? picked : null;
    renderer.setOverlay(relationItems());
    dirty = true;
  }
  let focusFlow = null;
  const select = (id, locate = false, announce = true, read = true) => selectNode(id, locate, announce, read);
  function onSelect(id, locate = false, silent = false) {
    id = versionId(id);
    const n = DATA.nodes.find((n) => n.id === id),
      a = scene.anchors.find((a) => a.id === id);
    if (!n || !a) return;
    picked = id;
    camera.selected = DATA.nodes.indexOf(n) + 1;
    if (locate) {
      lastMix = "";
      orient(a);
      // El Visor puede estar en Historial o Circuito. Actualizar el oído sin pintar la maquinaria oculta.
      if (!inView()) mixAt(travel?.to ?? camera);
    }
    camera.sector = -1;
    if (!iso) upload(false);
    if (!silent && !iso) focusOn("node", id);
    dirty = true;
  }
  function onHome() {
    picked = null;
    camera.selected = 0;
    if (!iso) upload(false);
    dirty = true;
  }
  $("#home").onclick = () => {
    focusOff();
    travel = null;
    lastMix="";
    Object.assign(camera, {
      yaw: -Math.PI / 4,
      elevation: Math.PI / 6,
      zoom: 1.1,
      target: [0, 0, 2],
      sector: -1,
    });
    fit();
    lastCam=[];
    dirty = true;
  };
  // Girar de lado queda en el teclado y el arrastre (salen sus botones)
  const turn = (k) => {
    const from = { yaw: camera.yaw, elevation: camera.elevation, zoom: camera.zoom, target: [...camera.target] }, to = { ...(travel?.to ?? from) };
    to.yaw += (k * Math.PI) / 4;
    if (reduceMotion.matches) Object.assign(camera, to); else travel = { from, to, start: performance.now(), whole: travel?.whole ?? whole() };
    dirty = true;
  };
  $("#plus").onclick = () => zoomTo(camera.zoom * 1.2);
  $("#minus").onclick = () => zoomTo(camera.zoom / 1.2);
  $("#pause").onclick = () => {
    paused = !paused;
    $("#pause").setAttribute("aria-pressed", String(paused));
    dirty = true;
  };
  $("#pause").setAttribute("aria-pressed", String(paused));
  $("#spin").onclick = () => {
    spinning = !spinning;
    $("#spin").setAttribute("aria-pressed", String(spinning));
    dirty = true;
  };
  $("#relations").onclick = () => {
    showRelations = !showRelations;
    if (showRelations) camera.sector = -1;
    $("#relations").setAttribute("aria-pressed", String(showRelations));
    upload(false);
  };
  $("#locate").onclick = () => modes?.mode !== 'machine' ? modes.control('locate') : !picked ? 0 : iso ? spot(picked, 1) : select(picked, true);
  // En lo aislado, una pieza a la vez: el puntero la enciende y el clic la fija; el resto del grupo queda en gris y
  // la cámara se desliza hasta donde la pieza se ve (con su traslado de aislamiento y despiece), sin girar
  function spot(id, lock) {
    if (lock) { select(id, false); held = id; }
    id ??= held;
    for (let k = 0; k < 256; k++) stateBytes[k * 4 + 2] = 0;
    const i = DATA.nodes.findIndex((n) => n.id === id), a = assetOf(id);
    if (i >= 0) stateBytes[(i + 1) * 4 + 2] = 255;
    camera.focus = i >= 0;
    renderer.setState(stateBytes);
    dirty = true;
    if (lock && a) {
      const to = { yaw: camera.yaw, elevation: camera.elevation, zoom: Math.max(camera.zoom, Math.min(4, 9 / Math.max(...a.max.map((v, k) => v - a.min[k])))), target: place(a.center.map((v, k) => v + shift[a.pickId * 4 + k])) };
      if (reduceMotion.matches) { Object.assign(camera, to); travel = null; }
      else travel = { from: { yaw: camera.yaw, elevation: camera.elevation, zoom: camera.zoom, target: [...camera.target] }, to, start: performance.now() };
    }
  }
  const pointers = new Map();
  // desplazar sigue al puntero (o a los dedos, o a las flechas con Mayúsculas), en el plano de la pantalla
  let pinchAt = [0, 0];
  const pan = (dx, dy) => { const [r, u] = axes(), w = 42 / (camera.zoom * viewH()); camera.target = camera.target.map((v, k) => v - (r[k] * dx - u[k] * dy) * w); keep(); };
  // `restPoint` es donde quedó el puntero; si la vista cambia sin que se mueva (un viaje de la cámara, un
  // aislamiento, un despiece), se vuelve a leer qué hay debajo, y la etiqueta no se queda con el nombre anterior
  let hoverPoint=null,lastHover=0,restPoint=null,hoverSig="";
  const clearHover=()=>{hoverPoint=restPoint=null;camera.hovered=0;$('.sp-hover').hidden=true;canvas.style.cursor='grab';dirty=true;};
  // El rótulo del Visor dice qué se mira: lo aislado, la circulación en foco o, de cerca, la versión que ocupa el
  // centro. En la vista de conjunto no hay rótulo. Una versión cerrada lleva su número y su cifra, como en el resto
  const place$ = $(".sp-place"), said = JSON.parse(place$.dataset.messages), reassemble = $("#sp-reassemble");
  if (reassemble) reassemble.onclick = () => (iso?.major ? release() : explode(false));
  let placeSig = "";
  const padOf = (id) => document.querySelector(`.xp-dec-el[data-node="${id}"]`)?.dataset.pad ?? "";
  function centered() {
    if (!overview || camera.zoom < overview.zoom * 1.5) return -1;
    const [right, up] = axes(), front = [Math.sin(camera.yaw) * Math.cos(camera.elevation), -Math.cos(camera.yaw) * Math.cos(camera.elevation), Math.sin(camera.elevation)];
    let best = -1, score = Infinity;
    [...scene.zones, [...scene.core.center, scene.core.radius]].forEach((q, z) => {
      const d = q.slice(0, 3).map((v, k) => v - camera.target[k]), off = Math.hypot(dot(d, right), dot(d, up)) / q[3];
      // entre las que tapan el centro, la que su esfera contiene mejor; a igualdad, la de adelante
      const value = off + Math.max(0, Math.hypot(...d) / q[3] - 1) * 0.5 - dot(d, front) * 0.01;
      if (off < 0.9 && value < score) { score = value; best = z; }
    });
    return best;
  }
  function whereami() {
    let name = "", pad = "", state = "", color = 0xd9b66c, open = true;
    const world = (id) => { name = codex.title(id); pad = padOf(id); open = codex.nodeState(id) === 2; color = scene.sectors.find((x) => x.id === id)?.color ?? color; };
    const on = iso?.goal === 1, el = on ? iso.group.slice(9) : focusFlow && codex.elementList().find((e) => e[2] === focusFlow)?.[0];
    if (on && iso.major) { name = said.machine; state = said.major; }
    else if (on ? iso.group.startsWith("elemento:") : camera.focus && el) {
      const e = codex.elementList().find((x) => x[0] === el);
      open = codex.elementState(el) === 2;
      name = open ? e?.[1] ?? "" : codex.cipher("elemento:" + el);
      color = scene.routes.find((r) => r.kind === e?.[2])?.color ?? color;
      state = on ? said.flowAlone : said.flowFocus;
    } else if (on) {
      if (iso.group === "codigo") name = said.core; else world(iso.group);
      state = (iso.eg ? said.exploded : said.isolated).replace("{}", iso.ids.size);
    } else {
      // con una pieza en foco, el rótulo dice dónde vive ella, aunque el centro del cuadro quede en otra parte
      const z = camera.focus && picked ? (zoneOf(picked) < 0 ? 8 : zoneOf(picked)) : centered();
      if (z === 8) name = said.core; else if (z >= 0) world(versionId(scene.sectors[z].id));
    }
    name = name.charAt(0).toUpperCase() + name.slice(1);
    const canReassemble = Boolean(on && (iso.major || iso.eg));
    const sig = [name, pad, state, open, canReassemble].join("|");
    if (sig === placeSig) return;
    placeSig = sig;
    place$.hidden = !name;
    place$.dataset.open = String(open);
    place$.toggleAttribute("data-columns", !!(on && iso.eg && !iso.major));
    place$.style.setProperty("--zone", "#" + color.toString(16).padStart(6, "0"));
    [pad, name, state].forEach((text, k) => { place$.children[k].textContent = text; place$.children[k].hidden = !text; });
    if (reassemble) reassemble.hidden = !canReassemble;
  }
  let lastPoint = null,
    downPoint = null,
    dragged = false,
    pinch = 0;
  // Al soltar el arrastre, el giro sigue un poco y se apaga (inercia)
  let spinV = 0;
  canvas.onpointerdown = (e) => {
    spinV = 0;
    if (e.button > 1) return;
    if (e.button) e.preventDefault();
    clearHover();
    travel = null;
    canvas.focus({ preventScroll: true });
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    canvas.setPointerCapture(e.pointerId);
    lastPoint = [e.clientX, e.clientY];
    downPoint = lastPoint;
    dragged = false;
  };
  canvas.onpointermove = (e) => {
    if (!pointers.has(e.pointerId)) {
      if(e.pointerType==='mouse'){hoverPoint=restPoint=[e.clientX,e.clientY];dirty=true;}
      return;
    }
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    if (pointers.size === 2) {
      // Con dos dedos, la vista se desplaza con ellos y se acerca hacia donde están
      const [a, b] = [...pointers.values()],
        d = Math.hypot(a[0] - b[0], a[1] - b[1]), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      if (pinch) { zoomTo((camera.zoom * d) / pinch, { clientX: c[0], clientY: c[1] }); pan(c[0] - pinchAt[0], c[1] - pinchAt[1]); }
      pinch = d;
      pinchAt = c;
      dragged = true;
    } else if (lastPoint) {
      const dx = e.clientX - lastPoint[0],
        dy = e.clientY - lastPoint[1];
      if (e.shiftKey || e.buttons & 4) {
        pan(dx, dy);
      } else {
        camera.yaw -= dx * 0.008;
        spinV = -dx * 0.008;
        tilt(dy * 0.006);
      }
      if (Math.hypot(e.clientX - downPoint[0], e.clientY - downPoint[1]) > 5)
        dragged = true;
    }
    lastPoint = [e.clientX, e.clientY];
    dirty = true;
  };
  canvas.onpointerup = (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    if (!dragged && !e.button) {
      const r = canvas.getBoundingClientRect(),
        x = Math.floor(((e.clientX - r.left) * canvas.width) / r.width),
        y = Math.floor(((e.clientY - r.top) * canvas.height) / r.height);
      const id = renderer.pick(x, y, camera, elapsed), n = DATA.nodes[id - 1];
      if (n) { hit = n; hitAt = performance.now(); }
      else if (performance.now() - hitAt > 500) hit = null;
      const w = iso && door(e);
      if (w) isolate(w);
      // En el despiece mayor, un clic en una pieza entra al mini-ensamblaje de su zona
      else if (n && iso?.major) { const g = scene.anchors.find((a) => a.id === n.id)?.g ?? -1; isolate(g >= 0 ? scene.sectors[g].id : "codigo"); }
      else if (n) iso ? spot(n.id, 1) : select(n.id, true);
      else if (!id && !hit) focusOff(); // un clic en el vacío quita el foco
      dirty = true;
    }
    lastPoint = null;
    pinch = 0;
    if (!dragged || pointers.size || reduceMotion.matches) spinV = 0;
  };
  // El puerto bajo el puntero, en lo aislado (a menos de 24 px de su placa)
  const door = (e) => { const b = canvas.getBoundingClientRect(); return iso?.goal && iso.doors?.find(([, q]) => { const [x, y] = project([q[0], q[1], q[2] + shift[1022]]); return Math.hypot(x - e.clientX + b.left, y - canvas.offsetTop - e.clientY + b.top) < 24; })?.[0]; };
  // Doble clic sobre una pieza aísla su versión (o el núcleo); si un rótulo .sp-name aparece bajo el puntero tras
  // el primer clic, también responde
  let hit = null, hitAt = 0;
  const isolateOnDblClick = () => hit && performance.now() - hitAt < 600 && !iso && modes.mode === "machine" && $("#isolate").click();
  canvas.ondblclick = isolateOnDblClick;
  $(".sp-names")?.addEventListener("dblclick", isolateOnDblClick);
  canvas.onpointercancel = (e) => {
    pointers.delete(e.pointerId);
    lastPoint = null;
    pinch = 0;
  };
  canvas.onpointerleave = clearHover;
  // acercar va hacia lo que está bajo el puntero; alejar vuelve, poco a poco, al centro de la vista de conjunto
  function zoomTo(z2, e) {
    const z = camera.zoom, h = home();
    z2 = Math.max(Math.min(0.6, h.zoom), Math.min(4, z2));
    if (z2 < z) camera.target = camera.target.map((v, k) => h.target[k] + (v - h.target[k]) * Math.max(0, (z2 - h.zoom) / Math.max(1e-9, z - h.zoom)));
    else if (e) {
      const b = canvas.getBoundingClientRect(), [r, u] = axes(), mx = e.clientX - b.left - b.width / 2, my = e.clientY - b.top - b.height / 2, w = (42 / (z * b.height)) * (1 - z / z2);
      camera.target = camera.target.map((v, k) => v + (r[k] * mx - u[k] * my) * w);
    }
    camera.zoom = z2;
    keep();
  }
  canvas.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      // La rueda llega en píxeles, en líneas (Firefox con ratón) o en páginas; el pellizco del panel táctil, con
      // Control y pasos pequeños. Todo se lleva a la misma medida, con tope por gesto
      const d = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1) * (e.ctrlKey ? 8 : 1);
      zoomTo(camera.zoom * Math.exp(-Math.max(-240, Math.min(240, d)) * 0.001), e);
    },
    { passive: false },
  );
  canvas.onkeydown = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "Escape" && camera.focus) { e.preventDefault(); focusOff(); return; }
    // Con Mayúsculas, las flechas desplazan la vista
    if (e.shiftKey && e.key.startsWith("Arrow")) { e.preventDefault(); pan(e.key === "ArrowLeft" ? 60 : e.key === "ArrowRight" ? -60 : 0, e.key === "ArrowUp" ? 60 : e.key === "ArrowDown" ? -60 : 0); return; }
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); turn(e.key === "ArrowLeft" ? -1 : 1); return; }
    if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); tilt(e.key === "ArrowUp" ? 0.18 : -0.18); return; }
    const actions = {
      "+": "plus",
      "-": "minus",
      Home: "home",
      " ": "pause",
    };
    if (actions[e.key]) {
      e.preventDefault();
      $("#" + actions[e.key]).click();
    }
  };
  let measuredWidth = 0,
    wasExpanded = false;
  // El gobernador de la calidad (quality.js). El teléfono y la tableta arrancan con la mitad del detalle y de lo
  // que se mueve; el resto, con todo. `?calidad=4` (o `6,60`) fija un nivel y su paso, para comparar y para medir.
  // `?calidad=auto` le devuelve el gobierno
  const quality = governor(startTier(matchMedia("(pointer: coarse)").matches)), asked = initialQuery.get("calidad");
  if (asked && asked !== "auto") { const [q, hz] = asked.split(","); quality.pin(q.trim() ? +q : NaN, hz === "60"); }
  else if (!asked && navigator.webdriver) quality.pin(quality.start);
  // el nivel en que quedó este equipo se recuerda entre visitas (solo en este navegador)
  else try { const [q, f] = (localStorage.getItem("mcs-calidad") ?? "").split(","); quality.restore(q.trim() ? +q : NaN, f === "1"); } catch { /* sin almacenamiento, arranca en su nivel */ }
  let lastDraw = 0, lastDivideSize = 0;
  const consoleRoot = canvas.closest(".mc-n4");
  const size = () => {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    cssWidth = canvas.clientWidth || r.width;
    cssHeight = canvas.clientHeight || r.height;
    canvasTop = canvas.offsetTop;
    renderer.setSize?.(cssWidth);
    const dividing = consoleRoot?.dataset.dividing === "1";
    const now = performance.now();
    if (dividing && now - lastDivideSize < 67) { dirty = true; return; }
    if (dividing) lastDivideSize = now;
    // Más definición en pantallas densas, hasta unos cinco millones de píxeles; el gobernador la baja si el equipo no
    // la sostiene
    const scale = Math.min(devicePixelRatio, 2, Math.sqrt(5e6 / (r.width * r.height))) * quality.tier[0];
    const width = Math.max(1, Math.round(r.width * scale));
    const height = Math.max(1, Math.round(r.height * scale));
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    const expanded = consoleRoot.classList.contains("scene-expanded");
    if (
      !dividing &&
      measuredWidth &&
      Math.abs(r.width - measuredWidth) > 20 &&
      expanded === wasExpanded &&
      (!expanded || iso?.goal === 1)
    ) {
      const { yaw, elevation } = travel?.to ?? camera;
      travel = null;
      fit();
      lastCam=[];
      // Lo aislado se encuadra de nuevo, y al soltarlo se vuelve a la vista de conjunto de este ancho
      if (iso?.goal === 1) {
        iso.span = null;
        iso.before = { ...iso.before, zoom: overview.zoom, target: [...overview.target] };
        Object.assign(camera, frame(iso, !!iso.eg), { yaw, elevation });
      }
    }
    if (!dividing) measuredWidth = r.width;
    wasExpanded = expanded;
    labelSig = "";
    dirty = true;
  };
  const resize = new ResizeObserver(size);
  resize.observe(canvas);
  const divideObserver = consoleRoot ? new MutationObserver(() => {
    if (consoleRoot.dataset.dividing !== "1") size();
  }) : null;
  divideObserver?.observe(consoleRoot, { attributes: true, attributeFilter: ["data-dividing"] });
  const intersection = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    wake();
    dirty = true;
  });
  intersection.observe(canvas);
  const onVisibility = () => { dirty = true; wake(); };
  const onAcabado = () => {
    const next = solarTarget();
    if (reduceMotion.matches) {
      solarNow = solarFrom = solarGoal = next;
      solarAt = 0;
      renderer.setSolar?.(solarNow);
    } else if (next !== solarGoal) {
      solarFrom = solarNow;
      solarGoal = next;
      solarAt = performance.now();
    }
    dirty = true;
    wake();
  };
  document.addEventListener("visibilitychange", onVisibility);
  document.addEventListener("mcs-acabado", onAcabado);
  function actors() {
    const items = fleet.cpu(elapsed, tables);
    if (showRelations && !iso) {
      for (const r of scene.relations) {
        if (r.sourceId !== picked && r.targetId !== picked) continue;
        const a = scene.anchors.find((x) => x.id === r.sourceId), b = scene.anchors.find((x) => x.id === r.targetId);
        if (!a || !b) continue;
        const open = codex.relationState(r.id) === 2;
        for (let i = 0; i < 3; i++) {
          const u = (((elapsed * 0.35 + i / 3) % 1) + 1) % 1;
          items.push({ p: a.p.map((v, k) => v + (b.p[k] - v) * u), s: [0.3, 0.3, 0.3], c: open ? 0xffe29a : 0x9fb8a2, t: open ? 10 : 8, id: 255, g: -1, mesh: 3, m: matrix() });
        }
      }
    }
    return items;
  }
  // de lejos, solo el primer nivel del detalle; de cerca, hasta donde diga el gobernador
  function paint() {
    const tier = quality.tier, far = overview && camera.zoom < overview.zoom * 1.6;
    renderer.setLod?.({ detail: far ? 0 : tier[1], motion: tier[2], lite: tier[3], fx: tier[4], near: !far && tier[1] > 1 });
    // El mapa de sombras abarca la máquina entera o lo aislado; el contorno, la pieza elegida y la que está bajo el
    // puntero
    if (iso) renderer.setLight?.(iso.center, (iso.span ??= Math.max(iso.radius + 6, 17.2 / frame(iso, true).zoom) * 1.3));
    else if (overview) renderer.setLight?.(overview.target, reach * 1.02);
    renderer.setMarked?.(0, camera.selected);
    renderer.setMarked?.(1, camera.hovered || 0);
    renderer.draw(camera, elapsed, actors());
  }
  function mixAt(camera) {
    // La mezcla espacial se recalcula solo cuando la cámara se movió (o se pidió de nuevo con lastMix="")
    const cam=[camera.yaw,camera.elevation,camera.zoom,...camera.target];
    if(overview&&(!lastMix||cam.some((v,k)=>v!==lastCam[k]))){
      lastCam=cam;
      const mix=spatialWeights(soundSources,camera,overview),key=mix.map(x=>x.weight.toFixed(3)).join(',');
      if(key!==lastMix){lastMix=key;document.dispatchEvent(new CustomEvent('mcs-spatial-mix',{detail:mix}));}
    }
    return cam;
  }
  function draw(now) {
    scheduled = false;
    if (!inView()) { quality.sample(now, false, false); last = 0; return; }
    wake();
    if (!detail && !detailRequest) setTimeout(loadDetail, 0);
    if (travel) {
      const t = Math.min(1, (now - travel.start) / 420),
        u = t * t * (3 - 2 * t);
      camera.yaw = travel.from.yaw + (travel.to.yaw - travel.from.yaw) * u;
      camera.elevation =
        travel.from.elevation +
        (travel.to.elevation - travel.from.elevation) * u;
      camera.zoom = travel.from.zoom + (travel.to.zoom - travel.from.zoom) * u;
      camera.target = travel.from.target.map(
        (v, k) => v + (travel.to.target[k] - v) * u,
      );
      dirty = true;
      if (travel.whole) fit();
      if (t === 1) travel = null;
    } else if (overview && (camera.yaw !== overview.yaw || camera.elevation !== overview.elevation) && whole()) fit();
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;
    const cam = mixAt(camera);
    whereami();
    stepStates(now, dt);
    stepIsolation(dt);
    if (solarNow !== solarGoal) {
      const t = Math.min(1, (now - solarAt) / 250);
      solarNow = t >= 1 ? solarGoal : solarFrom + (solarGoal - solarFrom) * (t * t * (3 - 2 * t));
      renderer.setSolar?.(solarNow);
      dirty = true;
    }
    if (spinV && !lastPoint) { camera.yaw += spinV; spinV = Math.abs(spinV *= 0.9) < 2e-4 ? 0 : spinV; dirty = true; }
    if (!paused) {
      elapsed += dt;
      if (spinning) camera.yaw += dt * 0.12;
    }
    const sig = cam.join() + (iso ? iso.t + "," + iso.et : "");
    if (restPoint && !hoverPoint && !pointers.size && sig !== hoverSig) { hoverPoint = restPoint; dirty = true; }
    // Lo que se mueve solo se dibuja al paso que el equipo sostiene (30 o 60 cuadros por segundo); lo que mueve quien
    // mira, en cada cuadro
    if (!dirty && (paused || now - lastDraw < quality.period * 0.72)) { quality.sample(now, false, !paused); return; }
    if(hoverPoint&&now-lastHover>85) {
      hoverSig = sig;
      const rect=canvas.getBoundingClientRect(),[x,y]=hoverPoint,
        id=renderer.pick(Math.floor((x-rect.left)*canvas.width/rect.width),Math.floor((y-rect.top)*canvas.height/rect.height),camera,elapsed),node=DATA.nodes[id-1],label=$('.sp-hover');
      camera.hovered=node?id:0;label.hidden=!node;
      if(iso?.goal&&(node?.id??null)!==lastSpot)spot(lastSpot=node?.id??null);
      const w=!node&&door({clientX:x,clientY:y});
      if(w){label.hidden=false;label.dataset.decoded='2';label.textContent='→ '+(codex.nodeState(w)===2?codex.nodeText(w)?.t:w==='codigo'?'núcleo':'versión cifrada');label.style.left=x-rect.left+14+'px';label.style.top=y-rect.top-32+'px';}
      if(node){label.textContent=codex.title(node.id);label.dataset.decoded=String(codex.nodeState(node.id));label.style.left=Math.max(8,Math.min(rect.width-210,x-rect.left+14))+'px';label.style.top=Math.max(38,Math.min(rect.height-42,y-rect.top-32))+'px';}
      canvas.style.cursor=node||w?'pointer':'grab';lastHover=now;hoverPoint=null;
    }
    tagMachine();
    paint();
    if (renderer.gl) draws++;
    dirty = false;
    lastDraw = now;
    // Si el gobernador cambia de nivel, solo se repinta en el mismo cuadro si cambió la resolución
    const res = quality.tier[0];
    if (quality.sample(now, true, !paused, renderer.gpu?.())) {
      if (quality.tier[0] !== res) { size(); paint(); }
      else dirty = true;
      try { localStorage.setItem("mcs-calidad", quality.q + "," + (quality.fast ? 1 : 0)); } catch { /* sin almacenamiento */ }
    }
    // los grados de la vista, para lectores de pantalla
    const yawDeg = ((((camera.yaw * 180) / Math.PI) % 360) + 360) % 360, angle = yawDeg.toFixed(0) + "° · " + ((camera.elevation * 180) / Math.PI).toFixed(0) + "°";
    if (angle !== lastAngle) { lastAngle = angle; $("#angle").textContent = angle; }
  }
  let travel = null,
    disposed = false,
    lastAngle = "";
  function orient(a) {
    // Si se está soltando un aislamiento, se termina de soltar antes de medir qué se ve
    if (iso?.goal === 0) { iso.t = 0; finishRelease(); }
    const from = {
      yaw: camera.yaw,
      elevation: camera.elevation,
      zoom: camera.zoom,
      target: [...camera.target],
    };
    const asset = scene.assets.find((x) => x.id === a.id),
      n = DATA.nodes.find((x) => x.id === a.id),
      world = ["origin", "world"].includes(n.kind),
      sector = scene.sectors[a.g],
      // Lo del núcleo vive en la base, debajo de la máquina; se mira desde afuera y por encima de la cubierta
      v = sector
        ? transform([0.55, -0.75, 1], matrix(...sector.rotation))
        : a.p[2] < -9 ? (Math.hypot(a.p[0], a.p[1]) > 1 ? [a.p[0], a.p[1], Math.hypot(a.p[0], a.p[1]) * 0.3] : [0.98, 0.17, 0.3]) : a.p,
      len = Math.hypot(...v) || 1;
    camera.yaw = Math.atan2(v[0], -v[1]);
    camera.elevation = Math.max(-1.1, Math.min(1.1, Math.asin(v[2] / len)));
    // Un mundo se encuadra por su bahía entera, no por su edificio
    const zone = world && scene.zones[a.g], seen = zone ? new Set(scene.assets.filter((x) => x.group === a.g).map((x) => x.pickId)) : asset.pickId;
    if (world && !zone) fit();
    if (world) { camera.target = zone ? zone.slice(0, 3) : [...asset.center]; camera.zoom = zone ? Math.min(4, 21 / (zone[3] * 1.45)) : camera.zoom * 2.8; }
    if (!world) {
      camera.target = [...asset.center];
      // Hasta donde todavía se ve la bahía a la que pertenece; más cerca, con la rueda
      camera.zoom = Math.min(2.5, Math.max(1.6, 6 / Math.max(...asset.max.map((v, k) => v - asset.min[k]))));
    }
    // La sonda dibuja la geometría fija y las conexiones visibles. Al aislar, sus traslados sí cambian.
    const key = [canvas.width, canvas.height, camera.zoom, renderer.probeLevel, overlayOwner].join("|");
    const cached = !iso && renderer.gl && orientations.get(a.id);
    if (cached && cached.key === key) {
      ({ probe, yaw: camera.yaw, elevation: camera.elevation } = cached);
    } else {
      probe = renderer.visibility(camera, elapsed, seen, world);
      const threshold = world ? canvas.width * canvas.height * 0.06 / 16 : canvas.height * canvas.height / 1100;
      const best = { probe, yaw: camera.yaw, elevation: camera.elevation, key };
      if (renderer.gl && !(probe?.n > threshold)) {
        for (const elevation of [0.65, -0.65, 0]) {
          for (let k = 0; k < 8; k++) {
            camera.yaw = (k * Math.PI) / 4;
            camera.elevation = elevation;
            const sample = renderer.visibility(camera, elapsed, seen, world);
            if ((sample?.n ?? 0) > (best.probe?.n ?? 0))
              Object.assign(best, { probe: sample, yaw: camera.yaw, elevation });
          }
        }
      }
      ({ probe, yaw: camera.yaw, elevation: camera.elevation } = best);
      if (!iso && renderer.gl && !renderer.gl.isContextLost()) orientations.set(a.id, best);
    }
    access = probe ? "surface" : "reading-port";
    $("#sp-access").hidden = access === "surface";
    $("#sp-access").textContent = "Leer pieza interior · " + codex.title(n.id);
    const to = {
      yaw: camera.yaw,
      elevation: camera.elevation,
      zoom: camera.zoom,
      target: [...camera.target],
    };
    // En el teléfono la tira de lo elegido ocupa el pie: la pieza queda por encima
    if (tall()) to.target = to.target.map((v, k) => v - (axes(to)[1][k] * 5.4) / to.zoom);
    if (reduceMotion.matches) camera.target = [...to.target];
    to.yaw =
      from.yaw +
      Math.atan2(Math.sin(to.yaw - from.yaw), Math.cos(to.yaw - from.yaw));
    if (!reduceMotion.matches) {
      Object.assign(camera, from);
      travel = { from, to, start: performance.now() };
    }
    dirty = true;
  }
  $("#sp-access").onclick = () => {
    $(".sp-reading-scroll").scrollTop = 0;
    $("#locate").focus();
  };
  // Un mundo, el núcleo del código o un elemento se separa como un mini-ensamblaje sobre su pedestal: lo ajeno se
  // recoge, las piezas compartidas viajan desde el núcleo y se acoplan, y con «despiezar» las partes se separan con
  // sus etiquetas. Al volver, lo decodificado durante el aislamiento queda en su sitio.
  const shift = new Float32Array(1024), ease = (t) => t * t * (3 - 2 * t);
  let iso = null;
  // Aislada, cada bahía gira sobre el centro de su zona hasta quedar derecha sobre su pedestal: su normal pasa a
  // ser la vertical. `spinOf` da ese giro (por filas) al avance `a`; una bahía invertida da la vuelta sobre su eje
  // x
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1], sectorM = scene.sectors.map((s) => matrix(...s.rotation));
  function spinOf(z, a) {
    const m = sectorM[z], s = Math.hypot(m[6], m[7]), k = s > 1e-3 ? [m[7] / s, -m[6] / s, 0] : m;
    const t = Math.acos(Math.max(-1, Math.min(1, m[8]))) * a, c = Math.cos(t), si = Math.sin(t), v = 1 - c;
    return [c + k[0] * k[0] * v, k[0] * k[1] * v - k[2] * si, k[0] * k[2] * v + k[1] * si, k[1] * k[0] * v + k[2] * si, c + k[1] * k[1] * v, k[1] * k[2] * v - k[0] * si, k[2] * k[0] * v - k[1] * si, k[2] * k[1] * v + k[0] * si, c + k[2] * k[2] * v];
  }
  // diez casillas, como en el shader: las ocho bahías, la base y lo que no gira. Con una bahía aislada, todo lo suyo
  // (también lo que llega acoplado desde otra zona) gira con ella; en el despiece mayor, cada bahía con la suya
  const spinRot = new Float32Array(90), spinPiv = new Float32Array(30);
  let spinNow = [];
  function spin(a) {
    spinNow = [];
    for (let z = 0; z < 10; z++) {
      const b = !iso || z > 8 ? -1 : iso.major ? (z < 8 ? z : -1) : iso.rz ?? -1, m = b < 0 ? I3 : spinOf(b, a), c = b < 0 ? [0, 0, 0] : scene.zones[b];
      for (let i = 0; i < 9; i++) spinRot[z * 9 + i] = m[(i % 3) * 3 + ((i / 3) | 0)];
      spinPiv.set(c.slice(0, 3), z * 3);
      spinNow.push([m, c]);
    }
    renderer.setSpin(spinRot, spinPiv);
  }
  /** Dónde queda un punto del modelo con el giro de su casilla (y, si se pide, con el giro completo). */
  const place = (p, z = 0, full) => { const [m, c] = full ? [spinOf(z, 1), scene.zones[z]] : spinNow[z] ?? [I3, p], q = p.map((v, k) => v - c[k]); return [0, 1, 2].map((r) => c[r] + m[r * 3] * q[0] + m[r * 3 + 1] * q[1] + m[r * 3 + 2] * q[2]); };
  spin(0);
  // lo más bajo de cada bahía a lo largo de su normal, medido una vez: ahí se apoya su pedestal (sin lo que cuelga muy
  // por debajo, como la repisa del aeropuerto)
  const lows = [];
  const lowOf = (z) => (lows[z] ??= (() => {
    const m = sectorM[z], c = scene.zones[z], u = (e, i) => Math.abs(e[i] * m[6] + e[i + 1] * m[7] + e[i + 2] * m[8]);
    let low = 0;
    for (let i = 0; i < V.n * STRIDE; i += STRIDE) if (V.a[i + 17] === z) { const e = V.a.subarray(i + 3, i + 12); low = Math.min(low, (V.a[i] - c[0]) * m[6] + (V.a[i + 1] - c[1]) * m[7] + (V.a[i + 2] - c[2]) * m[8] - 0.5 * (u(e, 0) + u(e, 3) + u(e, 6))); }
    return Math.max(low, -5.2) - 0.2;
  })());
  const zoneIndex = (id) => scene.sectors.findIndex((x) => x.id === id);
  const assetOf = (id) => scene.assets.find((a) => a.id === id);
  function groupOf(group) {
    if (group.startsWith("elemento:")) {
      const el = codex.elementList().find((e) => e[0] === group.slice(9)), f = el ? FLOW_ORDER.indexOf(el[2]) : -1;
      if (f < 0) return null;
      const ids = new Set((DATA.flows.find((x) => x.id === CIRCULATION_LAYER[el[2]])?.nodes ?? []).map((n) => n.id));
      const routes = scene.routes.filter(r => r.kind === el[2]), bay = routes[0]?.bay;
      const pts = routes.flatMap(r => r.points), c = pts.length ? [0, 1, 2].map((k) => pts.reduce((a, p) => a + p[k], 0) / pts.length) : [0, 0, 1];
      // Una circulación aislada se ve entera, también entre bahías y sin recorte (cut 10)
      return { group, label: el[1], key: el[3], ids, zones: [], flows: Array.from({ length: 9 }, (_, z) => f * 9 + z), cut: 10, rz: bay, elevation: bay == null ? undefined : .78, center: bay == null ? c : place(c, bay, true), radius: Math.max(5, ...pts.map((p) => Math.hypot(...p.map((v, k) => v - c[k])))) * 0.7 };
    }
    // El despiece mayor: la máquina entera, con cada mini-ensamblaje en su pedestal
    if (group === "todo") { const ring = ringOf(); openRing(ring); return { ring, group, label: "máquina", key: "todo", major: 1, ids: new Set(scene.anchors.map((a) => a.id)), zones: [0, 1, 2, 3, 4, 5, 6, 7, 8], flows: Array.from({ length: 9 * FLOW_ORDER.length }, (_, k) => k), center: [0, 0, -6], radius: 36, elevation: ring > 30 ? 0.5 : tall() ? 0.85 : 0.62, cut: 10 }; }
    if (group === "codigo") {
      // El núcleo aislado es la placa entera: todas las piezas que no viven en una bahía
      const ids = new Set(scene.anchors.filter((a) => a.g < 0).map((a) => a.id));
      // La placa es la base de la máquina; su marco viene con la escena
      return { group, label: "núcleo", key: "codigo", ids, zones: [8], flows: FLOW_ORDER.map((_, f) => f * 9 + 8), center: [0, 0, 1], radius: 6.5, up: [0, 0, 1], ...scene.core };
    }
    const z = zoneIndex(group), key = ZONE_KEYS[z];
    if (z < 0) return null;
    // El mini-ensamblaje de una versión lleva sus piezas y las que viven en su bahía, sin vecinas de otras versiones
    const partitions = group === 'b07' ? [z, zoneIndex('b06')] : [z];
    const ids = new Set([...DATA.nodes.filter((n) => codex.rulesOf(n.id)[0]?.[0].includes(key)).map((n) => n.id), ...scene.anchors.filter((a) => partitions.includes(a.g)).map((a) => a.id)]);
    if (group === 'b07') ids.delete('b06');
    const zs = scene.zones?.[z] ?? [...scene.sectors[z].position, 7], up = transform([0, 0, 1], matrix(...scene.sectors[z].rotation));
    // El despiece separa en capas a lo largo de la normal de la bahía; el pedestal lleva su color y solo las
    // circulaciones de esa versión o de las anteriores: en Aná, el agua; sin metro ni arriería
    const flows = FLOW_ORDER.flatMap((kind, index) => {
      const owner = codex.elementList().find((el) => el[2] === kind)?.[3];
      // La carretera guarda la llave histórica de B06; su parada está en B07.
      const zone = ZONE_KEYS.indexOf(owner === "medallo-city" ? "medellinnovation" : owner);
      // Y solo las que nacen en ella o las que las fuentes unen a una de sus piezas; las que pasan de largo llenaban la
      // bahía de tramos cortados
      const touches = () => DATA.flows.find((f) => f.id === CIRCULATION_LAYER[kind])?.nodes.some((n) => ids.has(n.id));
      return zone >= 0 && (zone === z || (zone < z && touches())) ? [index * 9 + z] : [];
    });
    return { group, label: key, key, ids, zones: [z], flows, center: zs.slice(0, 3), radius: zs[3], clip: zs[3] * 0.78, up, lift: 0, rz: z, elevation: 0.5, color: scene.sectors[z].color, cut: z + 1 };
  }
  function dockAndExplode(g) {
    const dock = new Map(), exp = new Map(), home = new Map(), C = g.center, outside = [];
    // (en el despiece mayor las piezas no se mueven de su bahía: se mueven las zonas)
    if (g.major) { for (const id of g.ids) { dock.set(id, [0, 0, 0]); exp.set(id, [0, 0, 0]); } return { dock, exp, home }; }
    // De una pieza acoplada se recuerda dónde vive (-1, el núcleo); lo que tenga en otra bahía no viaja con ella al
    // anillo (el helipuerto de El Poblado, sobre Metrallo, quedaba suelto fuera del pedestal)
    for (const id of g.ids) { const a = scene.anchors.find((x) => x.id === id); if (a && !(g.zones.length && a.g === g.zones[0]) && g.group !== "codigo") { outside.push(id); home.set(id, a.g); } else dock.set(id, [0, 0, 0]); }
    // las piezas que viven fuera de la bahía se acoplan en un anillo alrededor de ella
    outside.forEach((id, k) => {
      const as = assetOf(id), a = (k / Math.max(1, outside.length)) * Math.PI * 2, r = g.radius * 0.8 + 2.6, M = sectorM[g.rz], h = ((k % 3) - 1) * 1.3;
      // El anillo va en el plano de la bahía y por encima de su suelo: ninguna pieza acoplada cruza el pedestal
      const q = M ? C.map((v, i) => v + (M[i] * Math.cos(a) + M[3 + i] * Math.sin(a)) * r + M[6 + i] * (h + 2.2)) : [C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r, C[2] + h];
      dock.set(id, q.map((v, i) => v - as.center[i]));
    });
    [...g.ids].forEach((id, k) => {
      const as = assetOf(id), d = dock.get(id) ?? [0, 0, 0], p = as.center.map((v, i) => v + d[i]), v = p.map((x, i) => x - C[i]), len = Math.hypot(...v) || 1;
      // Como una lámina. Las piezas suben a su capa (en el núcleo, cada nivel de la base a la suya) y se abren poco
      const U = g.up, r = Math.hypot(p[0], p[1]), h = g.cut ? 5.2 + g.lift : r > 13.8 ? 0.8 : r > 10.7 ? 2.6 : 4.6 + Math.max(0, p[2] + 13) * 0.8;
      exp.set(id, v.map((x, i) => (x / len) * (U ? 1.5 + (k % 3) * 0.7 : 3.2 + (k % 3) * 1.1) + (U ? U[i] * h : i === 2 ? (k % 4) * 0.9 : 0)));
    });
    return { dock, exp, home };
  }

  const ringOf = () => { const [w, h] = lens(); return Math.max(27, Math.min(36, 25.5 * w / h)); };
  let majorShift = [];
  const openRing = (ring) => {
    const z = scene.zones ?? [], order = z.map((_, i) => i).sort((a, b) => Math.atan2(z[a][1], z[a][0]) - Math.atan2(z[b][1], z[b][0])), out = z.map(() => [0, 0, 0]);
    order.forEach((i, k) => { const a = -Math.PI + ((k + 0.5) * 2 * Math.PI) / order.length; out[i] = [Math.cos(a) * ring - z[i][0], Math.sin(a) * ring - z[i][1], 1 - z[i][2]]; });
    majorShift = [...out, [0, 0, -14]];
  };
  // El pedestal es un plinto discreto bajo el suelo de lo aislado: oscuro, menor que la bahía y con un labio del
  // color de su mundo. La bahía gira hasta quedar derecha sobre él; al despiezar, baja con el chasis
  const DROP = 3.8;
  function plinth(out, c, top, r, color) {
    const part = (z, d, h, col, t) => out.push({ p: [c[0], c[1], z], s: [d, d, h], c: col, t, id: 255, g: -1, mesh: 1, m: matrix() });
    part(top - 0.3, r * 2, 0.6, 0x10211b, 0);
    part(top - 0.66, r * 2 + 0.5, 0.12, color, 8);
  }
  function pedestal(g) {
    const C = g.center, R = g.radius, bay = g.rz != null && g.zones.length > 0, r = bay ? R * 0.62 : g.floor != null ? R + 0.6 : R * 0.6, top = bay ? C[2] + lowOf(g.rz) : (g.floor ?? C[2] - R * 0.85) + 0.2, out = [];
    const part = (p, s, c, t, mesh = 1) => out.push({ p, s, c, t, id: 255, g: -1, mesh, m: matrix() });
    g.drop = bay ? DROP : 0;
    if (g.major) {
      // un plinto por zona, con el color de su mundo, y su puerta: un clic entra a ese mini-ensamblaje
      g.doors = [];
      majorShift.forEach((S, z) => {
        const zs = z < 8 ? scene.zones[z] : [...scene.core.center, scene.core.radius], c = zs.slice(0, 3).map((v, k) => v + S[k]);
        plinth(out, c, z < 8 ? c[2] + lowOf(z) : scene.core.floor + S[2] + 0.2, z < 8 ? zs[3] * 0.62 : zs[3] * 0.5, z < 8 ? scene.sectors[z].color : 0xd9b66c);
        g.doors.push([z < 8 ? scene.sectors[z].id : "codigo", c]);
      });
      // los cables estirados, con una válvula en cada punta: donde una circulación pasa de una zona a otra. Cada punta
      // está donde queda su zona, ya girada y en su plinto
      const at = (P, z) => (z < 8 ? place(P, z, 1) : P).map((v, k) => v + (majorShift[z]?.[k] ?? 0));
      for (const r of scene.routes) for (let j = 1; j < (r.zones?.length ?? 0); j++) {
        const a = r.zones[j - 1], b = r.zones[j];
        if (a === b) continue;
        const A = at(r.points[j], a), d = at(r.points[j], b).map((v, k) => v - A[k]), L = Math.hypot(...d);
        if (L < 0.5) continue;
        part(A, [0.34, 0.34, 0.34], 0xd9b66c, 5, 3); part(A.map((v, k) => v + d[k]), [0.34, 0.34, 0.34], 0xd9b66c, 5, 3);
        out.push({ p: A.map((v, k) => v + d[k] / 2), s: [0.05, 0.05, L], c: r.color, t: 9, id: 255, g: -1, mesh: 0, m: frameOf(d, [0, 0, 1]) });
      }
      g.ports = new Map();
      return out;
    }
    // El labio del plinto lleva el color de su mundo
    plinth(out, C, top, r, g.color ?? 0xd9b66c);
    // La placa del mundo, al frente
    part([C[0], C[1] - r - 0.9, top - 0.4], [2.6, 0.5, 0.4], g.color ?? 0xd9b66c, 5, 0);
    // un puerto por mundo vecino, del color de su mundo
    const ports = new Map();
    g.doors = [];
    for (const r of scene.relations) {
      const inA = g.ids.has(r.sourceId), inB = g.ids.has(r.targetId);
      if (inA === inB) continue;
      const other = DATA.nodes.find((n) => n.id === (inA ? r.targetId : r.sourceId)), w = versionId(worldOf(other)) ?? "codigo";
      if (w !== g.group) ports.set(w, (ports.get(w) ?? 0) + 1);
    }
    [...ports.keys()].forEach((w, k, all) => {
      const a = (k / all.length) * Math.PI * 2, sec = scene.sectors.find((x) => x.id === w);
      const q = [C[0] + Math.cos(a) * (r + 1.4), C[1] + Math.sin(a) * (r + 1.4), top - 0.15];
      part(q, [0.55, 0.55, 0.6], sec?.color ?? 0xd9b66c, 9);
      // (cada puerto, con la placa del mundo vecino)
      part([q[0], q[1], top - 0.4], [1, 1, 0.1], sec?.color ?? 0xd9b66c, 5, 0);
      g.doors.push([w, q]);
    });
    g.ports = ports;
    // Una válvula en cada corte: donde un conducto de sus circulaciones sale de la esfera de la zona
    if (g.cut > 0 && g.cut < 9) {
      const [cx, cy, cz] = scene.zones[g.cut - 1], R = g.clip;
      for (const r of scene.routes) {
        if (!g.flows.includes(FLOW_ORDER.indexOf(r.kind) * 9 + g.cut - 1)) continue;
        for (let j = 1; j < r.points.length; j++) {
          const a = r.points[j - 1], d = r.points[j].map((v, k) => v - a[k]), f = [a[0] - cx, a[1] - cy, a[2] - cz], A = d[0] * d[0] + d[1] * d[1] + d[2] * d[2], B = 2 * (f[0] * d[0] + f[1] * d[1] + f[2] * d[2]), D = B * B - 4 * A * (f[0] * f[0] + f[1] * f[1] + f[2] * f[2] - R * R);
          if (D > 0 && A) for (const s of [-1, 1]) { const t = (-B + s * Math.sqrt(D)) / (2 * A); if (t > 0 && t < 1) out.push({ p: a.map((v, k) => v + d[k] * t), s: [0.2, 0.2, 0.2], c: 0xd9b66c, t: 5, id: conduitId(FLOW_ORDER.indexOf(r.kind)), g: g.cut - 1, mesh: 3, m: matrix() }); }
        }
      }
    }
    return out;
  }
  function membership(g) {
    for (let k = 0; k < 256; k++) stateBytes[k * 4 + 3] = 0;
    for (let k = 512; k < 1024; k++) stateBytes[k * 4 + 3] = 0;
    if (!g) { renderer.setState(stateBytes); return; }
    for (const id of g.ids) { const i = DATA.nodes.findIndex((n) => n.id === id); if (i >= 0) stateBytes[(i + 1) * 4 + 3] = 255; }
    for (const z of g.zones) stateBytes[(512 + z) * 4 + 3] = 255;
    for (const k of g.flows) stateBytes[(768 + k) * 4 + 3] = 255;
    renderer.setState(stateBytes);
  }
  function frame(g, exploded = false) {
    const c = g.center, view = { yaw: camera.yaw, elevation: g.elevation ?? camera.elevation };
    if (g.major) {
      // el mismo cuadro desde cualquier rumbo: dos cilindros, el anillo con sus conjuntos y la base
      const points = [], disc = (r, z) => { for (let k = 0; k < 24; k++) points.push([Math.cos(k * Math.PI / 12) * r, Math.sin(k * Math.PI / 12) * r, z]); };
      disc(g.ring + 6.5, -5); disc(g.ring + 6.5, 8); disc(scene.core.radius - 1, scene.core.floor + majorShift[8][2]);
      return enclose(points, view, [6, 56, 6, 34]);
    }
    if (!g.clip && g.group !== "codigo") {
      const reach = Math.max(g.radius + 2, ...[...g.ids].map((id) => { const a = assetOf(id), d = g.dock.get(id), e = g.exp.get(id); return Math.hypot(...a.center.map((v, k) => v + d[k] + (exploded ? e[k] : 0) - c[k])); }));
      return { ...view, zoom: Math.min(4, Math.max(0.6, (21 * 0.82) / (reach * 1.02))), target: [...c] };
    }
    // Una bahía y el núcleo se encuadran por lo que ocupan, no por su esfera: el cilindro que contiene sus piezas, ya
    // derechas, y su pedestal. Es el mismo desde cualquier rumbo, y girar no lo saca del cuadro
    const base = g.clip ? g.radius * 0.62 : g.radius + 0.6, top = g.clip ? c[2] + lowOf(g.rz) : g.floor ?? c[2];
    const cos = Math.cos(view.elevation), sin = Math.sin(view.elevation);
    let low = Infinity, high = -Infinity, wide = 0;
    const holds = (r, z) => { wide = Math.max(wide, r); low = Math.min(low, z * cos - r * sin); high = Math.max(high, z * cos + r * sin); };
    holds(base + (g.clip ? 1.8 : 0), top - 0.8 - (exploded ? g.drop ?? 0 : 0));
    for (const id of g.ids) {
      const a = assetOf(id), d = g.dock.get(id), e = g.exp.get(id);
      for (let i = 0; i < 8; i++) {
        const p = [0, 1, 2].map((k) => ((i >> k) & 1 ? a.max[k] : a.min[k]) + d[k] + (exploded ? e[k] : 0)), q = g.clip ? place(p, g.rz, true) : p;
        holds(Math.hypot(q[0] - c[0], q[1] - c[1]), q[2]);
      }
    }
    // el rótulo ocupa la franja de arriba; con el despiece, las etiquetas se llevan los costados
    const w = viewW(), h = viewH(), sides = exploded ? 0.6 : 0.94, bar = Math.min(0.2, 52 / h);
    const zoom = Math.min(4, Math.max(0.6, 21 / Math.max((wide * h) / (w * sides), (high - low) / 2 / (0.97 - bar))));
    return { ...view, zoom, target: [c[0], c[1], ((low + high) / 2 + (21 / zoom) * bar) / cos] };
  }
  function isolate(group, keepReader = false) {
    if (!group) return release();
    group = versionId(group);
    const g = groupOf(group);
    if (!g) return;
    if (iso && iso.group !== group) { iso.t = 0; }
    Object.assign(g, dockAndExplode(g));
    iso = { ...g, t: iso?.group === group ? iso.t : 0, goal: 1, et: 0, eg: 0, before: iso?.before ?? { yaw: camera.yaw, elevation: camera.elevation, zoom: camera.zoom, target: [...camera.target] } };
    focusOff();
    membership(iso);
    renderer.setOverlay((overlayItems = pedestal(iso)));
    travel = reduceMotion.matches ? null : { from: { yaw: camera.yaw, elevation: camera.elevation, zoom: camera.zoom, target: [...camera.target] }, to: frame(iso), start: performance.now() };
    if (!travel) Object.assign(camera, frame(iso));
    if (reduceMotion.matches) iso.t = 1;
    lastMix = "";
    const u = new URL(location.href);
    const asked = u.searchParams.get("aislar");
    // La misma versión con su nombre anterior se corrige en la dirección, sin sumar un paso
    if (asked !== group) { u.searchParams.set("aislar", group); history[versionId(asked) === group ? "replaceState" : "pushState"]({ navigator: true }, "", u); }
    paintIsolation(keepReader);
    if (WORLDS.includes(group)) versionAudio(group);
  }
  function release(immediate = false) {
    if (!iso) return;
    iso.goal = 0; iso.eg = 0; lastSpot = null;
    if (camera.focus) focusOff();
    const snap = immediate || reduceMotion.matches || modes?.mode !== "machine";
    travel = snap ? null : { from: { yaw: camera.yaw, elevation: camera.elevation, zoom: camera.zoom, target: [...camera.target] }, to: iso.before, start: performance.now() };
    if (!travel) Object.assign(camera, iso.before);
    if (snap) { iso.t = 0; finishRelease(); }
    const u = new URL(location.href);
    if (u.searchParams.has("aislar")) { u.searchParams.delete("aislar"); history.pushState({ navigator: true }, "", u); }
    paintIsolation();
  }
  function finishRelease() {
    iso = null;
    camera.iso = 0;
    membership(null);
    shift.fill(0);
    renderer.setShift(shift);
    renderer.setZones(scene.zones);
    spin(0);
    camera.selected = pickIds.get(picked) ?? 0;
    upload(false);
    paintIsolation();
    // lo que se abrió durante el aislamiento llega a su sitio con un pulso
    for (let k = 1; k < 256; k++) if (stateBytes[k * 4] === 255) stateBytes[k * 4 + 1] = Math.max(stateBytes[k * 4 + 1], 120);
    renderer.setState(stateBytes);
  }
  function explode(on = !(iso?.eg)) {
    // Con la máquina entera, la primera pulsación la separa en sus mini-ensamblajes; la segunda los abre por capas;
    // la tercera vuelve al ensamblaje
    if (!iso) return isolate("todo");
    if (iso.goal !== 1) return;
    if (iso.major && !on) return release();
    iso.eg = on ? 1 : 0;
    iso.set = 0;
    const to = { ...frame(iso, on), yaw: camera.yaw, elevation: camera.elevation };
    if (reduceMotion.matches) { iso.et = iso.eg; Object.assign(camera, to); }
    else travel = { from: { yaw: camera.yaw, elevation: camera.elevation, zoom: camera.zoom, target: [...camera.target] }, to, start: performance.now() };
    paintIsolation();
    dirty = true;
  }
  function stepIsolation(dt) {
    if (!iso) return;
    const before = [iso.t, iso.et];
    iso.t = iso.goal === 1 ? Math.min(1, iso.t + dt / 1.2) : Math.max(0, iso.t - dt / 0.9);
    iso.et = iso.eg === 1 ? Math.min(1, iso.et + dt / 0.8) : Math.max(0, iso.et - dt / 0.6);
    // (con movimiento reducido el aislamiento llega ya completo: se aplica una vez, aunque nada avance)
    if (before[0] === iso.t && before[1] === iso.et && iso.t !== 0 && iso.set) { if (iso.et > 0.5) labels(); return; }
    iso.set = 1;
    camera.iso = ease(iso.t);
    const a = ease(iso.t), b = ease(iso.et);
    shift.fill(0);
    for (const id of iso.ids) {
      const i = DATA.nodes.findIndex((n) => n.id === id) + 1, d = iso.dock.get(id), e = iso.exp.get(id);
      if (i > 0) { for (let k = 0; k < 3; k++) shift[i * 4 + k] = d[k] * a + e[k] * b; shift[i * 4 + 3] = iso.home?.has(id) ? iso.home.get(id) + 2 : 0; }
    }

    if (iso.lift != null) for (const i of [0, ...Array.from({ length: 30 }, (_, k) => 224 + k)]) for (let k = 0; k < 3; k++) shift[i * 4 + k] = iso.up[k] * ((i > 252 ? -3.4 : i > 223 && i < 252 ? 2.6 : 0) + iso.lift) * b;
    shift[1008] = iso.cut ?? 0;
    // La esfera que recorta los conductos se encoge hasta la bahía: nada cuelga cortado fuera de su pedestal
    renderer.setZones(iso.clip ? scene.zones.map((q, z) => (z === iso.rz ? [q[0], q[1], q[2], q[3] + (iso.clip - q[3]) * a] : q)) : scene.zones);
    // El plinto baja con el chasis al despiezar, y la bahía gira con el avance del aislamiento
    shift[1022] = -(iso.drop ?? 0) * b;
    spin(a);
    // En el despiece mayor cada zona va a su pedestal (texeles 200 a 208) y, con la segunda pulsación, se abre por
    // capas a lo largo de su normal (210 a 218); el segundo número del texel 252 pide mostrar la espina
    if (iso.major) {
      majorShift.forEach((S, z) => { const up = z < 8 ? transform([0, 0, 1], matrix(...scene.sectors[z].rotation)) : [0, 0, 1]; for (let k = 0; k < 3; k++) { shift[(200 + z) * 4 + k] = S[k] * a; shift[(210 + z) * 4 + k] = up[k] * 1.5 * b; } });
      shift[1009] = 1;
    }
    renderer.setShift(shift);
    labels();
    dirty = true;
    if (iso.goal === 0 && iso.t === 0) finishRelease();
  }
  // Los nombres sobre la máquina: las versiones en la vista de conjunto y en el despiece mayor; las piezas que toca
  // la circulación en foco; la pieza elegida con las que se conectan
  const nameBox = $(".sp-names"), names = makeNames(nameBox, {
    go: (id) => (iso?.major || id === "codigo" ? isolate(id) : select(id, true)),
    hover: (id) => { camera.hovered = pickIds.get(id) ?? 0; dirty = true; },
  });
  const hex = (color) => "#" + (color ?? 0xd9b66c).toString(16).padStart(6, "0");
  const zoneOf = (id) => scene.anchors.find((a) => a.id === id)?.g ?? -1;
  let nameSig = "";
  function named() {
    if (modes?.mode !== "machine" || !overview) return null;
    const version = (id, p, y = 0) => {
      const z = zoneIndex(id), [px, py] = project(p);
      return { id, pad: z < 0 ? "" : padOf(id === "b06" ? "b07" : id), text: z < 0 ? said.core : codex.title(id), open: z < 0 ? 2 : codex.nodeState(id), color: hex(scene.sectors[z]?.color), x: px, y: py + y, current: !iso && id === picked };
    };
    const [w] = lens(), h = viewH(), top = viewTop(), scale = (camera.zoom * h) / 42;
    if (iso) {
      if (!iso.major || !iso.goal || iso.t < 0.6) return null;
      return { kind: "under", items: iso.doors.map(([id, q]) => { const z = zoneIndex(id), low = z < 0 ? scene.core.floor + majorShift[8][2] : q[2] + lowOf(z), r = z < 0 ? scene.core.radius : scene.zones[z][3] * 0.62; return version(id, [q[0], q[1], low + shift[1022]], r * Math.sin(camera.elevation) * scale + 6); }) };
    }
    if (camera.focus) {
      if (w < 440) return null;
      const ids = focusFlow ? (DATA.flows.find((f) => f.id === CIRCULATION_LAYER[focusFlow])?.nodes ?? []).map((n) => n.id)
        : WORLDS.includes(picked) ? scene.anchors.filter((a) => a.g === zoneOf(picked) && a.id !== picked).map((a) => a.id) : [picked, ...new Set(scene.relations.filter((r) => r.sourceId === picked || r.targetId === picked).map((r) => (r.sourceId === picked ? r.targetId : r.sourceId)))];
      const items = ids.filter((id) => assetOf(id)).map((id) => { const [x, y] = project(assetOf(id).center); return { id, text: codex.title(id), open: codex.nodeState(id), color: hex(scene.sectors[zoneOf(id)]?.color), x, y, current: !focusFlow && id === picked }; })
        .filter(({ x, y }) => x > 0 && x < w && y > top && y < top + h);
      return { kind: focusFlow ? "flow" : "piece", items: items.slice(0, 2 * Math.floor((h - 60) / 26)), from: 10 };
    }
    if (camera.zoom >= overview.zoom * 1.5) return null;
    const [r] = axes(), xs = hull.map((p) => dot(p, r) - dot(camera.target, r));
    return { kind: tall() ? "top" : "versions", inner: [w / 2 + Math.min(...xs) * scale, w / 2 + Math.max(...xs) * scale],
      items: [...scene.sectors.map((s, z) => version(s.id, scene.zones[z].slice(0, 3))), version("codigo", scene.core.center)] };
  }
  function tagMachine() {
    const w = viewW(), h = viewH(), top = viewTop();
    const sig = [modes?.mode, camera.yaw, camera.elevation, camera.zoom, camera.target, camera.focus, focusFlow, picked, iso?.group, iso?.goal, iso && [iso.t, iso.et, iso.doors?.length], w, h, top].join();
    if (sig === nameSig) return;
    nameSig = sig;
    names(named(), w, h, top);
  }
  // las etiquetas del despiece: cifra o nombre, porcentaje no; con su pista (♪ NN) mientras no esté decodificada
  const labelBox = $(".sp-labels"), leaders = $(".sp-leaders"), more = $("#sp-more");
  let labelSig = "";
  more.onclick = () => {
    if ($("#mc-tab-lector").offsetWidth) $("#mc-tab-lector").click();
    parts();
    $("#sp-parts").focus();
  };
  function project(p) {
    const [r, u] = axes();
    const q = p.map((v, k) => v - camera.target[k]), s = camera.zoom / 21, w = viewW(), h = viewH();
    const x = (q[0] * r[0] + q[1] * r[1] + q[2] * r[2]) * s * (h / w), y = (q[0] * u[0] + q[1] * u[1] + q[2] * u[2]) * s;
    return [(x * 0.5 + 0.5) * w, (1 - (y * 0.5 + 0.5)) * h + viewTop()];
  }
  function labels() {
    const show = iso && !iso.major && iso.et > 0.5 && modes?.mode === "machine";
    if (!show) {
      if (labelSig !== "off") {
        labelSig = "off";
        labelBox.hidden = true;
        more.hidden = true;
        leaders.style.display = "none";
      }
      return;
    }
    const w = viewW(), vh = viewH(), cTop = viewTop();
    const sig = [modes?.mode, camera.yaw, camera.elevation, camera.zoom, camera.target, picked, iso.group, iso.t, iso.et, iso.ids.size, w, vh, cTop].join();
    if (sig === labelSig) return;
    labelSig = sig;
    labelBox.hidden = false;
    leaders.style.display = "";
    // Dos líneas de texto y un margen entre botones. La lista conserva todas las piezas. En escritorio el Visor ocupa
    // 40 % de ancho con controles abajo, sin barra lateral derecha que reste altura.
    const m = w < 440, cw = m ? 124 : Math.round(Math.min(260, Math.max(145, w * .27))),
      padTop = m ? 24 : 14, h = vh - (m ? 44 : 28), top = cTop + padTop,
      nl = Math.max(0, Math.floor(h / 29)), nr = m ? 0 : Math.max(0, Math.floor(h / 29));
    const ids = [...iso.ids].slice(0, Math.min(60, nl + nr)), n = ids.length,
      left = n ? Math.max(n - nr, Math.min(nl, Math.round((n * nl) / (nl + nr)))) : 0;
    if (n && iso.ids.has(picked) && !ids.includes(picked)) ids[n - 1] = picked;
    more.hidden = iso.ids.size === n;
    const extra = "+" + (iso.ids.size - n) + " · Ver piezas";
    if (more.textContent !== extra) more.textContent = extra;
    if (labelBox.childElementCount !== n || ids.some((id, i) => labelBox.children[i]?.dataset.id !== id)) {
      labelBox.replaceChildren(...ids.map((id) => { const b = document.createElement("button"); b.type = "button"; b.className = "sp-label"; b.dataset.id = id; b.onclick = () => spot(id, 1); return b; }));
      leaders.replaceChildren(...ids.map(() => document.createElementNS("http://www.w3.org/2000/svg", "line")));
      // La guía de una etiqueta se enciende con el puntero
      [...labelBox.children].forEach((b, k) => { b.onpointerenter = b.onpointerleave = b.onfocus = b.onblur = () => leaders.children[k].classList.toggle("on", b.matches(":hover,:focus-visible")); });
    }
    const a = ease(iso.t), b = ease(iso.et);
    // las de más a la izquierda van a la columna izquierda; en cada columna, de arriba abajo
    const pts = ids.map((id, k) => { const as = assetOf(id), d = iso.dock.get(id), e = iso.exp.get(id); return [k, ...project(place(as.center.map((v, i) => v + d[i] * a + e[i] * b)))]; }).sort((p, q) => p[1] - q[1]);
    for (const side of [0, 1]) {
      const col = pts.slice(side ? left : 0, side ? n : left).sort((p, q) => p[2] - q[2]), ch = h, step = Math.min(34, ch / Math.max(1, col.length));
      // Si sobran renglones, la columna se centra a la altura de sus piezas: las guías salen cortas
      const y0 = top + Math.max(0, Math.min(ch - col.length * step, col.reduce((s, p) => s + p[2], 0) / Math.max(1, col.length) - cTop - padTop - (col.length * step) / 2));
      col.forEach(([k, x, y], j) => {
        const el = labelBox.children[k], id = ids[k], ly = Math.round(y0 + j * step), line = leaders.children[k];
        // El rótulo se escribe solo si cambia. Reescribirlo en cada cuadro cambiaba el nodo de texto bajo el puntero, y
        // en WebKit un clic que empieza en un nodo que ya no está no llega al botón
        const name = codex.title(id); if (el.textContent !== name) el.textContent = el.title = name;
        el.dataset.decoded = String(codex.nodeState(id));
        el.dataset.side = side;
        el.dataset.wrap = 1;
        if (id === picked) el.setAttribute("aria-current", "true"); else el.removeAttribute("aria-current");
        el.style.width = cw + "px";
        el.style.transform = `translate(${side ? w - cw - 8 : 8}px,${ly}px)`;
        line.setAttribute("x1", x.toFixed(0)); line.setAttribute("y1", y.toFixed(0)); line.setAttribute("x2", side ? w - cw - 10 : cw + 10); line.setAttribute("y2", ly + 14);
      });
    }
  }
  function paintIsolation(keepReader = false) {
    const root = $(".mc-n4"), on = !!iso && iso.goal === 1;
    root.toggleAttribute("data-isolated", on);
    if (on) root.dataset.isolated = iso.group;
    $("#isolate").setAttribute("aria-pressed", String(on));
    $("#isolate").setAttribute("aria-label", on ? "Volver al ensamblaje" : "Aislar");
    $("#isolate").lastElementChild.textContent = on ? "Volver" : "Aislar";
    $("#isolate").dataset.tip = on ? "Volver al ensamblaje · Escape" : "Aislar · I";
    $("#explode").setAttribute("aria-pressed", String(!!(on && iso.eg)));
    modes?.setGroup?.(on && !iso.major ? iso.ids : null);
    document.dispatchEvent(new CustomEvent("mcs-isolated", { detail: on ? { group: iso.group, key: iso.key, ids: [...iso.ids], ports: [...(iso.ports ?? [])] } : null }));
    $("#sp-parts").hidden = !on || !!iso.major;
    if (keepReader) return;
    if (on && !iso.major) { if (picked !== iso.group && DATA.nodes.some((n) => n.id === iso.group)) select(iso.group, false, true);
      // El nombre lo dice el rótulo; el contorno queda para la pieza que se elige dentro
      if (picked === iso.group && !held) camera.selected = 0;
      parts();
    }
    else {
      const r = getReading();
      if (r.kind === "node" && !$(".sp-reading").dataset.file) {
        const nodeObj = DATA.nodes.find((n) => n.id === r.id);
        if (nodeObj) describe(nodeObj);
      }
    }
  }
  // la lectura del grupo aislado: sus partes, cada una con su estado y la pista que la abre
  let readingProgress;
  const trackEl = (key) => {
    if (!key) return null;
    const k = key === "medallo-city" ? "medellinnovation" : key;
    return document.querySelector(`.xp-worlds [data-key="${CSS.escape(k)}"], .xp-worlds [data-listening-key="${CSS.escape(k)}"]`);
  };
  // El nombre de la señal, el mismo que se lee en la lista
  const trackOf = (key) => { const el = trackEl(key); return el ? songName(el) : null; };
  function parts() {
    if (!iso) return;
    const box = lector(), g = iso;
    delete box.dataset.file;
    box.dataset.decoded = "2";
    box.dataset.parts = "";
    const done = [...g.ids].filter((id) => codex.nodeState(id) === 2).length;
    const vKey = g.key === "medallo-city" ? "medellinnovation" : g.key;
    const share = g.group.startsWith("elemento:")
      ? codex.elementProgress(g.group.slice(9)).share
      : g.group === "codigo"
        ? done / Math.max(1, g.ids.size)
        : readingProgress
          ? readingProgress.rules.fragments.filter((f) => f.version === vKey && readingProgress.state.granted.includes(f.id)).reduce((s, f) => s + f.weight, 0) / 100
          : (() => { const v = codex.versionProgress(g.key); return v.total ? v.done / v.total : 0; })();
    $("#name").textContent = g.group === "codigo" ? "Núcleo del código" : g.group.startsWith("elemento:") ? g.label : codex.title(g.group);
    showObject(...(g.group === "codigo" ? ["placa"] : g.group.startsWith("elemento:") ? ["circulacion"] : ["node", g.group]));
    const what = g.group === "elemento:" || g.group.startsWith("elemento:") ? "la circulación" : g.group === "codigo" ? "el núcleo" : "la versión";
    summary.textContent = `${what} · ${Math.round(share * 100)} % · ${done}/${g.ids.size} piezas decodificadas`;
    const list = document.createElement("ul");
    list.className = "sp-parts";
    for (const id of [...g.ids].sort((a, b) => codex.nodeState(b) - codex.nodeState(a))) {
      const li = document.createElement("li"), b = document.createElement("button"), st = codex.nodeState(id), key = codex.rulesOf(id)[0]?.[0].find((k) => trackOf(k)) ?? null;
      b.type = "button";
      b.dataset.decoded = String(st);
      b.innerHTML = `<i></i><span></span><small></small>`;
      b.children[1].textContent = codex.title(id);
      b.children[2].textContent = "";
      b.onclick = () => spot(id, 1);
      li.append(b);
      // Lo que falta dice qué pista lo abre, y ♪ la hace sonar sin dejar la vista aislada
      if (st !== 2 && key) {
        const targetEl = trackEl(key), songTitle = trackOf(key);
        const play = document.createElement("button");
        play.type = "button";
        play.className = "sp-part-play";
        play.textContent = "♪ " + songTitle;
        play.setAttribute("aria-label", `Escuchar «${songTitle}», que abre esta pieza`);
        play.onclick = () => { if (targetEl) foreground.playHere(targetEl); };
        li.append(play);
      }
      list.append(li);
    }
    const support = document.createElement("div");
    support.className = "sp-parts-elements";
    const els = g.group.startsWith("elemento:") ? codex.elementList().filter((e) => e[0] === g.group.slice(9)) : codex.elementList().filter((e) => codex.fragmentList().some(([el, z]) => el === e[0] && z === g.key));
    for (const e of els) {
      const pc = Math.round((codex.elementState(e[0]) === 2 ? 1 : codex.elementProgress(e[0]).share) * 100), span = document.createElement("span");
      span.textContent = `${e[1]} · ${pc} %`;
      span.dataset.open = String(codex.elementState(e[0]));
      const song = trackOf(e[3]);
      span.title = song ? `Se abre entero con «${song}», o por tramos con la señal de cada versión que cruza.` : "Se abre por tramos, con la señal de cada versión que cruza.";
      support.append(span);
    }
    $("#sp-connections").replaceChildren(list);
    delete $("#sp-support").dataset.record;
    $("#sp-support").replaceChildren(support);
  }
  $("#sp-parts").onclick = parts;
  codex.on(() => { if (iso && $(".sp-reading").hasAttribute("data-parts")) parts(); });
  document.addEventListener("mcs-version-progress", (e) => { readingProgress = e.detail; if (iso && $(".sp-reading").hasAttribute("data-parts")) parts(); });
  const currentGroup = () => (camera.focus && focusFlow ? "elemento:" + (codex.elementList().find((e) => e[2] === focusFlow)?.[0] ?? "") : worldOf(DATA.nodes.find((n) => n.id === picked)) ?? "codigo");
  // Están en su sitio desde el principio, para que la barra no se mueva bajo el dedo al llegar la máquina
  $("#isolate").disabled = $("#explode").disabled = false;
  // Etiqueta visible en ancho amplio
  $("#isolate")?.querySelector(".mc-cap")?.classList.add("sp-ctl-label");
  $("#explode")?.querySelector(".mc-cap")?.classList.add("sp-ctl-label");
  $("#isolate").onclick = () => (iso && iso.goal === 1 ? release() : isolate(currentGroup()));
  $("#explode").onclick = () => explode();
  document.addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.target.closest?.("input,textarea,select,dialog,[contenteditable]")) return;
    const k = e.key.toLowerCase();
    if (k === "i" && modes?.mode === "machine") { e.preventDefault(); $("#isolate").click(); }
    else if (k === "d" && modes?.mode === "machine") { e.preventDefault(); explode(); }
    else if (e.key === "Escape" && iso && iso.goal === 1 && !camera.focus) { e.preventDefault(); release(); }
  });
  const restoreGroup = q => {
    const g = versionId(q.get("aislar"));
    if (g && (!iso || iso.group !== g)) isolate(g, q.has("file"));
    else if (!g && iso) release();
  };
  codex.ready.then(() => { stateTargets(true); });
  codex.on(() => {
    stateTargets(false);
    nameSig = "";
    labelSig = "";
    dirty = true;
  });
  const onReduceMotion = (e) => {
    if (e.matches) {
      paused = true;
      travel = null;
      solarNow = solarFrom = solarGoal = solarTarget();
      renderer.setSolar?.(solarNow);
      $("#pause").setAttribute("aria-pressed", "true");
    }
    dirty = true;
  };
  reduceMotion.addEventListener("change", onReduceMotion);
  window.addEventListener("pagehide", (e) => {
    if (e.persisted) return;
    disposed = true;
    wake();
    resize.disconnect();
    divideObserver?.disconnect();
    intersection.disconnect();
    reduceMotion.removeEventListener("change", onReduceMotion);
    document.removeEventListener("visibilitychange", onVisibility);
    document.removeEventListener("mcs-acabado", onAcabado);
    renderer.dispose();
  });
  canvas.hidden = modes.mode !== "machine" || !renderer.gl;
  $("#description").textContent = scene.description;
  upload();
  fit();
  size();
  const currentPicked = getPicked();
  if (currentPicked) {
    onSelect(currentPicked, getLocateOnLoad(), !getLocateOnLoad());
    clearLocateOnLoad();
  }
  gpu();
  wake();
  // Una dirección con ?aislar= abre el grupo ya aislado
  codex.ready.then(() => restoreGroup(new URLSearchParams(location.search)));

  return {
    onSelect,
    onHome,
    onMode() { dirty = true; lastAngle = ""; labelSig = ""; if (modes?.mode !== "machine") { nameBox.hidden = true; nameSig = ""; } else size(); wake(); },
    restoreGroup,
    focusElement,
    focusOff,
    release,
    get quality() { return quality.tier[0]; },
    // El gobernador (nivel `q`, paso `fast`, `pin` y `auto`)
    governor: quality,
    select,
    get selected() { return picked; },
    get camera() { return camera; },
    get scene() { return scene; },
    get elapsed() { return elapsed; },
    get paused() { return paused; },
    get lastDraw() { return lastDraw; },
    get draws() { return draws; },
    get flow() { return flow; },
    get relations() { return showRelations; },
    modes,
    fleet,
    // Lo que mueve la tarjeta gráfica y el detalle por reglas, para medir y para las pruebas
    motion: { tables, get followers() { return movers().followers; }, get mounts() { return movers().mounts; } },
    get detail() { return detail ? view(detail) : []; },
    // Las tablas de números de la escena y del detalle
    get volumes() { return { scene: V, detail }; },
    get overlay() { return overlayItems; },
    get renderer() { return renderer; },
    get access() { return access; },
    get probe() { return probe; },
    stats: () => renderer.stats(),
    /* Estado de decodificación por id de pieza en el shader (0–255) y su meta. */
    decoding: () => ({ current: [...stateBytes.subarray(0, 1024)].filter((_, i) => i % 4 === 0), goal: [...stateGoal.subarray(0, 256)], fragments: [...stateGoal.subarray(256, 512)], focus: camera.focus ? [...stateBytes.subarray(0, 1024)].filter((_, i) => i % 4 === 2) : null }),
    fragmentTexel,
    focus: (kind, id) => (kind ? focusOn(kind, id) : focusOff()),
    /* El foco por zona (las ocho bahías, la base) y la casilla del tono, para las pruebas. */
    focusZones: () => Array.from({ length: 10 }, (_, z) => stateBytes[(512 + z) * 4 + 2]),
    isolate: (group) => isolate(group),
    explode: (on) => explode(on),
    get isolated() { return iso && iso.goal === 1 ? iso.group : null; },
    get isolation() { return iso ? { group: iso.group, clip: iso.clip, t: iso.t, et: iso.et, ids: [...iso.ids], zones: iso.zones, flows: iso.flows, doors: iso.doors, shift, up: iso.up, spin: spinNow.map(([m]) => m) } : null; },
    project,
  };
}
