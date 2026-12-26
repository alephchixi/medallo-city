// Las doce piezas que entraron después de congelar la consola. Cada una, como las demás, es un juego de formas
// atado a una frase de su título o de su resumen. Nada es una figura de persona: donde la semilla habla de gente,
// la forma es lo que llevaba, lo que escribió o donde vivió.
import { P, piece } from "./kit.mjs";

const SOIL = 0x5a4a34, SLAB = 0x2b3330, RED = 0x8a2a2a;

export const PIEZAS_1 = {
  // ── Sitio de Aná ────────────────────────────────────────────────────────────────────────────────────────────────
  "ana-relacion-1541": piece("«tocaron sus atambores é bocinas»: el escribano de la hueste «dio fe» de la entrada y dejó «el primer registro escrito del valle».", (T) => {
    T.box(0, 0, 0.04, 1.25, 1.05, 0.08, SOIL, 17);
    // el toldo de campaña
    for (const [x, y] of [[-0.42, -0.26], [0.42, -0.26], [-0.42, 0.34], [0.42, 0.34]]) T.box(x, y, 0.43, 0.04, 0.04, 0.7, P.wood, 0);
    T.wedge(0, 0.04, 0.87, 1.0, 0.76, 0.18, P.cream, 0);
    // la mesa del escribano, el pliego y el tintero
    T.box(0, 0.06, 0.3, 0.5, 0.32, 0.04, P.wood, 0);
    for (const s of [-1, 1]) T.box(s * 0.2, 0.06, 0.18, 0.04, 0.28, 0.2, P.wood, 0);
    T.box(-0.06, 0.06, 0.326, 0.26, 0.2, 0.012, P.white, 0, [0, 0, 0.15]);
    T.cyl(0.17, 0.1, 0.35, 0.03, 0.06, P.ink, 8);
    T.beam([0.17, 0.1, 0.37], [0.25, 0.15, 0.56], 0.012, P.white, 0);
    // los tambores de quienes vieron llegar a la avanzada
    for (const [x, y, r] of [[-0.3, -0.38, 0.1], [-0.08, -0.4, 0.08]]) { T.cyl(x, y, 0.19, r, 0.22, 0x8a683a, 0); T.cyl(x, y, 0.31, r * 1.04, 0.02, P.cream, 0); }
    T.cone(0.3, -0.38, 0.14, 0.05, 0.12, P.thatch, 0, [0, 1.2, 0.4]);
  }),
  "ana-sal-caminos": piece("«Por el valle pasaba sal»: caminos de peña tajada, bohíos como depósitos y «muy grandes acequias de agua, hechas á mano».", (T) => {
    T.box(0, 0, 0.04, 1.25, 1.05, 0.08, SOIL, 17);
    // la fuente salada y sus panes de sal
    T.cyl(-0.4, 0.3, 0.09, 0.15, 0.03, P.water, 18);
    T.ring(-0.4, 0.3, 0.1, 0.17, 0.035, P.stone, 10, 1);
    for (let k = 0; k < 6; k++) T.cone(-0.12 + (k % 3) * 0.13, 0.38 - Math.floor(k / 3) * 0.13, 0.15, 0.055, 0.14, P.white, 0);
    // el camino de peña tajada, entre sus dos cortes
    for (let k = 0; k < 7; k++) T.box(-0.5 + k * 0.17, -0.02, 0.095 + k * 0.01, 0.16, 0.26, 0.03, k % 2 ? P.stone : 0x7d8a80, 1);
    for (const s of [-1, 1]) T.box(0, -0.02 + s * 0.17, 0.14, 1.1, 0.05, 0.12, 0x59664a, 1);
    // la acequia hecha a mano
    T.box(0, -0.38, 0.085, 1.15, 0.1, 0.02, P.water, 18);
    for (const s of [-1, 1]) T.box(0, -0.38 + s * 0.07, 0.1, 1.15, 0.03, 0.05, P.stone, 1);
    // un bohío como depósito
    T.cyl(0.44, 0.34, 0.2, 0.13, 0.24, P.earth, 17);
    T.cone(0.44, 0.34, 0.43, 0.18, 0.22, P.thatch, 4);
  }),
  "ana-nutabes-tahamies": piece("Un pueblo Tahamí «de la otra banda del rio»: «La conquista tuvo un borde que no cedió».", (T) => {
    T.box(0, 0, 0.04, 1.25, 1.05, 0.08, SOIL, 17);
    // el río, y la otra banda
    T.box(0, -0.2, 0.085, 1.25, 0.26, 0.02, P.water, 18);
    // la empalizada
    for (let k = 0; k < 11; k++) T.box(-0.55 + k * 0.11, 0.02, 0.2 + (k % 2) * 0.02, 0.035, 0.035, 0.26 + (k % 2) * 0.04, P.wood, 0);
    T.box(0, 0.02, 0.22, 1.14, 0.02, 0.02, P.wood, 0);
    // dos bohíos, detrás
    for (const [x, s] of [[-0.3, 1], [0.28, 0.85]]) { T.cyl(x, 0.32, 0.08 + 0.13 * s, 0.17 * s, 0.26 * s, P.earth, 17); T.cone(x, 0.32, 0.08 + 0.38 * s, 0.23 * s, 0.24 * s, P.thatch, 4); }
    // de este lado, solo la orilla
    T.gem(0.05, -0.43, 0.14, 0.12, 0.12, 0.14, P.stone, 1);
  }),
  "ana-yanaconas": piece("«indios christianos de servicio de los españoles»: lo andino llegó al valle con la conquista.", (T) => {
    T.box(0, 0, 0.04, 1.25, 1.05, 0.08, SOIL, 17);
    // el camino
    for (let k = 0; k < 6; k++) T.gem(-0.5 + k * 0.2, -0.3 + (k % 2) * 0.04, 0.1, 0.16, 0.14, 0.05, k % 2 ? P.stone : 0x8a683a, 1);
    // los fardos en sus armazones, en fila: la carga, sin quien la lleva
    for (let k = 0; k < 4; k++) {
      const x = -0.44 + k * 0.26;
      for (const d of [0, 0.1]) T.box(x + d, 0.12, 0.2, 0.03, 0.03, 0.24, P.wood, 0);
      T.box(x + 0.05, 0.12, 0.33, 0.16, 0.14, 0.14, [P.thatch, 0x8a683a, P.cream, P.copper][k], 0);
      T.beam([x - 0.02, 0.12, 0.28], [x + 0.12, 0.12, 0.38], 0.012, P.ink, 8);
    }
    // el mojón del límite, que quedaba lejos de este valle
    T.box(0.5, -0.38, 0.22, 0.1, 0.1, 0.28, P.stone, 1);
    T.gem(0.5, -0.38, 0.42, 0.1, 0.1, 0.12, P.gold, 7);
  }),
  "ana-caribe": piece("«tan carniceros y caribes»: «Caribe es aquí una acusación antes que un pueblo».", (T) => {
    T.box(0, 0, 0.04, 1.25, 1.05, 0.08, SOIL, 17);
    // el rótulo en su poste, con el sello encima
    T.box(0, 0.14, 0.43, 0.06, 0.06, 0.7, P.wood, 0);
    T.box(0, 0.1, 0.62, 0.56, 0.04, 0.26, P.cream, 0);
    T.plate(0, 0.075, 0.62, 0.46, 0.16, P.ink);
    T.cyl(0, 0.14, 0.8, 0.09, 0.03, RED, 5);
    // tres pueblos señalados: mojones sin nombre
    for (const [x, y] of [[-0.36, -0.24], [0, -0.32], [0.36, -0.24]]) { T.cyl(x, y, 0.1, 0.07, 0.04, P.stone, 1); T.gem(x, y, 0.19, 0.08, 0.08, 0.14, RED, 7); }
  }),
  // ── la Villa ────────────────────────────────────────────────────────────────────────────────────────────────────
  "b01-esclavizacion-libertad": piece("«372 compraventas» y dos «cartas de libertad»: «La villa fue mercado y fue tribunal».", (T) => {
    T.box(0, 0, 0.04, 1.25, 1.05, 0.08, 0x3a3a34, 8);
    // la mesa del escribano y su protocolo cerrado
    T.box(-0.3, 0.1, 0.3, 0.44, 0.3, 0.04, P.wood, 0);
    for (const s of [-1, 1]) T.box(-0.3 + s * 0.18, 0.1, 0.18, 0.04, 0.26, 0.2, P.wood, 0);
    T.box(-0.3, 0.1, 0.36, 0.24, 0.18, 0.08, 0x5a2f24, 0);
    T.box(-0.3, 0.1, 0.406, 0.2, 0.14, 0.012, P.gold, 5);
    // el estrado, con su barandilla
    T.box(0.3, 0.15, 0.14, 0.5, 0.4, 0.12, P.wood, 0);
    for (let k = 0; k < 5; k++) T.box(0.1 + k * 0.1, -0.04, 0.3, 0.025, 0.025, 0.2, P.wood, 0);
    T.box(0.3, -0.04, 0.41, 0.46, 0.04, 0.03, P.wood, 0);
    // dos cartas de libertad, con su sello
    for (const s of [0, 1]) { T.box(0.22 + s * 0.17, 0.2, 0.206, 0.12, 0.16, 0.01, P.white, 0, [0, 0, 0.2 - s * 0.4]); T.cyl(0.22 + s * 0.17, 0.15, 0.218, 0.02, 0.012, RED, 5); }
  }),
  // ── La Pequeña Detroit ──────────────────────────────────────────────────────────────────────────────────────────
  "b02-acueductos-comunitarios": piece("«acueductos comunitarios que han durado 20, 30 y hasta 70 años»: «la gente resolvió por su cuenta el agua».", (T) => {
    T.box(0, 0, 0.04, 1.25, 1.05, 0.08, SLAB, 8);
    // la ladera, la bocatoma y el tanque
    T.box(0, 0.26, 0.2, 1.15, 0.5, 0.2, 0x59664a, 4, [0.25, 0, 0]);
    T.box(0.32, 0.42, 0.4, 0.14, 0.1, 0.06, P.water, 18);
    T.cyl(-0.05, 0.36, 0.5, 0.14, 0.24, P.stone, 16);
    T.cyl(-0.05, 0.36, 0.63, 0.15, 0.02, P.steel, 5);
    T.beam([0.32, 0.42, 0.42], [-0.05, 0.36, 0.58], 0.02, P.ink, 8);
    // las mangueras, a tres casas
    for (const [x, y] of [[-0.42, -0.3], [0, -0.36], [0.42, -0.3]]) { T.house(x, y, 0.24, 0.2, 0.16, P.cream, P.copper, 12, 0.08); T.beam([-0.05, 0.36, 0.4], [x, y + 0.1, 0.2], 0.015, P.ink, 8); }
    // el cuaderno de los acuerdos
    T.box(0.5, 0.02, 0.1, 0.16, 0.12, 0.025, P.cream, 0, [0, 0, 0.3]);
  }),
  // ── Metrallo ────────────────────────────────────────────────────────────────────────────────────────────────────
  "b04-parlache": piece("«un dialecto social de carácter argótico»: «La ciudad cambió de léxico desde abajo».", (T) => {
    T.box(0, 0, 0.04, 1.25, 1.05, 0.08, SLAB, 8);
    // el muro del barrio
    T.box(0, 0.28, 0.4, 1.0, 0.14, 0.64, P.brick, 2);
    // el diccionario abierto, apoyado en el muro
    for (const s of [-1, 1]) { T.box(s * 0.16, 0.04, 0.3, 0.3, 0.03, 0.38, P.cream, 0, [0.35, 0, s * 0.25]); T.box(s * 0.16, 0.015, 0.3, 0.22, 0.012, 0.28, P.ink, 11, [0.35, 0, s * 0.25]); }
    T.box(0, 0.08, 0.3, 0.03, 0.05, 0.4, RED, 0, [0.35, 0, 0]);
    // las palabras que saltan el muro
    for (let k = 0; k < 5; k++) T.box(-0.4 + k * 0.2, 0.2, 0.82 + (k % 2) * 0.08, 0.14, 0.02, 0.05, [P.lime, P.pink, P.amber, P.cyan, P.gold][k], 10);
    T.speaker(0.42, -0.3, 0.34, 0.22);
    T.motion("speaker", 0.42, -0.3, 0.2, 0.2);
  }),
  // ── Mierdallo ───────────────────────────────────────────────────────────────────────────────────────────────────
  "b05-moravia": piece("«una montaña de 30 metros»: «ranchos que se volvieron viviendas» y el «Centro de Desarrollo Cultural de Moravia».", (T) => {
    T.box(0, 0, 0.04, 1.25, 1.05, 0.08, SLAB, 8);
    // el morro
    T.ball(-0.2, 0.14, 0.2, 0.86, 0.68, 0.5, 0x5b5a4a, 17);
    T.ball(-0.25, 0.18, 0.4, 0.58, 0.48, 0.38, 0x6b6452, 17);
    T.ball(-0.28, 0.2, 0.56, 0.32, 0.28, 0.24, 0x59664a, 4);
    // lo que la montaña guarda
    for (let k = 0; k < 8; k++) T.box(-0.5 + ((k * 37) % 55) / 100, -0.12 + ((k * 53) % 45) / 100, 0.34 + ((k * 29) % 16) / 100, 0.05, 0.05, 0.03, [0xd94929, P.cyan, P.gold, P.white][k % 4], 0, [0.3, 0.2, k]);
    // los ranchos de la ladera
    for (const [x, y, z] of [[-0.45, -0.14, 0.3], [-0.12, -0.18, 0.36], [0.06, 0.3, 0.38], [-0.5, 0.3, 0.32]]) { T.box(x, y, z, 0.14, 0.12, 0.1, P.wood, 0); T.box(x, y, z + 0.065, 0.17, 0.15, 0.02, P.steel, 13, [0.15, 0, 0]); }
    // el centro cultural, de ladrillo, con su patio
    T.box(0.42, -0.26, 0.2, 0.34, 0.4, 0.24, P.brick, 2);
    T.box(0.42, -0.26, 0.33, 0.2, 0.24, 0.03, P.cream, 0);
    T.plant(0.42, -0.26, 0.34, 0.14);
    T.box(0.42, 0.0, 0.16, 0.22, 0.1, 0.16, P.brick, 2);
  }),
  // ── Medellinnovation ────────────────────────────────────────────────────────────────────────────────────────────
  "b07-ruta-n": piece("«centro de innovación y negocios»: un «ranking oficial de la innovación de Medellín».", (T) => {
    T.box(0, 0, 0.04, 1.25, 1.05, 0.08, SLAB, 8);
    // el complejo: tres cuerpos con fachada de pantalla
    for (const [x, w, hh, c] of [[-0.36, 0.3, 0.7, P.cyan], [0, 0.34, 0.95, 0x7fe9f0], [0.36, 0.3, 0.6, P.cyan]]) {
      T.box(x, 0.24, 0.08 + hh / 2, w, 0.3, hh, P.glass, 14);
      T.box(x, 0.08, 0.08 + hh / 2, w * 0.86, 0.02, hh * 0.86, c, 15);
      T.box(x, 0.24, 0.1 + hh, w + 0.04, 0.34, 0.04, P.steel, 5);
    }
    for (const x of [-0.18, 0.18]) T.box(x, 0.24, 0.45, 0.1, 0.12, 0.06, P.steel, 5);
    // el tablero de puestos
    T.box(0, -0.32, 0.34, 0.7, 0.05, 0.44, P.ink, 8);
    for (let k = 0; k < 5; k++) T.box(-0.035 * k, -0.35, 0.5 - k * 0.075, 0.58 - k * 0.07, 0.02, 0.045, [P.gold, P.silver, P.copper, P.cyan, P.cyan][k], 10);
    for (const s of [-1, 1]) T.box(s * 0.3, -0.32, 0.1, 0.04, 0.04, 0.06, P.steel, 5);
  }),
  "b07-distrito-cti": piece("«se organiza como Distrito Especial de Ciencia, Tecnología e Innovación»: «el municipio pasa a ser distrito por norma».", (T) => {
    T.box(0, 0, 0.04, 1.25, 1.05, 0.08, SLAB, 8);
    // el atril, con el pliego y su sello
    T.box(0, 0.02, 0.3, 0.1, 0.1, 0.44, P.steel, 5);
    T.box(0, 0.0, 0.56, 0.46, 0.3, 0.03, P.wood, 0, [0.5, 0, 0]);
    T.box(0, -0.02, 0.59, 0.34, 0.22, 0.012, P.white, 0, [0.5, 0, 0]);
    T.cyl(0.1, -0.07, 0.575, 0.045, 0.02, P.gold, 5, [0.5, 0, 0]);
    // los dos mojones del distrito
    for (const s of [-1, 1]) { T.box(s * 0.45, -0.32, 0.22, 0.1, 0.1, 0.28, P.stone, 16); T.gem(s * 0.45, -0.32, 0.42, 0.09, 0.09, 0.12, P.cyan, 7); }
    // comunas y corregimientos: la retícula que la ley deja igual
    for (let k = 0; k < 4; k++) for (let n = 0; n < 2; n++) T.box(-0.3 + k * 0.2, 0.3 + n * 0.14, 0.1, 0.16, 0.1, 0.03, (k + n) % 2 ? P.cyan : 0x2f6a70, 15);
  }),
  "b07-siata": piece("«un proyecto de Ciencia y Tecnología»: sensores, modelos de pronóstico y avisos. «El valle se oye también con instrumentos».", (T) => {
    T.box(0, 0, 0.04, 1.25, 1.05, 0.08, SLAB, 8);
    // el radar, en su torre
    T.box(-0.32, 0.22, 0.5, 0.12, 0.12, 0.84, P.steel, 5);
    T.box(-0.32, 0.22, 0.94, 0.3, 0.3, 0.04, P.steel, 5);
    T.ball(-0.32, 0.22, 1.1, 0.32, 0.32, 0.3, P.white, 0);
    // la antena
    T.box(-0.08, 0.22, 0.38, 0.03, 0.03, 0.6, P.steel, 5);
    for (let k = 0; k < 3; k++) T.box(-0.08, 0.22, 0.4 + k * 0.12, 0.2 - k * 0.04, 0.02, 0.02, P.silver, 5);
    // la quebrada y su estación de nivel, con su panel
    T.box(0.25, -0.25, 0.085, 0.7, 0.2, 0.02, P.water, 18, [0, 0, 0.25]);
    T.box(0.42, -0.02, 0.3, 0.04, 0.04, 0.44, P.steel, 5);
    T.box(0.42, -0.02, 0.56, 0.14, 0.1, 0.1, P.cream, 0);
    T.box(0.42, -0.02, 0.66, 0.2, 0.14, 0.015, 0x1b2a4a, 15, [0.5, 0, 0]);
    T.beam([0.42, -0.02, 0.5], [0.3, -0.2, 0.12], 0.012, P.ink, 8);
    // la alarma
    T.box(0.02, -0.42, 0.24, 0.03, 0.03, 0.32, P.steel, 5);
    T.cone(0.02, -0.42, 0.45, 0.07, 0.1, 0xd94929, 10);
  }),
};
