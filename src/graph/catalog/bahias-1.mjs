// Las piezas de la Villa, la Pequeña Detroit y La Eterna. Cada forma toma de su resumen lo que tiene cuerpo; lo
// que es cifra o fecha no se dibuja. Medida: hasta 1,4 de ancho y 1,3 de fondo, para la rejilla de 1,5.
import { P, piece } from "./kit.mjs";

const pi = Math.PI;

export const BAHIAS_1 = {
  // ── La Villa ────────────────────────────────────────────────────────────────────────────────────────────────────
  "b01-arrieria-huasca": piece("Antes del disco, en Guanteros se bailaba «con tiples y guache»; Octavio Mesa grabó «La pelea con el diablo», en Delujo.", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.1, 0.08, P.earth, 17);
    // el tiple, de pie en su atril
    T.box(-0.35, 0.1, 0.42, 0.34, 0.08, 0.42, P.wood, 0); T.cyl(-0.35, 0.05, 0.42, 0.06, 0.02, P.ink, 8, [pi / 2, 0, 0]);
    T.box(-0.35, 0.1, 0.86, 0.07, 0.05, 0.5, 0x5a3c28, 0); T.box(-0.35, 0.1, 1.14, 0.1, 0.06, 0.08, 0x5a3c28, 0);
    for (let k = 0; k < 4; k++) T.box(-0.39 + k * 0.026, 0.05, 0.78, 0.008, 0.008, 0.88, P.silver, 5);
    T.beam([-0.5, 0.25, 0.08], [-0.35, 0.16, 0.5], 0.03, P.wood, 0); T.beam([-0.2, 0.25, 0.08], [-0.35, 0.16, 0.5], 0.03, P.wood, 0);
    // el guache, una caña con su sonido de semillas
    T.cyl(0.05, -0.2, 0.18, 0.05, 0.36, 0xc9a46a, 0, [0, pi / 2, 0.4]); for (const s of [-1, 1]) T.cyl(0.05 + s * 0.17, -0.2 + s * 0.07, 0.18, 0.055, 0.02, P.copper, 5, [0, pi / 2, 0.4]);
    // el LP del diablo, en su funda
    T.box(0.45, 0.25, 0.32, 0.5, 0.04, 0.5, 0xb3322a, 0, [0.12, 0, -0.3]); T.cyl(0.45, 0.2, 0.32, 0.16, 0.02, 0xe8dcb0, 9, [pi / 2 - 0.12, 0, -0.3]);
    T.disc(0.42, -0.25, 0.1, 0.22, P.gold);
    // las alforjas del camino, cerradas
    for (const s of [-1, 1]) T.box(0.05 + s * 0.16, 0.42, 0.18, 0.22, 0.2, 0.28, 0x8e6a3c, 2);
    T.box(0.05, 0.42, 0.34, 0.5, 0.24, 0.05, 0xc9a46a, 4);
  }),
  "b01-capitalidad": piece("«Desde 1826 la capital de Antioquia está en Medellín. Allí se imprime y se calla lo impreso».", (T) => {
    T.box(0, 0, 0.05, 1.35, 1.15, 0.1, P.stone, 1);
    // la prensa de imprenta, con su husillo
    for (const x of [-0.6, -0.12]) T.box(x, 0.18, 0.5, 0.08, 0.36, 0.9, P.iron, 5);
    T.box(-0.36, 0.18, 0.96, 0.62, 0.4, 0.1, P.iron, 5); T.cyl(-0.36, 0.18, 0.72, 0.05, 0.42, P.steel, 5);
    T.box(-0.36, 0.18, 0.5, 0.44, 0.32, 0.06, P.iron, 5); T.box(-0.36, 0.18, 0.3, 0.5, 0.36, 0.05, P.white, 0);
    T.beam([-0.36, 0.18, 1.02], [-0.06, 0.18, 1.16], 0.04, P.wood, 0);
    // la caja de tipos, con sus casillas
    T.box(0.32, 0.25, 0.3, 0.6, 0.44, 0.4, P.wood, 0);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) T.box(0.12 + i * 0.1, 0.1 + j * 0.13, 0.51, 0.08, 0.1, 0.02, (i + j) % 3 ? P.silver : P.ink, 5);
    // la puerta del diario, cerrada con su tabla cruzada
    T.box(0.3, -0.4, 0.36, 0.46, 0.08, 0.72, P.cream, 1); T.box(0.3, -0.45, 0.3, 0.26, 0.04, 0.5, 0x5a3c28, 0);
    T.box(0.3, -0.48, 0.32, 0.4, 0.04, 0.06, P.wood, 0, [0, 0.6, 0]); T.box(0.3, -0.48, 0.32, 0.4, 0.04, 0.06, P.wood, 0, [0, -0.6, 0]);
    // el obelisco de la capital
    T.box(-0.4, -0.38, 0.12, 0.28, 0.28, 0.14, P.stone, 16); T.gem(-0.4, -0.38, 0.64, 0.16, 0.16, 0.9, P.cream, 1);
  }),
  "b01-comercio": piece("«Los arrieros llevaban mercancías y personas por los caminos de Antioquia», y en el siglo XIX Medellín fue «el principal mercado de metales preciosos de la república».", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.1, 0.08, P.stone, 1);
    // el banco, con su frontón y sus columnas
    T.box(-0.1, 0.22, 0.42, 0.9, 0.5, 0.7, P.cream, 1); T.box(-0.1, 0.22, 0.83, 1.0, 0.6, 0.1, P.copper, 12);
    T.gem(-0.1, 0.0, 0.93, 0.9, 0.08, 0.22, P.cream, 1);
    for (let k = 0; k < 4; k++) T.cyl(-0.46 + k * 0.24, -0.06, 0.4, 0.04, 0.68, P.white, 1);
    T.box(-0.1, -0.06, 0.06, 0.92, 0.18, 0.06, P.stone, 16);
    // los lingotes, apilados en pirámide
    for (let k = 0; k < 6; k++) { const row = k < 3 ? 0 : k < 5 ? 1 : 2, col = k < 3 ? k : k < 5 ? k - 3 : 0; T.box(0.36 + col * 0.12 + row * 0.06, -0.36, 0.11 + row * 0.07, 0.11, 0.2, 0.07, P.gold, 5); }
    // la balanza del oro
    T.box(-0.44, -0.4, 0.22, 0.03, 0.03, 0.36, P.steel, 5); T.box(-0.44, -0.4, 0.4, 0.36, 0.02, 0.02, P.steel, 5);
    for (const s of [-1, 1]) T.cyl(-0.44 + s * 0.17, -0.4, 0.3, 0.07, 0.015, P.gold, 5);
    // la carga de la mula, con su lazo
    T.box(0.48, 0.38, 0.16, 0.3, 0.22, 0.24, 0x8e6a3c, 2); T.beam([0.34, 0.38, 0.3], [0.62, 0.38, 0.3], 0.02, P.cream, 0);
  }),
  "b01-exploits": piece("«El cabildo prohibió los juegos de azar y se siguieron jugando»: el exploit es «la práctica que encuentra paso dentro del orden».", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.1, 0.08, P.earth, 17);
    // la cerca del orden, con una tabla que falta
    for (let k = 0; k < 9; k++) if (k !== 4) T.box(-0.6 + k * 0.15, 0.45, 0.32, 0.06, 0.06, 0.56, P.wood, 0);
    for (const z of [0.22, 0.48]) { T.box(-0.38, 0.45, z, 0.48, 0.04, 0.06, P.wood, 0); T.box(0.38, 0.45, z, 0.48, 0.04, 0.06, P.wood, 0); }
    T.box(0, 0.25, 0.06, 0.12, 0.4, 0.02, 0xc9a46a, 17);
    // la mesa de juego, con dados y naipes
    T.cyl(0, -0.15, 0.3, 0.32, 0.04, 0x2f6a45, 0); T.cyl(0, -0.15, 0.15, 0.04, 0.3, P.wood, 0);
    for (const [x, y, r] of [[-0.08, -0.1, 0.4], [0.06, -0.2, 1.1]]) T.box(x, y, 0.36, 0.07, 0.07, 0.07, P.white, 0, [r, r * 0.6, 0]);
    for (let k = 0; k < 4; k++) T.box(0.14 + k * 0.03, -0.06 + k * 0.02, 0.33, 0.1, 0.14, 0.006, [P.white, 0xb3322a][k % 2], 0, [0, 0, k * 0.3]);
    // el piso de baile, inventado al lado
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) T.box(-0.42 + i * 0.16, -0.35 + j * 0.16, 0.09, 0.15, 0.15, 0.02, (i + j) % 2 ? P.amber : P.cream, 9);
    T.lamp(0.5, -0.4, 0.62);
  }),
  "b01-limpieza": piece("«La limpieza también se manda»: había multa para quien faltara a las fiestas, y en 1871 hizo falta licencia de policía para pedir limosna.", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.1, 0.08, P.stone, 1);
    // el bando, clavado en su tablero
    T.box(-0.3, 0.38, 0.5, 0.56, 0.06, 0.62, P.wood, 0); T.box(-0.3, 0.34, 0.52, 0.46, 0.02, 0.5, P.white, 0);
    for (let k = 0; k < 5; k++) T.box(-0.3, 0.33, 0.66 - k * 0.07, 0.36 - (k % 2) * 0.08, 0.005, 0.02, P.ink, 8);
    T.box(-0.3, 0.33, 0.33, 0.1, 0.01, 0.08, 0xb3322a, 9);
    for (const x of [-0.55, -0.05]) T.box(x, 0.38, 0.2, 0.05, 0.05, 0.4, P.wood, 0);
    // la escoba y el balde
    T.beam([0.2, 0.0, 0.08], [0.42, 0.2, 0.86], 0.03, P.wood, 0); T.box(0.17, -0.02, 0.07, 0.24, 0.06, 0.12, 0xc9a46a, 4, [0, 0, -0.6]);
    T.cyl(0.46, -0.28, 0.13, 0.13, 0.24, P.steel, 5); T.cyl(0.46, -0.28, 0.26, 0.11, 0.01, P.water, 6);
    // las piedras del empedrado, recién barridas, y el montón aparte
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) T.box(-0.5 + i * 0.16, -0.3 + j * 0.16, 0.09, 0.14, 0.14, 0.02, 0xa8b0a6, 16);
    for (let k = 0; k < 4; k++) T.gem(0.0 + k * 0.05, -0.42, 0.1 + (k % 2) * 0.04, 0.08, 0.08, 0.08, 0x6b5132, 17);
  }),
  "b01-medallo-york": piece("MedaYork es el fork en que la Villa ensaya su deseo de «comercio, altura y distinción»: «una ciudad de banca y rascacielos puesta frente a una de plaza y solares».", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.1, 0.08, P.stone, 1);
    // la casa de plaza, baja, con su teja
    T.house(-0.3, -0.12, 0.6, 0.6, 0.42, P.cream, P.copper, 12, 0.08);
    for (let k = 0; k < 3; k++) T.box(-0.48 + k * 0.18, -0.43, 0.3, 0.08, 0.02, 0.18, 0x5a3c28, 0);
    // el rascacielos que sale de su patio, con retranqueos
    for (const [w, h0, h1] of [[0.42, 0.08, 1.1], [0.32, 1.1, 1.55], [0.22, 1.55, 1.85]]) T.box(0.32, 0.18, (h0 + h1) / 2, w, w, h1 - h0, 0xb8c4c8, 14);
    T.gem(0.32, 0.18, 2.0, 0.12, 0.12, 0.3, P.silver, 7); T.box(0.32, 0.18, 2.2, 0.015, 0.015, 0.2, P.gold, 5);
    // la bolsa: una cinta de cotizaciones al pie
    T.box(0.32, -0.08, 0.22, 0.5, 0.04, 0.08, P.ink, 8); for (let k = 0; k < 6; k++) T.box(0.1 + k * 0.09, -0.11, 0.22, 0.04, 0.01, 0.03, k % 2 ? 0x6dff8a : P.amber, 10);
    // el solar vacío entre las dos
    T.box(0.06, -0.4, 0.09, 0.3, 0.2, 0.02, P.earth, 17);
  }),
  "b01-ontologia": piece("La Tacita de Plata «ordena el centro y decide qué puede aparecer en él»: en enero de 1676 el cabildo mandó retirar a indígenas, mulatos y mestizos de los solares junto a la plaza.", (T) => {
    T.box(0, 0, 0.04, 1.35, 1.2, 0.08, P.earth, 17);
    // el centro despejado: la plaza vacía con su cruz
    T.box(0, 0, 0.1, 0.44, 0.44, 0.04, 0xa8b0a6, 16); T.box(0, 0, 0.3, 0.03, 0.03, 0.36, P.wood, 0); T.box(0, 0, 0.4, 0.14, 0.03, 0.03, P.wood, 0);
    // los solares del borde, ocupados; los del centro, con su cerca y sin casa
    for (let k = 0; k < 8; k++) {
      const a = (k * pi) / 4, x = Math.cos(a) * 0.5, y = Math.sin(a) * 0.45;
      for (const s of [-1, 1]) T.box(x + Math.cos(a + pi / 2) * s * 0.11, y + Math.sin(a + pi / 2) * s * 0.11, 0.13, 0.025, 0.025, 0.1, P.wood, 0);
      if (k % 2) T.house(Math.cos(a) * 0.82, Math.sin(a) * 0.7, 0.2, 0.2, 0.18, P.cream, P.copper, 12, 0.08);
    }
    // la orden escrita, enrollada
    T.cyl(0.42, -0.48, 0.14, 0.06, 0.3, P.white, 0, [0, pi / 2, 0.2]); T.cyl(0.42, -0.48, 0.14, 0.065, 0.04, 0xb3322a, 9, [0, pi / 2, 0.2]);
  }),
  "b01-patriarcado": piece("«El mandato pasa por los cuerpos y por el trabajo»: en 1782 un plan de fomento proponía orientar a las mujeres hacia una industria textil.", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.1, 0.08, P.stone, 1);
    // la rueca, con su rueda y su huso
    T.cyl(-0.3, 0.1, 0.42, 0.3, 0.04, P.wood, 0, [pi / 2, 0, 0]); T.cyl(-0.3, 0.1, 0.42, 0.06, 0.08, 0x5a3c28, 0, [pi / 2, 0, 0]);
    for (let k = 0; k < 6; k++) { const a = (k * pi) / 3; T.beam([-0.3, 0.1, 0.42], [-0.3 + Math.cos(a) * 0.28, 0.1, 0.42 + Math.sin(a) * 0.28], 0.015, P.wood, 0); }
    T.box(-0.3, 0.1, 0.06, 0.62, 0.24, 0.06, P.wood, 0); T.beam([-0.05, 0.1, 0.1], [0.08, 0.1, 0.5], 0.03, P.wood, 0);
    T.cyl(0.1, 0.1, 0.58, 0.04, 0.2, P.cream, 4); T.beam([-0.3, 0.1, 0.72], [0.1, 0.1, 0.6], 0.008, P.cream, 4);
    // el estrado de la justicia, con su silla de respaldo alto y su martillo
    T.box(0.38, 0.22, 0.12, 0.5, 0.5, 0.08, 0x5a3c28, 0); T.box(0.38, 0.22, 0.22, 0.4, 0.4, 0.12, 0x5a3c28, 0);
    T.box(0.38, 0.32, 0.6, 0.3, 0.06, 0.66, 0x3a2a22, 0); T.box(0.38, 0.2, 0.42, 0.3, 0.28, 0.06, 0x3a2a22, 0);
    T.box(0.36, -0.15, 0.2, 0.14, 0.05, 0.05, P.wood, 0); T.box(0.3, -0.15, 0.25, 0.05, 0.08, 0.08, P.wood, 0);
    // el disco: una canción del despecho que se sigue oyendo
    T.disc(-0.3, -0.36, 0.1, 0.2, 0x2f5d8a);
  }),
  "b01-territorio": piece("«La cuadrícula es un orden de jerarquías antes que un dibujo de calles»: la plaza en el centro y, alrededor, quién puede vivir cerca.", (T) => {
    // la vega, con la quebrada al borde
    T.box(0, 0, 0.04, 1.4, 1.25, 0.08, 0x59664a, 4);
    for (let k = 0; k < 6; k++) T.box(-0.6 + k * 0.24, -0.5 + Math.sin(k) * 0.05, 0.09, 0.26, 0.12, 0.02, P.water, 18);
    // la cuadrícula de calles, en piedra
    for (let k = 0; k < 4; k++) { T.box(-0.45 + k * 0.3, 0.12, 0.09, 0.05, 0.9, 0.02, 0xa8b0a6, 16); T.box(0, -0.25 + k * 0.25, 0.09, 1.0, 0.05, 0.02, 0xa8b0a6, 16); }
    // las manzanas: más altas cuanto más cerca de la plaza
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      if (i === 1 && j === 1) { T.box(-0.15 + i * 0.3, -0.12 + j * 0.25, 0.1, 0.18, 0.14, 0.02, P.stone, 16); continue; }
      const near = 2 - Math.abs(i - 1) - Math.abs(j - 1), h = 0.08 + near * 0.08;
      T.box(-0.3 + i * 0.3, -0.12 + j * 0.25, 0.08 + h / 2, 0.2, 0.15, h, P.cream, 1); T.box(-0.3 + i * 0.3, -0.12 + j * 0.25, 0.1 + h, 0.22, 0.17, 0.03, P.copper, 12);
    }
    // el mojón que marca el centro
    T.gem(0.0, 0.13, 0.22, 0.05, 0.05, 0.24, P.gold, 5);
  }),
  "ext-metellinum": piece("Metellinum es «la dependencia colonial: la matriz administrativa y eclesiástica de la que cuelgan el Sitio de Aná y la Villa».", (T) => {
    T.box(0, 0, 0.05, 1.3, 1.1, 0.1, P.stone, 16);
    // el castillo de la matriz, con almenas
    T.box(-0.15, 0.15, 0.4, 0.7, 0.5, 0.6, 0xc8b88e, 1);
    for (let k = 0; k < 6; k++) T.box(-0.45 + k * 0.12, -0.08, 0.74, 0.07, 0.06, 0.08, 0xc8b88e, 1);
    for (const x of [-0.5, 0.2]) { T.cyl(x, 0.15, 0.55, 0.13, 0.9, 0xc8b88e, 1); T.cyl(x, 0.15, 1.02, 0.15, 0.06, 0xa89870, 1); }
    T.box(-0.15, -0.1, 0.22, 0.16, 0.02, 0.26, 0x3a2a22, 0);
    // la iglesia que cuelga de ella, con su cruz
    T.house(0.42, -0.25, 0.3, 0.36, 0.34, P.cream, P.copper, 12, 0.1); T.box(0.42, -0.25, 0.68, 0.03, 0.03, 0.2, P.gold, 5); T.box(0.42, -0.25, 0.74, 0.1, 0.03, 0.03, P.gold, 5);
    // el auto de erección, sellado
    T.box(-0.3, -0.42, 0.13, 0.36, 0.24, 0.02, P.white, 0, [0, 0, 0.2]); T.cyl(-0.22, -0.44, 0.15, 0.05, 0.02, 0xb3322a, 9);
    // el hilo que baja hacia el valle
    T.beam([0.2, 0.15, 0.5], [0.62, 0.45, 0.12], 0.02, P.gold);
  }),
  "framework-b01": piece("«En 1846 los forasteros comparaban Medellín con una tacita de plata por su limpieza»; en 2024 el apodo «vuelve como programa».", (T) => {
    T.box(0, 0, 0.06, 1.3, 1.15, 0.12, P.stone, 16); T.cyl(0, 0, 0.16, 0.5, 0.08, P.cream, 1);
    // el plato y la taza de plata
    T.cyl(0, 0, 0.24, 0.42, 0.04, P.silver, 7); T.cyl(0, 0, 0.27, 0.34, 0.02, 0xe8eef0, 7);
    T.cyl(0, 0, 0.36, 0.14, 0.14, P.silver, 7); T.cyl(0, 0, 0.5, 0.24, 0.18, P.silver, 7); T.cyl(0, 0, 0.62, 0.28, 0.06, P.silver, 7);
    T.cyl(0, 0, 0.64, 0.24, 0.02, 0x3a2a22, 8);
    T.box(0.32, 0, 0.52, 0.06, 0.04, 0.16, P.silver, 7); T.box(0.36, 0, 0.6, 0.06, 0.04, 0.04, P.silver, 7); T.box(0.36, 0, 0.44, 0.06, 0.04, 0.04, P.silver, 7);
    // el reflejo: una vitrina abierta que la exhibe
    for (const s of [-1, 1]) T.box(s * 0.5, 0.35, 0.5, 0.04, 0.04, 0.8, P.gold, 5);
    T.box(0, 0.35, 0.92, 1.04, 0.05, 0.05, P.gold, 5); T.box(0, 0.38, 0.5, 0.96, 0.02, 0.76, 0xcfe9ee, 7);
  }),
  "mod-guayaquil": piece("Guayaquil «desborda a La Tacita de Plata»: los paqueteros pedían música «para las fondas de la vía del tren», y esa música se llamó carrilera.", (T) => {
    T.box(0, 0, 0.04, 1.35, 1.2, 0.08, P.stone, 16);
    // el mercado: una nave abierta sobre columnas
    for (const x of [-0.55, -0.1]) for (const y of [0.0, 0.5]) T.box(x, y, 0.32, 0.05, 0.05, 0.56, P.iron, 5);
    T.box(-0.32, 0.25, 0.62, 0.62, 0.66, 0.06, P.steel, 13, [0.1, 0, 0]);
    for (let k = 0; k < 3; k++) T.box(-0.32, 0.05 + k * 0.2, 0.18, 0.4, 0.14, 0.12, [0xd94929, P.lime, P.amber][k], 4);
    // la vía del tren, que pasa por el borde
    T.rails(-0.65, 0.65, -0.45);
    // la fonda, con su bocina de música
    T.house(0.42, 0.18, 0.4, 0.38, 0.34, 0xdcc58e, P.copper, 12, 0.08);
    T.cyl(0.42, -0.03, 0.62, 0.02, 0.22, P.steel, 5); T.cyl(0.42, -0.1, 0.72, 0.12, 0.16, P.gold, 5, [-1.1, 0, 0]);
    T.box(0.42, -0.02, 0.28, 0.16, 0.02, 0.2, 0x5a3c28, 0); T.lamp(0.1, -0.22, 0.5, P.amber);
  }),

  // ── La Pequeña Detroit ─────────────────────────────────────────────────────────────────────────────────────────
  "b02-aceleracion": piece("La aceleración se desborda cuando «la fábrica pide un ritmo, el transporte otro, la vivienda otro», y el tiempo de producir ya no cabe en el de vivir.", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.1, 0.08, P.stone, 16);
    // tres relojes de tamaños y velocidades distintos
    [[-0.4, 0.36, 0.26], [0.05, 0.24, 0.2], [0.42, 0.14, 0.15]].forEach(([x, z0, r], k) => {
      T.box(x, 0.25, z0 / 2 + 0.08, 0.04, 0.04, z0, P.iron, 5);
      T.cyl(x, 0.22, z0 + 0.1 + r, r, 0.05, P.white, 0, [pi / 2, 0, 0]); T.cyl(x, 0.2, z0 + 0.1 + r, r + 0.02, 0.02, [P.brick, P.steel, 0x7a4a2c][k], 5, [pi / 2, 0, 0]);
      T.box(x, 0.18, z0 + 0.1 + r, 0.012, 0.01, r * 0.8, P.ink, 8, [0, (k + 1) * 0.7, 0]);
    });
    T.motion("clock", -0.4, 0.17, 0.72, 0.6);
    // la tina que rebosa: el agua sale por encima del borde
    T.cyl(0.02, -0.3, 0.16, 0.24, 0.24, P.steel, 5); T.cyl(0.02, -0.3, 0.29, 0.22, 0.02, P.water, 6);
    for (let k = 0; k < 4; k++) T.box(-0.24 + k * 0.17, -0.48, 0.1 + (k % 2) * 0.04, 0.08, 0.14, 0.05, P.water, 6, [0.3, 0, k]);
    // una banda que no para
    T.box(-0.42, -0.3, 0.12, 0.36, 0.2, 0.08, P.soot, 8); for (let k = 0; k < 3; k++) T.box(-0.55 + k * 0.12, -0.3, 0.19, 0.08, 0.14, 0.06, P.copper, 5);
  }),
  "b02-conurbacion": piece("El Plan Piloto «puso el límite de la ciudad en la cota de 1.600 metros y la zona industrial en Guayabal»; hoy el Área Metropolitana reúne diez municipios.", (T) => {
    // la maqueta del valle en curvas de nivel
    for (let k = 0; k < 4; k++) T.box(0, 0.1 + k * 0.08, 0.04 + k * 0.08, 1.3 - k * 0.22, 1.0 - k * 0.2, 0.08, [0x59664a, 0x6b7a4f, 0x7d8a58, 0x8f9a62][k], 4);
    // la cota del límite, en oro
    T.ring(0, 0.26, 0.31, 0.42, 0.025, P.gold, 16);
    // la zona industrial, abajo
    for (let k = 0; k < 4; k++) { T.box(-0.45 + k * 0.16, -0.36, 0.14, 0.12, 0.14, 0.12, P.brick, 2); T.box(-0.45 + k * 0.16, -0.36, 0.22, 0.13, 0.15, 0.03, P.steel, 13); }
    T.cyl(0.18, -0.36, 0.3, 0.03, 0.4, P.brick, 2);
    // diez municipios: diez alfileres
    for (let k = 0; k < 10; k++) { const a = (k / 10) * 2 * pi; T.box(Math.cos(a) * 0.56, 0.1 + Math.sin(a) * 0.44, 0.15, 0.015, 0.015, 0.16, P.iron, 5); T.ball(Math.cos(a) * 0.56, 0.1 + Math.sin(a) * 0.44, 0.24, 0.05, 0.05, 0.05, k % 2 ? 0xd94929 : P.cyan, 9); }
  }),
  "b02-epm": piece("«El 6 de agosto de 1955 el Acuerdo 58 creó EPM y reunió en una sola empresa el agua, el alcantarillado, la energía y las telecomunicaciones».", (T) => {
    T.box(0, 0, 0.05, 1.3, 1.15, 0.1, P.stone, 16);
    // la matriz: un bloque que recibe cuatro servicios
    T.box(0, 0.08, 0.5, 0.48, 0.48, 0.8, 0x2f5d8a, 14); T.box(0, 0.08, 0.94, 0.54, 0.54, 0.08, P.steel, 5);
    for (let k = 0; k < 4; k++) T.box(0, -0.17, 0.25 + k * 0.17, 0.4, 0.02, 0.05, P.cyan, 9);
    // el agua, por un tubo azul
    T.cyl(-0.45, 0.08, 0.3, 0.07, 0.6, P.water, 6, [0, pi / 2, 0]); T.cyl(-0.62, 0.08, 0.22, 0.09, 0.44, P.water, 6);
    // el alcantarillado, por debajo
    T.cyl(0, -0.4, 0.14, 0.08, 0.5, 0x6b5132, 8, [pi / 2, 0, 0]); T.cyl(0, -0.4, 0.14, 0.1, 0.03, P.iron, 5, [pi / 2, 0, 0]);
    // la energía, por un poste
    T.box(0.46, 0.35, 0.5, 0.04, 0.04, 0.9, P.iron, 5); T.box(0.46, 0.35, 0.9, 0.3, 0.03, 0.03, P.iron, 5); T.beam([0.32, 0.35, 0.9], [0.22, 0.2, 0.7], 0.01, P.ink, 8);
    // las telecomunicaciones, por una antena
    T.box(0, 0.08, 1.15, 0.02, 0.02, 0.36, P.steel, 5); T.cyl(0.08, 0.08, 1.1, 0.07, 0.02, P.white, 5, [0, 0.6, 0]);
    T.motion("wheel", -0.4, -0.3, 0.2, 0.32); T.motion("water", -0.62, 0.08, 0.5, 0.3);
    // La red de la energía, en postes con su cruceta y sus aisladores, por el borde
    T.rep(4, [0.32, 0, 0], (T) => { T.box(-0.5, 0.5, 0.36, 0.035, 0.035, 0.62, P.wood, 0); T.box(-0.5, 0.5, 0.66, 0.24, 0.03, 0.03, P.iron, 5); for (const s of [-1, 1]) T.cyl(-0.5 + s * 0.1, 0.5, 0.69, 0.015, 0.04, P.white, 7); T.beam([-0.5, 0.5, 0.67], [-0.18, 0.5, 0.67], 0.008, P.ink, 8); });
  }),
  "b02-ferrocarril": piece("«El Ferrocarril de Antioquia se contrató el 14 de febrero de 1874. El túnel de La Quiebra se inauguró el 7 de agosto de 1929».", (T) => {
    // la montaña, con la boca del túnel
    T.gem(0.18, 0.2, 0.42, 1.0, 0.8, 0.84, 0x59664a, 4); T.box(0.18, 0.2, 0.14, 1.1, 0.9, 0.2, 0x6b7a4f, 4);
    T.box(0.0, -0.18, 0.24, 0.4, 0.12, 0.4, 0xa8b0a6, 16); T.box(0.0, -0.2, 0.2, 0.26, 0.08, 0.3, P.ink, 8); T.cyl(0.0, -0.2, 0.36, 0.13, 0.08, P.ink, 8, [pi / 2, 0, 0]);
    T.box(0.0, -0.25, 0.46, 0.34, 0.03, 0.06, 0xa8b0a6, 16);
    // la vía que sale de él, con su locomotora
    T.rails(-0.7, 0.05, -0.32);
    T.box(-0.42, -0.32, 0.16, 0.36, 0.2, 0.18, P.soot, 8); T.box(-0.32, -0.32, 0.3, 0.14, 0.18, 0.12, P.soot, 8);
    T.cyl(-0.54, -0.32, 0.32, 0.04, 0.18, P.soot, 8); T.box(-0.42, -0.32, 0.16, 0.38, 0.22, 0.04, 0xb3322a, 0);
    for (const x of [-0.52, -0.32]) for (const s of [-1, 1]) T.cyl(x, -0.32 + s * 0.11, 0.08, 0.06, 0.03, P.iron, 5, [pi / 2, 0, 0]);
    T.ball(-0.6, -0.32, 0.18, 0.05, 0.05, 0.05, 0xffefb4, 9);
    T.motion("smoke", -0.54, -0.32, 0.42, 0.3);
    // El telégrafo de la línea, poste a poste junto a la vía
    T.rep(5, [0.16, 0, 0], (T) => { T.box(-0.66, -0.5, 0.24, 0.02, 0.02, 0.44, P.wood, 0); T.box(-0.66, -0.5, 0.44, 0.1, 0.015, 0.015, P.wood, 0); T.beam([-0.66, -0.5, 0.45], [-0.5, -0.5, 0.45], 0.006, P.ink, 8); });
  }),
  "b02-flor-hollin": piece("«A veces apestas a gasolina y hollín, mi pequeña Detroit»; y en ese «corazón de máquina», la flor inútil de la Poesía.", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.05, 0.08, P.soot, 8);
    // el corazón de máquina: un motor ennegrecido, con su volante
    T.box(-0.1, 0.05, 0.36, 0.7, 0.5, 0.56, 0x2b302b, 8); T.box(-0.1, 0.05, 0.68, 0.6, 0.4, 0.08, 0x1d201d, 8);
    for (let k = 0; k < 4; k++) T.cyl(-0.34 + k * 0.16, 0.05, 0.78, 0.05, 0.14, 0x3a4144, 5);
    T.cyl(0.32, 0.05, 0.36, 0.26, 0.06, 0x3a4144, 5, [0, pi / 2, 0]); T.cyl(0.36, 0.05, 0.36, 0.06, 0.08, P.steel, 5, [0, pi / 2, 0]);
    for (let k = 0; k < 8; k++) { const a = (k * pi) / 4; T.box(0.36, 0.05 + Math.cos(a) * 0.27, 0.36 + Math.sin(a) * 0.27, 0.06, 0.05, 0.05, 0x3a4144, 5); }
    // el hollín que se asienta
    for (let k = 0; k < 6; k++) T.ball(-0.45 + k * 0.17, -0.35, 0.1, 0.12, 0.1, 0.06, 0x1d201d, 8);
    // la flor que sale por una grieta, inútil y bella
    T.beam([-0.22, -0.05, 0.72], [-0.2, -0.1, 1.15], 0.02, 0x2f6a45, 4);
    T.ball(-0.24, -0.08, 0.96, 0.12, 0.04, 0.06, P.green, 4, [0, 0.4, 0.5]);
    for (let k = 0; k < 5; k++) { const a = (k * 2 * pi) / 5; T.ball(-0.2 + Math.cos(a) * 0.07, -0.1 + Math.sin(a) * 0.07, 1.17, 0.09, 0.09, 0.04, 0xf28a1e, 4); }
    T.ball(-0.2, -0.1, 1.19, 0.05, 0.05, 0.05, 0x2a120a, 0);
  }),
  "b02-hidroelectricidad": piece("«La luz venía de lejos: Guadalupe I generaba desde 1932 con dos unidades de 5 MW»; en 2018 la Comunidad Indígena Nutabe de Orobajo denunció el desastre de Hidroituango.", (T) => {
    // el cañón, con su presa en arco
    for (const s of [-1, 1]) T.gem(s * 0.5, 0.15, 0.36, 0.4, 0.9, 0.72, 0x6b7a4f, 4, [0, 0, s * 0.2]);
    T.box(0, 0.25, 0.38, 0.62, 0.14, 0.62, 0xa8b0a6, 16); T.box(0, 0.25, 0.72, 0.68, 0.18, 0.06, P.stone, 16);
    T.box(0, 0.42, 0.5, 0.56, 0.2, 0.04, P.water, 6);
    for (let k = 0; k < 3; k++) T.box(-0.16 + k * 0.16, 0.17, 0.3, 0.06, 0.02, 0.4, P.water, 18);
    // dos turbinas, al pie
    for (const x of [-0.18, 0.18]) { T.cyl(x, -0.15, 0.16, 0.13, 0.18, P.steel, 5); T.cyl(x, -0.15, 0.27, 0.15, 0.04, P.iron, 5); }
    // el río que baja
    T.box(0, -0.42, 0.06, 0.3, 0.3, 0.03, P.water, 18);
    // la torre que se lleva la luz
    for (const s of [-1, 1]) T.beam([0.5 + s * 0.08, -0.4, 0.08], [0.5, -0.4, 0.95], 0.025, P.steel); T.box(0.5, -0.4, 0.82, 0.32, 0.03, 0.03, P.steel, 5);
    T.motion("wheel", -0.18, -0.15, 0.32, 0.22); T.motion("water", 0, 0.17, 0.5, 0.3);
    // Las luces de la cresta de la presa
    T.rep(6, [0.11, 0, 0], (T) => { T.box(-0.28, 0.25, 0.79, 0.015, 0.015, 0.08, P.iron, 5); T.ball(-0.28, 0.25, 0.84, 0.035, 0.035, 0.035, 0xffe7a3, 9); });
  }),
  "b02-industria-discografica": piece("«Silver, Zeida, Ondina y Sonolux hicieron de Medellín una meca del disco»; grabar aquí solo fue posible en 1940.", (T) => {
    T.box(0, 0, 0.05, 1.3, 1.1, 0.1, 0x3a2a22, 0);
    // el estudio: una cabina con vidrio y su micrófono de cinta
    T.box(-0.28, 0.25, 0.42, 0.66, 0.5, 0.64, 0x8a6a45, 0); T.box(-0.28, -0.01, 0.48, 0.44, 0.02, 0.3, 0xcfe9ee, 7);
    T.box(0.28, 0.0, 0.42, 0.02, 0.02, 0.66, P.steel, 5); T.box(0.28, 0.0, 0.8, 0.1, 0.06, 0.16, P.silver, 5); T.box(0.28, 0.0, 0.8, 0.12, 0.08, 0.04, P.ink, 8);
    T.cyl(0.28, 0.0, 0.1, 0.1, 0.03, P.iron, 5);
    // el torno de corte, con su disco de acetato
    T.box(0.3, -0.38, 0.16, 0.44, 0.3, 0.16, P.iron, 5); T.disc(0.3, -0.38, 0.25, 0.14, P.white);
    T.beam([0.5, -0.3, 0.3], [0.34, -0.38, 0.27], 0.02, P.steel);
    // los estantes de discos con sus sellos de colores
    for (let k = 0; k < 5; k++) T.box(-0.6 + k * 0.08, -0.36, 0.3, 0.06, 0.3, 0.38, [0x2f5d8a, 0xd94929, P.gold, 0x2f9a6c, P.violet][k], 0);
    T.motion("reel", -0.28, 0.25, 0.9, 0.22);
    // Las pilas de discos prensados, con su etiqueta, esperando la funda
    for (const [x, label] of [[0.24, 0xd94929], [0.48, P.gold]]) T.rep(10, [0, 0, 0.026], (T) => { T.cyl(x, 0.3, 0.12, 0.1, 0.02, P.vinyl, 8); T.cyl(x, 0.3, 0.131, 0.036, 0.004, label, 9); });
  }),
  "b02-maquina-obrera": piece("En febrero de 1920 pararon las trabajadoras de la Fábrica de Tejidos de Bello; pedían «permiso para ir calzadas a la fábrica».", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.1, 0.08, P.stone, 16);
    // la portada de la fábrica, con su sirena
    for (const s of [-1, 1]) T.box(s * 0.42, 0.25, 0.48, 0.18, 0.22, 0.88, P.brick, 2);
    T.box(0, 0.25, 0.94, 1.0, 0.24, 0.12, P.brick, 2); T.box(0, 0.25, 0.4, 0.64, 0.06, 0.72, 0x3a4144, 5);
    for (let k = 0; k < 6; k++) T.box(-0.27 + k * 0.11, 0.22, 0.4, 0.02, 0.02, 0.7, P.iron, 5);
    T.cyl(0, 0.25, 1.1, 0.04, 0.2, P.steel, 5); T.cyl(0, 0.15, 1.2, 0.08, 0.14, P.silver, 5, [pi / 2, 0, 0]);
    // los zapatos, en el umbral
    for (const s of [-1, 1]) { T.box(s * 0.06, -0.12, 0.12, 0.08, 0.18, 0.06, 0x3a2a22, 0); T.box(s * 0.06, -0.06, 0.16, 0.08, 0.06, 0.06, 0x3a2a22, 0); }
    // las banderas y el himno
    for (const [x, c] of [[-0.5, 0xb3322a], [0.5, P.white]]) { T.box(x, -0.35, 0.4, 0.02, 0.02, 0.72, P.wood, 0); T.box(x + 0.12, -0.35, 0.66, 0.24, 0.01, 0.16, c, 0); }
    T.box(0.2, -0.38, 0.12, 0.2, 0.14, 0.02, P.white, 0, [0, 0, 0.3]);
    T.motion("piston", -0.42, 0.25, 0.95, 0.3);
    // Las ventanas de la fábrica, piso por piso, en las dos torres de la portada
    for (const x of [-0.42, 0.42]) T.rep(4, [0, 0, 0.18], (T) => { T.box(x, 0.135, 0.24, 0.1, 0.012, 0.1, 0xcfe9ee, 3); T.box(x, 0.13, 0.185, 0.12, 0.02, 0.015, P.stone, 16); });
  }),
  "framework-b02": piece("«Medellín, Capital industrial de Colombia» es una consigna de época que lee la ciudad «desde la fábrica, el ferrocarril y la energía».", (T) => {
    T.box(0, 0, 0.06, 1.2, 1.1, 0.12, P.stone, 16);
    // la chimenea, con la consigna en una banda
    T.cyl(0.1, 0.1, 0.8, 0.18, 1.5, P.brick, 2); T.cyl(0.1, 0.1, 1.57, 0.21, 0.08, P.soot, 8);
    for (const z of [0.5, 1.0]) T.cyl(0.1, 0.1, z, 0.19, 0.04, P.iron, 5);
    T.box(0.1, -0.1, 1.2, 0.5, 0.02, 0.14, P.white, 0); T.box(0.1, -0.11, 1.2, 0.4, 0.01, 0.04, 0xb3322a, 9);
    // la rueda dentada de la industria, al pie
    T.cyl(-0.35, -0.15, 0.26, 0.22, 0.06, P.gold, 5, [pi / 2, 0, 0]);
    for (let k = 0; k < 10; k++) { const a = (k * pi) / 5; T.box(-0.35 + Math.cos(a) * 0.24, -0.15, 0.26 + Math.sin(a) * 0.24, 0.07, 0.06, 0.07, P.gold, 5, [0, -a, 0]); }
    // el rayo de la energía y el riel
    T.gem(0.45, -0.3, 0.32, 0.08, 0.04, 0.36, 0x6dff8a, 10, [0, 0.4, 0]); T.rails(-0.55, 0.55, 0.42, 0.06, 0.12);
    T.motion("smoke", 0.1, 0.1, 1.62, 0.4);
  }),

  // ── La Eterna ───────────────────────────────────────────────────────────────────────────────────────────────────
  "b03-actualizaciones-florales": piece("«La flor cambia de sentido cuando pasa por una obra, un muro o un diseño»: cada intervención, con su autoría, su fecha y su pieza.", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.0, 0.08, P.stone, 16);
    // el muro, con tres flores pintadas de maneras distintas
    T.box(0, 0.25, 0.5, 1.2, 0.14, 0.86, 0xb9b3a4, 16);
    for (let k = 0; k < 3; k++) {
      const x = -0.38 + k * 0.38;
      for (let j = 0; j < 6; j++) { const a = (j * pi) / 3; T.box(x + Math.cos(a) * 0.1, 0.17, 0.55 + Math.sin(a) * 0.1, 0.1, 0.01, 0.1, [P.pink, 0xf28a1e, P.violet][k], 9, [0, a, 0]); }
      T.cyl(x, 0.17, 0.55, 0.05, 0.01, [P.gold, P.ink, P.cyan][k], 9, [pi / 2, 0, 0]);
      T.box(x, 0.17, 0.82, 0.24, 0.005, 0.04, P.white, 0);
    }
    // los aerosoles y el andamio
    for (let k = 0; k < 4; k++) { T.cyl(-0.45 + k * 0.1, -0.25, 0.14, 0.035, 0.16, [P.pink, P.lime, P.cyan, P.white][k], 5); T.cyl(-0.45 + k * 0.1, -0.25, 0.23, 0.02, 0.03, P.ink, 8); }
    for (const s of [-1, 1]) T.box(0.32 + s * 0.2, -0.15, 0.35, 0.03, 0.03, 0.62, P.steel, 5); T.box(0.32, -0.15, 0.58, 0.46, 0.2, 0.03, P.wood, 0);
  }),
  "b03-autodesestabilizacion": piece("«La primavera promete estabilidad y el valle cambia»; el SIATA lo observa «para la gestión del riesgo».", (T) => {
    // la ladera inclinada, con una grieta
    T.box(0, 0, 0.04, 1.32, 1.1, 0.08, 0x3a4a34, 4);
    T.box(-0.1, 0.05, 0.16, 1.1, 0.95, 0.12, 0x59664a, 4, [0.18, 0, 0]); T.box(-0.1, -0.1, 0.24, 1.0, 0.05, 0.08, 0x3a2a22, 17, [0.18, 0, 0.1]);
    for (let k = 0; k < 5; k++) T.gem(-0.5 + k * 0.22, -0.42, 0.08, 0.14, 0.12, 0.1, 0x8a683a, 17);
    // la estación del SIATA: pluviómetro y panel
    T.box(0.42, 0.25, 0.55, 0.04, 0.04, 0.9, P.steel, 5); T.cyl(0.42, 0.25, 1.02, 0.07, 0.12, P.white, 5);
    T.box(0.42, 0.18, 0.7, 0.24, 0.02, 0.16, 0x1f3d6e, 14, [0.4, 0, 0]); T.box(0.42, 0.3, 0.4, 0.12, 0.08, 0.14, P.white, 0);
    // la valla de la primavera, que sigue igual aunque el suelo se mueva
    for (const s of [-1, 1]) T.box(-0.35 + s * 0.2, 0.35, 0.5, 0.03, 0.03, 0.66, P.iron, 5);
    T.box(-0.35, 0.35, 0.78, 0.5, 0.04, 0.3, P.white, 0); for (let k = 0; k < 3; k++) T.ball(-0.5 + k * 0.15, 0.32, 0.78, 0.09, 0.03, 0.09, [P.pink, P.amber, P.lime][k], 9);
  }),
  "b03-belleza-genero": piece("«la flor dice qué cuerpo se muestra y cuál se corrige»: reinados, moda y cirugía.", (T) => {
    // la pasarela, larga y brillante
    T.box(0, 0, 0.1, 0.4, 1.25, 0.2, P.white, 0); T.box(0, 0, 0.21, 0.42, 1.27, 0.02, P.silver, 7);
    for (let k = 0; k < 6; k++) for (const s of [-1, 1]) T.ball(s * 0.24, -0.55 + k * 0.22, 0.22, 0.05, 0.05, 0.05, 0xffe7a3, 10);
    // la corona en su cojín
    T.box(-0.45, 0.3, 0.3, 0.26, 0.26, 0.06, 0xb3322a, 0); T.box(-0.45, 0.3, 0.12, 0.08, 0.08, 0.2, P.gold, 5);
    for (let k = 0; k < 5; k++) { const a = (k * 2 * pi) / 5; T.gem(-0.45 + Math.cos(a) * 0.08, 0.3 + Math.sin(a) * 0.08, 0.4, 0.04, 0.04, 0.1, P.gold, 5); }
    // el espejo de cuerpo entero, vacío
    T.box(0.45, 0.25, 0.5, 0.32, 0.04, 0.9, P.gold, 5); T.box(0.45, 0.22, 0.5, 0.26, 0.02, 0.82, 0xcfe9ee, 7);
    // el perchero con su ropa
    T.box(0.45, -0.35, 0.36, 0.3, 0.02, 0.02, P.steel, 5); for (const s of [-1, 1]) T.box(0.45 + s * 0.15, -0.35, 0.18, 0.02, 0.02, 0.36, P.steel, 5);
    for (let k = 0; k < 3; k++) T.box(0.36 + k * 0.09, -0.35, 0.24, 0.07, 0.04, 0.22, [P.pink, P.white, P.violet][k], 0);
  }),
  "b03-clima": piece("«La primavera continua, en cambio, es una frase de promoción»: entre la medida del SIATA y la marca, «qué cambia cuando una condición de la atmósfera pasa a ser marca».", (T) => {
    T.box(0, 0, 0.05, 1.3, 1.1, 0.1, P.stone, 16);
    // el radar meteorológico en su torre
    T.box(-0.25, 0.15, 0.4, 0.3, 0.3, 0.7, P.white, 16); T.ball(-0.25, 0.15, 0.94, 0.5, 0.5, 0.46, 0xe8eef0, 7);
    T.box(-0.25, 0.15, 0.76, 0.34, 0.34, 0.04, P.steel, 5);
    // el termómetro alto, con su columna
    T.box(0.35, 0.2, 0.55, 0.1, 0.06, 1.0, P.white, 0); T.box(0.35, 0.16, 0.45, 0.03, 0.02, 0.7, 0xd94929, 9); T.cyl(0.35, 0.16, 0.12, 0.05, 0.06, 0xd94929, 9, [pi / 2, 0, 0]);
    for (let k = 0; k < 6; k++) T.box(0.42, 0.16, 0.22 + k * 0.14, 0.04, 0.01, 0.01, P.ink, 8);
    // el gallardete de la primavera, pegado a la medición
    T.box(0.35, -0.3, 0.38, 0.02, 0.02, 0.66, P.wood, 0); T.box(0.45, -0.3, 0.6, 0.2, 0.01, 0.14, 0xf28a1e, 9);
    T.ball(0.4, -0.3, 0.73, 0.06, 0.06, 0.06, P.pink, 4);
    T.motion("wind", -0.25, 0.15, 1.2, 0.3);
  }),
  "b03-feria": piece("«La Feria de las Flores pone el oficio en la calle»: el desfile oficial de silleteros empieza en 1957.", (T) => {
    // la calle del desfile, con su graderío
    T.box(0, -0.15, 0.04, 1.35, 0.6, 0.08, 0xa8b0a6, 16);
    for (let k = 0; k < 4; k++) T.box(0, 0.25 + k * 0.1, 0.08 + k * 0.1, 1.3, 0.12, 0.08, P.wood, 0);
    for (let k = 0; k < 9; k++) T.ball(-0.6 + k * 0.15, 0.5, 0.48, 0.06, 0.06, 0.06, [P.pink, P.amber, P.lime][k % 3], 9);
    // la carroza de flores que pasa
    T.box(-0.1, -0.15, 0.2, 0.6, 0.36, 0.16, P.wood, 0); for (const s of [-1, 1]) for (const x of [-0.32, 0.12]) T.cyl(x, -0.15 + s * 0.19, 0.08, 0.07, 0.04, P.ink, 8, [pi / 2, 0, 0]);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) T.ball(-0.32 + i * 0.15, -0.23 + j * 0.16, 0.36, 0.14, 0.14, 0.12, [P.pink, P.white, 0xf28a1e, P.violet][(i + j) % 4], 4);
    T.ball(-0.1, -0.15, 0.52, 0.2, 0.2, 0.18, 0xd94929, 4);
    // las banderolas
    for (const x of [-0.6, 0.6]) { T.box(x, -0.42, 0.42, 0.02, 0.02, 0.76, P.iron, 5); T.box(x, -0.42, 0.74, 0.02, 0.18, 0.12, 0x2f9a6c, 9); }
  }),
  "b03-flor": piece("«La flor es organismo, cultivo e imagen de ciudad»; en el desfile «se cultiva, llega como aporte de ASOCOLFLORES o se compra».", (T) => {
    T.box(0, 0, 0.04, 1.25, 1.05, 0.08, P.stone, 16);
    // la orquídea en su tronco con musgo
    T.cyl(-0.3, 0.15, 0.3, 0.1, 0.5, 0x5a3c28, 0, [0, 0.3, 0]); T.ball(-0.3, 0.15, 0.45, 0.22, 0.18, 0.1, P.green, 4);
    T.beam([-0.27, 0.12, 0.5], [-0.16, 0.08, 0.92], 0.015, 0x2f6a45, 4);
    for (let k = 0; k < 3; k++) { const z = 0.66 + k * 0.1; T.ball(-0.21 + k * 0.025, 0.06, z, 0.12, 0.04, 0.1, [P.violet, P.white, P.pink][k], 4, [0, 0.3, 0]); T.ball(-0.21 + k * 0.025, 0.04, z - 0.03, 0.05, 0.03, 0.04, P.gold, 4); }
    for (const s of [-1, 1]) T.box(-0.3 + s * 0.14, 0.18, 0.12, 0.22, 0.06, 0.04, P.green, 4, [0, 0, s * 0.6]);
    // tres bandejas: la que se cultiva, la que se aporta y la que se compra
    [[0.15, P.earth, 17], [0.4, 0x8a6a45, 0], [0.62, P.white, 0]].forEach(([x, c, m], k) => {
      T.box(x - 0.1, -0.3, 0.12, 0.22, 0.3, 0.08, c, m);
      for (let j = 0; j < 2; j++) T.plant(x - 0.14 + j * 0.08, -0.3, 0.16, 0.12 + k * 0.03, [P.pink, P.amber, P.lime][k]);
    });
    T.box(0.52, -0.46, 0.2, 0.08, 0.02, 0.06, P.gold, 5);
  }),
  "b03-interfaz": piece("«La primavera es una superficie»: la «selección de imágenes que invita a reconocer la ciudad y a consumirla».", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.0, 0.08, P.stone, 16);
    // la pantalla curva, sobre su andamio
    for (let k = 0; k < 5; k++) { const a = -0.5 + k * 0.25; T.screen(Math.sin(a) * 0.6, 0.2 - Math.cos(a) * 0.1, 0.72, 0.26, 0.6, [P.pink, P.lime, 0xf28a1e, P.cyan, P.violet][k], a); }
    for (let k = 0; k < 4; k++) T.beam([-0.5 + k * 0.33, 0.35, 0.08], [-0.5 + k * 0.33, 0.25, 1.0], 0.03, P.steel);
    T.box(0, 0.35, 0.36, 1.1, 0.03, 0.03, P.steel, 5);
    // lo que queda detrás de la superficie: cajas y cables
    for (let k = 0; k < 3; k++) T.box(-0.3 + k * 0.3, 0.42, 0.14, 0.16, 0.12, 0.12, P.soot, 8); T.beam([-0.3, 0.42, 0.2], [0.3, 0.42, 0.2], 0.015, P.ink, 8);
    // la pantalla mira a un banco vacío
    T.box(0, -0.35, 0.18, 0.5, 0.16, 0.04, P.wood, 0); for (const s of [-1, 1]) T.box(s * 0.2, -0.35, 0.09, 0.04, 0.14, 0.14, P.iron, 5);
  }),
  "b03-montana-neblina": piece("«La montaña se escucha por dentro: agua, viento, cultivo y trabajo»; la neblina es la imagen de la altura, y «debajo hay caminos y oficio».", (T) => {
    T.gem(0.05, 0.1, 0.48, 1.25, 1.0, 0.96, 0x2f6a45, 4); T.box(0, 0.05, 0.08, 1.3, 1.05, 0.16, 0x59664a, 4);
    // los pinos de la ladera
    for (let k = 0; k < 6; k++) { const a = k * 1.05, x = Math.cos(a) * 0.42, y = 0.1 + Math.sin(a) * 0.32; T.box(x, y, 0.36, 0.04, 0.04, 0.3, 0x5a3c28, 0); T.gem(x, y, 0.62, 0.18, 0.18, 0.34, 0x1f5a3a, 4); }
    // el camino que sube, con un cargador de cabuya
    for (let k = 0; k < 6; k++) T.box(-0.4 + k * 0.1, -0.35 + k * 0.08, 0.18 + k * 0.08, 0.12, 0.08, 0.03, 0xc9a46a, 17);
    T.box(0.3, -0.25, 0.3, 0.12, 0.1, 0.14, 0xb89a55, 4); T.beam([0.26, -0.25, 0.4], [0.34, -0.25, 0.4], 0.02, 0x8a6a45, 0);
    // las bandas de neblina, a dos alturas
    for (let k = 0; k < 2; k++) T.cyl(0.05, 0.1, 0.62 + k * 0.28, 0.58 - k * 0.14, 0.06, 0xe3f3ff, 7);
    T.motion("wind", 0.05, 0.1, 1.1, 0.3);
  }),
  "b03-silleteros": piece("«Los cargadores de cabuya sirvieron para llevar ropa lavada y para llevar flores»; las silletas las componen familias que cultivan.", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.1, 0.08, P.earth, 17);
    // la silleta de madera, vacía, con su correa de cabuya
    for (const x of [-0.5, -0.1]) for (const y of [0.15, 0.4]) T.box(x, y, 0.4, 0.04, 0.04, 0.72, P.wood, 0);
    for (const z of [0.2, 0.5, 0.74]) T.box(-0.3, 0.27, z, 0.44, 0.28, 0.03, P.wood, 0);
    T.beam([-0.42, 0.06, 0.72], [-0.42, 0.06, 0.2], 0.03, 0xb89a55, 4); T.beam([-0.18, 0.06, 0.72], [-0.18, 0.06, 0.2], 0.03, 0xb89a55, 4);
    // la ropa lavada, en atado
    T.box(0.3, 0.28, 0.2, 0.36, 0.28, 0.22, P.white, 0); T.box(0.3, 0.28, 0.32, 0.4, 0.3, 0.03, 0xb89a55, 4);
    for (let k = 0; k < 3; k++) T.box(0.18 + k * 0.12, 0.13, 0.22, 0.1, 0.01, 0.16, [P.cyan, P.pink, P.white][k], 0);
    // la huerta de flores de la familia
    for (let i = 0; i < 4; i++) { T.box(-0.45 + i * 0.3, -0.35, 0.1, 0.22, 0.24, 0.05, 0x6b5132, 17); for (let j = 0; j < 2; j++) T.plant(-0.5 + i * 0.3 + j * 0.1, -0.35, 0.12, 0.14, [P.amber, P.pink, P.white, P.violet][i]); }
  }),
  "b03-turismo": piece("«Clima, atractivos y calidad de vida»: el turismo como «un circuito de imágenes, desplazamientos y consumo que convierte el paisaje en mercancía».", (T) => {
    T.box(0, 0, 0.05, 1.3, 1.1, 0.1, P.stone, 16);
    // el mirador, con sus binoculares de moneda
    T.box(-0.3, 0.25, 0.2, 0.62, 0.5, 0.2, 0xa8b0a6, 16); for (let k = 0; k < 5; k++) T.box(-0.58 + k * 0.14, 0.48, 0.36, 0.03, 0.03, 0.26, P.iron, 5);
    T.box(-0.3, 0.48, 0.48, 0.62, 0.02, 0.02, P.iron, 5);
    T.box(-0.3, 0.2, 0.42, 0.06, 0.06, 0.38, P.steel, 5); T.box(-0.3, 0.2, 0.66, 0.2, 0.14, 0.12, P.gold, 5);
    for (const s of [-1, 1]) T.cyl(-0.3 + s * 0.05, 0.28, 0.68, 0.035, 0.1, P.ink, 8, [pi / 2, 0, 0]);
    // el exhibidor de postales que gira
    T.box(0.38, 0.1, 0.42, 0.02, 0.02, 0.8, P.steel, 5);
    for (let k = 0; k < 4; k++) { const a = (k * pi) / 2; T.box(0.38 + Math.cos(a) * 0.1, 0.1 + Math.sin(a) * 0.1, 0.55, 0.12, 0.01, 0.16, [P.pink, P.lime, P.cyan, P.amber][k], 9, [0, 0, a + pi / 2]); }
    // la maleta con ruedas
    T.box(0.2, -0.38, 0.22, 0.28, 0.16, 0.34, 0x2f5d8a, 0); T.box(0.2, -0.38, 0.44, 0.12, 0.02, 0.1, P.steel, 5);
  }),
  "framework-b03": piece("La Eterna Primavera «funciona por selección: lo que la flor muestra y lo que deja fuera de la ciudad que produce».", (T) => {
    T.box(0, 0, 0.06, 1.3, 1.12, 0.12, P.stone, 16);
    // la campana de cristal que guarda la flor elegida
    T.cyl(-0.18, 0.05, 0.16, 0.34, 0.08, P.gold, 5); T.cyl(-0.18, 0.05, 0.56, 0.3, 0.72, 0xcfe9ee, 7); T.ball(-0.18, 0.05, 0.94, 0.6, 0.6, 0.3, 0xcfe9ee, 7);
    T.beam([-0.18, 0.05, 0.2], [-0.18, 0.05, 0.6], 0.025, 0x2f6a45, 4);
    for (let k = 0; k < 6; k++) { const a = (k * pi) / 3; T.ball(-0.18 + Math.cos(a) * 0.1, 0.05 + Math.sin(a) * 0.1, 0.66, 0.12, 0.12, 0.05, P.pink, 4); }
    T.ball(-0.18, 0.05, 0.68, 0.07, 0.07, 0.07, P.gold, 4);
    // lo que queda fuera: una caja de hollín y un tubo de escape
    T.box(0.38, -0.25, 0.28, 0.32, 0.3, 0.32, P.soot, 8); T.cyl(0.46, -0.25, 0.56, 0.05, 0.26, P.iron, 5);
    for (let k = 0; k < 3; k++) T.ball(0.46 + k * 0.03, -0.25, 0.74 + k * 0.08, 0.1 + k * 0.03, 0.1 + k * 0.03, 0.08, 0x5a5f5a, 8);
  }),
  "territorio-filos-cerros": piece("«En siete cerros tutelares se contaron 71 especies de aves residentes, 51 de ellas en El Volador», cuyos yacimientos arqueológicos son bien de interés cultural desde 1998.", (T) => {
    T.box(0, 0, 0.04, 1.35, 1.2, 0.08, 0x59664a, 4);
    // El Volador al centro, y seis cerros menores alrededor
    T.gem(0, 0.05, 0.42, 0.62, 0.55, 0.7, 0x2f6a45, 4);
    for (let k = 0; k < 6; k++) { const a = (k * pi) / 3 + 0.3; T.gem(Math.cos(a) * 0.5, 0.05 + Math.sin(a) * 0.42, 0.22, 0.26, 0.24, 0.3 + (k % 3) * 0.06, [0x3e7a4a, 0x4a6a3a, 0x59664a][k % 3], 4); }
    // las aves sobre la cumbre
    for (let k = 0; k < 5; k++) { const a = k * 1.25; T.box(Math.cos(a) * 0.18, 0.05 + Math.sin(a) * 0.16, 0.9 + (k % 2) * 0.1, 0.12, 0.02, 0.02, [P.ink, 0xd94929, P.gold][k % 3], 0, [0, 0, a]); }
    // la cuadrícula del yacimiento, en la ladera
    T.box(0.28, -0.3, 0.2, 0.3, 0.24, 0.03, 0x8a683a, 17, [0.2, 0, 0]);
    for (let k = 0; k < 3; k++) { T.box(0.28, -0.38 + k * 0.08, 0.22, 0.3, 0.008, 0.008, P.white, 0, [0.2, 0, 0]); T.box(0.18 + k * 0.1, -0.3, 0.22, 0.008, 0.24, 0.008, P.white, 0, [0.2, 0, 0]); }
  }),
};
