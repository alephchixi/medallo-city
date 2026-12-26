// El detalle que la fundición de la base le pone a cada pieza. Va por reglas, en el segundo archivo, y es de su
// pieza: se elige, se enciende y se aísla con ella. Los 19 patrones del kernel llevan su caja de moldeo; la
// fuente, la casa de máquinas de sus dos unidades; «Cloacas y túneles», el pozo que baja al interceptor del
// sótano. Es presentación: ninguna forma afirma un hecho. La PSU «no es una central»: lo que se dibuja es lo que
// su resumen nombra, las «dos unidades de 5 MW» de Guadalupe I, con su tubería y su patio.
import { kit, P } from "./kit.mjs";

const MOLTEN = 0xff953b, FLASK = 0x3a4144, SAND = 0xb89a55, PIPE = 0x8a9096, CONCRETE = 0x5a5f66, pi = Math.PI;

/** Los patrones que van en una plaza de un aro (18), el del centro y el que vive en Metrallo. */
export const SEATED = ["k05", "cpu-blanqueamiento", "cpu-elevacion", "k04", "cpu-destruccion", "cpu-fabricacion", "k07", "k08", "k01", "k02", "programa-exito", "programa-norte", "zd-matrifocalidad", "zd-convite", "zd-pueblo-grande", "zd-picardia", "zd-terruno"];

/** La caja de moldeo de un patrón: cuatro paredes, sus pernos guía, la arena y, si recibe metal, su bebedero. */
function flask(T, pour) {
  T.rep(1, [0, 0, 0], (T) => {
    for (const s of [-1, 1]) { T.box(0, s * 0.74, 0.07, 1.54, 0.06, 0.14, FLASK, 5); T.box(s * 0.74, 0, 0.07, 0.06, 1.42, 0.14, FLASK, 5); }
    if (pour) { T.box(0, 0.86, 0.05, 0.1, 0.24, 0.05, MOLTEN, 19); T.box(0, 0.74, 0.1, 0.22, 0.07, 0.1, MOLTEN, 19); }
  }, 1);
  T.rep(1, [0, 0, 0], (T) => {
    for (const s of [-1, 1]) for (const q of [-1, 1]) T.cyl(s * 0.74, q * 0.74, 0.14, 0.045, 0.28, P.gold, 5);
    T.box(0, 0, 0.012, 1.42, 1.42, 0.024, SAND, 0);
    if (!pour) T.cyl(0.5, 0.5, 0.06, 0.09, 0.1, P.soot, 8);
  }, 2);
}
/** El molde redondo del centro: recibe el metal por las tres pistas que lo unen con los aros. */
function hubFlask(T) {
  T.rep(1, [0, 0, 0], (T) => {
    T.ring(0, 0, 0.07, 1.22, 0.07, FLASK, 18);
    for (const a of [90, 210, 330]) { const r = (a * pi) / 180; T.box(Math.cos(r) * 1.56, Math.sin(r) * 1.56, 0.11, 0.08, 0.6, 0.04, MOLTEN, 19, [0, 0, r - pi / 2]); }
  }, 1);
  T.rep(1, [0, 0, 0], (T) => { for (let k = 0; k < 6; k++) { const r = (k * pi) / 3 + pi / 6; T.cyl(Math.cos(r) * 1.22, Math.sin(r) * 1.22, 0.14, 0.045, 0.28, P.gold, 5); } }, 2);
}
/** La casa de máquinas de la fuente: la tubería que baja del tanque de carga, el desfogue y el patio de transformadores. */
function powerhouse(T) {
  const d = [-0.5, 0.866], n = [-0.866, -0.5], at = (r, s = 0, z = 0) => [d[0] * r + n[0] * s, d[1] * r + n[1] * s, z];
  T.rep(1, [0, 0, 0], (T) => {
    // la tubería de presión, en dos tubos, y el tanque de carga en el canto de la cubierta
    for (const s of [-0.09, 0.09]) T.beam(at(0.62, s, 0.26), at(2.95, s, 0.46), 0.1, PIPE, 16);
    const t = at(3.2); T.cyl(t[0], t[1], 0.36, 0.33, 0.72, CONCRETE, 16); T.cyl(t[0], t[1], 0.73, 0.28, 0.03, P.water, 6);
    // el desfogue, bajo las dos unidades
    T.box(0, -0.78, 0.03, 0.7, 0.4, 0.04, P.water, 6);
    // el patio: tres transformadores con sus aletas, y la línea que vuelve a la casa
    for (let k = 0; k < 3; k++) { const x = 1.75 + k * 0.42; T.box(x, -1.55, 0.2, 0.28, 0.3, 0.34, 0x4a5a56, 5); T.box(x, -1.55, 0.44, 0.04, 0.04, 0.16, 0xe8dcb0, 0); T.ball(x, -1.55, 0.54, 0.07, 0.07, 0.07, 0x6dff8a, 10); }
    T.beam([0.5, -0.4, 0.5], [1.7, -1.5, 0.56], 0.025, 0x6dff8a, 10);
    T.box(2.17, -1.55, 0.02, 1.4, 0.6, 0.04, CONCRETE, 16);
  }, 1);
  // los machones de la tubería, las aletas y el pórtico del patio
  T.rep(4, [d[0] * 0.56, d[1] * 0.56, 0.048], (T) => { const p = at(0.85, 0, 0.12); T.box(p[0], p[1], p[2], 0.34, 0.16, 0.24, CONCRETE, 16, [0, 0, (120 * pi) / 180 + pi / 2]); });
  T.rep(3, [0.42, 0, 0], (T) => { for (const s of [-1, 1]) T.box(1.75, -1.55 + s * 0.19, 0.2, 0.22, 0.03, 0.26, P.steel, 5); });
  T.rep(1, [0, 0, 0], (T) => { for (const x of [1.5, 2.84]) T.box(x, -1.55, 0.42, 0.04, 0.04, 0.84, P.steel, 5); T.box(2.17, -1.55, 0.84, 1.4, 0.04, 0.04, P.steel, 5); T.motion("wheel", -0.27, -0.44, 0.22, 0.15); }, 2);
}
/** El pozo que baja de la pieza al interceptor del sótano, con sus peldaños. */
function shaft(T) {
  T.rep(1, [0, 0, 0], (T) => { T.cyl(0, 0, -0.7, 0.13, 0.74, PIPE, 16); T.cyl(0, 0, -0.36, 0.18, 0.06, P.iron, 5); }, 1);
  T.rep(5, [0, 0, -0.13], (T) => T.box(0, -0.14, -0.42, 0.14, 0.03, 0.02, P.gold, 5));
}

/** Añade a cada pieza su detalle de fundición. Devuelve qué recibió cada una, para el catálogo de formas. */
export function addFoundry(CATALOG) {
  const add = (id, draw) => { const e = CATALOG[id], k = kit(draw); e.parts.rules = [...(e.parts.rules ?? []), ...k.rules]; if (k.motions) e.motions = [...(e.motions ?? e.parts.motions ?? []), ...k.motions]; };
  for (const id of SEATED) add(id, (T) => flask(T, true));
  add("zd-despecho", (T) => flask(T, false));
  add("k06", hubFlask);
  add("psu", powerhouse);
  add("territorio-cloacas-tuneles", shaft);
  return CATALOG;
}
