export const el = (tag, text, cls) => {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (cls) e.className = cls;
  return e;
};
export const svg = (tag, attrs = {}) => {
  const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  return e;
};
export const fold = (s) =>
  String(s ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
export const button = (text, action, cls) => {
  const b = el("button", text, cls);
  b.type = "button";
  b.onclick = action;
  return b;
};
export const input = (label) => {
  const e = el("input");
  e.type = "search";
  e.placeholder = label;
  e.setAttribute("aria-label", label);
  return e;
};
export function pickable(e, label, action) {
  e.setAttribute("role", "button");
  e.setAttribute("tabindex", "0");
  e.setAttribute("aria-label", label);
  e.onclick = action;
  e.onkeydown = (ev) => {
    if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault();
      ev.stopPropagation();
      action();
    }
  };
}

/** Una lista larga es una sola parada de tabulación: las flechas, Inicio, Fin y las teclas de página recorren sus botones. */
export function roving(host, items, go = b => b.focus()) {
  let stop = null;
  const settle = b => {
    if (b === stop) return;
    if (stop) stop.tabIndex = -1;
    if (b) b.tabIndex = 0;
    stop = b;
  };
  host.addEventListener("focusin", e => {
    const b = e.target.closest("button");
    if (b && items().includes(b)) settle(b);
  });
  host.addEventListener("keydown", e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const list = items(), i = list.indexOf(e.target);
    const next = { ArrowDown: i + 1, ArrowUp: i - 1, PageDown: i + 10, PageUp: i - 10, Home: 0, End: list.length - 1 }[e.key];
    if (i < 0 || next === undefined) return;
    e.preventDefault();
    e.stopPropagation();
    go(list[Math.max(0, Math.min(list.length - 1, next))]);
  });
  return preferred => { const list = items(); settle(preferred ?? (list.includes(stop) ? stop : list[0]) ?? null); };
}

// La playlist y el Decodificador describen las mismas piezas y circulaciones.
export function opensLabel(pieces, flows) {
  const items = pieces === 1 ? "1 pieza" : pieces + " piezas";
  const extra = flows === 1 ? " y 1 circulación" : flows ? " y " + flows + " circulaciones" : "";
  return "Abre " + items + extra;
}
