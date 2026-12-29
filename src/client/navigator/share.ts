import { compactConsole } from "./layout";
import { kept } from "./saved-state.js";

/* Cómo se reparten la pantalla los tres módulos. Leer, Mirar y Oír son tres repartos de lo mismo; los divisores
 * los ajustan con el puntero o con las flechas, y cada reparto recuerda su medida en este equipo. */
type Mode = "leer" | "mirar" | "oir";
type Side = "read" | "deck";
const KEY = "mcs-reparto";
const LIMITS = { leer: { read: [60, 80] }, mirar: { read: [22, 50] }, oir: { read: [30, 72], deck: [24, 64] } } as const;

export function installShare(root: HTMLElement) {
  const keys = [...root.querySelectorAll<HTMLButtonElement>("[data-share-to]")], grow = root.querySelector<HTMLButtonElement>("[data-read-expand]")!;
  const bars = { read: root.querySelector<HTMLElement>('[data-divider="read"]')!, deck: root.querySelector<HTMLElement>('[data-divider="deck"]')! };
  const phone = matchMedia(compactConsole);
  const saved = kept(KEY) as { now?: Mode } & Partial<Record<Mode, Partial<Record<Side, number>>>>;
  let before: Mode = "oir";
  const now = () => (root.dataset.share as Mode) ?? "oir";
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* memoria desactivada */ } };
  const limits = (side: Side) => (LIMITS[now()] as Record<string, readonly number[]>)[side];

  function paint() {
    const mode = now(), own = saved[mode] ?? {};
    for (const side of ["read", "deck"] as const) {
      const value = own[side];
      if (value && limits(side)) root.style.setProperty("--" + side, side === "read" ? value + "%" : value + "dvh");
      else root.style.removeProperty("--" + side);
    }
    for (const k of keys) if (!k.hasAttribute("data-share-open")) k.setAttribute("aria-pressed", String(k.dataset.shareTo === mode));
    grow.setAttribute("aria-pressed", String(mode === "leer"));
    requestAnimationFrame(tell);
  }
  /** Lo que mide cada divisor, para quien lo mueve sin verlo. */
  function measure(side: Side) {
    const module = root.querySelector<HTMLElement>(side === "read" ? ".sp-reader-module" : ".mc-decoder")!.getBoundingClientRect();
    return side === "read" ? 100 * module.width / root.querySelector<HTMLElement>(".mc-head")!.getBoundingClientRect().width : 100 * module.height / innerHeight;
  }
  function tell() {
    for (const side of ["read", "deck"] as const) {
      const range = limits(side), bar = bars[side];
      if (!range || phone.matches) continue;
      bar.setAttribute("aria-valuemin", String(range[0]));
      bar.setAttribute("aria-valuemax", String(range[1]));
      bar.setAttribute("aria-valuenow", String(Math.round(measure(side))));
    }
  }
  function set(side: Side, value: number | null) {
    const range = limits(side), own = (saved[now()] ??= {});
    if (value === null || !range) delete own[side];
    else own[side] = Math.round(Math.min(range[1]!, Math.max(range[0]!, value)) * 10) / 10;
    paint();
  }
  function go(mode: Mode, focus = false) {
    if (mode === now()) return;
    before = now();
    root.dataset.share = saved.now = mode;
    paint();
    keep();
    if (focus) root.querySelector<HTMLElement>("#mc-decoder")!.focus({ preventScroll: true });
  }
  if (saved.now && saved.now in LIMITS) root.dataset.share = saved.now;
  for (const k of keys) k.onclick = () => go(k.dataset.shareTo as Mode, k.hasAttribute("data-share-open"));
  grow.onclick = () => go(now() === "leer" ? (before === "leer" ? "oir" : before) : "leer");
  phone.addEventListener("change", paint);

  for (const side of ["read", "deck"] as const) {
    const bar = bars[side];
    bar.onpointerdown = (e) => {
      if (e.button) return;
      e.preventDefault();
      bar.focus({ preventScroll: true });
      bar.setPointerCapture(e.pointerId);
      const start = measure(side), from = side === "read" ? e.clientX : e.clientY;
      const whole = side === "read" ? root.querySelector<HTMLElement>(".mc-head")!.getBoundingClientRect().width : innerHeight;
      root.dataset.dividing = "1";
      let pending: number | null = null, raf = 0;
      const flush = () => {
        raf = 0;
        if (pending === null) return;
        const next = pending;
        pending = null;
        set(side, next);
      };
      bar.onpointermove = (m) => {
        pending = start + 100 * (side === "read" ? m.clientX - from : from - m.clientY) / whole;
        if (!raf) raf = requestAnimationFrame(flush);
      };
      const end = () => {
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
        flush();
        bar.onpointermove = bar.onpointerup = bar.onpointercancel = null;
        delete root.dataset.dividing;
        keep();
      };
      bar.onpointerup = bar.onpointercancel = end;
    };
    bar.ondblclick = () => { set(side, null); keep(); };
    bar.onkeydown = (e) => {
      const range = limits(side)!, less = side === "read" ? "ArrowLeft" : "ArrowDown", more = side === "read" ? "ArrowRight" : "ArrowUp";
      const to = { [less]: measure(side) - 2, [more]: measure(side) + 2, Home: range[0]!, End: range[1]!, Enter: null }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      e.stopPropagation();
      set(side, to);
      keep();
    };
  }
  paint();
}
