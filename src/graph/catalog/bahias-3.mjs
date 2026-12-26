// Las piezas de Medallo City y de Medellinnovation. La ciudad vuelta imagen: pantallas, sellos, estadios, clubes
// y marcas; y lo que queda detrás de la imagen.
import { P, piece } from "./kit.mjs";

const pi = Math.PI;

export const BAHIAS_3 = {
  // ── Medallo City ────────────────────────────────────────────────────────────────────────────────────────────────
  "b06-ambient-microsound": piece("«Hay una escena de volumen bajo»: ambient, microsound y lowercase «piden otra manera de oír la ciudad: acercarse y esperar».", (T) => {
    T.box(0, 0, 0.04, 1.25, 1.05, 0.08, 0x2b3330, 8);
    // un jardín de guijarros, quieto
    for (let k = 0; k < 9; k++) T.ball(-0.45 + (k % 3) * 0.18, -0.3 + Math.floor(k / 3) * 0.18, 0.1, 0.1 + (k % 2) * 0.04, 0.08, 0.05, [0xa8b0a6, 0x8a9096, 0xc8c2b4][k % 3], 16);
    for (let k = 0; k < 4; k++) T.ring(-0.27, -0.12, 0.085, 0.12 + k * 0.08, 0.008, 0xc8c2b4, 16, 16);
    // la onda baja: barras casi a ras del suelo
    for (let k = 0; k < 12; k++) T.box(0.05 + k * 0.045, 0.3, 0.1 + Math.abs(Math.sin(k * 0.9)) * 0.06, 0.025, 0.04, 0.02 + Math.abs(Math.sin(k * 0.9)) * 0.12, 0x7fe9f0, 10);
    // los audífonos en su soporte, para acercarse
    T.box(0.4, -0.25, 0.3, 0.03, 0.03, 0.5, P.steel, 5); T.cyl(0.4, -0.25, 0.08, 0.1, 0.03, P.iron, 5);
    for (let k = 0; k < 7; k++) { const a = (k / 6) * pi; T.box(0.4 + Math.cos(a) * 0.14, -0.25, 0.48 + Math.sin(a) * 0.12, 0.05, 0.04, 0.03, P.vinyl, 8, [0, a - pi / 2, 0]); }
    for (const s of [-1, 1]) T.cyl(0.4 + s * 0.14, -0.25, 0.44, 0.07, 0.05, P.vinyl, 8, [0, pi / 2, 0]);
    T.motion("speaker", 0.3, 0.3, 0.12, 0.2);
  }),
  "b06-diciembre": piece("«Diciembre es el mes en que la ciudad entera se sincroniza en el desborde»: 24 de diciembre sonaba en la radio en los años treinta; en 1961 salió el primer volumen de 14 Cañonazos bailables.", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.1, 0.08, 0x2b3330, 8);
    // el arco del alumbrado
    for (let k = 0; k < 11; k++) { const a = (k / 10) * pi, x = Math.cos(a) * 0.55, z = 0.1 + Math.sin(a) * 0.8; T.ball(x, 0.25, z, 0.08, 0.08, 0.08, [0xffe08b, 0xd94929, 0x6dff8a, P.cyan][k % 4], 10); if (k) { const b = ((k - 1) / 10) * pi; T.beam([Math.cos(b) * 0.55, 0.25, 0.1 + Math.sin(b) * 0.8], [x, 0.25, z], 0.02, 0x2f6a45, 4); } }
    // la pila de discos bailables, catorce cañonazos
    for (let k = 0; k < 7; k++) T.disc(-0.2, -0.25, 0.1 + k * 0.03, 0.2, [0xd94929, P.gold, 0x2f9a6c, P.cyan, P.pink, P.amber, P.white][k]);
    T.box(-0.2, -0.25, 0.36, 0.42, 0.42, 0.02, 0xe8dcb0, 0, [0, 0, 0.3]);
    // la radio de los treinta
    T.box(0.36, -0.2, 0.2, 0.3, 0.18, 0.24, 0x7a4a2c, 0); T.cyl(0.36, -0.29, 0.22, 0.08, 0.01, 0xe8dcb0, 9, [pi / 2, 0, 0]);
    // las chispas de la pólvora, arriba, sin humo
    for (let k = 0; k < 8; k++) { const a = (k * pi) / 4; T.beam([0, 0.25, 1.1], [Math.cos(a) * 0.16, 0.25, 1.1 + Math.sin(a) * 0.16], 0.015, [0xffe08b, P.pink][k % 2], 10); }
  }),
  "b06-fenix-fantasma": piece("«El fénix forzado es la ciudad obligada a renacer en esa pantalla»: su imagen «circula en series, en memes y en videos cortos».", (T) => {
    T.box(0, 0, 0.04, 1.25, 1.0, 0.08, 0x2b3330, 8);
    // la pantalla grande, encendida
    T.screen(0, 0.2, 0.55, 0.9, 0.6, 0xd94929); T.box(0, 0.24, 0.16, 0.3, 0.12, 0.2, P.ink, 8);
    // el ave que sale de ella, a medias: alas de llama
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) T.box(s * (0.12 + k * 0.08), 0.06, 0.62 + k * 0.06, 0.12, 0.03, 0.05, [0xffe08b, 0xff953b, 0xd94929, 0x7a2a3a][k], 10, [0, -s * 0.5, 0]);
    T.ball(0, 0.06, 0.62, 0.1, 0.06, 0.16, 0xff953b, 10); T.gem(0, 0.05, 0.76, 0.05, 0.05, 0.1, 0xffe08b, 10);
    // los pedazos que circulan: pantallas pequeñas por el suelo
    for (let k = 0; k < 5; k++) T.screen(-0.45 + k * 0.22, -0.32, 0.16 + (k % 2) * 0.04, 0.12, 0.2, [P.pink, P.cyan, P.lime, P.amber, P.violet][k], (k - 2) * 0.2);
    T.motion("fan", 0, 0.28, 0.2, 0.12);
  }),
  "b06-fronteras": piece("«Porque los límites no son fronteras» decía la consigna de la caravana juvenil de 2008; «Una frontera invisible vuelve un paso permiso, amenaza o límite».", (T) => {
    // una calle en escalera que sube
    for (let k = 0; k < 6; k++) T.box(0, -0.45 + k * 0.17, 0.05 + k * 0.07, 0.5, 0.18, 0.1 + k * 0.14, 0xa8b0a6, 16);
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) T.house(s * 0.48, -0.3 + k * 0.32, 0.26, 0.26, 0.3 + k * 0.12, [P.brick, 0xd58a47, 0xdcc58e][k], P.steel, 13, 0.06 + k * 0.14);
    // la frontera: una pared de vidrio que cruza la escalera y que solo se ve de lado
    T.box(0, 0.02, 0.62, 1.2, 0.03, 0.62, 0xcfe9ee, 7);
    for (let k = 0; k < 6; k++) T.box(-0.5 + k * 0.2, 0.02, 0.32, 0.03, 0.04, 0.04, 0xd94929, 10);
    // el paso abierto por la caravana, con sus cintas
    T.box(0, 0.02, 0.62, 0.3, 0.04, 0.6, 0x2b3330, 8);
    for (let k = 0; k < 4; k++) T.box(-0.12 + k * 0.08, 0.0, 0.95 + (k % 2) * 0.04, 0.03, 0.01, 0.16, [P.lime, P.pink, P.cyan, P.amber][k], 9);
  }),
  "b06-guaracha": piece("«La guaracha nació en Medellín», dice NTN24; la pieza la sigue con sus bailes, «el aleteo y el zapateo, que tienen prácticas propias».", (T) => {
    T.box(0, 0, 0.05, 1.3, 1.1, 0.1, 0x1d201d, 8);
    // la cabina, con sus dos platos
    T.box(0, 0.3, 0.3, 0.7, 0.3, 0.4, P.vinyl, 8); T.box(0, 0.16, 0.36, 0.6, 0.02, 0.22, 0x7fe9f0, 10);
    for (const s of [-1, 1]) T.disc(s * 0.2, 0.3, 0.51, 0.1, P.lime);
    T.box(0, 0.3, 0.52, 0.12, 0.16, 0.02, P.silver, 5);
    // las alas del aleteo, abiertas a los lados
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) T.box(s * (0.42 + k * 0.08), 0.3, 0.6 + k * 0.12, 0.26, 0.02, 0.1, [P.pink, P.violet, P.cyan][k], 10, [0, s * (0.4 + k * 0.2), 0]);
    // la pista del zapateo, con sus marcas
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) T.box(-0.3 + i * 0.2, -0.22 + j * 0.2, 0.11, 0.18, 0.18, 0.02, (i + j) % 2 ? 0x6dff8a : P.pink, 10);
    for (let k = 0; k < 4; k++) T.box(-0.3 + k * 0.2, -0.22 + (k % 2) * 0.2, 0.13, 0.06, 0.12, 0.02, P.white, 0, [0, 0, k * 0.5]);
    T.motion("speaker", 0, 0.16, 0.36, 0.25);
  }),
  "b06-leyenda": piece("«La leyenda es lo que queda cuando el conflicto del narcotráfico se cuenta como serie»; la pieza pregunta qué pasa cuando esa imagen «entra en un recorrido turístico o en una compra».", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.1, 0.08, 0x3a4144, 16);
    // el quiosco de recuerdos, con su toldo y su mostrador
    T.box(-0.25, 0.25, 0.3, 0.6, 0.36, 0.44, 0xe8dcb0, 0); T.box(-0.25, 0.05, 0.62, 0.7, 0.26, 0.04, 0xd94929, 0, [0.3, 0, 0]);
    for (let k = 0; k < 5; k++) T.box(-0.45 + k * 0.1, 0.06, 0.36, 0.08, 0.02, 0.12, [P.white, P.cyan, P.pink, P.amber, P.lime][k], 9);
    for (let k = 0; k < 3; k++) T.box(-0.4 + k * 0.15, 0.08, 0.16, 0.12, 0.08, 0.06, [0x2f5d8a, P.gold, 0xb3322a][k], 0);
    // la buseta del recorrido
    T.box(0.32, -0.25, 0.22, 0.5, 0.26, 0.24, P.white, 0); T.box(0.32, -0.25, 0.3, 0.52, 0.27, 0.06, 0x142e32, 3);
    for (const x of [0.16, 0.48]) for (const s of [-1, 1]) T.cyl(x, -0.25 + s * 0.13, 0.08, 0.05, 0.03, P.ink, 8, [pi / 2, 0, 0]);
    // la pantalla de la serie, pegada al quiosco
    T.screen(0.22, 0.32, 0.6, 0.3, 0.2, 0x8a2a2a);
  }),
  "b06-made-in-medellin": piece("Made in Medellín pregunta «cuánto vale mostrar una procedencia: qué viaja con un nombre y quién puede usarlo».", (T) => {
    T.box(0, 0, 0.04, 1.25, 1.05, 0.08, 0x3a4144, 16);
    // la caja de exportación, con su sello y su precinto
    T.box(-0.15, 0.1, 0.34, 0.66, 0.56, 0.52, 0xc9a46a, 0); for (const z of [0.16, 0.52]) T.box(-0.15, 0.1, z, 0.68, 0.58, 0.03, 0x8a6a45, 0);
    T.cyl(-0.15, -0.19, 0.36, 0.14, 0.02, 0xb3322a, 9, [pi / 2, 0, 0]); T.cyl(-0.15, -0.2, 0.36, 0.08, 0.02, P.white, 0, [pi / 2, 0, 0]);
    T.box(-0.15, 0.1, 0.62, 0.2, 0.04, 0.04, P.steel, 5);
    // la etiqueta del precio, colgada de un hilo
    T.beam([0.18, -0.1, 0.6], [0.38, -0.25, 0.4], 0.008, P.white, 0); T.box(0.42, -0.28, 0.36, 0.16, 0.02, 0.1, P.white, 0, [0, 0.3, -0.4]); T.box(0.42, -0.29, 0.36, 0.08, 0.01, 0.03, P.gold, 9, [0, 0.3, -0.4]);
    // la denominación, la mercancía y la marca: tres sellos aparte
    for (let k = 0; k < 3; k++) { T.cyl(0.42, 0.35 - k * 0.2, 0.14, 0.06, 0.12, P.wood, 0); T.box(0.42, 0.35 - k * 0.2, 0.08, 0.14, 0.1, 0.04, [P.gold, P.cyan, P.pink][k], 9); }
  }),
  "b06-parches-civicos": piece("«Un parche cívico es un vínculo propuesto entre institución y ciudadanía: un sello, un festival, una campaña».", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.1, 0.08, 0x3a4144, 16);
    // el tablero de parches, cosidos uno junto a otro
    for (const s of [-1, 1]) T.box(-0.2 + s * 0.42, 0.3, 0.42, 0.04, 0.04, 0.78, P.iron, 5);
    T.box(-0.2, 0.3, 0.52, 0.86, 0.04, 0.56, 0x2f5d8a, 0);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const x = -0.5 + i * 0.2, z = 0.4 + j * 0.24; if ((i + j) % 2) T.cyl(x, 0.27, z, 0.08, 0.02, [P.gold, P.pink, P.lime, P.cyan][i], 9, [pi / 2, 0, 0]); else T.box(x, 0.27, z, 0.14, 0.02, 0.14, [0xd94929, P.white, P.amber, P.violet][i], 9, [0, i * 0.3, 0]); }
    // la carpa del festival, con su banderín
    for (const [x, y] of [[0.3, -0.1], [0.55, -0.1], [0.3, -0.4], [0.55, -0.4]]) T.box(x, y, 0.22, 0.02, 0.02, 0.4, P.steel, 5);
    T.gem(0.42, -0.25, 0.5, 0.36, 0.38, 0.2, P.white, 0); T.box(0.42, -0.25, 0.68, 0.02, 0.02, 0.16, P.steel, 5); T.box(0.47, -0.25, 0.72, 0.1, 0.01, 0.06, 0xd94929, 9);
    // la urna de la campaña
    T.box(-0.3, -0.3, 0.16, 0.22, 0.2, 0.24, P.white, 0); T.box(-0.3, -0.3, 0.29, 0.1, 0.02, 0.01, P.ink, 8);
  }),
  "b06-pop": piece("«En 2022, Medallo en el mapa reunió a 54.000 personas en el estadio Atanasio Girardot»; la factoría tiene catálogo.", (T) => {
    // el estadio: una elipse de graderías y su pista
    for (let k = 0; k < 16; k++) { const a = (k * pi) / 8; T.box(Math.cos(a) * 0.55, 0.05 + Math.sin(a) * 0.42, 0.2, 0.24, 0.08, 0.3, 0xa8b0a6, 16, [0, -0.5, a + pi / 2]); }
    T.cyl(0, 0.05, 0.06, 0.5, 0.06, 0x2f6a45, 4); T.ring(0, 0.05, 0.1, 0.4, 0.03, 0xd94929, 18, 0);
    // el escenario, en un extremo
    T.box(0, 0.3, 0.22, 0.42, 0.16, 0.24, P.vinyl, 8); T.box(0, 0.38, 0.5, 0.46, 0.02, 0.3, P.pink, 15);
    for (const s of [-1, 1]) T.box(s * 0.2, 0.38, 0.44, 0.03, 0.03, 0.5, P.steel, 5);
    // las torres de luz
    for (const [x, y] of [[-0.55, -0.35], [0.55, -0.35], [-0.55, 0.45], [0.55, 0.45]]) { T.box(x, y, 0.45, 0.03, 0.03, 0.9, P.steel, 5); T.box(x, y, 0.92, 0.14, 0.05, 0.1, 0xffe7a3, 10); }
    // el catálogo: discos de oro en una repisa
    for (let k = 0; k < 4; k++) T.cyl(-0.2 + k * 0.13, -0.32, 0.18, 0.05, 0.02, P.gold, 5, [pi / 2, 0, 0]);
    T.motion("reel", 0, 0.3, 0.42, 0.18);
  }),
  "b06-pretty-dirty": piece("Entre Pretty Boy, Dirty Boy y Cuatro Babys cabe la fricción que la pieza nombra: «pulcritud y calle en la misma imagen, lo que se muestra limpio y lo que se permite sucio».", (T) => {
    T.box(0, -0.02, 0.03, 1.3, 1.1, 0.06, 0x3a4144, 16);
    // un bloque partido en dos mitades
    T.box(-0.2, 0.05, 0.42, 0.42, 0.7, 0.72, P.white, 0); T.box(-0.2, 0.05, 0.8, 0.46, 0.74, 0.04, P.silver, 7);
    for (let k = 0; k < 3; k++) T.box(-0.42, -0.1 + k * 0.18, 0.5, 0.01, 0.12, 0.3, 0xcfe9ee, 7);
    T.box(0.22, 0.05, 0.36, 0.42, 0.7, 0.6, 0x5a5f66, 16);
    for (let k = 0; k < 6; k++) T.box(0.44, -0.2 + k * 0.1, 0.3 + Math.sin(k * 2) * 0.12, 0.01, 0.08, 0.06, [P.lime, P.pink, P.cyan, 0xff953b][k % 4], 9, [k * 0.4, 0, 0]);
    T.box(0.44, 0.05, 0.6, 0.01, 0.5, 0.03, P.white, 9);
    // la costura del medio
    T.box(0.01, 0.05, 0.4, 0.02, 0.72, 0.76, P.gold, 5);
    // a los pies: zapatos blancos de un lado, una lata del otro
    for (const s of [-1, 1]) T.box(-0.25 + s * 0.05, -0.42, 0.06, 0.06, 0.12, 0.05, P.white, 0);
    T.cyl(0.28, -0.42, 0.07, 0.04, 0.1, 0xd94929, 5, [pi / 2, 0, 0.5]);
  }),
  "b06-primavera-actualizada": piece("«En abril de 2022 la Línea 2 de Metroplús ya operaba con 25 buses eléctricos»: la primavera se actualiza así en lo material.", (T) => {
    T.box(0, 0, 0.04, 1.35, 1.1, 0.08, 0x3a4144, 16);
    // el corredor verde, con su carril exclusivo
    T.box(0, -0.15, 0.09, 1.35, 0.4, 0.02, 0x2f6a45, 0); T.box(0, -0.15, 0.1, 1.35, 0.02, 0.01, P.white, 9);
    for (let k = 0; k < 5; k++) T.plant(-0.55 + k * 0.27, 0.32, 0.08, 0.3, [P.green, P.lime][k % 2]);
    // el bus eléctrico, articulado
    for (const [x, w] of [[-0.25, 0.44], [0.26, 0.44]]) { T.box(x, -0.15, 0.26, w, 0.24, 0.24, 0x6dbf5a, 0); T.box(x, -0.15, 0.34, w + 0.01, 0.25, 0.07, 0x142e32, 3); for (const s of [-1, 1]) T.cyl(x + s * 0.13, -0.15, 0.13, 0.05, 0.25, P.ink, 8, [pi / 2, 0, 0]); }
    T.box(0.0, -0.15, 0.26, 0.08, 0.2, 0.2, P.ink, 8);
    // la estación y el poste de carga
    T.box(-0.1, 0.12, 0.42, 0.7, 0.14, 0.04, P.steel, 13); for (const x of [-0.4, 0.2]) T.box(x, 0.12, 0.25, 0.03, 0.03, 0.34, P.iron, 5);
    T.box(0.5, 0.12, 0.25, 0.1, 0.08, 0.34, 0x2f9a6c, 0); T.box(0.5, 0.08, 0.32, 0.06, 0.01, 0.06, 0x6dff8a, 10);
  }),
  "b06-reboot": piece("«El 7 de agosto de 2004 empezó la operación comercial de la Línea K del Metro»; reboot pregunta «cómo se recompone el relato de una ciudad después del crash».", (T) => {
    // la ladera, con la torre del cable
    T.gem(0.1, 0.1, 0.3, 1.2, 0.95, 0.6, 0x59664a, 4);
    for (let k = 0; k < 5; k++) T.house(-0.4 + (k % 3) * 0.32, -0.25 + Math.floor(k / 3) * 0.4, 0.2, 0.2, 0.18, [P.brick, 0xd58a47, 0xdcc58e][k % 3], P.steel, 13, 0.18 + (k % 2) * 0.1);
    T.box(0.35, 0.2, 0.8, 0.06, 0.06, 1.0, P.steel, 5); T.box(0.35, 0.2, 1.3, 0.36, 0.06, 0.06, P.steel, 5);
    // la cabina, colgada del cable
    T.beam([-0.6, 0.2, 1.4], [0.6, 0.2, 1.2], 0.012, P.ink, 8);
    T.box(-0.2, 0.2, 1.3, 0.01, 0.01, 0.12, P.ink, 8); T.box(-0.2, 0.2, 1.14, 0.26, 0.22, 0.2, 0xf2c14e, 3); T.box(-0.2, 0.2, 1.17, 0.27, 0.23, 0.08, 0x142e32, 3);
    // la flecha que vuelve sobre sí misma
    for (let k = 0; k < 10; k++) { const a = (k / 10) * 1.7 * pi; T.box(-0.4 + Math.cos(a) * 0.16, -0.35, 0.86 + Math.sin(a) * 0.16, 0.06, 0.03, 0.04, 0x6dff8a, 10, [0, -a, 0]); }
    T.gem(-0.4 + Math.cos(1.7 * pi) * 0.16, -0.35, 0.86 + Math.sin(1.7 * pi) * 0.16, 0.08, 0.03, 0.08, 0x6dff8a, 10);
  }),
  "b06-reordenamientos": piece("«Yo sobreviví gracias a la biblioteca» es una frase que el CNMH oyó muchas veces; la pieza pregunta «cómo una infraestructura cambia el acceso al territorio».", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.1, 0.08, 0x3a4144, 16);
    // la biblioteca: un pabellón con su vidrio y sus estantes
    T.box(-0.22, 0.15, 0.36, 0.72, 0.56, 0.6, 0xcfe9ee, 7); T.box(-0.22, 0.15, 0.7, 0.8, 0.64, 0.08, P.white, 16);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) T.box(-0.5 + i * 0.18, 0.3, 0.16 + j * 0.16, 0.14, 0.12, 0.12, [0xd94929, 0x2f5d8a, P.gold, 0x2f9a6c][(i + j) % 4], 0);
    for (let k = 0; k < 4; k++) T.box(-0.5 + k * 0.18, 0.3, 0.1 + 0.48, 0.16, 0.14, 0.02, P.wood, 0);
    // la estación del metro, al lado, con su viaducto
    for (const x of [0.3, 0.55]) T.box(x, -0.2, 0.3, 0.06, 0.06, 0.52, P.stone, 16);
    T.box(0.42, -0.2, 0.58, 0.42, 0.3, 0.06, P.stone, 16); T.box(0.42, -0.2, 0.7, 0.34, 0.2, 0.16, 0xe6ecea, 3); T.box(0.42, -0.2, 0.7, 0.35, 0.21, 0.04, 0x2f9a6c, 9);
    // la escalera que une las dos
    for (let k = 0; k < 5; k++) T.box(0.15 + k * 0.04, -0.4 + k * 0.05, 0.1 + k * 0.1, 0.12, 0.12, 0.04, 0xa8b0a6, 16);
  }),
  "b06-techno": piece("«La Alcaldía sitúa el comienzo de la cultura electrónica de Medellín a principios del año 2000»: la pieza abre la escucha de clubes, colectivos y festivales, «el club y la madrugada».", (T) => {
    T.box(0, 0.05, 0.03, 1.32, 1.1, 0.06, 0x2b302b, 16);
    // la bodega del club, oscura, con su puerta de luz
    T.box(0, 0.12, 0.42, 1.1, 0.8, 0.76, 0x1d201d, 8); T.box(0, 0.12, 0.84, 1.16, 0.86, 0.08, 0x2b302b, 13);
    T.box(0, -0.29, 0.3, 0.26, 0.02, 0.5, 0xff4fd8, 10); T.box(0, -0.3, 0.6, 0.4, 0.02, 0.06, 0x7fe9f0, 10);
    for (let k = 0; k < 5; k++) T.box(-0.45 + k * 0.05, -0.29, 0.62, 0.03, 0.02, 0.2, P.ink, 8);
    // las rejillas de ventilación que dejan salir el bajo
    for (let k = 0; k < 4; k++) T.box(0.36, -0.29, 0.25 + k * 0.12, 0.26, 0.02, 0.05, 0x3a4144, 5);
    // la luna de la madrugada, arriba
    T.ball(-0.35, 0.3, 1.3, 0.24, 0.24, 0.24, 0xe8eef0, 7); T.ball(-0.29, 0.3, 1.34, 0.22, 0.24, 0.22, 0x1d201d, 8);
    // las antenas del colectivo y su estrobo
    T.box(0.4, 0.3, 1.05, 0.02, 0.02, 0.36, P.steel, 5); T.ball(0.4, 0.3, 1.24, 0.07, 0.07, 0.07, 0xff4fd8, 10);
    T.motion("speaker", 0.36, -0.32, 0.4, 0.3);
  }),
  "b06-visaje-memetica": piece("«Del carriel al reel: una pose de ciudad se compone y se pone a circular»; al visaje memético «le basta la pantalla para mostrarse».", (T) => {
    T.box(0, 0, 0.04, 1.25, 1.05, 0.08, 0x3a4144, 16);
    // el carriel, con su correa y sus bolsillos
    T.box(-0.3, 0.05, 0.3, 0.42, 0.18, 0.36, 0x5a3c28, 0); T.box(-0.3, -0.05, 0.38, 0.38, 0.02, 0.18, 0x7a4a2c, 0, [0.2, 0, 0]);
    for (let k = 0; k < 3; k++) T.box(-0.42 + k * 0.12, -0.05, 0.22, 0.08, 0.02, 0.08, 0x7a4a2c, 0);
    T.beam([-0.5, 0.05, 0.46], [-0.3, 0.05, 0.92], 0.02, 0x3a2a22, 0); T.beam([-0.1, 0.05, 0.46], [-0.3, 0.05, 0.92], 0.02, 0x3a2a22, 0);
    for (let k = 0; k < 4; k++) T.ball(-0.48 + k * 0.12, -0.04, 0.48, 0.04, 0.02, 0.06, 0xf2ede0, 0);
    // el teléfono de pie, con un video vertical
    T.box(0.32, 0.1, 0.48, 0.3, 0.04, 0.6, P.vinyl, 8); T.box(0.32, 0.07, 0.48, 0.26, 0.02, 0.54, P.pink, 15);
    T.box(0.32, 0.12, 0.12, 0.2, 0.2, 0.06, P.iron, 5); T.box(0.32, 0.14, 0.2, 0.04, 0.04, 0.14, P.iron, 5);
    for (let k = 0; k < 3; k++) T.ball(0.42, 0.06, 0.56 + k * 0.08, 0.04, 0.02, 0.04, P.white, 9);
    T.motion("fan", 0.32, 0.1, 0.9, 0.12);
  }),
  "ext-silicon-valley": piece("«Silicon Valley es el espejo en que se miran Medallo City y Medellinnovation»; frente a esa promesa «quedan las memorias y las condiciones materiales de la ciudad».", (T) => {
    T.box(0, 0, 0.05, 1.25, 1.05, 0.1, P.stone, 16);
    // el garaje con su puerta y su servidor adentro
    T.house(-0.3, 0.1, 0.5, 0.5, 0.36, 0xe8dcb0, 0x5a5f66, 13, 0.1); T.box(-0.3, -0.16, 0.26, 0.36, 0.02, 0.28, P.white, 16);
    for (let k = 0; k < 4; k++) T.box(-0.3, -0.17, 0.16 + k * 0.07, 0.34, 0.01, 0.01, 0xa8b0a6, 16);
    T.box(-0.3, 0.1, 0.62, 0.18, 0.18, 0.14, 0x1d2420, 8);
    // el espejo, de pie, que devuelve el valle
    for (const s of [-1, 1]) T.box(0.3 + s * 0.24, 0.2, 0.5, 0.04, 0.04, 0.8, P.gold, 5);
    T.box(0.3, 0.2, 0.9, 0.52, 0.04, 0.04, P.gold, 5); T.box(0.3, 0.22, 0.5, 0.44, 0.02, 0.72, 0xcfe9ee, 7);
    T.gem(0.3, 0.19, 0.36, 0.3, 0.02, 0.2, 0x59664a, 4);
    // al pie del espejo, el suelo de la ciudad: una piedra y un tubo
    T.gem(0.1, -0.35, 0.14, 0.18, 0.14, 0.12, 0x8a683a, 17); T.cyl(0.42, -0.35, 0.12, 0.05, 0.4, P.copper, 5, [0, pi / 2, 0]);
  }),
  "framework-b06": piece("«Medellín, aquí todo florece» fue elegida marca de ciudad en 2021; en 2025 se presentó su licenciamiento: «la flor circula como imagen y termina por tener dueño».", (T) => {
    T.box(0, 0, 0.06, 1.25, 1.1, 0.12, 0x3a4144, 16);
    // el emblema de la flor, en su pedestal
    T.box(0, 0.1, 0.24, 0.42, 0.42, 0.24, P.white, 16);
    for (let k = 0; k < 8; k++) { const a = (k * pi) / 4; T.ball(Math.cos(a) * 0.22, 0.1, 0.72 + Math.sin(a) * 0.22, 0.2, 0.06, 0.12, [P.pink, 0xf28a1e, P.lime, P.cyan][k % 4], 9, [0, -a, 0]); }
    T.cyl(0, 0.07, 0.72, 0.1, 0.06, P.gold, 9, [pi / 2, 0, 0]); T.box(0, 0.1, 0.44, 0.04, 0.04, 0.2, 0x2f6a45, 4);
    // el candado y la etiqueta del dueño
    T.box(0.3, -0.18, 0.62, 0.12, 0.06, 0.1, P.gold, 5); for (let k = 0; k < 6; k++) { const a = (k / 5) * pi; T.box(0.3 + Math.cos(a) * 0.04, -0.18, 0.7 + Math.sin(a) * 0.05, 0.015, 0.015, 0.03, P.steel, 5); }
    T.beam([0.3, -0.18, 0.56], [0.36, -0.28, 0.3], 0.008, P.white, 0); T.box(0.38, -0.3, 0.26, 0.12, 0.01, 0.08, P.white, 0);
    T.box(-0.42, -0.35, 0.18, 0.14, 0.14, 0.12, 0x2f9a6c, 0); T.gem(-0.42, -0.35, 0.3, 0.06, 0.06, 0.08, P.gold, 9);
  }),
  "mod-ciudad-primavera": piece("Provenza, de Karol G, salió en 2022 y «su videoclip se rodó en Lanzarote»: «un título, un barrio, una promoción y un rodaje, cada uno con su geografía».", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.1, 0.08, 0x3a4144, 16);
    // la isla volcánica del rodaje, negra
    T.gem(-0.32, 0.18, 0.28, 0.56, 0.5, 0.44, 0x2a2626, 17); T.cyl(-0.32, 0.18, 0.5, 0.08, 0.03, 0x4a2a22, 17);
    // la cámara en su trípode, mirándola
    for (let k = 0; k < 3; k++) { const a = (k * 2 * pi) / 3; T.beam([0.2 + Math.cos(a) * 0.12, 0.05 + Math.sin(a) * 0.12, 0.08], [0.2, 0.05, 0.5], 0.015, P.iron); }
    T.box(0.2, 0.05, 0.56, 0.16, 0.24, 0.12, P.vinyl, 8); T.cyl(0.2, -0.1, 0.56, 0.05, 0.08, P.ink, 8, [pi / 2, 0, 0]);
    // la placa de la calle del barrio y la postal de la promoción
    T.box(0.48, 0.35, 0.3, 0.03, 0.03, 0.5, P.iron, 5); T.box(0.48, 0.35, 0.56, 0.3, 0.02, 0.1, 0x2f5d8a, 0); T.box(0.48, 0.34, 0.56, 0.22, 0.005, 0.03, P.white, 9);
    T.box(-0.1, -0.38, 0.12, 0.26, 0.18, 0.01, P.white, 0, [0, 0, 0.3]); T.box(-0.1, -0.38, 0.13, 0.2, 0.12, 0.005, P.pink, 9, [0, 0, 0.3]);
    // el título, en un disco
    T.disc(0.42, -0.32, 0.1, 0.16, P.pink);
  }),
  "mod-karmata-rua": piece("«Karmata Rúa quiere decir, en lengua emberá, Tierra de la Pringamoza»; mujeres de la comunidad venden en Medellín sus artesanías.", (T) => {
    T.box(0, 0, 0.04, 1.25, 1.05, 0.08, 0x3a4144, 16);
    // un collar de chaquiras, extendido en su soporte
    T.box(-0.25, 0.15, 0.34, 0.04, 0.04, 0.6, P.wood, 0);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 10; k++) { const a = pi * (1.15 + (k / 9) * 0.7), rad = 0.16 + r * 0.05; T.ball(-0.25 + Math.cos(a) * rad, 0.12, 0.62 + Math.sin(a) * rad, 0.035, 0.035, 0.035, [0xd94929, P.white, 0x2f5d8a, P.amber][(r + k) % 4], 0); }
    // la tambora, a un lado
    T.cyl(0.32, 0.2, 0.2, 0.18, 0.24, 0x8a6a45, 0); for (const z of [0.09, 0.31]) T.cyl(0.32, 0.2, z, 0.19, 0.02, 0xe8dcb0, 0);
    for (let k = 0; k < 6; k++) { const a = (k * pi) / 3; T.beam([0.32 + Math.cos(a) * 0.19, 0.2 + Math.sin(a) * 0.19, 0.1], [0.32 + Math.cos(a + 0.5) * 0.19, 0.2 + Math.sin(a + 0.5) * 0.19, 0.3], 0.008, 0x3a2a22, 0); }
    // la pringamoza que nombra la tierra
    for (let k = 0; k < 3; k++) { T.box(0.0 + k * 0.12, -0.32, 0.18, 0.025, 0.025, 0.24, 0x2f6a45, 4); T.ball(0.0 + k * 0.12, -0.32, 0.32, 0.16, 0.06, 0.1, 0x3e9c54, 4, [0, 0.3, k]); }
    T.box(-0.4, -0.32, 0.14, 0.3, 0.2, 0.06, 0xc9a46a, 0);
  }),

  // ── Medellinnovation ────────────────────────────────────────────────────────────────────────────────────────────
  "b06-innovacion": piece("«El 1 de marzo de 2013 Citi anunció que Medellín había ganado City of the Year», un concurso «con evaluación del Urban Land Institute y votación del público».", (T) => {
    T.box(0, 0, 0.05, 1.25, 1.05, 0.1, 0x243a44, 16);
    // el podio de los finalistas, con el trofeo arriba
    [[0, 0.36], [-0.32, 0.24], [0.32, 0.16]].forEach(([x, h]) => T.box(x, 0.15, 0.1 + h / 2, 0.3, 0.3, h, P.white, 16));
    T.cyl(0, 0.15, 0.62, 0.04, 0.16, P.gold, 5); T.cyl(0, 0.15, 0.78, 0.12, 0.16, P.gold, 5); for (const s of [-1, 1]) T.ring(s * 0.14, 0.15, 0.8, 0.04, 0.012, P.gold, 8);
    // la urna de la votación, con sus papeletas
    T.box(-0.3, -0.3, 0.2, 0.26, 0.22, 0.3, 0xcfe9ee, 7); T.box(-0.3, -0.3, 0.36, 0.26, 0.22, 0.03, P.iron, 5);
    for (let k = 0; k < 4; k++) T.box(-0.36 + k * 0.04, -0.3, 0.14 + k * 0.03, 0.08, 0.005, 0.06, P.white, 0, [0, 0, k * 0.4]);
    // el titular que la ciudad repite, en una pantalla
    T.screen(0.32, -0.3, 0.32, 0.36, 0.2, P.gold); T.box(0.32, -0.28, 0.14, 0.04, 0.04, 0.12, P.iron, 5);
    T.motion("fan", -0.3, 0.15, 0.6, 0.14);
  }),
  "b06-valle-software": piece("«Ruta N se presenta como centro de innovación y negocios»; el Valle del Software «se mira en Silicon Valley y de ahí toma el nombre».", (T) => {
    // un valle de servidores: dos laderas de bastidores que bajan a un río de cables
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const x = s * (0.18 + k * 0.13), h = 0.24 + k * 0.14; T.box(x, 0.1, 0.06 + h / 2, 0.11, 0.6, h, 0x153b4d, 8); for (let j = 0; j < 3; j++) T.box(x, -0.21, 0.12 + j * (h / 3), 0.09, 0.01, 0.03, (j + k) % 2 ? 0x6dff8a : P.cyan, 9); }
    for (let k = 0; k < 3; k++) T.box(0, 0.1, 0.09, 0.05 + k * 0.02, 0.6, 0.02, [P.violet, P.cyan, 0x6dff8a][k], 9);
    // el letrero del distrito, en el fondo del valle
    T.box(0, 0.42, 0.3, 0.04, 0.04, 0.46, P.iron, 5); T.box(0, 0.42, 0.56, 0.4, 0.04, 0.14, 0x6a3a8a, 0); T.box(0, 0.4, 0.56, 0.3, 0.01, 0.05, P.white, 9);
    // el espejo hacia afuera, de canto
    T.box(0, -0.42, 0.3, 0.6, 0.02, 0.38, 0xcfe9ee, 7); T.box(0, -0.42, 0.5, 0.64, 0.04, 0.03, P.gold, 5);
    T.motion("fan", 0.31, 0.1, 0.6, 0.14);
  }),
  "framework-b07": piece("El Valle del Software empezó como una línea del plan 2020–2023, y después vinieron «once Centros Valles del Software y diez sistemas móviles de monitoreo»: «Plan, entrega declarada y resultado son tres cosas».", (T) => {
    T.box(0, 0, 0.05, 1.3, 1.1, 0.1, 0x243a44, 16);
    // un centro: un pabellón bajo con su vidrio
    T.box(-0.3, 0.2, 0.28, 0.56, 0.44, 0.38, 0xcfe9ee, 14); T.box(-0.3, 0.2, 0.5, 0.62, 0.5, 0.05, P.white, 16); T.box(-0.3, -0.03, 0.16, 0.14, 0.02, 0.22, P.ink, 8);
    // un sistema móvil de monitoreo: un remolque con su mástil y su cámara
    T.box(0.32, 0.25, 0.2, 0.36, 0.22, 0.18, P.white, 0); for (const s of [-1, 1]) T.cyl(0.32 + s * 0.1, 0.25 + 0.12, 0.08, 0.05, 0.03, P.ink, 8, [pi / 2, 0, 0]);
    T.box(0.32, 0.25, 0.56, 0.03, 0.03, 0.56, P.steel, 5); T.box(0.32, 0.2, 0.86, 0.08, 0.12, 0.06, P.vinyl, 8); T.box(0.42, 0.25, 0.4, 0.14, 0.02, 0.08, 0x1f3d6e, 14, [0.6, 0, 0]);
    // tres placas por separado: plan, entrega, resultado
    for (let k = 0; k < 3; k++) { T.box(-0.36 + k * 0.36, -0.36, 0.22, 0.26, 0.04, 0.2, [P.white, 0xa8b0a6, 0x5a5f66][k], 16, [0.3, 0, 0]); T.box(-0.36 + k * 0.36, -0.38, 0.22, 0.16, 0.01, 0.03, [P.cyan, P.gold, P.ink][k], 9, [0.3, 0, 0]); }
  }),
};
