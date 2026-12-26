import { el } from "./mode-dom.js";

/* Los filtros puestos, a la vista y con su ×, en la Terminal y sobre el Visor. */
export function filterChips(messages) {
  const hosts = [...document.querySelectorAll(".mc-filters")];
  function draw(host, filters) {
    const same = filters.length === host.childElementCount && filters.every((f, i) => host.children[i].firstChild.textContent === f.name);
    const had = host.contains(document.activeElement);
    if (!same) host.replaceChildren(...filters.map((f) => {
      const b = el("button", f.name), use = document.querySelector("#mc-chip-close").content.cloneNode(true);
      b.type = "button";
      b.setAttribute("aria-label", messages.remove.replace("{}", () => f.name));
      b.append(use);
      return b;
    }));
    filters.forEach((f, i) => { host.children[i].onclick = f.clear; });
    host.hidden = !filters.length;
    // el foco no se pierde con el filtro que se quita
    if (had && !host.contains(document.activeElement)) (host.firstElementChild ?? document.getElementById(host.dataset.next))?.focus({ preventScroll: true });
  }
  return (...lists) => hosts.forEach((host) => draw(host, lists[host.dataset.for === "view" ? 1 : 0]));
}
