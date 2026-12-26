// Como las demás, cada una es un juego de formas atado a una frase de su título o de su resumen. Nada es una
// figura de persona: donde la semilla habla de gente, la forma es lo que hicieron, lo que dejaron o el nombre que
// se les puso.
import { P, piece } from "./kit.mjs";

const SOIL = 0x5a4a34, CLAY = 0x8a5a3a;

export const PIEZAS_2 = {
  // ── Sitio de Aná ────────────────────────────────────────────────────────────────────────────────────────────────
  "ana-viviendas-de-los-muertos": piece("«las cámaras funerarias tenían forma de bohío»: en dos cerros, «la tumba repite la casa».", (T) => {
    T.box(0, 0, 0.04, 1.25, 1.05, 0.08, SOIL, 17);
    // el cerro, abierto en corte por delante
    T.cone(0.12, 0.22, 0.32, 0.5, 0.5, 0x4f5a3a, 17);
    // el pozo de acceso, que baja desde la cima
    T.cyl(0.12, 0.22, 0.42, 0.06, 0.3, P.soot, 17);
    // la cámara lateral, como un bohío bajo tierra: la bóveda y sus alfardas grabadas
    T.ball(-0.26, -0.16, 0.2, 0.46, 0.46, 0.34, CLAY, 17);
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI; T.beam([-0.26, -0.16, 0.36], [-0.26 + Math.cos(a) * 0.22, -0.16 - 0.16, 0.12 + Math.sin(a) * 0.05], 0.012, P.ink, 8); }
    // el ajuar de La Colinita: volantes de huso y una nariguera
    for (let k = 0; k < 3; k++) T.cyl(-0.46 + k * 0.08, -0.4, 0.1, 0.03, 0.012, P.cream, 1);
    T.hoop(-0.1, -0.4, 0.11, 0.035, 0.012, P.gold, 7);
  }),
  "ana-casas-piedras-blancas": piece("«huellas de postes alineadas»; en una casa, «producción de sal y trabajo de orfebre».", (T) => {
    T.box(0, 0, 0.04, 1.25, 1.05, 0.08, SOIL, 17);
    // los postes alineados, de roble, en dos filas
    for (let k = 0; k < 5; k++) for (const y of [-0.16, 0.2]) T.box(-0.36 + k * 0.18, y, 0.26, 0.04, 0.04, 0.4, P.wood, 0);
    // Encuentro de la estructura dibujada con su plataforma y el alero.
    T.rep(1, [0, 0, 0], () => {
      for (const y of [-0.16, 0.2]) T.box(0, y, 0.45, 0.83, 0.07, 0.055, P.wood, 0);
    }, 2);
    T.rep(5, [0.18, 0, 0], () => {
      for (const y of [-0.16, 0.2]) T.cyl(-0.36, y, 0.087, 0.05, 0.025, 0x5d442f, 17);
    }, 2);
    // el techo de palma, sin muros
    T.wedge(0, 0.02, 0.56, 0.92, 0.6, 0.2, P.thatch, 4);
    // Tres solapes por vertiente siguen la pendiente de la cubierta. Tierra y paja quedan mates.
    for (const side of [-1, 1]) T.rep(3, [0, side * 0.09, -0.06], () => {
      T.box(0, 0.02 + side * 0.09, 0.60, 0.93, 0.068, 0.026, 0xaa884c, 4, [-side * Math.atan2(0.2, 0.3), 0, 0]);
    }, 2);
    // los cuencos de la sal, con su cristal
    for (let k = 0; k < 3; k++) { T.cyl(-0.42 + k * 0.13, -0.38, 0.1, 0.05, 0.04, CLAY, 17); T.gem(-0.42 + k * 0.13, -0.38, 0.14, 0.03, 0.03, 0.03, P.white, 7); }
    // un volante de huso y una cesta
    T.cyl(0.3, -0.38, 0.1, 0.035, 0.012, P.cream, 1);
    T.cyl(0.46, -0.36, 0.12, 0.07, 0.08, P.thatch, 4);
  }),
  "ana-san-lorenzo-1616": piece("«formó el pueblo y resguardo de San Lorenzo de Aburrá»: «La colonia hizo un pueblo juntando pueblos».", (T) => {
    T.box(0, 0, 0.04, 1.25, 1.05, 0.08, SOIL, 17);
    // la plaza
    T.box(0, -0.05, 0.085, 0.5, 0.4, 0.01, 0x9a8a6a, 16);
    // la capilla doctrinera, de tapia y paja
    T.box(0, 0.32, 0.2, 0.34, 0.2, 0.22, P.cream, 0);
    T.wedge(0, 0.32, 0.37, 0.4, 0.26, 0.14, P.thatch, 4);
    T.beam([0, 0.32, 0.44], [0, 0.32, 0.56], 0.014, P.wood, 0);
    T.beam([-0.04, 0.32, 0.52], [0.04, 0.32, 0.52], 0.012, P.wood, 0);
    // las casas de quienes juntaron allí, cada una distinta
    const roofs = [P.thatch, 0x9a7a45, 0xa88a50, 0x8a6a3a, 0xc0a060, 0x7a6a40];
    for (let k = 0; k < 6; k++) { const a = -0.3 + k * 0.6 / 5, x = Math.sin(a * 3) * 0.48, y = -0.32 + Math.cos(a * 3) * 0.02; T.cyl(x, y, 0.13, 0.07, 0.1, P.earth, 17); T.cone(x, y, 0.23, 0.1, 0.1, roofs[k], 4); }
    // el mojón del lindero
    T.box(0.54, 0.38, 0.16, 0.06, 0.06, 0.2, P.stone, 1);
  }),
  "ana-estilo-no-pueblo": piece("«Un cuenco fecha un contexto»; no dice quién lo hizo.", (T) => {
    T.box(0, 0, 0.04, 1.25, 1.05, 0.08, SOIL, 17);
    // el corte: cuatro estratos, con una muestra rotulada en cada uno y ningún nombre de pueblo
    const capas = [0x3f3326, 0x5e4a33, 0x7a6244, 0x8f7a58];
    capas.forEach((c, k) => { T.box(-0.12, 0.1, 0.12 + k * 0.1, 0.8, 0.5, 0.1, c, 17); T.box(-0.12 - 0.36, 0.1 - 0.26, 0.12 + k * 0.1, 0.07, 0.012, 0.05, P.cream, 0); T.beam([-0.48, -0.16, 0.12 + k * 0.1], [-0.56, -0.24, 0.12 + k * 0.1], 0.006, P.ink, 8); });
    // dos cuencos encima: uno liso, otro biselado
    T.cyl(0.42, -0.24, 0.12, 0.08, 0.06, CLAY, 17);
    T.cone(0.42, 0.12, 0.13, 0.09, 0.08, CLAY, 17, [Math.PI, 0, 0]);
  }),
  "ana-lengua": piece("«tocaron sus atambores é bocinas»; «la del valle no quedó escrita».", (T) => {
    T.box(0, 0, 0.04, 1.25, 1.05, 0.08, SOIL, 17);
    // el tambor y la bocina: lo único que suena en el archivo
    T.cyl(-0.32, 0.12, 0.2, 0.13, 0.24, 0x8a683a, 0);
    T.cyl(-0.32, 0.12, 0.33, 0.135, 0.02, P.cream, 0);
    // el atril del tambor y sus dos baquetas
    for (const s of [-1, 1]) T.box(-0.32 + s * 0.1, 0.12, 0.12, 0.03, 0.03, 0.14, P.wood, 0);
    for (const s of [-1, 1]) T.beam([-0.4 + s * 0.04, -0.06, 0.1], [-0.3 + s * 0.04, 0.0, 0.36], 0.012, P.wood, 0);
    T.cone(0.02, 0.2, 0.26, 0.06, 0.32, P.copper, 5, [0, 1.35, 0.3]);
    // el pliego en blanco, con la pluma al lado
    T.box(0.32, -0.22, 0.1, 0.36, 0.26, 0.012, P.white, 0, [0, 0, -0.12]);
    T.beam([0.5, -0.1, 0.11], [0.6, 0.02, 0.24], 0.01, P.white, 0);
    T.cyl(0.54, -0.36, 0.12, 0.03, 0.05, P.ink, 8);
  }),
  // ── La Pequeña Detroit ──────────────────────────────────────────────────────────────────────────────────────────
  "b02-nombres-prestados": piece("«hoy está en una fuente de EPM»: nombres indígenas, «ninguno aburrá».", (T) => {
    T.box(0, 0, 0.04, 1.25, 1.05, 0.08, 0x3a3a34, 8);
    // el cerro con su pedestal arriba, sin figura
    T.cone(-0.28, 0.16, 0.3, 0.38, 0.44, 0x4f6a40, 17);
    T.box(-0.28, 0.16, 0.56, 0.1, 0.1, 0.1, P.stone, 1);
    // la fuente, con el agua y un pedestal en el centro
    T.cyl(0.3, -0.18, 0.11, 0.24, 0.06, P.stone, 1);
    T.cyl(0.3, -0.18, 0.14, 0.21, 0.01, P.water, 18);
    T.cyl(0.3, -0.18, 0.22, 0.04, 0.16, P.stone, 1);
    // el chorro que sale del pedestal y cae al tazón
    for (const s of [-1, 1]) T.beam([0.3, -0.18, 0.3], [0.3 + s * 0.14, -0.18, 0.16], 0.01, P.water, 18);
    // el camino que sube al cerro, en dos tramos
    T.box(-0.02, -0.04, 0.1, 0.22, 0.08, 0.04, P.stone, 1, [0, 0, 0.5]);
    T.box(-0.14, 0.06, 0.18, 0.18, 0.08, 0.04, P.stone, 1, [0, 0, 0.5]);
    // la placa del nombre
    T.plate(0.3, -0.44, 0.14, 0.22, 0.08, P.ink);
  }),
};
