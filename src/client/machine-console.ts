import { compactConsole } from "./navigator/layout";
import { installTooltips } from "./navigator/tooltips";
import { cycleFocus } from "./focusable";
import { installShare } from "./navigator/share";
import { arrive, part, renew } from "./navigator/net.js";
// La carcasa. Los mismos módulos y lienzos quedan montados en todos los anchos; aquí viven Ampliar, el diálogo
// del Reproductor en el teléfono, la hoja de la palanca, el menú del encabezado, el mapa de teclas y los cables
// entre módulos.
export function bootMachineConsole() {
const root = document.querySelector<HTMLElement>(".mc-n4");
const calmQuery = matchMedia("(prefers-reduced-motion:reduce)");
if (!root) return;
{
  // /acabado.js fija el atributo en <head> antes del primer pintado; aquí se enlazan los controles
  const finishPanel = root.querySelector<HTMLFieldSetElement>(".mc-finish");
  if (finishPanel) {
    const key = "mcs-acabado";
    let saved: string | null = null;
    try { saved = localStorage.getItem(key); } catch { /* memoria desactivada */ }
    const applyFinish = () => {
      const radios = [...finishPanel.elements].filter((el): el is HTMLInputElement => el instanceof HTMLInputElement);
      const radio = radios.find((r) => r.value === saved) ?? radios[0];
      if (!radio) return;
      radio.checked = true;
      document.documentElement.dataset.acabado = radio.value;
      document.dispatchEvent(new Event("mcs-acabado"));
    };
    applyFinish();
    finishPanel.onchange = (event) => {
      const target = event.target as HTMLInputElement | null;
      if (!target?.value) return;
      saved = target.value;
      applyFinish();
      try { localStorage.setItem(key, saved); } catch { /* memoria desactivada */ }
    };
  }
  const scene = root.querySelector<HTMLElement>(".sp-scene")!,
    expand = root.querySelector<HTMLButtonElement>("[data-scene-expand]")!;
  installTooltips(root);
  installShare(root);
  let expanded = false,
    previousOverflow = "";
  const inerted: HTMLElement[] = [];
  function expansion(on: boolean) {
    expanded = on;
    root!.classList.toggle("scene-expanded", on);
    expand.setAttribute("aria-expanded", String(on));
    expand.setAttribute(
      "aria-label",
      on ? "Cerrar ampliación" : "Ampliar " + ({ circuit: "el circuito", git: "el historial", machine: "la maquinaria" }[root!.dataset.navMode ?? "circuit"] ?? "el circuito"),
    );
    expand.innerHTML = `<svg class="ic"><use href="#i-${on ? "close" : "expand"}"/></svg><span class="mc-cap">${on ? "Cerrar" : "Ampliar"}</span>`;
    if (on) {
      pop(null);
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      scene.setAttribute("role", "dialog");
      scene.setAttribute("aria-modal", "true");
      for (const child of root!.children)
        if (child instanceof HTMLElement && child !== scene && !child.matches("dialog, #mc-explain, #mc-retry, #mc-volatile") && !child.inert) {
          child.inert = true;
          inerted.push(child);
        }
    } else {
      document.body.style.overflow = previousOverflow;
      if (phone.matches) scene.setAttribute("role", "tabpanel");
      else scene.removeAttribute("role");
      scene.removeAttribute("aria-modal");
      inerted.splice(0).forEach((el) => (el.inert = false));
    }
    expand.focus();
  }
  expand.addEventListener("click", () => expansion(!expanded));
  document.addEventListener("keydown", (e) => {
    const typing = (e.target as Element)?.closest?.("input,textarea,select,[contenteditable]");
    const modal = document.querySelector("dialog:modal");
    const welcomeOpen = root.querySelector<HTMLDialogElement>("#mc-welcome")?.open ?? false;
    if (e.key === "?" && !typing && !e.ctrlKey && !e.metaKey && !welcomeOpen && (!modal || modal === keymap)) { e.preventDefault(); keymap.open ? keymap.close() : help(); return; }
    if (modal) { if (e.key === "Tab") cycleFocus(e, modal); return; }
    if (!expanded) return;
    if (e.key === "Escape" && !root!.hasAttribute("data-isolated")) {
      e.preventDefault();
      expansion(false);
    }
    if (e.key === "Tab") cycleFocus(e, scene);
  });
  // Modal discreto de fuente original y crédito (#mc-audio-dialog).
  const dialog = root.querySelector<HTMLDialogElement>("#mc-audio-dialog")!,
    open = root.querySelector<HTMLButtonElement>("[data-audio-open]")!,
    close = root.querySelector<HTMLButtonElement>("[data-audio-close]")!;
  const phone = matchMedia(compactConsole);
  let creditReturnFocus: HTMLElement | null = null;
  open.onclick = () => {
    if (dialog.open) return;
    creditReturnFocus = open;
    dialog.showModal();
    close.focus({ preventScroll: true });
  };
  close.onclick = () => dialog.close();
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener("close", () => { if (!document.querySelector("dialog:modal")) creditReturnFocus?.focus({ preventScroll: true }); });
  // La barra de mandos abre sus paneles a la izquierda (en el teléfono, hacia arriba); uno a la vez. Se cierran con
  // su tecla, con Escape, fuera de ellos o al cambiar de modo
  const pops = [...root.querySelectorAll<HTMLElement>(".mc-pop")], popKeys = [...root.querySelectorAll<HTMLButtonElement>("[data-pop-open]")];
  const visor = root.querySelector<HTMLElement>(".sp-scene")!, view = visor.querySelector<HTMLElement>(".sp-view")!;
  new ResizeObserver(() => visor.style.setProperty("--view-h", view.clientHeight + "px")).observe(view);
  const docked = () => visor.hasAttribute("data-docked") && getComputedStyle(view).marginLeft !== "0px";
  function pop(name: string | null, focus = false) {
    for (const p of pops) p.hidden = p.dataset.pop !== name;
    // Con ancho de sobra, «Filtros» y «Capa» van al lado del dibujo y no encima
    visor.toggleAttribute("data-docked", name === "tools" || name === "layer");
    for (const k of popKeys) k.setAttribute("aria-expanded", String(k.dataset.popOpen === name));
    if (focus && name) {
      const panel = pops.find(p => p.dataset.pop === name), bar = panel?.querySelector<HTMLElement & { lastFocus?: HTMLElement }>(".nav-mode-tools");
      (bar?.lastFocus || panel?.querySelector<HTMLElement>(":is(button,select,input,a):not([data-pop-close])"))?.focus();
    }
  }
  // Una parte de la máquina se ve en su sitio; las circulaciones corren por todas partes y su sitio es el panel
  // «Capa»
  root.querySelector("#sp-kit")!.addEventListener("click", (e) => {
    const part = (e.target as Element).closest<HTMLElement>("[data-part]");
    if (!part) return;
    e.stopPropagation();
    const flows = part.hasAttribute("data-flows");
    pop(flows ? "layer" : null);
    document.dispatchEvent(new CustomEvent("mcs-part", { detail: { id: part.dataset.part, family: part.dataset.family, layer: part.dataset.layer, flows } }));
  });
  for (const k of popKeys) k.addEventListener("click", () => pop(k.getAttribute("aria-expanded") === "true" ? null : k.dataset.popOpen!, true));
  // (los filtros de Circuito y Git se quedan abiertos mientras se trabaja en el Visor)
  document.addEventListener("click", (e) => {
    const t = e.target as Element, open = pops.find((p) => !p.hidden);
    if (!open || t.closest?.(".mc-pop,[data-pop-open]") || ((open.dataset.pop === "tools" || docked()) && t.closest?.(".sp-scene,.sp-reader-module"))) return;
    pop(null);
  });
  for (const p of pops) p.querySelector("[data-pop-close]")?.addEventListener("click", () => { pop(null); popKeys.find((k) => k.dataset.popOpen === p.dataset.pop)?.focus(); });
  // Escape cierra el panel; si el foco estaba en la barra, ahí se queda, y si no, Escape sigue su camino (soltar, volver)
  document.addEventListener("keydown", (e) => {
    const open = pops.find((p) => !p.hidden);
    if (e.key !== "Escape" || !open) return;
    pop(null);
    if ((e.target as Element)?.closest?.(".mc-toolbar,.mc-head")) { e.preventDefault(); e.stopImmediatePropagation(); popKeys.find((k) => k.dataset.popOpen === open.dataset.pop)?.focus(); }
  }, true);
  new MutationObserver(() => pop(null)).observe(root, { attributes: true, attributeFilter: ["data-nav-mode"] });
  // Detalle numérico de la decodificación (las circulaciones viven en el Decodificador)
  const state = root.querySelector<HTMLDialogElement>("#mc-state")!;
  const statusBtn = root.querySelector<HTMLButtonElement>("#mc-status");
  statusBtn?.addEventListener("click", () => state.showModal());
  root.querySelector("[data-state-close]")?.addEventListener("click", () => state.close());
  state.addEventListener("click", (e) => { if (e.target === state) state.close(); });
  state.addEventListener("close", () => { if (!document.querySelector("dialog:modal")) statusBtn?.focus({ preventScroll: true }); });
  // el menú de la cabina se cierra fuera de él o con Escape
  const menu = root.querySelector<HTMLDetailsElement>(".mc-menu")!;
  document.addEventListener("click", (e) => { if (!menu.contains(e.target as Node)) menu.open = false; });
  menu.addEventListener("keydown", (e) => { if (e.key === "Escape") { menu.open = false; menu.querySelector("summary")?.focus(); } });
  menu.addEventListener("click", (e) => { if ((e.target as Element).closest(".mc-menu-body button")) menu.open = false; });
  const keymap = root.querySelector<HTMLDialogElement>("#mc-keymap")!;
  const methodDialog = root.querySelector<HTMLDialogElement>("#mc-method-dialog");
  let returnFocus: HTMLElement | null;
  // Lo que se abre desde el menú devuelve el foco al menú, también en Safari, que no enfoca los botones
  const opener = () => {
    const from = document.activeElement as HTMLElement | null;
    return !from || from === document.body || menu.contains(from) ? menu.querySelector("summary") : from;
  };
  function help() {
    if (keymap.open) return;
    returnFocus = opener();
    keymap.showModal();
  }
  root.querySelector("[data-keymap-open]")?.addEventListener("click", help);
  root.querySelector<HTMLButtonElement>("[data-keymap-close]")!.onclick = () => keymap.close();
  keymap.addEventListener("click", (e) => { if (e.target === keymap) keymap.close(); });
  keymap.addEventListener("close", () => { if (!document.querySelector("dialog:modal")) returnFocus?.focus({ preventScroll: true }); });
  // Método unificado progresivo (carga diferida)
  let openMethod: (() => void) | undefined, methodFocus: HTMLElement | null = null;
  methodDialog?.querySelector("[data-method-close]")?.addEventListener("click", () => methodDialog.close());
  methodDialog?.addEventListener("click", (e) => { if (e.target === methodDialog) methodDialog.close(); });
  methodDialog?.addEventListener("close", () => { if (!document.querySelector("dialog:modal")) methodFocus?.focus({ preventScroll: true }); });
  const showMethod = async () => {
    if (!methodDialog) return;
    const back = opener();
    if (!methodDialog.open) methodFocus = back;
    try {
      if (!openMethod) {
        const { installMethodModal } = await arrive(() => import("./navigator/method-modal.js"));
        openMethod ??= installMethodModal(methodDialog);
      }
      openMethod!();
      return true;
    } catch {
      missingMethod();
    }
  };
  // Si el módulo no llega, se dice. Chrome recuerda la falla hasta recargar: con red, el segundo intento vuelve a
  // pedir la página en la dirección del Método
  function missingMethod() {
    const body = methodDialog!.querySelector<HTMLElement>("#mc-method-body")!;
    const said = document.createElement("p"), again = document.createElement("button");
    said.setAttribute("role", "alert");
    said.textContent = "El método no llegó. Puede ser la conexión, o que haya una edición nueva de esta página.";
    again.type = "button";
    again.className = "mc-key";
    again.textContent = "Reintentar";
    again.onclick = async () => { await renew(); if (!await showMethod() && navigator.onLine) location.assign("/metodo/"); };
    body.replaceChildren(said, again);
    if (!methodDialog!.open) methodDialog!.showModal();
    again.focus({ preventScroll: true });
  }
  root.querySelector("[data-method-open]")?.addEventListener("click", showMethod);
  const seenTour = "mcs-recorrido";
  const query = new URLSearchParams(location.search), force = query.get("bienvenida");
  // /metodo/ abre el artículo entero, para leerlo de corrido, sobre su directorio en la Terminal
  document.addEventListener("mcs-method", () => void showMethod());
  if (query.get("metodo") === "completo" && query.get("file") === "/terminal/metodo/") void showMethod();
  // La lectura completa es otra dirección de la misma vista; no toca lo decodificado
  const full = query.get("decodificado") === "todo";
  for (const button of root.querySelectorAll<HTMLButtonElement>("[data-full-reading]")) {
    if (full && button.dataset.back) button.querySelector("span")!.textContent = button.dataset.back;
    button.addEventListener("click", () => {
      const u = new URL(location.href);
      if (full) u.searchParams.delete("decodificado");
      else u.searchParams.set("decodificado", "todo");
      location.assign(u);
    });
  }
  root.querySelector<HTMLElement>("#sp-full")!.hidden = !full;
  root.querySelector<HTMLButtonElement>("#experience-dec-reset")!.disabled = full;
  const deep = ["node", "nodo", "aislar", "relation", "event", "file", "mundo", "pagina", "decodificado"].some(key => query.has(key))
    || (query.get("mode") ?? "circuit") !== "circuit";
  let visited = false;
  try { visited = localStorage.getItem(seenTour) === "1"; } catch { /* memoria desactivada */ }
  let launchTour: ((atEntry: boolean) => void) | undefined;
  const openTour = async (atEntry: boolean, fromHelp = false) => {
    if (!launchTour) {
      const tour = await part("recorrido", () => import("./navigator/tour"), () => void openTour(false));
      if (tour) launchTour ??= tour.installTour(root, menu.querySelector("summary")!, seenTour);
    }
    if (fromHelp && !keymap.open) return;
    if (fromHelp) keymap.close();
    if (!launchTour || document.querySelector("dialog:modal") || root.querySelector<HTMLDialogElement>("#mc-welcome")?.open) return;
    root.removeAttribute("data-modal");
    launchTour(atEntry);
  };
  keymap.querySelector("[data-tour-open]")!.addEventListener("click", () => void openTour(false, true));
  if (force === "1" || (!deep && force !== "0" && !visited && !navigator.webdriver)) void openTour(!deep);
  // «Explicar» llega la primera vez que se enciende, y sigue encendido mientras dure la pestaña
  const EXPLAINING = "mcs-explicar", explainKeys = [...root.querySelectorAll<HTMLButtonElement>("[data-explain]")];
  // Sincronizar el icono compacto (? Subrayado) también en .sp-explain de la Terminal móvil
  const explainSvg = root.querySelector<SVGSVGElement>(".mc-explain-key svg");
  for (const key of explainKeys) {
    const use = key.querySelector<SVGUseElement>('use[href="#i-explain"]');
    if (use && explainSvg) use.parentElement?.replaceWith(explainSvg.cloneNode(true));
  }
  let explainer: Promise<{ set(on: boolean, from?: Element): void }> | undefined;
  async function explain(on: boolean, from?: Element) {
    root!.toggleAttribute("data-explaining", on);
    for (const key of explainKeys) key.setAttribute("aria-pressed", String(on));
    root!.querySelector<HTMLElement>(".mc-explain-on")!.hidden = !on;
    try { on ? sessionStorage.setItem(EXPLAINING, "1") : sessionStorage.removeItem(EXPLAINING); } catch { /* sin memoria */ }
    if (!on && !explainer) return;
    const arrived = await part("Explicar", () => explainer ??= import("./navigator/explain.js").then((m) => m.installExplain(root!)), () => void explain(true));
    if (arrived) return arrived.set(root!.hasAttribute("data-explaining"), from);
    explainer = undefined;
    void explain(false);
  }
  for (const key of explainKeys) key.addEventListener("click", () => void explain(!root!.hasAttribute("data-explaining"), key.closest(".mc-head-r > .mc-key") ?? undefined));
  try { if (sessionStorage.getItem(EXPLAINING)) void explain(true); } catch { /* sin memoria */ }
  const resetDialog = root.querySelector<HTMLDialogElement>("#mc-reset-dialog");
  const docDialog = root.querySelector<HTMLDialogElement>("#vm-document") ?? document.querySelector<HTMLDialogElement>("#vm-document");
  const modals = [state, dialog, keymap, ...(methodDialog ? [methodDialog] : []), ...(resetDialog ? [resetDialog] : []), ...(docDialog ? [docDialog] : [])], blur = () => root!.toggleAttribute("data-modal", modals.some((d) => d.open));
  for (const d of modals) new MutationObserver(blur).observe(d, { attributes: true, attributeFilter: ["open"] });
  blur();
  // Tres módulos unidos por bus vectorial (Terminal·Lector, Visor, Decodificador sónico).
  const bus = root.querySelector<SVGSVGElement>(".mc-bus")!, NS = "http://www.w3.org/2000/svg";
  const PANELS: Record<string, string> = { sound: ".mc-decoder", scene: ".sp-scene", reading: ".sp-reading" };
  const wires = new Map<string, SVGPathElement>();
  const node = (tag: string, cls: string, attrs: Record<string, string | number>) => { const e = document.createElementNS(NS, tag); e.setAttribute("class", cls); for (const k in attrs) e.setAttribute(k, String(attrs[k])); bus.append(e); return e; };
  function lay() {
    const box = root!.getBoundingClientRect();
    bus.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
    bus.replaceChildren();
    wires.clear();
    const R: Record<string, { l: number; r: number; t: number; b: number; w: number; h: number }> = {};
    for (const k in PANELS) { const r = root!.querySelector(PANELS[k])!.getBoundingClientRect(); R[k] = { l: r.left - box.left, r: r.right - box.left, t: r.top - box.top, b: r.bottom - box.top, w: r.width, h: r.height }; }
    const { sound: S, scene: V, reading: L } = R;
    const mid = (r: typeof S) => r.l + r.w / 2;
    let CABLES: [string, string][] = [];
    if (L.w && V.w && S.w && V.l >= L.r && S.t >= L.b) {
      // Terminal·Lector (arriba izquierda 60%), Visor (arriba derecha 40%), Decodificador sónico (abajo 100%)
      CABLES = [
        ["reading>scene", `M${L.r} ${L.t + L.h * .48}H${V.l}`],
        ["sound>reading", `M${mid(L)} ${S.t}V${L.b}`],
        ["sound>scene", `M${mid(V)} ${S.t}V${V.b}`],
      ];
    } else return;
    for (const [id, d] of CABLES) {
      node("path", "mc-wire", { d });
      node("path", "mc-wire-core", { d });
      const live = node("path", "mc-wire-live", { d }) as SVGPathElement, n = live.getTotalLength();
      live.dataset.length = String(n);
      wires.set(id, live);
    }
  }
  // Los enchufes parecían tiradores; ahora los hay de verdad, y los cables siguen a los módulos cuando se mueven
  const moved = new ResizeObserver(lay);
  for (const part of [root, ...Object.values(PANELS).map((s) => root!.querySelector(s)!)]) moved.observe(part);
  const calm = calmQuery;
  /** Un pulso de `from` a `to` por el cable que los une, en el sentido en que va la señal. */
  function pulse(from: string, to: string) {
    const fwd = wires.get(from + ">" + to), wire = fwd ?? wires.get(to + ">" + from);
    if (!wire || calm.matches) return;
    const length = Number(wire.dataset.length) || 0, a = { strokeDashoffset: 36, opacity: 1 }, b = { strokeDashoffset: -length, opacity: 1 };
    wire.style.strokeDasharray = `36 ${length + 40}`;
    wire.animate(fwd ? [a, b] : [b, a], { duration: 420 + length * .9, easing: "ease-in-out" });
  }
  document.addEventListener("mcs-signal", (e) => { const { from, to } = (e as CustomEvent).detail; pulse(from, to); });
  // sonar: la pista que suena llega al Decodificador
  document.addEventListener("mcs-track", () => pulse("sound", "reading"));
  // Las llaves y los fragmentos avisan al Lector.
  document.addEventListener("mcs-lector", (e) => { if ((e as CustomEvent).detail.opened.length) pulse("sound", "reading"); });
  document.addEventListener("mcs-codex", (e) => { if ((e as CustomEvent).detail.reason === "unlock") pulse("sound", "reading"); });
  // mandar: el transporte avisa al Visor y lo elegido en el Lector va al Visor
  root.addEventListener("click", (e) => {
    const t = e.target as Element;
    if (t.closest(".mc-transport-keys button")) pulse("sound", "scene");
    else if (t.closest(".sp-reading-scroll button,.sp-reading-scroll a,.nav-terminal-files button")) pulse("reading", "scene");
  });
  // Los mandos maestros. Atrás deshace el último paso dentro de la consola (modo, aislamiento); si no hay ninguno,
  // vuelve a la vista principal, sin salir nunca de la página. Lee siempre `history.state?.mcsPosition` sin estado
  // paralelo.
  const position = () => {
    const pos = history.state?.mcsPosition;
    return typeof pos === "number" && Number.isFinite(pos) && pos >= 0 ? pos : 0;
  };
  const mergeState = (data: unknown, mcsPosition: number) => ({ ...(data && typeof data === "object" ? data as object : {}), mcsPosition });
  const push = history.pushState.bind(history), replace = history.replaceState.bind(history);
  replace(mergeState(history.state, position()), "");
  history.pushState = (data: unknown, unused: string, url?: string | URL | null) => { push(mergeState(data, position() + 1), unused, url); };
  history.replaceState = (data: unknown, unused: string, url?: string | URL | null) => replace(mergeState(data, position()), unused, url);
  const main = (replace = false) => { if (expanded) expansion(false); document.dispatchEvent(new CustomEvent("mcs-main", { detail: { replace } })); };
  root.querySelector("#mc-back")?.addEventListener("click", () => (position() > 0 ? history.back() : main(true)));
  root.querySelector("#mc-main")?.addEventListener("click", () => main());
}
}
