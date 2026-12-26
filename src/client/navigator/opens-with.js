// Lo cifrado dice qué señal lo abre. Las señales y sus nombres son las filas del Decodificador.
import * as codex from "./codex.js";

export const signals = () => [...document.querySelectorAll("[data-track-id],[data-code-link],[data-voice]")];
export const keyOf = (x) => x.dataset.listeningKey ?? x.dataset.worldLink ?? x.dataset.voice ?? "codigo";
export const songName = (x) => x.dataset.song ?? x.querySelector(".xp-song")?.textContent.trim() ?? "";
const trackOf = (x) => x.dataset.trackId ?? x.dataset.readerVideo;

let said;
/** Lo que falta oír para abrir una pieza, una conexión, un acontecimiento o un archivo: la frase, y la señal que sigue. */
export function opening(kind, value) {
  const path = codex.pathTo(kind, value), rows = new Map(signals().map((x) => [keyOf(x), x]));
  const row = rows.get(path[0]);
  if (!row) return { text: "", row: null, track: "" };
  said ??= JSON.parse(document.getElementById("summary").dataset.messages).opens;
  const names = path.map((key) => rows.has(key) ? "«" + songName(rows.get(key)) + "»" : null).filter(Boolean);
  const text = names.length === 1 ? said.one.replace("{}", () => names[0])
    : names.length < 4 ? said.some.replace("{0}", () => names.slice(0, -1).join(", ")).replace("{1}", () => names.at(-1))
      : said.many.replace("{0}", names.length).replace("{1}", () => names[0]);
  return { text, row, track: trackOf(row) ?? "" };
}
