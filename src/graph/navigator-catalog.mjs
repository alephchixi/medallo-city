// El catálogo declarado de las piezas. Sustituye a las expresiones regulares que deducían un edificio del
// identificador. Cada entrada es un juego de formas y una línea que dice de qué frase de la semilla sale; lo que
// va entre comillas está en el título o en el resumen de la pieza, letra por letra. Es presentación: ninguna
// forma afirma un hecho. Las siluetas de edificios reales se atan a la pieza que ya los nombra; nada es una
// figura de persona; nada dispara ni apunta.
import { MUESTRA, WORLD_SCALE } from "./catalog/muestra.mjs";
import { BAHIAS } from "./catalog/bahias.mjs";
import { NUCLEO } from "./catalog/nucleo.mjs";
import { addFoundry } from "./catalog/fundicion.mjs";
import { PIEZAS_1 } from "./catalog/piezas-1.mjs";
import { PIEZAS_2 } from "./catalog/piezas-2.mjs";

export { WORLD_SCALE };
// Cada patrón del kernel lleva su caja de moldeo; la fuente, su casa de máquinas;
export const CATALOG = addFoundry({ ...MUESTRA, ...BAHIAS, ...NUCLEO, ...PIEZAS_1, ...PIEZAS_2 });

/** El catálogo como tabla para leer: pieza, de dónde sale y cuántos volúmenes lleva. */
export const catalogRows = (nodes) => Object.entries(CATALOG).map(([id, entry]) => ({ id, title: nodes.find((n) => n.id === id)?.title ?? id, from: entry.from, parts: entry.parts.length }));
