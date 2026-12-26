// La muestra del catálogo. Los ocho mundos y la familia de Detroit y Medetroit.
import { P, kit } from "./kit.mjs";

/** Los mundos se dibujan más grandes que sus piezas: son el edificio mayor de su bahía. */
export const WORLD_SCALE = 1.3;
/* En la base del núcleo, las piezas de la muestra crecen a la medida de su lugar: en las torres de puerto, lo que
 * cabe en una repisa; en el anillo, lo de una librería; en un aro, lo de una plaza. */
const CORE_SCALE = 1.4, LIB_SCALE = 2.0, SEAT_SCALE = 2.7;

export const MUESTRA = {
  // ── Los ocho mundos ────────────────────────────────────────────────────────────────────────────────────────────────
  "init-ana-metellinum": {
    scale: WORLD_SCALE,
    from: "«Antes de la villa hubo un nombre para el río»: comunidades agrícolas del valle, el resguardo de San Lorenzo y el sitio de libres de Aná, con parroquia desde 1659.",
    parts: kit((T) => {
      // el río, con su vega cultivada a los dos lados
      for (let k = 0; k < 6; k++) T.box(-1.05 + k * 0.42, -0.28 + Math.sin(k * 1.1) * 0.16, 0.05, 0.46, 0.34, 0.06, P.water, 18);
      for (let k = 0; k < 4; k++) { T.box(-0.9 + k * 0.6, -0.78, 0.05, 0.5, 0.26, 0.08, 0x59664a, 4); for (let j = 0; j < 3; j++) T.plant(-1.05 + k * 0.6 + j * 0.16, -0.78, 0.08, 0.16, j % 2 ? P.lime : P.green); }
      // tres bohíos de tierra y paja
      for (const [x, y, s] of [[-0.75, 0.45, 1], [-0.1, 0.62, 0.85], [0.45, 0.35, 1.1]]) { T.cyl(x, y, 0.2 * s, 0.26 * s, 0.4 * s, P.earth, 17); T.ball(x, y, 0.46 * s, 0.7 * s, 0.7 * s, 0.5 * s, P.thatch, 4); T.box(x, y - 0.26 * s, 0.14 * s, 0.12 * s, 0.03, 0.24 * s, P.ink, 8); }
      // el camino de piedra y el tiestero
      for (let k = 0; k < 6; k++) T.gem(-0.95 + k * 0.33, 0.02 + (k % 2) * 0.06, 0.05, 0.2, 0.16, 0.08, k % 2 ? P.stone : 0x8a683a, 1);
      for (let k = 0; k < 3; k++) T.cyl(0.95, 0.72 - k * 0.2, 0.09, 0.08, 0.16, [P.brick, 0x8a683a, P.copper][k], 17);
      // la parroquia del sitio de libres: una capilla de tapia
      T.box(1.0, -0.1, 0.24, 0.34, 0.5, 0.46, P.cream, 1); T.box(1.0, -0.1, 0.5, 0.4, 0.56, 0.1, P.copper, 12, [0, 0.2, 0]); T.box(1.0, -0.38, 0.72, 0.03, 0.03, 0.22, P.wood, 0); T.box(1.0, -0.38, 0.76, 0.12, 0.03, 0.03, P.wood, 0);
      // el resguardo: su cerca
      for (let k = 0; k < 7; k++) T.box(-1.14 + k * 0.38, 0.9, 0.12, 0.04, 0.04, 0.24, P.wood, 0);
      T.box(0, 0.9, 0.18, 2.3, 0.03, 0.03, P.wood, 0);
    }),
  },
  b01: {
    scale: WORLD_SCALE,
    from: "El auto que hizo villa al sitio «se pregonó»; el cabildo ordenó los solares junto a la plaza, y en el octavario de la Candelaria un herrero tocaba el arpa.",
    parts: kit((T) => {
      // la plaza, empedrada, con su pila
      T.box(0, -0.2, 0.03, 2.3, 1.2, 0.06, P.stone, 1);
      T.cyl(0, -0.3, 0.1, 0.3, 0.1, P.stone, 1); T.cyl(0, -0.3, 0.16, 0.24, 0.04, P.water, 6); T.cyl(0, -0.3, 0.26, 0.05, 0.3, P.stone, 1); T.cyl(0, -0.3, 0.42, 0.13, 0.04, P.water, 6);
      // la Candelaria: nave, dos torres y teja
      T.box(0, 0.62, 0.42, 0.9, 0.6, 0.84, P.cream, 1); T.box(0, 0.62, 0.9, 1.0, 0.68, 0.12, P.copper, 12, [0.25, 0, 0]);
      for (const x of [-0.56, 0.56]) { T.box(x, 0.4, 0.62, 0.3, 0.3, 1.24, P.cream, 1); T.ball(x, 0.4, 1.34, 0.32, 0.32, 0.3, P.copper, 12); T.box(x, 0.4, 1.56, 0.03, 0.03, 0.2, P.gold, 5); T.box(x, 0.4, 1.6, 0.12, 0.03, 0.03, P.gold, 5); T.box(x, 0.24, 0.95, 0.12, 0.02, 0.2, P.ink, 8); }
      T.box(0, 0.31, 0.3, 0.26, 0.02, 0.5, P.wood, 0); T.cyl(0, 0.31, 0.72, 0.1, 0.03, P.cyan, 7, [Math.PI / 2, 0, 0]);
      // el cabildo, con su arcada y su balcón
      T.box(-0.9, -0.62, 0.36, 0.5, 0.42, 0.72, P.cream, 1); T.box(-0.9, -0.62, 0.76, 0.58, 0.5, 0.1, P.copper, 12, [0, 0.18, 0]);
      for (let k = 0; k < 3; k++) T.box(-1.06 + k * 0.16, -0.4, 0.16, 0.04, 0.04, 0.32, P.wood, 0);
      T.box(-0.9, -0.4, 0.42, 0.46, 0.1, 0.04, P.wood, 0);
      // casas de tapia alrededor
      for (const [x, y] of [[0.92, -0.62], [0.95, 0.0]]) { T.box(x, y, 0.24, 0.42, 0.4, 0.48, P.cream, 1); T.box(x, y, 0.52, 0.5, 0.48, 0.1, P.copper, 12, [0, 0.2, 0]); }
      // el arpa del herrero, en la plaza
      T.beam([0.45, -0.55, 0.06], [0.45, -0.55, 0.52], 0.04, P.wood, 0); T.beam([0.45, -0.55, 0.52], [0.72, -0.55, 0.3], 0.04, P.wood, 0); T.beam([0.45, -0.55, 0.06], [0.72, -0.55, 0.3], 0.035, P.wood, 0);
      for (let k = 0; k < 4; k++) T.beam([0.5 + k * 0.05, -0.55, 0.12 + k * 0.05], [0.5 + k * 0.05, -0.55, 0.46 - k * 0.04], 0.012, P.gold);
      // el pregón: un mástil con su tablilla
      T.box(-0.45, -0.72, 0.3, 0.03, 0.03, 0.6, P.wood, 0); T.box(-0.45, -0.72, 0.56, 0.2, 0.02, 0.14, P.white, 0);
      // el octavario: una guirnalda de banderines sobre la plaza, y las campanas
      T.beam([-1.0, -0.3, 0.9], [1.0, -0.3, 0.9], 0.012, P.wood, 0);
      for (let k = 0; k < 9; k++) T.box(-0.88 + k * 0.22, -0.3, 0.84, 0.1, 0.01, 0.1, [0xd94929, P.gold, P.cyan, P.white][k % 4], 9);
      for (const x of [-0.56, 0.56]) T.ball(x, 0.4, 1.12, 0.1, 0.1, 0.12, P.gold, 5);
      // los toldos del mercado y los faroles
      for (const x of [0.5, 0.92]) { T.box(x, -0.86, 0.3, 0.3, 0.2, 0.03, [P.white, 0xd94929][Math.round(x)], 4, [0.2, 0, 0]); for (const s of [-0.12, 0.12]) T.box(x + s, -0.86, 0.14, 0.02, 0.02, 0.28, P.wood, 0); T.box(x, -0.86, 0.1, 0.24, 0.14, 0.06, [P.gold, P.green][Math.round(x)], 4); }
      for (const [x, y] of [[-1.05, 0.1], [1.05, 0.38], [-0.3, -0.76], [0.2, 0.2]]) { T.box(x, y, 0.2, 0.02, 0.02, 0.36, P.iron, 5); T.ball(x, y, 0.4, 0.06, 0.06, 0.06, 0xffe7a3, 9); }
    }),
  },
  b02: {
    scale: WORLD_SCALE,
    from: "La Pequeña Detroit es «la ciudad puesta a producir: telares, turbinas, rieles y discos».",
    parts: kit((T) => {
      // la nave de la fábrica, con su reloj de turno
      T.box(-0.3, 0.3, 0.45, 1.6, 1.0, 0.9, P.brick, 2); T.saw(-0.3, 0.3, 0.9, 1.6, 1.0, 5);
      for (let k = 0; k < 4; k++) T.box(-0.9 + k * 0.4, -0.21, 0.5, 0.22, 0.02, 0.36, P.cyan, 3);
      T.box(-0.3, -0.22, 0.14, 0.4, 0.03, 0.28, P.ink, 8);
      T.cyl(0.38, -0.22, 0.72, 0.13, 0.03, P.white, 0, [Math.PI / 2, 0, 0]); T.box(0.38, -0.24, 0.75, 0.015, 0.01, 0.1, P.ink, 8); T.box(0.41, -0.24, 0.72, 0.07, 0.01, 0.015, P.ink, 8);
      // la chimenea
      T.cyl(0.78, 0.55, 0.9, 0.14, 1.8, P.brick, 2); T.cyl(0.78, 0.55, 1.82, 0.17, 0.08, P.soot, 8);
      // la turbina
      T.cyl(0.85, -0.3, 0.28, 0.26, 0.5, P.steel, 5, [0, Math.PI / 2, 0]); T.cyl(0.56, -0.3, 0.28, 0.12, 0.2, P.water, 6, [0, Math.PI / 2, 0]); T.box(0.85, -0.3, 0.04, 0.6, 0.5, 0.08, P.stone, 16);
      // los rieles, con un vagón
      for (const y of [-0.74, -0.6]) T.box(0, y, 0.05, 2.3, 0.03, 0.04, P.steel, 5);
      for (let k = 0; k < 8; k++) T.box(-1.05 + k * 0.3, -0.67, 0.03, 0.06, 0.22, 0.03, P.wood, 0);
      // Los faroles a lo largo de la vía
      T.rep(6, [0.42, 0, 0], (T) => { T.box(-1.05, -0.86, 0.22, 0.025, 0.025, 0.44, P.iron, 5); T.ball(-1.05, -0.86, 0.45, 0.06, 0.06, 0.06, 0xffe7a3, 9); });
      T.box(-0.6, -0.67, 0.2, 0.5, 0.2, 0.2, 0x7a4a2c, 8); for (const x of [-0.76, -0.44]) T.cyl(x, -0.67, 0.09, 0.06, 0.24, P.soot, 8, [Math.PI / 2, 0, 0]);
      // la prensa de discos: un disco recién prensado
      T.box(-1.05, -0.3, 0.2, 0.3, 0.3, 0.4, P.iron, 5); T.cyl(-1.05, -0.3, 0.44, 0.22, 0.03, P.vinyl, 8); T.cyl(-1.05, -0.3, 0.46, 0.07, 0.02, P.amber, 9); T.box(-1.05, -0.3, 0.74, 0.3, 0.3, 0.12, P.iron, 5);
      for (const x of [-1.17, -0.93]) T.box(x, -0.18, 0.56, 0.03, 0.03, 0.34, P.steel, 5);
      // los telares, por la ventana
      for (let k = 0; k < 3; k++) T.beam([-0.9 + k * 0.4, 0.82, 0.2], [-0.7 + k * 0.4, 0.82, 0.6], 0.02, [P.pink, P.cream, P.cyan][k], 4);
      // el carbón, la tubería de la turbina a la nave y los discos apilados
      for (let k = 0; k < 5; k++) T.gem(0.5 + (k % 3) * 0.12, 0.86 - Math.floor(k / 3) * 0.1, 0.12, 0.16, 0.14, 0.14, P.soot, 8);
      T.beam([0.85, -0.3, 0.52], [0.5, -0.2, 0.7], 0.05, P.copper); T.beam([0.5, -0.2, 0.7], [0.5, -0.2, 0.36], 0.05, P.copper);
      for (let k = 0; k < 4; k++) T.cyl(-1.05, -0.62, 0.1 + k * 0.03, 0.12, 0.02, k % 2 ? P.vinyl : 0x24282a, 8);
      // las ventanas del costado y las luces del turno
      for (let k = 0; k < 3; k++) T.box(0.51, 0.02 + k * 0.28, 0.5, 0.02, 0.18, 0.3, P.cyan, 3);
      for (const x of [-0.9, -0.3, 0.3]) T.ball(x, -0.22, 0.86, 0.06, 0.06, 0.06, 0xffe7a3, 9);
    }),
  },
  b03: {
    scale: WORLD_SCALE,
    from: "«En 1957 los silleteros desfilaron por primera vez de manera oficial»; La Eterna es «esa interfaz floral, que elige qué mostrar».",
    parts: kit((T) => {
      // la tarima del desfile
      T.box(0, 0, 0.08, 2.2, 1.3, 0.16, P.wood, 0);
      for (let k = 0; k < 6; k++) T.box(-1.0 + k * 0.4, -0.66, 0.1, 0.06, 0.02, 0.2, [P.pink, P.gold, P.cyan][k % 3], 9);
      // la silleta: su bastidor de madera y su disco de flores
      for (const x of [-0.42, 0.42]) T.box(x, 0.3, 0.6, 0.06, 0.06, 0.9, P.wood, 0);
      T.box(0, 0.3, 0.2, 0.9, 0.3, 0.06, P.wood, 0); T.box(0, 0.36, 1.0, 0.9, 0.05, 0.06, P.wood, 0);
      T.cyl(0, 0.22, 0.95, 0.74, 0.08, 0x2f6a45, 4, [Math.PI / 2, 0, 0]);
      for (let ring = 0; ring < 3; ring++) for (let k = 0; k < [1, 6, 11][ring]; k++) { const a = (k * 6.283) / [1, 6, 11][ring], r = [0, 0.32, 0.6][ring]; T.ball(Math.cos(a) * r, 0.16, 0.95 + Math.sin(a) * r, 0.24, 0.12, 0.24, [[P.gold], [P.pink, P.white], [0xd94929, P.amber, P.violet]][ring][k % [1, 2, 3][ring]], 4); }
      // las correas con que se carga
      for (const x of [-0.2, 0.2]) T.beam([x, 0.42, 1.0], [x, 0.5, 0.3], 0.03, P.cream, 0);
      // los canteros de la finca, detrás
      for (let k = 0; k < 3; k++) { T.box(-0.75 + k * 0.75, 0.85, 0.1, 0.6, 0.22, 0.14, P.earth, 17); for (let j = 0; j < 4; j++) T.plant(-0.97 + k * 0.75 + j * 0.15, 0.85, 0.16, 0.14, [P.pink, P.gold, P.white, P.violet][(j + k) % 4]); }
      // la vitrina: lo que la ciudad elige mostrar
      T.box(0.95, -0.25, 0.42, 0.36, 0.36, 0.52, 0xcfe9ee, 7); T.box(0.95, -0.25, 0.12, 0.42, 0.42, 0.08, P.gold, 5); T.box(0.95, -0.25, 0.7, 0.42, 0.42, 0.05, P.gold, 5); T.plant(0.95, -0.25, 0.2, 0.26, P.pink);
      T.box(-0.95, -0.25, 0.42, 0.36, 0.36, 0.52, 0xcfe9ee, 7); T.box(-0.95, -0.25, 0.12, 0.42, 0.42, 0.08, P.gold, 5); T.box(-0.95, -0.25, 0.7, 0.42, 0.42, 0.05, P.gold, 5); T.plant(-0.95, -0.25, 0.2, 0.26, P.amber);
    }),
  },
  b04: {
    scale: WORLD_SCALE,
    from: "«Medallo es la contraseña afectiva; Metrallo, la misma palabra» bajo amenaza, «con Plata o plomo como marco».",
    parts: kit((T) => {
      // la ladera: casas de ladrillo a la vista y zinc, escalonadas
      const walls = [P.brick, 0xd58a47, 0xc9683c, 0xdcc58e];
      for (let row = 0; row < 4; row++) for (let k = 0; k < 5 - row; k++) { const x = -0.9 + k * 0.42 + row * 0.2, y = 0.2 + row * 0.24, z = row * 0.32; T.box(x, y, z + 0.2, 0.36, 0.26, 0.4, walls[(row + k) % 4], 2); T.box(x, y, z + 0.42, 0.4, 0.3, 0.04, P.steel, 13); if ((row + k) % 2) T.box(x, y - 0.14, z + 0.22, 0.1, 0.02, 0.12, P.amber, 9); }
      // Los peldaños descansan en una sola fábrica por hilada; el goterón se lee de cerca.
      T.rep(1, [0, 0, 0], () => {
        for (let row = 1; row < 4; row++) {
          const height = row * 0.32;
          T.box(-0.06 - row * 0.01, 0.2 + row * 0.24, height / 2, 0.36 + (4 - row) * 0.42, 0.26, height, 0x635249, 16);
        }
      }, 2);
      for (let row = 0; row < 4; row++) T.rep(5 - row, [0.42, 0, 0], () => {
        T.box(-0.9 + row * 0.2, 0.06 + row * 0.24, 0.40 + row * 0.32, 0.40, 0.036, 0.046, 0x495451, 13);
      }, 2);
      for (let row = 0; row < 3; row++) T.beam([-1.1 + row * 0.2, 0.06 + row * 0.24, row * 0.32], [-0.98 + row * 0.2, 0.28 + row * 0.24, row * 0.32 + 0.34], 0.05, P.stone, 16);
      // el marco: una balanza, con plata en un platillo y plomo en el otro
      T.box(0.75, -0.55, 0.06, 0.5, 0.3, 0.1, P.stone, 16); T.box(0.75, -0.55, 0.62, 0.06, 0.06, 1.04, P.iron, 5); T.beam([0.3, -0.55, 1.2], [1.2, -0.55, 1.04], 0.05, P.iron);
      for (const [x, z, heavy] of [[0.32, 1.19, 0], [1.18, 1.05, 1]]) { for (const s of [-0.1, 0.1]) T.beam([x, -0.55, z], [x + s, -0.55, z - 0.36], 0.012, P.steel); T.cyl(x, -0.55, z - 0.38, 0.17, 0.03, P.steel, 5); if (heavy) for (let k = 0; k < 3; k++) T.box(x - 0.07 + k * 0.07, -0.55, z - 0.32, 0.06, 0.12, 0.07, 0x4a4f55, 8); else for (let k = 0; k < 3; k++) T.cyl(x - 0.05 + k * 0.05, -0.55, z - 0.35 + k * 0.025, 0.07, 0.02, P.silver, 7); }
      // el muro y la reja
      T.box(-0.2, -0.82, 0.22, 2.0, 0.08, 0.44, P.stone, 16); for (let k = 0; k < 9; k++) T.box(-1.1 + k * 0.24, -0.82, 0.54, 0.02, 0.02, 0.22, P.iron, 5);
      T.box(-0.2, -0.82, 0.62, 2.0, 0.02, 0.02, P.iron, 5);
      // una luz encendida en cada cuadra
      for (const [x, y, z] of [[-0.6, 0.02, 0.5], [0.1, 0.5, 1.0], [0.3, 0.02, 0.5]]) { T.box(x, y, z / 2, 0.02, 0.02, z, P.iron, 5); T.ball(x, y, z, 0.07, 0.07, 0.07, 0xffe7a3, 9); }
    }),
  },
  b05: {
    scale: WORLD_SCALE,
    from: "«Mierdallo es el crash». «Suena a 45 revoluciones» y se propaga en «galladas, bandas, colectivos y fanzines que se rompen y rebrotan».",
    parts: kit((T) => {
      // el pedestal agrietado
      T.box(-0.3, 0, 0.1, 1.2, 1.0, 0.2, 0x4a4352, 16); T.box(0.5, 0.1, 0.07, 0.6, 0.8, 0.14, 0x4a4352, 16, [0.12, 0.1, 0.2]);
      // el disco de 45, partido en dos
      T.cyl(-0.42, 0, 0.9, 0.62, 0.05, P.vinyl, 8, [Math.PI / 2, 0, 0.12]); T.cyl(-0.42, -0.03, 0.9, 0.2, 0.03, 0xd94929, 9, [Math.PI / 2, 0, 0.12]); T.cyl(-0.42, -0.05, 0.9, 0.05, 0.03, P.ink, 8, [Math.PI / 2, 0, 0.12]);
      T.box(-0.42, 0, 0.9, 0.07, 0.1, 1.4, 0x4a4352, 16, [0, 0.35, 0.12]);
      T.gem(0.22, 0.1, 0.5, 0.5, 0.06, 0.6, P.vinyl, 8, [0.3, 0.9, 0.3]); T.gem(0.5, -0.2, 0.3, 0.32, 0.05, 0.4, P.vinyl, 8, [1.1, 0.4, 0.7]);
      // los bafles
      for (const [x, h] of [[0.86, 0.9], [1.08, 0.62]]) { T.box(x, 0.5, h / 2, 0.24, 0.3, h, P.soot, 8); for (let z = 0.2; z < h; z += 0.3) T.cyl(x, 0.34, z, 0.08, 0.02, 0x4a4f55, 5, [Math.PI / 2, 0, 0]); }
      // el muro de fanzines
      T.box(-0.3, 0.82, 0.5, 1.5, 0.08, 1.0, 0x4a4352, 16);
      for (let k = 0; k < 12; k++) T.box(-0.95 + (k % 6) * 0.26, 0.77, 0.3 + Math.floor(k / 6) * 0.4 + (k % 2) * 0.05, 0.18, 0.02, 0.24, [P.white, P.pink, P.lime, 0xd94929][k % 4], k % 3 ? 0 : 9, [0, 0, (k % 3 - 1) * 0.12]);
      // lo que rebrota
      for (const [x, y] of [[-0.9, -0.5], [0.1, -0.56], [0.7, -0.3], [-0.2, 0.6], [1.05, 0.1]]) T.plant(x, y, 0.16, 0.22, P.lime);
      // la cinta y los cables por el piso
      T.beam([-1.0, -0.4, 0.22], [0.9, -0.62, 0.05], 0.03, P.pink, 9); T.beam([0.86, 0.3, 0.05], [0.2, -0.3, 0.22], 0.025, P.ink, 8);
      // el escombro, los casetes y un platillo abollado
      for (let k = 0; k < 7; k++) T.gem(-0.95 + k * 0.33, -0.7 + (k % 3) * 0.08, 0.08, 0.16, 0.14, 0.12, k % 2 ? 0x4a4352 : P.stone, 16, [k, k * 0.7, 0]);
      for (let k = 0; k < 5; k++) T.box(0.3 + k * 0.13, 0.62, 0.22 + (k % 2) * 0.03, 0.1, 0.06, 0.02, [P.white, P.pink, P.lime, 0xd94929, P.cyan][k], 0, [0, 0, k * 0.4]);
      T.cyl(1.0, -0.4, 0.5, 0.2, 0.02, P.gold, 5, [0.3, 0.2, 0]); T.box(1.0, -0.4, 0.26, 0.02, 0.02, 0.5, P.steel, 5);
      // el tambor y la guitarra, tirados
      T.cyl(0.6, -0.62, 0.22, 0.16, 0.2, 0xd94929, 0, [0.5, 0, 0.3]); T.cyl(0.6, -0.66, 0.3, 0.15, 0.02, P.white, 0, [0.5, 0, 0.3]);
      T.box(-0.75, -0.2, 0.26, 0.1, 0.5, 0.03, P.soot, 8, [0.2, 0, 0.5]); T.box(-0.85, -0.02, 0.27, 0.2, 0.2, 0.04, 0xd94929, 0, [0.2, 0, 0.5]);
    }),
  },
  b06: {
    scale: WORLD_SCALE,
    from: "Medallo City es «la Virtual Machine que corre después del crash: la ciudad vuelta relato que se reproduce en pantallas»; la Alcaldía llamó a cuidarla «para que Medellín sea de nuevo una ‘Tacita de Plata’».",
    parts: kit((T) => {
      // la tarima y el bastidor de la máquina virtual
      T.box(0, 0, 0.08, 2.3, 1.3, 0.16, P.soot, 8);
      for (const x of [-1.05, 1.05]) for (const y of [-0.5, 0.5]) T.box(x, y, 0.95, 0.07, 0.07, 1.6, P.steel, 5);
      for (const y of [-0.5, 0.5]) T.box(0, y, 1.74, 2.17, 0.07, 0.07, P.steel, 5);
      // tres pantallas: la ciudad contada tres veces
      for (const [x, rz] of [[-0.7, 0.35], [0, 0], [0.7, -0.35]]) { T.box(x, 0.42 - Math.abs(x) * 0.2, 1.05, 0.66, 0.05, 0.9, [P.pink, P.cyan, P.lime][Math.round(x / 0.7) + 1], 15, [0, 0, rz]); T.box(x, 0.45 - Math.abs(x) * 0.2, 1.05, 0.72, 0.03, 0.96, P.ink, 8, [0, 0, rz]); }
      // los estantes de la máquina
      for (let k = 0; k < 4; k++) { T.box(-0.75 + k * 0.5, -0.1, 0.4, 0.34, 0.4, 0.46, 0x1d2420, 8); for (let j = 0; j < 3; j++) T.box(-0.75 + k * 0.5, -0.31, 0.26 + j * 0.13, 0.26, 0.02, 0.05, (j + k) % 2 ? 0x6dff8a : P.cyan, 9); }
      // la tacita de plata, en su pedestal
      T.box(0, -0.5, 0.26, 0.26, 0.2, 0.2, P.ink, 8); T.cyl(0, -0.5, 0.42, 0.07, 0.03, P.silver, 7); T.cyl(0, -0.5, 0.5, 0.11, 0.14, P.silver, 7); T.box(0.13, -0.5, 0.5, 0.04, 0.02, 0.08, P.silver, 7);
      // los focos del relato
      for (const x of [-0.9, -0.3, 0.3, 0.9]) { T.beam([x, -0.5, 1.72], [x * 0.8, -0.3, 1.5], 0.05, P.ink, 8); T.ball(x * 0.8, -0.3, 1.48, 0.1, 0.1, 0.1, [P.pink, 0xffe7a3][Math.abs(Math.round(x * 3)) % 2], 10); }
      // el letrero luminoso
      T.box(0, -0.5, 1.9, 1.3, 0.06, 0.2, P.pink, 9);
      // los parlantes, la grúa de cámara y la antena
      for (const x of [-1.0, 1.0]) { T.box(x, -0.2, 0.44, 0.22, 0.24, 0.56, P.vinyl, 8); for (const z of [0.3, 0.56]) T.cyl(x, -0.33, z, 0.07, 0.02, P.violet, 5, [Math.PI / 2, 0, 0]); }
      T.box(0.55, -0.55, 0.36, 0.05, 0.05, 0.4, P.steel, 5); T.beam([0.55, -0.55, 0.56], [0.95, -0.4, 0.95], 0.03, P.steel); T.box(0.97, -0.4, 0.97, 0.1, 0.08, 0.07, P.ink, 8);
      T.ball(-0.95, 0.4, 1.9, 0.26, 0.26, 0.1, P.silver, 7); T.box(-0.95, 0.4, 1.82, 0.02, 0.02, 0.12, P.steel, 5);
      // la tira de luces del bastidor
      for (let k = 0; k < 8; k++) T.box(-0.84 + k * 0.24, 0.5, 1.68, 0.1, 0.03, 0.04, [0x6dff8a, P.pink, P.cyan, P.amber][k % 4], 10);
    }),
  },
  b07: {
    scale: WORLD_SCALE,
    from: "«El video de Medallo City empieza con Maluma en lo alto de la torre Coltejer»; es «el año en que empezaba Ruta N».",
    parts: kit((T) => {
      // la plataforma del distrito
      T.box(0, 0, 0.06, 2.3, 1.4, 0.12, 0x243a44, 16);
      // la torre Coltejer: su fuste y la aguja en que remata
      T.box(-0.55, 0.2, 1.0, 0.56, 0.44, 1.8, 0xb9c3c4, 14);
      for (let k = 0; k < 6; k++) T.box(-0.55, 0.2, 0.32 + k * 0.3, 0.6, 0.48, 0.03, P.silver, 5);
      T.box(-0.55, 0.2, 2.1, 0.5, 0.4, 0.4, 0xb9c3c4, 14, [0, 0.26, 0]); T.box(-0.42, 0.2, 2.55, 0.3, 0.36, 0.6, 0xb9c3c4, 14, [0, 0.26, 0]);
      T.gem(-0.3, 0.2, 3.05, 0.16, 0.3, 0.5, P.silver, 7); T.box(-0.3, 0.2, 3.36, 0.02, 0.02, 0.24, P.gold, 5);
      T.box(-0.55, -0.1, 0.24, 0.5, 0.2, 0.36, P.stone, 16);
      // Ruta N: los pliegues naranjas
      for (let k = 0; k < 4; k++) { T.box(0.35 + k * 0.24, 0.3, 0.42 + (k % 2) * 0.08, 0.26, 0.6, 0.72 + (k % 2) * 0.16, k % 2 ? 0xe2632b : 0xf07a35, 3, [0, (k % 2 ? 1 : -1) * 0.14, 0]); T.plant(0.35 + k * 0.24, 0.3, 0.84 + (k % 2) * 0.16, 0.12, P.green); }
      // el jardín vertical y la plazoleta
      for (let k = 0; k < 5; k++) T.box(0.3 + k * 0.2, -0.04, 0.3 + (k % 2) * 0.18, 0.14, 0.03, 0.2, P.green, 4);
      T.box(0.72, -0.42, 0.14, 1.0, 0.4, 0.04, P.stone, 16);
      // los estantes de servicios, y un cable de datos
      for (let k = 0; k < 3; k++) { T.box(0.4 + k * 0.32, -0.45, 0.36, 0.22, 0.26, 0.42, 0x1d2420, 8); for (let j = 0; j < 3; j++) T.box(0.4 + k * 0.32, -0.59, 0.24 + j * 0.12, 0.16, 0.02, 0.04, (j + k) % 2 ? 0x6dff8a : P.cyan, 9); }
      T.beam([-0.3, 0.2, 2.6], [0.9, -0.45, 0.6], 0.02, P.cyan, 9);
      // el escudo
      T.cyl(-1.0, -0.45, 0.42, 0.14, 0.04, P.gold, 5, [Math.PI / 2, 0, 0]); T.box(-1.0, -0.45, 0.2, 0.04, 0.04, 0.3, P.gold, 5);
      // el brazo robot del valle del software
      T.cyl(-0.1, -0.42, 0.2, 0.09, 0.12, P.ink, 8); T.beam([-0.1, -0.42, 0.26], [-0.02, -0.42, 0.62], 0.05, P.violet, 0); T.beam([-0.02, -0.42, 0.62], [0.16, -0.42, 0.5], 0.04, P.violet, 0); T.ball(0.18, -0.42, 0.48, 0.07, 0.07, 0.07, 0x6dff8a, 10);
      // los paneles del techo y las antenas
      for (let k = 0; k < 4; k++) T.box(0.42 + k * 0.3, -0.45, 0.6, 0.2, 0.22, 0.02, 0x1f3d6e, 14, [0.25, 0, 0]);
      for (const x of [-0.75, -0.4]) T.box(x, 0.2, 2.02, 0.015, 0.015, 0.3, P.steel, 5);
      // los puestos de trabajo, a la sombra de la torre
      for (let k = 0; k < 4; k++) { T.box(-0.95 + (k % 2) * 0.24, 0.6 - Math.floor(k / 2) * 0.2, 0.18, 0.16, 0.12, 0.12, P.white, 0); T.box(-0.95 + (k % 2) * 0.24, 0.56 - Math.floor(k / 2) * 0.2, 0.28, 0.1, 0.02, 0.07, P.cyan, 15); }
    }),
  },

  // ── La familia de Detroit y Medetroit ──────────────────────────────────────────────────────────────────────────────
  "b02-industria-textil": {
    from: "«La Manchester de Colombia y los Grandes Telares»: «esta ciudad de telares, capital y disciplina».",
    parts: kit((T) => {
      // el salón de telares: pórticos abiertos bajo su diente de sierra
      T.box(0, 0, 0.04, 1.4, 1.15, 0.08, P.stone, 16);
      for (const x of [-0.64, 0, 0.64]) for (const y of [-0.5, 0.5]) T.box(x, y, 0.62, 0.06, 0.06, 1.1, P.iron, 5);
      T.saw(0, 0, 1.16, 1.4, 1.1, 4);
      // dos telares, con su urdimbre de colores y su rollo de tela
      for (const [x, tint] of [[-0.32, 0], [0.32, 1]]) {
        for (const y of [-0.3, 0.3]) { T.box(x - 0.22, y, 0.4, 0.04, 0.04, 0.64, P.wood, 0); T.box(x + 0.22, y, 0.3, 0.04, 0.04, 0.44, P.wood, 0); }
        T.box(x - 0.22, 0, 0.72, 0.05, 0.66, 0.05, P.wood, 0); T.cyl(x + 0.22, 0, 0.5, 0.07, 0.62, [P.white, P.cream][tint], 4, [Math.PI / 2, 0, 0]);
        for (let k = 0; k < 7; k++) T.beam([x - 0.22, -0.27 + k * 0.09, 0.7], [x + 0.22, -0.27 + k * 0.09, 0.5], 0.012, [[P.pink, P.white, P.cyan], [P.gold, P.cream, 0xd94929]][tint][k % 3], 4);
        T.box(x, 0, 0.36, 0.3, 0.6, 0.03, [P.pink, P.gold][tint], 4);
      }
      // las canillas de hilo
      for (let k = 0; k < 5; k++) { T.cyl(-0.56 + k * 0.28, -0.5, 0.16, 0.05, 0.16, [P.pink, P.cyan, P.gold, P.white, P.violet][k], 4); T.cyl(-0.56 + k * 0.28, -0.5, 0.26, 0.07, 0.02, P.wood, 0); }
      // el reloj de la disciplina
      T.cyl(0, -0.56, 0.98, 0.11, 0.03, P.white, 0, [Math.PI / 2, 0, 0]); T.box(0, -0.58, 1.01, 0.015, 0.01, 0.08, P.ink, 8);
      // La fila de canillas de hilo al fondo del salón y el eje de transmisión con sus poleas, que giran
      T.rep(9, [0.13, 0, 0], (T) => { T.cyl(-0.52, 0.5, 0.12, 0.035, 0.12, [P.pink, P.cyan, P.gold][0], 4); T.cyl(-0.52, 0.5, 0.19, 0.05, 0.015, P.wood, 0); });
      T.box(0, 0.36, 1.02, 1.3, 0.03, 0.03, P.steel, 5);
      T.rep(4, [0.34, 0, 0], (T) => { T.cyl(-0.51, 0.36, 1.02, 0.06, 0.04, P.iron, 5, [0, Math.PI / 2, 0]); T.beam([-0.51, 0.33, 1.0], [-0.51, 0.3, 0.7], 0.01, 0x3a2a22, 8); T.motion("reel", -0.51, 0.36, 1.02, 0.08); });
    }),
  },
  "b02-pequena-detroit": {
    from: "«Simesa nació en 1938»: la fundición, «el taller, el acero y el turno».",
    parts: kit((T) => {
      T.box(0, 0, 0.04, 1.4, 1.15, 0.08, P.stone, 16);
      // el horno de fundición, con la boca encendida
      T.cyl(-0.38, 0.2, 0.55, 0.32, 0.94, P.brick, 2); T.cyl(-0.38, 0.2, 1.04, 0.24, 0.08, P.soot, 8); T.cyl(-0.38, 0.2, 1.2, 0.12, 0.3, P.soot, 8);
      T.box(-0.38, -0.12, 0.3, 0.26, 0.04, 0.26, 0xff953b, 10); T.box(-0.38, -0.14, 0.3, 0.34, 0.02, 0.34, P.iron, 5);
      for (const z of [0.3, 0.7]) T.cyl(-0.38, 0.2, z, 0.335, 0.05, P.iron, 5);
      // el puente grúa y la cuchara de colada
      for (const x of [-0.66, 0.66]) for (const y of [-0.46, 0.46]) T.box(x, y, 0.72, 0.06, 0.06, 1.3, P.iron, 5);
      for (const y of [-0.46, 0.46]) T.box(0, y, 1.38, 1.38, 0.07, 0.07, P.iron, 5);
      T.box(0.2, 0, 1.4, 0.1, 0.99, 0.1, P.gold, 5); T.box(0.2, -0.05, 1.3, 0.2, 0.2, 0.12, P.gold, 5);
      T.beam([0.2, -0.05, 1.24], [0.2, -0.05, 0.86], 0.02, P.steel);
      T.cyl(0.2, -0.05, 0.72, 0.13, 0.26, P.soot, 8); T.cyl(0.2, -0.05, 0.86, 0.1, 0.02, 0xff953b, 10);
      // lingotes y bobinas de acero
      for (let k = 0; k < 5; k++) T.box(0.36 + (k % 3) * 0.13, 0.4, 0.12 + Math.floor(k / 3) * 0.07, 0.11, 0.26, 0.06, P.steel, 5);
      for (const x of [0.3, 0.52]) T.cyl(x, -0.42, 0.18, 0.1, 0.16, P.steel, 5, [Math.PI / 2, 0, 0]);
      // el yunque del taller
      T.box(-0.5, -0.42, 0.14, 0.14, 0.12, 0.12, P.iron, 5); T.box(-0.5, -0.42, 0.24, 0.3, 0.12, 0.08, P.iron, 5);
      // la tarjeta del turno
      T.box(0.62, 0.0, 0.5, 0.03, 0.2, 0.3, P.wood, 0); for (let k = 0; k < 4; k++) T.box(0.6, -0.06 + (k % 2) * 0.1, 0.42 + Math.floor(k / 2) * 0.12, 0.02, 0.06, 0.08, P.white, 0);
      // las cajas de moldeo, la chatarra y las chispas de la colada
      for (let k = 0; k < 4; k++) { T.box(-0.1 + (k % 2) * 0.2, -0.38 + Math.floor(k / 2) * 0.16, 0.12, 0.16, 0.12, 0.08, P.wood, 0); T.box(-0.1 + (k % 2) * 0.2, -0.38 + Math.floor(k / 2) * 0.16, 0.165, 0.1, 0.07, 0.01, 0x3a2a22, 8); }
      for (let k = 0; k < 6; k++) T.gem(-0.56 + (k % 3) * 0.1, 0.44 - Math.floor(k / 3) * 0.08, 0.12, 0.14, 0.1, 0.12, k % 2 ? P.steel : 0x8a5a40, 5, [k, k * 0.5, 0]);
      for (let k = 0; k < 5; k++) T.ball(0.2 + Math.cos(k * 1.3) * 0.14, -0.05 + Math.sin(k * 1.3) * 0.14, 0.92 + k * 0.04, 0.03, 0.03, 0.03, 0xffe08b, 10);
      // la tolva, el riel del puente y las herramientas
      T.box(-0.38, 0.52, 0.86, 0.3, 0.14, 0.18, P.iron, 5, [0.4, 0, 0]); T.box(0.2, 0, 1.47, 0.14, 0.2, 0.05, P.soot, 8);
      for (let k = 0; k < 4; k++) T.box(0.63, -0.38 + k * 0.07, 0.3, 0.02, 0.02, 0.24, [P.steel, P.wood][k % 2], 5);
      for (const y of [-0.46, 0.46]) for (let k = 0; k < 3; k++) T.beam([-0.66 + k * 0.44, y, 0.9], [-0.22 + k * 0.44, y, 1.36], 0.025, P.iron);
    }),
  },
  "b04-medetroit": {
    from: "«Medetroit junta la fábrica que despide y el asedio, sin hacer de una la causa del otro».",
    parts: kit((T) => {
      T.box(0, 0, 0.04, 1.4, 1.15, 0.08, 0x4a4f55, 16);
      // la fábrica que despide: la nave cerrada, con el diente de sierra a medias
      T.box(-0.1, 0.18, 0.44, 1.05, 0.7, 0.8, 0x8a5a40, 2);
      for (const k of [0, 1, 3]) { T.box(-0.5 + k * 0.26, 0.18, 0.94, 0.27, 0.7, 0.1, P.stone, 13, [0, 0.52, 0]); }
      T.box(0.03, 0.18, 0.87, 0.24, 0.6, 0.05, P.soot, 8, [0.1, 0.9, 0.2]);
      // las ventanas tapiadas y el portón con su cadena
      for (let k = 0; k < 4; k++) T.box(-0.48 + k * 0.26, -0.18, 0.56, 0.16, 0.02, 0.24, k === 2 ? P.ink : 0x6b5132, k === 2 ? 8 : 0);
      T.box(-0.1, -0.18, 0.2, 0.36, 0.03, 0.34, P.iron, 5); T.beam([-0.26, -0.21, 0.3], [0.06, -0.21, 0.16], 0.02, P.steel);
      T.cyl(-0.1, -0.22, 0.22, 0.04, 0.03, P.gold, 5, [Math.PI / 2, 0, 0]);
      // la chimenea fría, con un tramo caído
      T.cyl(0.52, 0.38, 0.6, 0.11, 1.2, 0x8a5a40, 2); T.cyl(0.36, -0.4, 0.12, 0.11, 0.5, 0x8a5a40, 2, [0, Math.PI / 2, 0.5]);
      // la reja de afuera
      for (let k = 0; k < 8; k++) T.box(-0.63 + k * 0.18, -0.54, 0.26, 0.02, 0.02, 0.44, P.iron, 5);
      T.box(0, -0.54, 0.44, 1.3, 0.02, 0.02, P.iron, 5);
      // la maleza, y los telares parados bajo un toldo
      for (const [x, y] of [[-0.6, -0.4], [0.62, -0.1], [0.6, 0.1], [-0.62, 0.5]]) T.plant(x, y, 0.08, 0.18, 0x9a9340);
      T.box(-0.5, 0.5, 0.2, 0.3, 0.2, 0.24, P.wood, 0); T.box(-0.5, 0.5, 0.36, 0.38, 0.28, 0.03, 0x66704a, 4, [0.1, 0, 0]);
      // el aviso de cierre
      T.box(0.42, -0.19, 0.5, 0.2, 0.02, 0.14, P.white, 0);
      // los barriles, las cajas sin despachar y el charco
      for (let k = 0; k < 3; k++) T.cyl(0.5 - k * 0.14, 0.05 - (k % 2) * 0.12, 0.17, 0.06, 0.18, [0x8a5a40, 0x4a6a8a, 0x8a5a40][k], 5);
      for (let k = 0; k < 5; k++) T.box(-0.56 + (k % 3) * 0.13, -0.38 + Math.floor(k / 3) * 0.02, 0.13 + Math.floor(k / 3) * 0.1, 0.12, 0.12, 0.1, P.wood, 0);
      T.cyl(0.18, -0.4, 0.085, 0.16, 0.01, 0x355a66, 6);
      // los vidrios rotos del costado y las tejas caídas
      for (let k = 0; k < 3; k++) T.box(0.43, 0.0 + k * 0.2, 0.56, 0.02, 0.12, 0.2, k === 1 ? P.cyan : P.ink, k === 1 ? 3 : 8);
      for (let k = 0; k < 4; k++) T.box(-0.3 + k * 0.2, -0.3 - (k % 2) * 0.06, 0.1, 0.12, 0.08, 0.02, P.stone, 13, [0.1 * k, 0, k]);
      // el reloj parado
      T.cyl(-0.42, -0.19, 0.74, 0.08, 0.02, P.white, 0, [Math.PI / 2, 0, 0]); T.box(-0.42, -0.21, 0.74, 0.05, 0.01, 0.012, P.ink, 8, [0, 0.6, 0]);
    }),
  },
  "ext-detroit": {
    scale: CORE_SCALE,
    from: "«Detroit es el espejo fabril: el taller, el ensamblaje y el tiempo de trabajo».",
    parts: kit((T) => {
      T.box(0, 0, 0.04, 0.8, 0.5, 0.08, P.gold, 5);
      // la línea de ensamblaje: tres carrocerías a medio hacer
      T.box(0, -0.06, 0.14, 0.74, 0.16, 0.05, P.soot, 8);
      for (let k = 0; k < 3; k++) { T.box(-0.24 + k * 0.24, -0.06, 0.21 + k * 0.01, 0.18, 0.13, 0.06 + k * 0.03, [P.steel, 0x7dbbcb, 0xd37859][k], 0); if (k) T.box(-0.24 + k * 0.24, -0.06, 0.29 + k * 0.02, 0.1, 0.11, 0.04, P.glass, 3); }
      // el taller, con su diente de sierra
      T.box(0, 0.14, 0.3, 0.7, 0.16, 0.44, P.brick, 2); T.saw(0, 0.14, 0.52, 0.7, 0.16, 3);
      // el reloj del tiempo de trabajo
      T.box(0.3, -0.2, 0.36, 0.05, 0.05, 0.56, P.iron, 5); T.cyl(0.3, -0.23, 0.66, 0.1, 0.03, P.white, 0, [Math.PI / 2, 0, 0]); T.box(0.3, -0.25, 0.69, 0.012, 0.01, 0.07, P.ink, 8);
    }),
  },
  "mod-medetroit": {
    scale: LIB_SCALE,
    from: "«Medetroit es la Medellín que se sueña Detroit, y une La Pequeña Detroit con Metrallo».",
    parts: kit((T) => {
      // la tarjeta, con sus contactos
      T.box(0, 0, 0.05, 0.56, 0.11, 0.08, P.gold, 5); T.box(0, 0, 0.48, 0.74, 0.07, 0.78, P.soot, 8);
      // de un lado, el diente de la fábrica; del otro, la ladera
      T.box(-0.2, -0.05, 0.3, 0.26, 0.03, 0.3, P.brick, 2); T.box(-0.26, -0.05, 0.5, 0.13, 0.03, 0.08, P.stone, 13, [0, 0.52, 0]); T.box(-0.13, -0.05, 0.5, 0.13, 0.03, 0.08, P.stone, 13, [0, 0.52, 0]);
      for (let k = 0; k < 3; k++) T.box(0.14 + k * 0.08, -0.05, 0.2 + k * 0.1, 0.1, 0.03, 0.1, [0xd58a47, P.brick, 0xdcc58e][k], 2);
      // el puente que las une, y el parlante en medio
      T.beam([-0.2, -0.06, 0.62], [0.26, -0.06, 0.62], 0.03, P.gold); T.cyl(0.02, -0.06, 0.74, 0.1, 0.03, P.violet, 5, [Math.PI / 2, 0, 0]); T.cyl(0.02, -0.08, 0.74, 0.04, 0.02, P.ink, 8, [Math.PI / 2, 0, 0]);
      for (const x of [-0.2, 0.26]) T.box(x, -0.06, 0.56, 0.025, 0.025, 0.12, P.gold, 5);
    }),
  },
  "kext-detroit": {
    scale: CORE_SCALE,
    from: "«El kernel de Detroit lleva Fábrica, Ferrocarril y Chronos: producir, circular y coordinar el tiempo».",
    parts: kit((T) => {
      T.cyl(0, 0, 0.1, 0.32, 0.2, P.gold, 5); T.gem(0, 0, 0.72, 0.34, 0.34, 0.76, P.gold, 7);
      // Fábrica: un diente de sierra con su chimenea
      T.box(-0.3, 0, 0.3, 0.2, 0.18, 0.16, P.brick, 2); T.box(-0.3, 0, 0.41, 0.2, 0.18, 0.05, P.stone, 13, [0, 0.52, 0]); T.cyl(-0.38, 0, 0.44, 0.03, 0.24, P.brick, 2);
      // Ferrocarril: un tramo de vía con su locomotora
      for (const y of [-0.3, -0.24]) T.box(0, y, 0.22, 0.44, 0.015, 0.02, P.steel, 5);
      T.box(0, -0.27, 0.28, 0.2, 0.08, 0.09, P.soot, 8); T.cyl(0.06, -0.27, 0.35, 0.02, 0.06, P.soot, 8);
      // Chronos: un reloj
      T.box(0.32, 0, 0.36, 0.03, 0.03, 0.28, P.iron, 5); T.cyl(0.32, -0.03, 0.52, 0.09, 0.03, P.white, 0, [Math.PI / 2, 0, 0]); T.box(0.32, -0.05, 0.55, 0.012, 0.01, 0.06, P.ink, 8);
    }),
  },
  "io-detroit": {
    scale: CORE_SCALE,
    from: "«Escape, Cuerpo y Techno entran por aquí, frente al taller, el ensamblaje y el reloj».",
    parts: kit((T) => {
      T.box(0, 0, 0.03, 0.74, 0.3, 0.06, P.vinyl, 8);
      for (const x of [-0.33, 0.33]) T.box(x, 0, 0.36, 0.07, 0.1, 0.66, P.gold, 5);
      T.box(0, 0, 0.72, 0.73, 0.1, 0.07, P.gold, 5);
      // Escape: un tubo acodado
      T.cyl(-0.2, 0, 0.3, 0.04, 0.4, P.steel, 5); T.cyl(-0.2, -0.08, 0.5, 0.04, 0.16, P.steel, 5, [Math.PI / 2, 0, 0]); T.ball(-0.2, -0.18, 0.5, 0.07, 0.05, 0.07, 0x9fb0b0, 7);
      // Cuerpo: un bombo, que late
      T.cyl(0, -0.02, 0.36, 0.11, 0.1, P.brick, 0, [Math.PI / 2, 0, 0]); T.cyl(0, -0.08, 0.36, 0.09, 0.02, 0xffe7a3, 10, [Math.PI / 2, 0, 0]);
      // Techno: un disco en su plato
      T.cyl(0.2, 0, 0.26, 0.1, 0.04, P.steel, 5); T.cyl(0.2, 0, 0.3, 0.09, 0.02, P.vinyl, 8); T.cyl(0.2, 0, 0.32, 0.03, 0.01, 0xff4fd8, 10);
      T.beam([0.3, 0.02, 0.3], [0.22, -0.03, 0.34], 0.012, P.gold);
    }),
  },
  "cpu-fabricacion": {
    scale: SEAT_SCALE,
    from: "«Fabricación es producir en serie, también imágenes y discos»: «el estudio, la selección, el prensado y la distribución».",
    parts: kit((T) => {
      T.box(0, 0, 0.1, 0.46, 0.44, 0.12, 0x3a4144, 5);
      // la banda, con tres discos iguales en serie
      T.box(0, -0.06, 0.18, 0.44, 0.14, 0.03, P.soot, 8);
      for (let k = 0; k < 3; k++) { T.cyl(-0.14 + k * 0.14, -0.06, 0.21, 0.055, 0.015, P.vinyl, 8); T.cyl(-0.14 + k * 0.14, -0.06, 0.222, 0.018, 0.01, P.amber, 9); }
      // la prensa
      for (const x of [-0.07, 0.07]) T.box(x, 0.12, 0.3, 0.025, 0.025, 0.3, P.steel, 5);
      T.box(0, 0.12, 0.46, 0.2, 0.08, 0.05, P.iron, 5); T.box(0, 0.06, 0.34, 0.12, 0.12, 0.06, P.iron, 5);
      // el control
      T.box(0.17, 0.14, 0.24, 0.08, 0.06, 0.14, P.ink, 8); T.ball(0.17, 0.1, 0.28, 0.03, 0.03, 0.03, 0x6dff8a, 10);
    }),
  },
};
