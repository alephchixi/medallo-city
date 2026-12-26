// Pruebas de la decodificación y medición de fluidez. Cargado de forma diferida solo en builds privados
// (`PUBLIC_MCS_PUBLICO !== '1'`).
import { measureDraws } from "./measure-draws.js";
import * as codex from "./codex.js";

const $ = (id) => document.getElementById(id);

export function initMonitorDev(toast) {
  const order = () => codex.keyList().filter((k) => !k.derived).map((k) => k.id);
  const total = () => {
    const p = codex.progress();
    return ((p.nodes.done + p.relations.done + p.events.done + p.fragments.done) / Math.max(1, p.nodes.total + p.relations.total + p.events.total + p.fragments.total)) * 100;
  };
  const dev = {
    todo: () => codex.unlockMany(order()),
    mitad: () => { codex.reset(); codex.unlockMany(codex.closestTo(50, order())); },
    siguiente: () => { const k = order().find((x) => !codex.hasKey(x)); if (k) codex.unlock(k); },
    medir: async () => {
      const S = window.NavigatorSpine;
      if (!S?.renderer.gl || S.modes.mode !== "machine") return "Abre la máquina en 3D para medir.";
      const G = S.governor, spin = $("spin"), on = spin?.getAttribute("aria-pressed") === "true", zoom = S.camera.zoom, pinned = G.pinned;
      const r1 = (v) => Math.round(v * 10) / 10;
      if (!on) spin?.click();
      const pass = async (vista) => {
        toast("Midiendo · " + vista + "…");
        await new Promise((r) => setTimeout(r, 600));
        const timing = await measureDraws(S), st = S.stats();
        return { vista, ...timing, nivel: G.q, paso: G.fast ? 60 : 30, tarjeta: st.gpu == null ? null : r1(st.gpu), instancias: st.scene + st.detail + st.followers + st.mounted };
      };
      const box = $("mc-medida"), words = JSON.parse(box.dataset.report);
      const format = (line, ...values) => line.replace(/\{\}/g, () => values.shift() ?? "s/d");
      const pasadas = [await pass(words.passes[0])], was = [G.q, G.fast];
      G.pin(G.top, true);
      pasadas.push(await pass(words.passes[1]));
      S.camera.zoom = Math.min(4, zoom * 2);
      pasadas.push(await pass(words.passes[2]));
      S.camera.zoom = zoom;
      G.pin(was[0], was[1]);
      if (!pinned) G.auto();
      if (!on) spin?.click();
      const c0 = performance.now(); for (let k = 0; k < 30; k++) S.fleet.cpu(k / 30, S.motion.tables);
      const cpu = Math.round(((performance.now() - c0) / 30) * 100) / 100, gl = S.renderer.gl, info = gl?.getExtension("WEBGL_debug_renderer_info");
      const r = (window.mcsMedida = { ...pasadas[0], cpu, pasadas, arranque: G.start });
      const text = [
        words.title, new Date().toLocaleString("es-CO"),
        format(words.screen, innerWidth, innerHeight, devicePixelRatio, gl.canvas.width, gl.canvas.height),
        format(words.hardware, gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)), navigator.userAgent,
        format(words.quality, G.start, G.top, was[0], was[1] ? 60 : 30) + (pinned ? " (fijada)" : ""),
        ...pasadas.map((p, i) => format(words.sample, i + 1, p.vista, p.cuadros, p.mediana, p.p95, p.largos, p.nivel, p.paso) +
          (p.tarjeta == null ? "" : format(words.gpu, p.tarjeta)) + format(words.draws, p.callbacks, p.instancias)),
        format(words.cpu, cpu), matchMedia("(prefers-reduced-motion:reduce)").matches && words.reduced
      ].filter(Boolean).join("\n");
      const area = box.querySelector("textarea");
      area.value = text;
      box.showModal();
      area.scrollTop = 0;
      return `${r.cuadros} cuadros/s · ${r.mediana} ms (p95 ${r.p95}) · CPU ${r.cpu} ms`;
    }
  };
  document.querySelector("#mc-medida")?.addEventListener("click", (e) => {
    const box = e.currentTarget, area = box.querySelector("textarea");
    if (e.target.closest("[data-copy]")) {
      area.select();
      navigator.clipboard?.writeText(area.value).catch(() => {});
      toast("Copiado");
    }
    if (e.target.closest("[data-close]") || e.target === box) box.close();
  });
  return (action) => {
    const said = dev[action]?.();
    said?.then ? said.then(toast) : toast(`Decodificado: ${Math.floor(total())} %`);
  };
}
