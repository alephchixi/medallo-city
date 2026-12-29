// Los instrumentos de la decodificación. Una sola medida a la vista, las señales oídas; el Monitor marca las de
// cada versión y el detalle guarda los porcentajes.
import * as codex from "./codex.js";
import { opensLabel } from "./mode-dom.js";
import { signals, keyOf, songName } from "./opens-with.js";
import { say } from "./say.js";
const $ = (id) => document.getElementById(id);
const el = (tag, props, ...kids) => { const x = Object.assign(document.createElement(tag), props); x.append(...kids); return x; };
export function monitor(choose) {
  const button = $("mc-status");
  if (!button) return;
  const status = $("experience-dec-status"), count = $("dec-count"), live = $("experience-dec-live"), words = JSON.parse(button.dataset.copy);
  const levels = JSON.parse(status.dataset.levels);
  const rows = [...document.querySelectorAll("#experience-dec-worlds [data-key]")];
  const stops = [...document.querySelectorAll(".xp-stop")], lever = document.querySelector(".xp-lever");
  const chips = [...document.querySelectorAll("#mc-elements [data-element]")];
  const tracks = [...document.querySelectorAll(".xp-worlds [data-key]")];
  const note = document.querySelector(".mc-toast");
  let noteTimer = 0, sounding = false;
  const toast = (text) => { note.textContent = text; note.dataset.on = ""; clearTimeout(noteTimer); noteTimer = setTimeout(() => delete note.dataset.on, 5200); };
  let reading;
  const versionShare = row => reading?.rules.fragments.filter(f => f.version === row.dataset.version && reading.state.granted.includes(f.id)).reduce((sum, f) => sum + f.weight, 0) ?? 0;
  // cada versión con sus tres señales, y el código con las voces: una marca por señal
  const all = signals(), cells = [...rows.map(row => ({ row, node: row.dataset.node, pad: row.dataset.pad, own: all.filter(x => x.dataset.nodeId === row.dataset.node) })),
    { node: "codigo", pad: "código", own: all.filter(x => !x.dataset.nodeId) }];
  for (const cell of cells) {
    cell.marks = cell.own.map(x => Object.assign(el("i"), { title: songName(x) }));
    cell.name = el("span", { className: "st-name" });
    cell.button = el("button", { type: "button" }, el("small", { textContent: cell.pad }), el("span", { className: "st-marks", ariaHidden: "true" }, ...cell.marks), cell.name);
    cell.name.setAttribute("aria-hidden", "true");
    cell.button.onclick = () => cell.row ? choose?.(cell.node) : document.dispatchEvent(new CustomEvent("mcs-version-audio", { detail: "codigo" }));
    cell.share = el("b");
    cell.bar = el("i");
  }
  $("st-versions").replaceChildren(...cells.map(cell => el("li", {}, cell.button)));
  $("st-shares").replaceChildren(...cells.filter(cell => cell.row).map(cell => el("li", {}, el("span", { textContent: cell.pad }), cell.bar, cell.share)));
  const put = (node, text) => { if (node.textContent !== text) node.textContent = text; };
  function paint() {
    const p = codex.progress(), done = p.nodes.done + p.relations.done + p.events.done + p.fragments.done, total = p.nodes.total + p.relations.total + p.events.total + p.fragments.total;
    const v = total ? Math.floor((done / total) * 100) : 0;
    const heard = codex.isAll() ? all.length : all.filter(x => codex.hasKey(keyOf(x))).length;
    put(count, words.count.replace("{0}", heard).replace("{1}", all.length));
    put(status, codex.isAll() ? words.all : v === 0 && sounding ? "sonando" : levels.find(([min]) => v >= min)[1]);
    // El detalle del estado: las señales, lo decodificado por clase y cada versión
    put($("st-count"), heard + " de " + all.length);
    put($("st-pct"), v + "%");
    put($("st-status"), status.textContent);
    for (const li of document.querySelectorAll("[data-st]")) {
      const k = p[li.dataset.st]; if (!k) continue;
      li.querySelector("i").style.setProperty("--s", k.total ? (k.done / k.total).toFixed(3) : 0);
      put(li.querySelector("b"), `${k.done}/${k.total}`);
    }
    for (const cell of cells) {
      const marks = cell.own.map(x => codex.heardMark(keyOf(x))), open = marks.filter(m => m !== "0").length;
      cell.marks.forEach((mark, i) => { mark.dataset.heard = marks[i]; });
      const known = !cell.row || codex.nodeState(cell.node) === 2, name = cell.row ? known ? codex.nodeText(cell.node)?.t ?? "" : codex.cipher(cell.node) : "y voces";
      put(cell.name, name);
      cell.button.parentElement.dataset.state = known ? "2" : "0";
      cell.button.title = known ? name : "";
      cell.button.setAttribute("aria-label", `${cell.pad}${cell.row ? ", " + (known ? name : "sin decodificar") : " y voces"}: ${open} de ${cell.own.length} señales`);
    }
    // Cada versión: sus piezas propias y sus elementos del código
    for (const [i, row] of rows.entries()) {
      const share = versionShare(row), state = String(codex.nodeState(row.dataset.node));
      Object.assign(row.dataset, { state, share: String(share) });
      put(row.querySelector(".xp-dec-el-pct"), share + "%");
      put(cells[i].share, share + " %");
      cells[i].bar.style.setProperty("--s", share / 100);
      for (const x of row.querySelectorAll("[data-element]")) x.dataset.open = codex.elementState(x.dataset.element) === 2 ? "1" : "0";
      row.querySelector(".xp-bar").style.setProperty("--s", share / 100);
      const name = state === "2" ? codex.nodeText(row.dataset.node)?.t : null;
      row.querySelector(".xp-stop").setAttribute("aria-label", `${row.dataset.pad} ${share}% · ${name ?? "versión cifrada"}`);
    }
    // Las circulaciones: su nombre se lee siempre; la barra es el porcentaje de sus tramos ya abiertos
    for (const chip of chips) {
      const id = chip.dataset.element, open = codex.elementState(id) === 2, share = open ? 1 : codex.elementProgress(id).share, pc = Math.round(share * 100);
      chip.dataset.open = open ? "1" : share ? "p" : "0";
      chip.style.setProperty("--p", share.toFixed(3));
      put(chip.querySelector(".mc-element-share"), open ? "✓" : pc ? pc + "%" : "");
      chip.setAttribute("aria-label", `${chip.querySelector(".mc-element-name").textContent} · ${pc} %`);
    }
    openings();
  }
  document.addEventListener('mcs-listening-gap', () => { toast('La cuenta se detuvo con la pestaña oculta'); say('La cuenta se detuvo con la pestaña oculta.'); });
  document.addEventListener('mcs-left-early', ({ detail: d }) => {
    const kept = `quedó en ${Math.floor(d.seconds)} de ${Math.ceil(d.need)} s. Lo oído se guarda.`;
    toast(kept[0].toUpperCase() + kept.slice(1));
    say(`«${d.title}» ${kept}`);
  });
  document.addEventListener('mcs-version-progress', ({ detail }) => { reading = detail; paint(); });
  document.addEventListener('mcs-signal-state', ({ detail }) => {
    if (detail.phase === 'pass') return;
    const next = detail.phase === 'on';
    if (next !== sounding) { sounding = next; paint(); }
  });
  document.addEventListener('mcs-embed', ({ detail }) => {
    if (!detail.on && sounding) { sounding = false; paint(); }
  });
  let trackKey;
  function openings() {
    const nodes = codex.nodesOf(trackKey), count = codex.keyProgress(trackKey);
    const flows = codex.elementList().filter(e => e[3] + ":flujos" === trackKey).length;
    $("dec-opens").textContent = nodes.length
      ? opensLabel(count.total, flows) + " · " + count.done + "/" + count.total
      : trackKey === "maluma-aviso"
        ? "Registro sonoro de contexto · cuenta en las 25 señales"
        : "Sin piezas asociadas";
    $("dec-pieces").replaceChildren(...nodes.slice(0, 4).map(id => {
      const item = document.createElement("li");
      item.textContent = codex.title(id);
      if (!codex.nodeText(id)) item.setAttribute("aria-label", "Pieza cifrada");
      return item;
    }));
  }
  document.addEventListener("mcs-track", e => {
    trackKey = e.detail.listeningKey ?? e.detail.key;
    openings();
    for (const cell of cells) cell.own.forEach((x, i) => cell.marks[i].toggleAttribute("data-now", !!e.detail.external && (x.dataset.readerVideo === e.detail.key)));
  });
  codex.on((reason, detail) => {
    paint();
    // Al abrirse una llave se dice qué apareció, una sola vez: a la vista en el Monitor y en la región viva
    if (reason === "unlock") {
      const cell = cells.find(c => c.own.some(x => keyOf(x) === detail?.key)), parts = [];
      const opened = detail?.opened?.length ?? 0, pieces = opened === 1 ? "1 pieza nueva" : opened + " piezas nuevas";
      if (cell) parts.push(`${cell.pad}: ${cell.own.filter(x => codex.hasKey(keyOf(x))).length} de ${cell.own.length} señales`);
      const grown = (detail?.elements ?? []).map(e => `${e.name} ${Math.round(e.share * 100)} %`);
      say("Señal decodificada.", [opened ? pieces : "", ...parts, ...grown].filter(Boolean).join(". ") + ".");
      toast([opened ? pieces : "", ...grown, ...parts].filter(Boolean).join(" · "));
    }
  });
  document.addEventListener("mcs-listening", (e) => {
    const d = e.detail, on = !(d.done || d.paused);
    put($("st-listen"), on ? `Escuchando «${d.title}»: ${Math.floor(d.seconds)} de ${Math.ceil(d.need)} s.` : "");
  });
  $("mc-volatile")?.querySelector("button").addEventListener("click", async () => {
    if (await codex.retryStorage()) $("mc-volatile").hidden = true;
  });
  const resetDialog = $("mc-reset-dialog");
  $("experience-dec-reset")?.addEventListener("click", ({ currentTarget }) => {
    const menu = currentTarget.closest("details");
    if (menu) menu.open = false;
    if (resetDialog?.showModal) {
      resetDialog.showModal();
      resetDialog.querySelector("[data-reset-cancel]")?.focus();
    } else if (confirm(currentTarget.dataset.confirm)) codex.reset();
  });
  // El botón queda dentro del menú cerrado; al salir del diálogo, el foco vuelve al menú que lo abrió
  resetDialog?.addEventListener("close", () => $("experience-dec-reset").closest("details")?.querySelector("summary").focus());
  resetDialog?.addEventListener("click", (e) => {
    if (e.target.closest("[data-reset-confirm]")) { resetDialog.close(); codex.reset(); }
    else if (e.target.closest("[data-reset-cancel]") || e.target === resetDialog) resetDialog.close();
  });
  // Las utilidades privadas (`dev` y `medir`) quedan fuera del build público y fuera del JS inicial.
  if (import.meta.env.PUBLIC_MCS_PUBLICO !== "1") {
    const devButtons = document.querySelectorAll("[data-dev]");
    if (devButtons.length) {
      let devRun;
      const devReady = import("./monitor-dev.js").then((m) => (devRun = m.initMonitorDev(toast)));
      for (const b of devButtons) b.addEventListener("click", () => (devRun ? devRun(b.dataset.dev) : devReady.then((run) => run(b.dataset.dev))));
    }
  }
  // La palanca. Un toque elige la versión; el segundo (o un doble clic) la aísla; el código se aísla de una vez.
  // Flechas para recorrerla.
  let current = "";
  const isolate = (group) => document.dispatchEvent(new CustomEvent("mcs-isolate", { detail: { group } }));
  stops.forEach((s, i) => {
    const node = s.parentElement.dataset.node;
    s.addEventListener("click", () => {
      !node || current === node ? isolate(node ?? "codigo") : choose?.(node);
    });
    s.addEventListener("keydown", (e) => {
      const step = { ArrowDown: 1, ArrowUp: -1 }[e.key], next = stops[i + step];
      if (!next) return;
      e.preventDefault();
      s.tabIndex = -1;
      next.tabIndex = 0;
      next.focus();
    });
  });
  document.addEventListener("mcs-caption", (e) => {
    current = e.detail.id;
    for (const cell of cells) cell.node === current ? cell.button.setAttribute("aria-current", "true") : cell.button.removeAttribute("aria-current");
    stops.forEach((s, i) => { const on = (s.parentElement.dataset.node ?? "codigo") === current; s.setAttribute("aria-current", on); if (on) lever.style.setProperty("--i", i); });
  });
  // Un elemento enfoca su circulación (lo demás en gris). En la vista activa. El segundo toque lo suelta y, en
  // Maquinaria, lo aísla; Escape, Inicio o quitar la capa también lo sueltan. El estado lo lleva el Visor
  for (const chip of chips)
    chip.addEventListener("click", (e) => {
      e.stopPropagation();
      const on = chip.getAttribute("aria-pressed") === "true";
      if (on && document.querySelector(".mc-n4[data-nav-mode=machine]:not([data-isolated])")) { isolate("elemento:" + chip.dataset.element); return; }
      document.dispatchEvent(new CustomEvent("mcs-focus-element", { detail: { flow: on ? null : chip.dataset.flow } }));
    });
  document.addEventListener("mcs-circulation", ({ detail: { flow, layer, only } }) => {
    for (const c of chips) c.setAttribute("aria-pressed", String(flow ? c.dataset.flow === flow : !!layer && c.dataset.layer === layer));
    if (only) toast(only);
  });
  // Aislado, la palanca marca su versión y Sonando deja delante las pistas del grupo
  document.addEventListener("mcs-isolated", (e) => {
    const d = e.detail;
    // El lector de pantalla oye el paso: qué se aisló y con cuántas piezas, o la vuelta al ensamblaje
    const row = d && rows.find((r) => r.dataset.node === d.group);
    const message = JSON.parse(live.dataset.isolation);
    const args = d ? [row?.dataset.pad ?? (d.group === "codigo" ? message.core : message.flow), d.ids.length] : [];
    say(d ? message.prompt.replace(/\{\}/g, () => args.shift()) : message.idle);
    for (const r of rows) r.toggleAttribute("data-isolated", !!d && r.dataset.node === d.group);
    for (const t of tracks) t.closest("li")?.toggleAttribute("data-dim", !!d && t.dataset.key !== d.key);
  });
  codex.ready.then(paint);
  paint();
}
