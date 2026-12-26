// Las piezas del borde y de los niveles bajos de la base. Las torres de puerto (entrada y salida, modelo y
// kernel), el anillo de librerías, mods y API, el estatuto y el cosmograma, la capa de los usuarios y la terraza
// del chasis. Los perfiles son moldes y las etiquetas, sellos: ninguna forma es una figura de persona.
import { P, piece } from "./kit.mjs";

const pi = Math.PI, SHELF = 0x2a3a34;

/** Un sello de goma: el mango, la base y lo que estampa; cada etiqueta lleva el suyo. */
const stamp = (T, x, y, ink, h = 0.36, tilt = 0, f = 1) => {
  T.box(x, y, 0.06, 0.32 * f, 0.22 * f, 0.08, P.wood, 0, [0, 0, tilt]); T.box(x, y, 0.02, 0.3 * f, 0.2 * f, 0.03, ink, 9, [0, 0, tilt]);
  T.cyl(x, y, 0.1 + h / 2, 0.05 * f, h, P.wood, 0); T.ball(x, y, 0.12 + h, 0.14 * f, 0.14 * f, 0.12, 0x5a3c28, 0);
};
/** Un molde abierto en dos mitades, con su cavidad y lo que se vació en él. */
const mould = (T, x, y, w, d, h, color = 0x8a9096) => {
  for (const s of [-1, 1]) T.box(x + s * (w / 4 + 0.06), y, h / 2, w / 2, d, h, color, 5, [0, 0, s * 0.15]);
  T.box(x, y, 0.02, w + 0.3, d + 0.1, 0.04, P.iron, 5);
};

export const NUCLEO_2 = {
  // ── las torres de puerto: entrada y salida en la cubierta ───────────────────────────────────────────────────────
  "io-miami": piece("«Cuando la música se calentó» es el título de un capítulo de Arias Calle; «Caliente carga dos sentidos, armas y fiesta, y ninguno le atribuye delitos a una música».", (T) => {
    T.box(0, -0.05, 0.03, 1.05, 0.95, 0.06, SHELF, 8);
    // la cuña de arriba: la música caliente, con su disco y sus timbales
    T.gem(0, 0.1, 0.72, 0.9, 0.5, 0.42, 0xff6a2a, 10, [0, pi, 0]); T.disc(-0.2, 0.0, 0.92, 0.12, P.amber);
    for (const x of [0.12, 0.3]) T.cyl(x, 0.05, 0.96, 0.07, 0.08, P.silver, 5);
    // las dos de abajo: una gota rosada y translúcida, y una caja sellada
    T.ball(-0.25, -0.2, 0.2, 0.32, 0.28, 0.3, 0xffb3d0, 7);
    T.box(0.25, -0.2, 0.16, 0.34, 0.3, 0.26, 0x5a5f66, 16); for (const s of [-1, 1]) T.box(0.25 + s * 0.1, -0.2, 0.3, 0.03, 0.31, 0.02, P.ink, 8);
    T.box(0.25, -0.36, 0.2, 0.12, 0.01, 0.06, P.white, 0);
    // el marco del puerto
    for (const s of [-1, 1]) T.box(s * 0.48, 0.25, 0.5, 0.06, 0.06, 0.96, P.copper, 5);
  }),
  "io-metellinum": piece("«Por la entrada y salida de Medellín de Extremadura vuelve lo que la matriz colonial no contiene»: la Brujería, Lo No-Español y la Guasca y el tango.", (T) => {
    T.box(0, -0.05, 0.03, 1.05, 0.95, 0.06, SHELF, 8);
    // el arco de la puerta, de piedra
    for (const s of [-1, 1]) T.box(s * 0.4, 0.25, 0.42, 0.16, 0.2, 0.8, 0xa8a090, 1);
    for (let k = 0; k < 7; k++) { const a = (k / 6) * pi; T.box(Math.cos(a) * 0.4, 0.25, 0.82 + Math.sin(a) * 0.16, 0.16, 0.2, 0.08, 0xa8a090, 1, [0, -a + pi / 2, 0]); }
    // lo que vuelve por ella: la olla con sus hierbas, la teja de otro dibujo y el bandoneón
    T.cyl(-0.25, -0.2, 0.14, 0.14, 0.2, 0x2b302b, 8); for (let k = 0; k < 3; k++) T.box(-0.25 + (k - 1) * 0.05, -0.2, 0.3, 0.02, 0.02, 0.14, P.green, 4, [0, (k - 1) * 0.3, 0]);
    T.box(0.0, -0.3, 0.12, 0.2, 0.2, 0.04, 0x2f5d8a, 0, [0.6, 0, 0]); for (let k = 0; k < 3; k++) T.box(0.0, -0.31 + k * 0.0, 0.1 + k * 0.03, 0.14, 0.01, 0.015, P.amber, 9, [0.6, 0, 0]);
    T.box(0.28, -0.2, 0.18, 0.12, 0.2, 0.22, 0x3a2a22, 0); T.box(0.42, -0.2, 0.18, 0.12, 0.2, 0.22, 0x3a2a22, 0);
    for (let k = 0; k < 3; k++) T.box(0.35, -0.2, 0.1 + k * 0.08, 0.04, 0.21, 0.02, 0xe8dcb0, 0);
  }),
  "io-new-york": piece("«Calle, Lealtad e Hip-Hop entran por aquí, frente al espejo mercantil de Nueva York».", (T) => {
    T.box(0, -0.05, 0.03, 1.05, 0.95, 0.06, 0x5a5f66, 16);
    // la esquina: la acera, el hidrante y el poste
    T.box(0.2, 0.15, 0.08, 0.62, 0.5, 0.06, 0xa8b0a6, 16);
    T.cyl(0.35, 0.25, 0.22, 0.07, 0.24, 0xd94929, 5); T.ball(0.35, 0.25, 0.36, 0.1, 0.1, 0.06, 0xd94929, 5); T.cyl(0.35, 0.18, 0.24, 0.03, 0.08, 0xd94929, 5, [pi / 2, 0, 0]);
    T.box(0.05, 0.35, 0.5, 0.03, 0.03, 0.86, P.iron, 5); T.box(0.14, 0.35, 0.88, 0.2, 0.02, 0.06, 0x2f9a6c, 0);
    // el bafle portátil
    T.box(-0.25, -0.15, 0.2, 0.46, 0.2, 0.26, P.vinyl, 8); for (const s of [-1, 1]) T.cyl(-0.25 + s * 0.13, -0.26, 0.2, 0.08, 0.02, P.silver, 5, [pi / 2, 0, 0]);
    T.box(-0.25, -0.15, 0.36, 0.3, 0.04, 0.04, P.steel, 5);
    // la lealtad: dos eslabones trabados
    T.ring(0.2, -0.3, 0.14, 0.09, 0.025, P.gold, 10); T.ring(0.32, -0.3, 0.14, 0.09, 0.025, P.gold, 10);
  }),
  "io-silicon-valley": piece("«Memética, Virtualidad y Reggaetón entran por aquí»; en junio de 2026 la Secretaría de Turismo «incluyó acciones con creadores de contenido en su promoción digital».", (T) => {
    T.box(0, -0.05, 0.03, 1.05, 0.95, 0.06, SHELF, 8);
    // el enrutador con sus antenas
    T.box(0, 0.25, 0.12, 0.6, 0.3, 0.12, 0xe8eef0, 0); for (let k = 0; k < 4; k++) T.box(0.2 - k * 0.04, 0.38, 0.28, 0.05, 0.01, 0.01, 0x6dff8a, 10); for (const x of [-0.24, 0.24]) T.box(x, 0.36, 0.42, 0.025, 0.025, 0.5, P.vinyl, 8, [0, (x > 0 ? -1 : 1) * 0.2, 0]);
    // el teléfono con su cuadro de meme
    T.box(-0.28, -0.2, 0.32, 0.22, 0.03, 0.44, P.vinyl, 8, [0.2, 0, 0]); T.box(-0.28, -0.22, 0.34, 0.18, 0.01, 0.18, 0xf2c14e, 15, [0.2, 0, 0]); T.box(-0.28, -0.22, 0.2, 0.18, 0.01, 0.06, P.white, 15, [0.2, 0, 0]);
    // el visor de la virtualidad
    T.box(0.05, -0.25, 0.14, 0.26, 0.16, 0.14, P.ink, 8); for (const s of [-1, 1]) T.cyl(0.05 + s * 0.06, -0.34, 0.14, 0.04, 0.02, 0x7fe9f0, 10, [pi / 2, 0, 0]);
    // el parlante del dembow, latiendo
    T.cyl(0.36, -0.15, 0.24, 0.12, 0.44, P.vinyl, 8); T.ring(0.36, -0.15, 0.48, 0.12, 0.02, P.pink, 10, 10);
    T.motion("speaker", 0.36, -0.15, 0.3, 0.15);
  }),
  // ── los modelos, en la repisa de en medio ──────────────────────────────────────────────────────────────────────
  "ext-new-york": piece("«New York es el espejo de la ciudad que quiere altura, centro mercantil y reconocimiento cosmopolita»; MedaYork se sostiene «Entre esas dos Nueva York».", (T) => {
    // el marco del espejo
    T.box(0, 0.32, 0.5, 1.0, 0.05, 0.98, P.gold, 5); T.box(0, 0.29, 0.5, 0.9, 0.02, 0.88, 0xcfe9ee, 7);
    // la de los rascacielos
    for (const [x, h, c] of [[-0.3, 0.86, 0x8fa0a6], [-0.15, 0.62, 0x5a6f7a], [-0.42, 0.5, 0x8fa0a6]]) T.box(x, 0.05, h / 2, 0.12, 0.14, h, c, 14);
    T.gem(-0.3, 0.05, 0.94, 0.06, 0.06, 0.14, P.silver, 5);
    // y la del barrio: un bloque de ladrillo con su escalinata
    T.box(0.25, 0.05, 0.22, 0.42, 0.3, 0.44, 0x8a4a3a, 2); for (let k = 0; k < 3; k++) T.box(0.25, -0.15 - k * 0.05, 0.04 + k * 0.05, 0.16, 0.06, 0.04, 0xa8a090, 16);
    for (let k = 0; k < 3; k++) T.box(0.12 + k * 0.13, -0.11, 0.32, 0.08, 0.01, 0.1, 0x142e32, 3);
    T.box(0.0, -0.3, 0.02, 0.98, 0.3, 0.04, 0x5a5f66, 16);
  }),
  "ext-miami-dependency": piece("«Miami entra como dependencia»: un lugar de afuera del que la ciudad toma «intercambio, aviación e imágenes de consumo».", (T) => {
    T.box(0, 0, 0.03, 1.05, 0.95, 0.06, 0xd9cfae, 0);
    // el edificio pastel, de esquinas redondas
    T.box(-0.2, 0.2, 0.36, 0.5, 0.36, 0.64, 0xf6c6d6, 0); T.cyl(0.05, 0.2, 0.36, 0.18, 0.64, 0xf6c6d6, 0);
    for (let k = 0; k < 3; k++) T.box(-0.12, 0.01, 0.2 + k * 0.18, 0.56, 0.02, 0.04, 0x52c8d1, 0);
    // la palma
    T.beam([0.35, -0.2, 0.05], [0.4, -0.18, 0.8], 0.04, 0x8a6a45, 0);
    for (let k = 0; k < 5; k++) { const a = (k * 2 * pi) / 5; T.box(0.4 + Math.cos(a) * 0.12, -0.18 + Math.sin(a) * 0.12, 0.8, 0.26, 0.06, 0.02, P.green, 4, [0.35, 0, a]); }
    // el avión en su pedestal y el enchufe de la dependencia
    T.box(-0.3, -0.25, 0.25, 0.02, 0.02, 0.4, P.steel, 5); T.cyl(-0.3, -0.25, 0.46, 0.04, 0.36, P.white, 0, [0, pi / 2, 0]); T.box(-0.3, -0.25, 0.46, 0.06, 0.34, 0.015, P.white, 0);
    T.box(0.05, -0.32, 0.08, 0.14, 0.1, 0.1, P.ink, 8); for (const s of [-1, 1]) T.box(0.05 + s * 0.03, -0.39, 0.08, 0.015, 0.06, 0.03, P.silver, 5);
  }),
  // ── los kernels externos, en lo alto de cada torre ─────────────────────────────────────────────────────────────
  "kext-medellin-extremadura": piece("«El kernel de Medellín de Extremadura lleva tres cosas: Catolicismo, Latín-Castellano y Reino Español».", (T) => {
    T.box(0, 0, 0.05, 1.05, 1.0, 0.1, 0xa8a090, 1);
    // el reino: la muralla almenada del castillo
    T.box(0, 0, 0.32, 0.9, 0.8, 0.44, 0xc9b48a, 1);
    for (let k = 0; k < 6; k++) { T.box(-0.38 + k * 0.152, 0.38, 0.6, 0.08, 0.06, 0.1, 0xc9b48a, 1); T.box(-0.38 + k * 0.152, -0.38, 0.6, 0.08, 0.06, 0.1, 0xc9b48a, 1); }
    // la lengua: un libro abierto en el patio
    T.box(-0.16, 0, 0.6, 0.24, 0.32, 0.03, 0xf2ede0, 0, [0, -0.2, 0]); T.box(0.08, 0, 0.6, 0.24, 0.32, 0.03, 0xf2ede0, 0, [0, 0.2, 0]); T.box(-0.04, 0, 0.58, 0.04, 0.34, 0.02, 0xb3322a, 9);
    // la fe: el campanario con su campana
    T.box(0.28, 0.15, 0.95, 0.2, 0.2, 0.7, P.white, 1); T.gem(0.28, 0.15, 1.4, 0.24, 0.24, 0.24, 0xb86b35, 12);
    T.ball(0.28, 0.15, 1.12, 0.1, 0.1, 0.12, P.gold, 5); T.box(0.28, 0.15, 1.6, 0.02, 0.02, 0.16, P.gold, 5); T.box(0.28, 0.15, 1.64, 0.1, 0.02, 0.02, P.gold, 5);
  }),
  "kext-new-york": piece("«El kernel de New York lleva Edificación, Bolsa comercial y Kosmopolites: levantar, intercambiar y hacerse reconocer afuera».", (T) => {
    T.box(0, 0, 0.05, 1.05, 1.0, 0.1, 0x3a4144, 5);
    // la torre escalonada
    [[0.6, 0.7, 0.5], [0.44, 0.5, 0.5], [0.3, 0.34, 0.42], [0.16, 0.18, 0.3]].reduce((z, [w, d, h]) => { T.box(-0.12, 0.05, z + h / 2, w, d, h, 0x8fa0a6, 14); return z + h; }, 0.1);
    T.box(-0.12, 0.05, 1.92, 0.02, 0.02, 0.16, P.silver, 5);
    // la banda de la bolsa, alrededor del tercer escalón
    T.box(-0.12, 0.05, 0.8, 0.46, 0.52, 0.05, 0x1d201d, 8); for (let k = 0; k < 4; k++) T.box(-0.3 + k * 0.12, -0.22, 0.8, 0.06, 0.01, 0.03, k % 2 ? 0x6dff8a : 0xd94929, 10);
    // el globo de los que se hacen reconocer
    T.ball(0.32, -0.2, 0.42, 0.3, 0.3, 0.3, 0x2f5d8a, 0); T.ring(0.32, -0.2, 0.42, 0.17, 0.015, P.gold, 14); T.box(0.32, -0.2, 0.18, 0.04, 0.04, 0.16, P.gold, 5);
  }),
  "kext-silicon-valley": piece("«El kernel de Silicon Valley lleva Virtualización, Audiovisión y Memética: la ciudad convertida en imagen que circula».", (T) => {
    T.box(0, 0, 0.05, 1.05, 1.0, 0.1, 0x153b4d, 8);
    // el bastidor de servidores
    T.box(-0.25, 0.15, 0.5, 0.4, 0.5, 0.8, 0x1d2420, 8); for (let k = 0; k < 6; k++) T.box(-0.25, -0.11, 0.18 + k * 0.12, 0.36, 0.01, 0.06, k % 2 ? 0x6dff8a : P.cyan, 9);
    // el cubo de alambre de la virtualización, encima
    for (let k = 0; k < 12; k++) { const e = [[1, 0, 0], [0, 1, 0], [0, 0, 1]][k % 3], o = [[0, 0, 0], [1, 1, 0], [1, 0, 1], [0, 1, 1]][Math.floor(k / 3)]; const a = [-0.4 + o[0] * 0.3, 0.0 + o[1] * 0.3, 1.0 + o[2] * 0.3]; T.beam(a, a.map((v, i) => (e[i] ? (o[i] ? v - 0.3 : v + 0.3) : v)), 0.02, P.cyan, 10); }
    // la lente y las teselas de pantalla
    T.cyl(0.28, -0.1, 0.5, 0.12, 0.16, P.vinyl, 8, [pi / 2, 0, 0]); T.cyl(0.28, -0.19, 0.5, 0.08, 0.02, 0x7fe9f0, 10, [pi / 2, 0, 0]); T.box(0.28, -0.05, 0.25, 0.06, 0.06, 0.3, P.iron, 5);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) T.box(0.18 + i * 0.12, 0.3, 0.3 + j * 0.14, 0.1, 0.03, 0.1, [P.pink, P.amber, P.lime, P.violet, P.cyan, P.white][i * 2 + j], 15);
  }),
  "kext-miami": piece("«El kernel de Miami lleva Intercambio, Aeronáutica y Vice: circular, desplazarse y excederse».", (T) => {
    T.box(0, 0, 0.05, 1.05, 1.0, 0.1, 0xd9cfae, 0);
    // el contenedor del intercambio
    T.box(-0.15, 0.18, 0.3, 0.7, 0.36, 0.38, 0x2f7a9a, 5); for (let k = 0; k < 8; k++) T.box(-0.47 + k * 0.09, -0.01, 0.3, 0.02, 0.01, 0.34, 0x24607a, 5);
    // el avión en su pilón
    T.box(0.3, -0.2, 0.55, 0.05, 0.05, 0.9, P.steel, 5); T.cyl(0.3, -0.2, 1.08, 0.07, 0.62, P.white, 0, [0, pi / 2, 0.4]);
    T.box(0.3, -0.2, 1.08, 0.14, 0.6, 0.02, P.white, 0, [0, 0, 0.4]); T.box(0.06, -0.3, 1.16, 0.04, 0.16, 0.12, 0x52c8d1, 0, [0, 0, 0.4]);
    // el letrero de neón, rosa y celeste
    T.box(-0.2, -0.25, 0.68, 0.5, 0.04, 0.18, P.ink, 8); T.box(-0.2, -0.28, 0.72, 0.42, 0.01, 0.03, 0xff4fd8, 10); T.box(-0.2, -0.28, 0.64, 0.42, 0.01, 0.03, 0x7fe9f0, 10);
    for (const x of [-0.4, 0.0]) T.box(x, -0.25, 0.53, 0.02, 0.02, 0.14, P.iron, 5);
  }),

  // ── el anillo: librerías foráneas, API y mods ──────────────────────────────────────────────────────────────────
  "ext-miami": piece("«Miamification es la interfaz entre el valle y Miami»; la diáspora en el sur de Florida «no se confunde con ningún circuito delictivo».", (T) => {
    T.box(0, 0, 0.04, 2.2, 1.8, 0.08, 0x2a3a34, 8);
    // el puente: a un lado el valle, al otro la playa
    T.gem(-0.7, 0.1, 0.32, 0.7, 0.9, 0.56, 0x59664a, 4); T.box(0.7, 0.1, 0.06, 0.7, 0.9, 0.04, 0xe8dcb0, 0); T.box(0.95, 0.1, 0.06, 0.2, 0.9, 0.05, 0x2bd0ca, 18);
    for (const s of [-1, 1]) T.box(s * 0.35, 0.1, 0.45, 0.1, 0.5, 0.82, 0xe8eef0, 16);
    T.box(0, 0.1, 0.82, 0.86, 0.46, 0.08, 0xe8eef0, 16); for (let k = 0; k < 6; k++) T.beam([-0.35, 0.1, 0.86], [-0.35 + k * 0.14, 0.1, 0.62 - Math.abs(k - 2.5) * 0.04], 0.01, P.steel);
    T.box(0, 0.1, 0.3, 0.6, 0.4, 0.04, 0x5a5f66, 16);
    // la palma y el equipaje que va y vuelve
    T.beam([0.7, 0.35, 0.08], [0.75, 0.38, 0.9], 0.04, 0x8a6a45, 0); for (let k = 0; k < 5; k++) { const a = (k * 2 * pi) / 5; T.box(0.75 + Math.cos(a) * 0.13, 0.38 + Math.sin(a) * 0.13, 0.9, 0.3, 0.07, 0.02, P.green, 4, [0.35, 0, a]); }
    for (let k = 0; k < 3; k++) T.box(-0.1 + k * 0.12, -0.45, 0.15 + (k % 2) * 0.02, 0.1, 0.2, 0.22 + (k % 2) * 0.04, [0xd94929, 0x2f5d8a, P.amber][k], 0);
    // cuatro casas en fila: los condados del diagnóstico
    for (let k = 0; k < 4; k++) T.house(0.5 + (k % 2) * 0.22, -0.55 + Math.floor(k / 2) * 0.24, 0.16, 0.16, 0.14, 0xf6c6d6, P.white, 0, 0.04);
  }),
  "api-medellificacion": piece("«Medellificación es el título de un sencillo de Alcolirykoz y Jeronimo»: imágenes y sonidos «salen, cambian de soporte y vuelven como expectativa sobre la ciudad».", (T) => {
    T.cyl(0, 0, 0.04, 1.05, 0.08, 0x2a3a34, 8);
    // el bucle: una pista circular que sale y vuelve
    T.ring(0, 0, 0.2, 0.75, 0.08, P.steel, 20); T.ring(0, 0, 0.2, 0.62, 0.03, 0x7fe9f0, 20, 10);
    for (let k = 0; k < 6; k++) T.box(Math.cos((k * pi) / 3) * 0.75, Math.sin((k * pi) / 3) * 0.75, 0.1, 0.05, 0.05, 0.16, P.iron, 5);
    // lo que va sobre ella cambiando de soporte: disco, casete, pantalla, postal
    T.disc(0.75, 0, 0.27, 0.14, P.pink);
    T.box(0, 0.75, 0.28, 0.24, 0.14, 0.06, P.vinyl, 8); for (const s of [-1, 1]) T.cyl(s * 0.06, 0.75, 0.32, 0.03, 0.01, P.white, 0);
    T.box(-0.75, 0, 0.38, 0.06, 0.3, 0.2, P.ink, 8); T.box(-0.72, 0, 0.38, 0.01, 0.26, 0.16, 0xf2c14e, 15);
    T.box(0, -0.75, 0.3, 0.26, 0.18, 0.02, P.white, 0, [0.3, 0, 0]); T.box(0, -0.75, 0.31, 0.2, 0.12, 0.01, P.lime, 9, [0.3, 0, 0]);
    // y en el centro, la ciudad que espera lo que vuelve
    for (let k = 0; k < 5; k++) { const a = (k * 2 * pi) / 5; T.box(Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0.12 + (k % 3) * 0.06, 0.12, 0.12, 0.18 + (k % 3) * 0.12, [0xdcc58e, P.brick, 0xe8dcb0][k % 3], 2); }
    T.motion("conveyor", 0.55, 0.55, 0.22, 0.4);
  }),
  "api-ultrarresistencia": piece("«En la 13 la violencia no nos vence» fue la consigna del festival de la Red Hip Hop La Élite; Ultrarresistencia sostiene esa otra MedaYork «sin hablar por ningún colectivo».", (T) => {
    // la ladera en escalones, con su muro pintado
    for (let k = 0; k < 4; k++) T.box(0, 0.45 - k * 0.3, 0.1 + k * 0.12, 2.0, 0.32, 0.2 + k * 0.24, [0xa8b0a6, 0x9aa29a, 0x8a9290, 0x7a8280][k], 16);
    T.box(0, -0.62, 0.9, 1.8, 0.08, 0.52, P.white, 16);
    for (let k = 0; k < 7; k++) T.box(-0.75 + k * 0.25, -0.67, 0.86 + Math.sin(k * 1.3) * 0.12, 0.22, 0.01, 0.16, [P.pink, P.lime, P.cyan, P.amber, P.violet, 0xd94929, 0x6dff8a][k], 10, [0, Math.sin(k) * 0.4, 0]);
    // la tarima con los platos y el micrófono
    T.box(-0.4, 0.45, 0.32, 0.7, 0.4, 0.04, P.vinyl, 8); T.box(-0.4, 0.38, 0.42, 0.5, 0.18, 0.16, 0x3a4144, 5);
    for (const s of [-1, 1]) T.disc(-0.4 + s * 0.13, 0.38, 0.51, 0.07, P.lime);
    T.box(0.2, 0.5, 0.55, 0.02, 0.02, 0.46, P.steel, 5); T.ball(0.2, 0.48, 0.8, 0.06, 0.06, 0.08, P.silver, 5);
    // el viaducto del metro, en lo alto del barrio
    for (const x of [0.5, 0.85]) T.box(x, 0.4, 0.6, 0.06, 0.06, 0.6, 0xa8a090, 16);
    T.box(0.68, 0.4, 0.94, 0.5, 0.2, 0.06, 0xa8a090, 16); T.box(0.68, 0.4, 1.05, 0.44, 0.14, 0.14, 0xe6ecea, 3);
    T.motion("speaker", -0.4, 0.38, 0.6, 0.3);
  }),
  "mod-ciudad-podrida": piece("«La Ciudad Podrida se desprende de Metrallo y desemboca en Mierdallo»: el punk se propagó «como un rizoma de galladas, bandas, colectivos y fanzines».", (T) => {
    // una losa rajada
    for (let k = 0; k < 5; k++) T.box(-0.8 + k * 0.4, (k % 2) * 0.06, 0.05, 0.36, 1.5, 0.1, 0x5a5f66, 16, [0, 0, (k - 2) * 0.04]);
    // el tubo roto que sale de un lado y desagua en un charco del otro
    T.cyl(-0.65, 0.4, 0.35, 0.1, 0.8, P.copper, 5, [0, pi / 2, 0]); T.cyl(-0.15, 0.4, 0.3, 0.1, 0.24, P.copper, 5, [0, pi / 2, 0.4]);
    T.cyl(0.4, 0.3, 0.11, 0.42, 0.02, 0x6a5a3a, 18); T.box(0.05, 0.38, 0.2, 0.2, 0.04, 0.02, 0x6a5a3a, 18, [0, 0.6, 0]);
    // los brotes que salen por las grietas
    for (let k = 0; k < 7; k++) { const x = -0.6 + k * 0.2, y = -0.4 + Math.sin(k * 2.1) * 0.25; T.box(x, y, 0.2, 0.02, 0.02, 0.22 + (k % 3) * 0.08, 0x2f6a45, 4); T.ball(x, y, 0.32 + (k % 3) * 0.08, 0.08, 0.06, 0.06, [P.lime, P.green][k % 2], 4); }
    for (let k = 0; k < 5; k++) T.beam([-0.6 + k * 0.3, -0.4 + Math.sin(k * 4.2) * 0.25, 0.11], [-0.3 + k * 0.3, -0.4 + Math.sin((k + 1) * 4.2) * 0.25, 0.11], 0.02, 0x5a3c28, 4);
    // la pila de fanzines y un amplificador pequeño
    for (let k = 0; k < 6; k++) T.box(0.75, -0.45, 0.12 + k * 0.025, 0.3, 0.22, 0.02, [P.white, 0xe8dcb0][k % 2], 0, [0, 0, k * 0.15]);
    T.box(0.7, 0.55, 0.22, 0.34, 0.2, 0.3, P.vinyl, 8); T.box(0.7, 0.44, 0.22, 0.28, 0.01, 0.2, 0x3a3a3a, 5);
  }),
  "mod-medayork": piece("«Medayork, de Crew Peligrosos, llegó al primer puesto del Top 25 de Radiónica el 11 de febrero de 2012»: MedaYork es la Medellín que se sueña Nueva York, «y aquí la sueña el barrio».", (T) => {
    // las casas del barrio, apiladas en la ladera
    for (let k = 0; k < 7; k++) { const x = -0.75 + (k % 4) * 0.42 + Math.floor(k / 4) * 0.2, y = -0.4 + Math.floor(k / 4) * 0.42, z = Math.floor(k / 4) * 0.22; T.box(x, y, z + 0.06, 0.4, 0.4, 0.12, 0x8a8478, 16); T.house(x, y, 0.32, 0.3, 0.26, [P.brick, 0xd58a47, 0xdcc58e][k % 3], P.steel, 13, z + 0.12); }
    // detrás, el sueño: torres de vidrio, translúcidas
    for (let k = 0; k < 4; k++) T.box(-0.6 + k * 0.4, 0.62, 0.55 + (k % 2) * 0.2, 0.22, 0.2, 1.1 + (k % 2) * 0.4, 0xcfe9ee, 7);
    // la radio con el número uno
    T.box(0.75, -0.55, 0.12, 0.34, 0.16, 0.2, 0x2f5d8a, 0); T.cyl(0.68, -0.64, 0.13, 0.06, 0.01, P.silver, 5, [pi / 2, 0, 0]); T.box(0.82, -0.64, 0.15, 0.08, 0.01, 0.1, P.gold, 9);
  }),
  "mod-el-poblado": piece("«El Poblado es aquí el barrio vuelto imagen de fiesta, consumo y Miami»; «Medellín Vice City» nombra esa proyección, «no a quienes viven o hacen música allí».", (T) => {
    T.box(0, 0, 0.04, 2.0, 1.7, 0.08, 0x3a4144, 16);
    // la torre de vidrio con su piscina en la terraza
    T.box(-0.3, 0.25, 0.6, 0.8, 0.7, 1.12, 0x8fb0b8, 14); T.box(-0.3, 0.25, 1.18, 0.86, 0.76, 0.06, P.white, 16);
    T.box(-0.38, 0.22, 1.22, 0.5, 0.4, 0.02, 0x2bd0ca, 6);
    for (let k = 0; k < 2; k++) T.box(0.0, 0.0 + k * 0.4, 1.28, 0.16, 0.08, 0.06, P.white, 0);
    // el letrero de neón y la palma de la terraza
    T.box(0.35, -0.2, 0.68, 0.06, 0.5, 0.24, P.ink, 8); T.box(0.39, -0.2, 0.7, 0.01, 0.44, 0.04, 0xff4fd8, 10); T.box(0.39, -0.2, 0.62, 0.01, 0.44, 0.03, 0x7fe9f0, 10);
    T.beam([-0.6, 0.45, 1.22], [-0.58, 0.45, 1.6], 0.03, 0x8a6a45, 0); for (let k = 0; k < 4; k++) { const a = (k * pi) / 2; T.box(-0.58 + Math.cos(a) * 0.1, 0.45 + Math.sin(a) * 0.1, 1.6, 0.22, 0.06, 0.02, P.green, 4, [0.35, 0, a]); }
    // abajo, la mesa con sus botellas y la calle de la fiesta
    T.cyl(0.6, -0.4, 0.2, 0.18, 0.04, P.white, 0); T.box(0.6, -0.4, 0.1, 0.04, 0.04, 0.18, P.steel, 5);
    for (let k = 0; k < 3; k++) T.cyl(0.55 + k * 0.05, -0.42 + (k % 2) * 0.06, 0.3, 0.025, 0.16, [0x2f9a6c, P.gold, 0xcfe9ee][k], 7);
    for (let k = 0; k < 4; k++) T.lamp(0.9, -0.7 + k * 0.4, 0.4, [0xff4fd8, 0x7fe9f0][k % 2]);
  }),
  "mod-made-in-medellin": piece("En Manrique, Gomito 58 «modificó Winning Eleven para meterle equipos colombianos» y «grabó los relatos con un micrófono casero»: «Made in Medellín es la pasarela por donde lo hecho aquí sale con ese sello».", (T) => {
    T.box(0, 0, 0.04, 2.0, 1.6, 0.08, 0x2a3a34, 8);
    // el televisor de tubo con la cancha en la pantalla
    T.box(-0.45, 0.3, 0.4, 0.7, 0.5, 0.64, 0x3a3a3a, 5); T.box(-0.45, 0.04, 0.44, 0.56, 0.02, 0.44, 0x2f8a45, 15);
    T.box(-0.45, 0.03, 0.44, 0.02, 0.01, 0.42, P.white, 9); T.ring(-0.45, 0.03, 0.44, 0.08, 0.01, P.white, 10, 9);
    // la consola, el control y el micrófono casero
    T.box(-0.45, -0.25, 0.08, 0.5, 0.3, 0.08, 0x5a5f66, 5); T.cyl(-0.3, -0.25, 0.13, 0.06, 0.02, 0x2f5d8a, 0);
    T.box(0.0, -0.45, 0.08, 0.24, 0.12, 0.05, P.vinyl, 8); T.beam([-0.2, -0.25, 0.1], [0.0, -0.45, 0.08], 0.01, P.vinyl, 8);
    T.cyl(0.15, -0.1, 0.32, 0.06, 0.16, P.silver, 5); T.box(0.15, -0.1, 0.16, 0.02, 0.02, 0.2, P.steel, 5); T.beam([0.15, -0.1, 0.1], [-0.2, 0.0, 0.1], 0.01, 0xd94929, 9);
    // la pasarela que saca lo hecho aquí, con su sello en la entrada
    T.box(0.6, 0.0, 0.2, 0.5, 1.2, 0.06, 0xa8b0a6, 16);
    for (const y of [-0.55, 0.55]) T.box(0.6, y, 0.55, 0.56, 0.06, 0.06, P.gold, 5);
    for (const [x, y] of [[0.35, -0.55], [0.85, -0.55], [0.35, 0.55], [0.85, 0.55]]) T.box(x, y, 0.38, 0.04, 0.04, 0.36, P.gold, 5);
    T.cyl(0.6, -0.58, 0.55, 0.14, 0.03, 0xb3322a, 9, [pi / 2, 0, 0]);
    for (let k = 0; k < 3; k++) T.disc(0.6, -0.3 + k * 0.3, 0.26, 0.12, [P.pink, P.lime, P.amber][k]);
  }),
  "mod-chibcariwak": piece("«Chibcariwak junta tres ramas en un nombre: chibcha, caribe y arawak»; su informe dice «no se poseen tierras pero si territorio».", (T) => {
    T.box(0, 0, 0.04, 2.0, 1.6, 0.08, 0x3a4144, 16);
    // la casa del cabildo, en la ciudad
    T.box(-0.4, 0.3, 0.32, 0.9, 0.6, 0.56, 0xe8dcb0, 1); T.box(-0.4, 0.3, 0.64, 1.0, 0.7, 0.08, 0x5a5f66, 13);
    T.box(-0.4, -0.01, 0.24, 0.2, 0.02, 0.36, 0x7a4a2c, 0); for (const x of [-0.72, -0.08]) T.box(x, -0.01, 0.38, 0.16, 0.01, 0.14, 0x142e32, 3);
    // la columna trenzada de tres hebras
    for (let k = 0; k < 18; k++) { const t = k / 17, z = 0.12 + t * 1.2; for (let j = 0; j < 3; j++) { const a = t * 4 * pi + (j * 2 * pi) / 3; if (k % 2 === j % 2) T.ball(0.45 + Math.cos(a) * 0.07, 0.3 + Math.sin(a) * 0.07, z, 0.08, 0.08, 0.08, [0xb3322a, 0xf2c14e, 0x2f5d8a][j], 0); } }
    // la estera tejida del territorio, sin cerca
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) T.box(0.15 + i * 0.12 - 0.3, -0.45 + j * 0.12, 0.1, 0.11, 0.11, 0.02, (i + j) % 2 ? 0xc9a46a : 0x8a6a45, 0);
  }),
  "mod-san-andres-girardota": piece("«En San Andrés, vereda de Girardota, predominan la danza, la música y el sainete»; «El reconocimiento no trajo titulación colectiva de tierras».", (T) => {
    T.box(0, 0, 0.04, 2.0, 1.6, 0.08, 0x59664a, 4);
    // la tarima del sainete, con su telón
    T.box(-0.4, 0.35, 0.16, 0.9, 0.5, 0.2, P.wood, 0); for (const s of [-1, 1]) T.box(-0.4 + s * 0.42, 0.55, 0.6, 0.05, 0.05, 0.8, P.wood, 0);
    T.box(-0.4, 0.55, 1.0, 0.9, 0.06, 0.06, P.wood, 0); for (const s of [-1, 1]) T.box(-0.4 + s * 0.3, 0.53, 0.7, 0.24, 0.02, 0.56, 0xb3322a, 0);
    // los tambores y el patio de baile, con sus marcas
    for (let k = 0; k < 3; k++) { T.cyl(0.35 + k * 0.2, 0.4, 0.2 + (k % 2) * 0.04, 0.08 - k * 0.01, 0.3 + (k % 2) * 0.08, 0x8a5a3a, 0); T.cyl(0.35 + k * 0.2, 0.4, 0.37 + (k % 2) * 0.08, 0.08 - k * 0.01, 0.02, 0xe8dcb0, 0); }
    T.cyl(0.0, -0.25, 0.09, 0.4, 0.02, 0xc9a46a, 17); for (let k = 0; k < 6; k++) { const a = (k * pi) / 3; T.box(Math.cos(a) * 0.28, -0.25 + Math.sin(a) * 0.28, 0.11, 0.08, 0.04, 0.01, P.white, 9, [0, 0, a]); }
    // la casa de la vereda y el lote con estacas que nadie unió
    T.house(-0.65, -0.45, 0.32, 0.3, 0.26, 0xdcc58e, P.brick, 12, 0.08);
    for (let k = 0; k < 4; k++) T.box(0.55 + (k % 2) * 0.35, -0.3 - Math.floor(k / 2) * 0.35, 0.18, 0.03, 0.03, 0.22, 0xe8dcb0, 0);
  }),
  modelos: piece("«Las librerías foráneas son los espejos en que la ciudad se mira para leerse»: «Parecerse a otra ciudad es una manera de desearla».", (T) => {
    T.box(0, 0, 0.04, 2.1, 1.6, 0.08, 0x2a3a34, 8);
    // la estantería de cinco espejos, cada uno con su marco
    T.box(0, 0.5, 0.05, 2.0, 0.3, 0.06, P.wood, 0); T.box(0, 0.5, 1.15, 2.0, 0.3, 0.06, P.wood, 0); for (const s of [-1, 1]) T.box(s * 0.98, 0.5, 0.6, 0.06, 0.3, 1.1, P.wood, 0);
    [0xa8a090, 0x8fa0a6, 0x8a5a40, 0xf6c6d6, 0x153b4d].forEach((c, k) => { const x = -0.76 + k * 0.38; T.box(x, 0.5, 0.6, 0.32, 0.06, 0.9, c, 5); T.box(x, 0.46, 0.6, 0.26, 0.02, 0.8, 0xcfe9ee, 7); });
    // delante, la ciudad que se mira: una maqueta pequeña
    for (let k = 0; k < 6; k++) T.box(-0.5 + k * 0.2, -0.3 + (k % 2) * 0.15, 0.12 + (k % 3) * 0.06, 0.16, 0.16, 0.16 + (k % 3) * 0.12, [0xdcc58e, P.brick, 0xe8dcb0][k % 3], 2);
    T.gem(0.6, -0.3, 0.2, 0.4, 0.3, 0.28, 0x59664a, 4); T.box(0.0, -0.55, 0.09, 1.6, 0.08, 0.02, 0x2bd0ca, 18);
  }),

  // ── el estatuto y el cosmograma ────────────────────────────────────────────────────────────────────────────────
  acerca: piece("«La ciudad se lee con reglas»: «Lo que se oye abre el código; lo que está escrito lo sostiene».", (T) => {
    T.box(0, 0, 0.04, 1.8, 1.5, 0.08, 0x2a3a34, 8);
    // el atril con el libro abierto
    T.box(-0.3, 0.1, 0.45, 0.12, 0.12, 0.82, 0x5a3c28, 0); T.box(-0.3, 0.1, 0.06, 0.5, 0.4, 0.06, 0x5a3c28, 0);
    T.box(-0.3, 0.05, 0.9, 0.62, 0.46, 0.04, 0x5a3c28, 0, [0.4, 0, 0]);
    for (const s of [-1, 1]) T.box(-0.3 + s * 0.14, 0.04, 0.94, 0.26, 0.38, 0.02, 0xf2ede0, 0, [0.4, s * 0.12, 0]);
    // el diapasón sobre su caja: lo que se oye
    T.box(0.4, 0.3, 0.12, 0.4, 0.22, 0.16, P.wood, 0);
    for (const s of [-1, 1]) T.box(0.4 + s * 0.04, 0.3, 0.42, 0.025, 0.025, 0.36, P.silver, 5); T.box(0.4, 0.3, 0.24, 0.1, 0.025, 0.04, P.silver, 5);
    // la llave que abre el código y la semilla en su urna
    T.box(0.3, -0.35, 0.1, 0.3, 0.06, 0.03, P.gold, 5); T.ring(0.12, -0.35, 0.1, 0.07, 0.025, P.gold, 8); T.box(0.42, -0.31, 0.1, 0.04, 0.06, 0.03, P.gold, 5);
    T.cyl(-0.45, -0.45, 0.2, 0.14, 0.3, 0xcfe9ee, 7); T.ball(-0.45, -0.45, 0.16, 0.08, 0.06, 0.1, 0x8a6a45, 0); T.box(-0.45, -0.45, 0.06, 0.32, 0.32, 0.04, P.gold, 5);
  }),
  cosmograma: piece("«El cosmograma tiene tres planos»: «Son posiciones para recorrer una misma pieza sin encerrarla en una sola».", (T) => {
    // la corona del mástil: tres aros pequeños uno sobre otro, y el cuarto apenas
    for (let k = 0; k < 3; k++) T.ring(0, 0, 0.42 + k * 0.28, 0.42 - k * 0.08, 0.04, [0x975de6, 0x9dbd37, 0x7fe9f0][k], 14, 10);
    for (let k = 0; k < 4; k++) { const a = (k * pi) / 2 + pi / 4; T.beam([Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0.42], [Math.cos(a) * 0.26, Math.sin(a) * 0.26, 0.98], 0.03, P.gold); }
    T.cyl(0, 0, 0.36, 0.5, 0.06, P.gold, 5); T.cyl(0, 0, 0.3, 0.2, 0.08, P.iron, 5);
    T.gem(0, 0, 1.2, 0.2, 0.2, 0.32, 0xfff0b8, 10); T.ball(0.36, 0, 1.18, 0.06, 0.06, 0.06, 0xfff0b8, 10);
  }),
  "cosmograma-hanan": piece("«Hanan Pacha es el plano de arriba: la promesa, la imaginación, la altura, lo sutil»; «Arriba es una posición de escucha: no pone a nadie por encima».", (T) => {
    // una bandeja de nubes alrededor del mástil
    for (let k = 0; k < 8; k++) { const a = (k * pi) / 4; T.ball(Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0.14, 0.4, 0.3, 0.16, k % 2 ? 0xffffff : 0xe0f6fa, 0, [0, 0, a]); }
    // el templo en las nubes, de un lado
    T.box(0.6, 0.2, 0.32, 0.36, 0.3, 0.06, P.white, 0); for (const [x, y] of [[0.46, 0.08], [0.74, 0.08], [0.46, 0.32], [0.74, 0.32]]) T.box(x, y, 0.48, 0.04, 0.04, 0.3, P.white, 0);
    T.gem(0.6, 0.2, 0.7, 0.42, 0.36, 0.16, 0x7fe9f0, 10);
    // los discos que flotan arriba
    for (let k = 0; k < 3; k++) { const a = pi + k * 0.7; T.cyl(Math.cos(a) * 0.6, Math.sin(a) * 0.6, 0.5 + k * 0.12, 0.1, 0.02, [P.violet, 0x7fe9f0, P.white][k], 10); }
  }),
  "cosmograma-kay": piece("«Kay Pacha es el plano de aquí: lo que se manifiesta en cuerpo, infraestructura, trabajo e imagen».", (T) => {
    // una bandeja de tierra alrededor del mástil, con su calle, sus casas y su árbol
    for (let k = 0; k < 10; k++) { const a = (k * pi) / 5; T.box(Math.cos(a) * 0.58, Math.sin(a) * 0.58, 0.05, 0.42, 0.26, 0.1, 0x8a683a, 17, [0, 0, a + pi / 2]); }
    T.ring(0, 0, 0.11, 0.58, 0.06, 0x5a5f66, 14, 16);
    for (let k = 0; k < 4; k++) { const a = (k * pi) / 2 + 0.3; T.house(Math.cos(a) * 0.75, Math.sin(a) * 0.75, 0.16, 0.16, 0.14, [P.brick, 0xdcc58e, P.white, 0xd58a47][k], P.brick, 12, 0.1); }
    T.plant(-0.55, 0.45, 0.1, 0.3, P.green); T.box(0.5, -0.5, 0.28, 0.03, 0.03, 0.36, P.iron, 5); T.box(0.5, -0.5, 0.46, 0.24, 0.02, 0.02, P.iron, 5);
  }),
  "cosmograma-uku": piece("«Uku Pacha es el plano de abajo y de adentro», y su par aymara pone ahí «lo auditivo y kinestésico».", (T) => {
    // una bandeja oscura con un canal de agua escondido
    for (let k = 0; k < 9; k++) { const a = (k * 2 * pi) / 9; T.box(Math.cos(a) * 0.6, Math.sin(a) * 0.6, 0.05, 0.46, 0.3, 0.1, 0x3a2e28, 17, [0, 0, a + pi / 2]); }
    T.ring(0, 0, 0.1, 0.45, 0.05, 0x2bd0ca, 14, 18);
    // las semillas, las raíces y la caracola del oído
    for (let k = 0; k < 6; k++) { const a = (k * pi) / 3 + 0.2; T.ball(Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0.14, 0.07, 0.05, 0.05, 0xc9a46a, 0); T.beam([Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0.12], [Math.cos(a + 0.3) * 0.86, Math.sin(a + 0.3) * 0.86, 0.11], 0.015, 0x8a6a45, 4); }
    for (let k = 0; k < 5; k++) T.ball(0.55 - k * 0.04, -0.55 + k * 0.03, 0.16 + k * 0.03, 0.2 - k * 0.03, 0.14 - k * 0.02, 0.12 - k * 0.015, 0xf2d8c8, 0, [0, 0, k * 0.6]);
  }),

  // ── la capa de los usuarios: posición, operaciones, moldes y sellos ────────────────────────────────────────────
  usuarios: piece("«Usuario es una posición, no una clase de persona»: Bratton escribe que «pueden ocuparla humanos y no humanos».", (T) => {
    T.box(0, 0, 0.03, 2.2, 1.05, 0.06, 0xd9cfae, 1);
    // las posiciones vacías: aros en el suelo, cada una con algo distinto que puede ocuparla
    for (let k = 0; k < 5; k++) { const x = -0.8 + k * 0.4; T.ring(x, 0.15, 0.08, 0.15, 0.025, P.gold, 12); }
    T.cyl(-0.8, 0.15, 0.16, 0.06, 0.14, P.white, 0); T.plant(-0.4, 0.15, 0.08, 0.22, P.green); T.box(0.0, 0.15, 0.16, 0.14, 0.14, 0.14, 0x5a5f66, 5); T.ball(0.4, 0.15, 0.16, 0.12, 0.12, 0.12, 0x7fe9f0, 10);
    // el torniquete de la entrada
    T.box(0.0, -0.28, 0.3, 0.08, 0.08, 0.5, P.steel, 5); for (let k = 0; k < 3; k++) { const a = (k * 2 * pi) / 3; T.box(Math.cos(a) * 0.12, -0.28 + Math.sin(a) * 0.12, 0.42, 0.22, 0.03, 0.03, P.silver, 5, [0, 0, a]); }
    for (const s of [-1, 1]) T.box(s * 0.4, -0.28, 0.25, 0.5, 0.06, 0.4, 0x8a9096, 5);
  }),
  perfilamiento: piece("«Perfilamiento es el algoritmo del gusto»: convierte acentos, ropa, gestos, músicas y procedencias en perfiles; «Quien es perfilado también puede torcer la operación».", (T) => {
    T.box(0, 0, 0.03, 2.2, 1.05, 0.06, 0xd9cfae, 1);
    // la tolva con las fichas de colores
    T.gem(-0.75, 0.1, 0.62, 0.42, 0.42, 0.36, P.steel, 5, [pi, 0, 0]); for (let k = 0; k < 5; k++) T.ball(-0.75 + (k - 2) * 0.06, 0.1, 0.84, 0.08, 0.08, 0.06, [P.pink, P.lime, P.cyan, P.amber, P.violet][k], 9);
    T.box(-0.75, 0.1, 0.3, 0.12, 0.12, 0.3, P.iron, 5);
    // la banda y la prensa que estampa
    T.box(-0.1, 0.1, 0.18, 1.0, 0.3, 0.06, 0x3a4144, 5);
    for (const s of [-1, 1]) T.box(-0.1 + s * 0.2, 0.1, 0.5, 0.06, 0.32, 0.6, P.iron, 5); T.box(-0.1, 0.1, 0.82, 0.48, 0.34, 0.08, P.iron, 5); T.box(-0.1, 0.1, 0.5, 0.26, 0.26, 0.1, P.steel, 5);
    // a la salida, seis cajones de alto creciente; uno torcido
    for (let k = 0; k < 6; k++) T.box(0.5 + (k % 3) * 0.2, -0.05 + Math.floor(k / 3) * 0.3, 0.08 + k * 0.025, 0.16, 0.22, 0.1 + k * 0.05, 0x8a9096, 5, [0, 0, k === 4 ? 0.5 : 0]);
    T.motion("piston", -0.1, 0.1, 0.6, 0.25);
  }),
  "perfiles-usuario": piece("«Un perfil junta un guion de acción, unas etiquetas y una reputación»; «Ninguna se le asigna aquí a nadie real».", (T) => {
    T.box(0, 0, 0.03, 2.2, 1.05, 0.06, 0xd9cfae, 1);
    // el bastidor de moldes vacíos, con las etiquetas colgando
    for (const s of [-1, 1]) T.box(s * 0.8, 0.2, 0.55, 0.05, 0.05, 1.0, P.wood, 0); T.box(0, 0.2, 1.02, 1.66, 0.06, 0.05, P.wood, 0);
    for (let k = 0; k < 4; k++) { const x = -0.55 + k * 0.37; T.box(x, 0.2, 0.62, 0.26, 0.04, 0.6, 0x8a9096, 5); T.box(x, 0.2, 0.62, 0.16, 0.05, 0.42, 0x3a4144, 8); }
    for (let k = 0; k < 5; k++) { const x = -0.65 + k * 0.32; T.box(x, 0.18, 0.93, 0.005, 0.005, 0.12, P.ink, 8); T.box(x, 0.18, 0.84, 0.12, 0.01, 0.07, [P.white, 0xf2c14e, P.pink, P.lime, P.cyan][k], 0); }
    // el cuadrante de la reputación, sin número
    T.cyl(0.0, -0.3, 0.3, 0.18, 0.04, P.ink, 8, [pi / 2, 0, 0]); T.cyl(0.0, -0.33, 0.3, 0.15, 0.02, 0xe8dcb0, 0, [pi / 2, 0, 0]); T.box(0.04, -0.35, 0.34, 0.12, 0.01, 0.015, 0xd94929, 9, [0, -0.6, 0]);
    T.box(0.0, -0.3, 0.1, 0.06, 0.06, 0.12, P.iron, 5);
  }),
  "permisos-usuario": piece("«Permisos es lo que sale del perfilamiento»; «Nadie recibe aquí un puntaje».", (T) => {
    T.box(0, 0, 0.03, 2.2, 1.05, 0.06, 0xd9cfae, 1);
    // dos puertas: una abierta y una cerrada
    for (const [x, open] of [[-0.6, 1], [0.0, 0]]) { for (const s of [-1, 1]) T.box(x + s * 0.24, 0.25, 0.42, 0.06, 0.1, 0.8, 0x5a5f66, 5); T.box(x, 0.25, 0.84, 0.54, 0.1, 0.06, 0x5a5f66, 5); T.box(x - (open ? 0.2 : 0), 0.25 - (open ? 0.18 : 0), 0.42, 0.42, 0.04, 0.76, 0x8a5a40, 0, [0, 0, open ? 1.2 : 0]); }
    // la barrera a medio subir
    T.box(0.65, -0.2, 0.25, 0.14, 0.14, 0.44, 0xf2c14e, 5); T.box(0.42, -0.2, 0.58, 0.7, 0.05, 0.05, P.white, 0, [0, 0.45, 0]);
    for (let k = 0; k < 3; k++) T.box(0.24 + k * 0.12, -0.2, 0.62 + k * 0.05, 0.06, 0.055, 0.055, 0xd94929, 0, [0, 0.45, 0]);
    // el candado y la llave, separados
    T.box(-0.3, -0.35, 0.14, 0.14, 0.08, 0.12, P.gold, 5); T.ring(-0.3, -0.35, 0.24, 0.05, 0.02, P.steel, 8);
    T.box(-0.05, -0.38, 0.08, 0.16, 0.04, 0.02, P.silver, 5); T.ring(-0.16, -0.38, 0.08, 0.04, 0.015, P.silver, 8);
  }),
  "perfil-berraco": piece("«Berraco se dice con admiración»; la pieza se detiene en la tensión de ese elogio: «reconocer una destreza y convertir el aguante en obligación no son lo mismo».", (T) => {
    mould(T, -0.15, 0.1, 0.7, 0.5, 0.4);
    // lo que salió del molde: una medalla
    T.cyl(-0.15, 0.1, 0.48, 0.16, 0.04, P.gold, 5, [pi / 2, 0, 0]); T.box(-0.15, 0.1, 0.68, 0.06, 0.02, 0.2, 0xd94929, 0);
    // y al lado, la pesa del aguante
    T.cyl(0.45, -0.25, 0.1, 0.16, 0.08, P.iron, 5); T.cyl(0.45, -0.25, 0.2, 0.13, 0.08, P.iron, 5); T.box(0.45, -0.25, 0.32, 0.04, 0.04, 0.16, P.steel, 5);
  }),
  "perfil-el-putas": piece("«El putas es un elogio»: capacidad, prestigio y la exigencia de demostrarlos; «La palabra no vuelve el elogio una esencia de nadie».", (T) => {
    mould(T, 0.1, 0.1, 0.62, 0.44, 0.36, 0x7a8288);
    // lo que salió del molde: una copa
    T.cyl(0.1, 0.1, 0.42, 0.05, 0.1, P.gold, 5); T.gem(0.1, 0.1, 0.58, 0.22, 0.22, 0.22, P.gold, 5, [pi, 0, 0]);
    // y la regla graduada con que se exige demostrarlo
    T.box(-0.45, -0.25, 0.32, 0.06, 0.04, 0.62, 0xe8dcb0, 0); for (let k = 0; k < 6; k++) T.box(-0.42, -0.27, 0.08 + k * 0.1, 0.04, 0.01, 0.01, P.ink, 8);
  }),
  "perfil-emprendedor": piece("«El emprendedor hace de su vida una empresa»; «Detrás de cada logro que se publica queda lo que costó optimizarse».", (T) => {
    mould(T, -0.1, 0.15, 0.66, 0.4, 0.32, 0x8a8f8a);
    // lo que salió del molde: un maletín
    T.box(-0.1, 0.15, 0.48, 0.34, 0.12, 0.24, 0x3a2a22, 0); T.ring(-0.1, 0.15, 0.62, 0.05, 0.015, P.gold, 8);
    // las barras que crecen y el engranaje de optimizarse
    for (let k = 0; k < 4; k++) T.box(0.3 + k * 0.08, -0.3, 0.08 + k * 0.05, 0.06, 0.06, 0.16 + k * 0.1, 0x2f9a6c, 0);
    T.cyl(-0.4, -0.3, 0.1, 0.12, 0.05, P.steel, 5); for (let k = 0; k < 6; k++) { const a = (k * pi) / 3; T.box(-0.4 + Math.cos(a) * 0.13, -0.3 + Math.sin(a) * 0.13, 0.1, 0.05, 0.04, 0.05, P.steel, 5, [0, 0, a]); }
  }),
  "perfil-capo": piece("«El capo es una figura de mando»: «quién manda cuando la ley no alcanza».", (T) => {
    mould(T, 0.0, 0.2, 0.58, 0.42, 0.3, 0x6d7278);
    // lo que salió del molde: un rey de ajedrez, pieza de juego
    T.cyl(0.0, 0.2, 0.36, 0.1, 0.06, P.vinyl, 8); T.cyl(0.0, 0.2, 0.52, 0.06, 0.28, P.vinyl, 8); T.ball(0.0, 0.2, 0.7, 0.12, 0.12, 0.08, P.vinyl, 8); T.box(0.0, 0.2, 0.8, 0.03, 0.03, 0.12, P.gold, 5); T.box(0.0, 0.2, 0.82, 0.08, 0.03, 0.03, P.gold, 5);
    // las lealtades: hilos entre clavijas, que vuelven al mismo punto
    for (let k = 0; k < 5; k++) { const a = pi + (k / 4) * pi; T.box(Math.cos(a) * 0.45, -0.25 + Math.sin(a) * 0.2 + 0.1, 0.1, 0.03, 0.03, 0.14, P.wood, 0); T.beam([Math.cos(a) * 0.45, -0.15 + Math.sin(a) * 0.2, 0.16], [0, -0.1, 0.16], 0.008, 0xd94929, 9); }
  }),
  "etiqueta-guiso": piece("«Guiso se le dice a quien otro juzga de mal gusto o sin clase»; «El juicio es de quien etiqueta, no una propiedad de la persona».", (T) => {
    stamp(T, -0.2, 0.15, 0x6a5aa0, 0.34, 0.2);
    // la regla con que se mide lo aceptable, y una hoja con la marca
    T.box(0.3, 0.1, 0.03, 0.12, 0.7, 0.03, 0xe8dcb0, 0, [0, 0, 0.2]); for (let k = 0; k < 6; k++) T.box(0.27, -0.18 + k * 0.1, 0.05, 0.06, 0.01, 0.01, P.ink, 8, [0, 0, 0.2]);
    T.box(-0.15, -0.35, 0.02, 0.4, 0.3, 0.01, P.white, 0); T.box(-0.15, -0.35, 0.03, 0.2, 0.1, 0.005, 0x6a5aa0, 9);
  }),
  "etiqueta-guasca": piece("«Guasca es una música y es también un juicio»; «De oír esa música no se deduce quién es nadie».", (T) => {
    stamp(T, 0.2, 0.15, 0x8a5a2a, 0.4, -0.3, 1.12);
    // el disco de 78 y el sello que imita su etiqueta
    T.cyl(-0.25, 0.0, 0.04, 0.3, 0.03, P.vinyl, 8); T.cyl(-0.25, 0.0, 0.06, 0.1, 0.012, 0x8a5a2a, 9);
    T.box(0.2, -0.35, 0.02, 0.32, 0.26, 0.01, P.white, 0); T.cyl(0.2, -0.35, 0.03, 0.08, 0.005, 0x8a5a2a, 9);
  }),
  "etiqueta-mane": piece("«Mañé es un juicio sobre la apariencia o el gusto de otro»; la pieza entra por ahí «a la autoridad de quien clasifica».", (T) => {
    stamp(T, -0.25, -0.1, 0x2f7a6a, 0.3, 0.5, 0.88);
    // el espejo de mano, boca arriba
    T.cyl(0.25, 0.15, 0.04, 0.2, 0.03, P.silver, 5); T.cyl(0.25, 0.15, 0.06, 0.17, 0.01, 0xcfe9ee, 7); T.box(0.25, -0.12, 0.04, 0.06, 0.3, 0.03, P.silver, 5);
    T.box(0.15, -0.38, 0.02, 0.34, 0.18, 0.01, P.white, 0); T.box(0.15, -0.38, 0.03, 0.12, 0.07, 0.005, 0x2f7a6a, 9);
  }),
  "etiqueta-nea": piece("«Nea es una manera de llamar a un amigo o a un compañero»: «importa quién la dice, a quién y cuándo».", (T) => {
    // dos sellos frente a frente: el de afuera y el que se reapropia
    stamp(T, -0.3, 0.1, 0xd94929, 0.32, 0.0, 0.8); stamp(T, 0.3, 0.1, 0x2f9a6c, 0.26, pi, 0.74);
    T.gem(0.0, 0.1, 0.32, 0.22, 0.14, 0.12, 0xe8dcb0, 0, [0, pi / 2, 0]);
    T.box(0.0, -0.35, 0.02, 0.5, 0.2, 0.01, P.white, 0); for (const [x, c] of [[-0.12, 0xd94929], [0.12, 0x2f9a6c]]) T.box(x, -0.35, 0.03, 0.14, 0.08, 0.005, c, 9);
  }),
  "etiqueta-montanero": piece("«Montañero nombra la relación con el campo y con la procedencia»: «depende de quién la dice y a quién».", (T) => {
    stamp(T, 0.25, -0.2, 0x59664a, 0.38, -0.2, 1.24);
    // la montaña pequeña con su camino de herradura
    T.gem(-0.2, 0.15, 0.2, 0.56, 0.44, 0.4, 0x59664a, 4); T.gem(-0.2, 0.15, 0.36, 0.16, 0.14, 0.1, P.white, 0);
    for (let k = 0; k < 4; k++) T.box(-0.42 + k * 0.1, -0.05 + (k % 2) * 0.08, 0.06 + k * 0.05, 0.12, 0.04, 0.02, 0xc9a46a, 17, [0, 0, (k % 2 ? 0.6 : -0.6)]);
    T.box(0.25, 0.25, 0.02, 0.3, 0.2, 0.01, P.white, 0); T.box(0.25, 0.25, 0.03, 0.14, 0.08, 0.005, 0x59664a, 9);
  }),

  // ── la terraza del chasis ──────────────────────────────────────────────────────────────────────────────────────
  territorio: piece("«El Chasis territorial es el soporte: atmósfera, relieve, aguas, superficie construida y subsuelo»; «Una obra sobre el agua reorganiza las maneras de habitar el valle».", (T) => {
    // un corte del terreno, capa por capa, con la falla que lo atraviesa
    [[0x2b2420, 0.3], [0x6b5132, 0.24], [0x8a683a, 0.16]].reduce((z, [c, h]) => { T.box(0, 0, z + h / 2, 2.2, 1.4, h, c, 17); return z + h; }, 0);
    T.box(0.2, 0, 0.36, 0.04, 1.42, 0.72, 0xd94929, 10, [0, 0.25, 0]);
    // el agua canalizada y la superficie construida
    T.box(-0.5, 0, 0.73, 0.24, 1.4, 0.04, 0x2bd0ca, 18); for (const s of [-1, 1]) T.box(-0.5 + s * 0.14, 0, 0.76, 0.04, 1.4, 0.08, 0xa8a090, 16);
    for (let k = 0; k < 5; k++) T.box(0.15 + (k % 3) * 0.3, -0.4 + Math.floor(k / 3) * 0.6, 0.86 + (k % 2) * 0.06, 0.22, 0.22, 0.26 + (k % 2) * 0.12, [0xdcc58e, P.brick, 0xe8dcb0][k % 3], 2);
    // la atmósfera: una cúpula tenue encima
    T.ball(0, 0, 0.8, 2.0, 1.3, 1.0, 0xcfe9ee, 7);
  }),
  "territorio-rio-medellin": piece("«El río nace en el alto de San Miguel»; «Dentro de la ciudad va canalizado».", (T) => {
    // el nacimiento: un cerro con su hilo de agua
    T.gem(-0.85, 0.2, 0.4, 0.6, 0.7, 0.8, 0x3e7a4a, 4); T.box(-0.6, 0.15, 0.4, 0.3, 0.06, 0.04, 0x7fe9f0, 6, [0, 0.6, 0]);
    // el cauce canalizado: el lecho, los taludes y el agua
    T.box(0.25, 0.1, 0.06, 1.7, 0.7, 0.12, 0xa8a090, 16);
    for (const s of [-1, 1]) T.box(0.25, 0.1 + s * 0.3, 0.2, 1.7, 0.14, 0.2, 0xa8a090, 16, [s * 0.5, 0, 0]);
    T.box(0.25, 0.1, 0.14, 1.66, 0.36, 0.04, 0x2bd0ca, 6);
    // los puentes que lo cruzan
    for (const x of [0.0, 0.6]) { T.box(x, 0.1, 0.42, 0.16, 0.96, 0.06, 0xe8eef0, 16); for (const s of [-1, 1]) T.box(x, 0.1 + s * 0.4, 0.26, 0.1, 0.06, 0.3, 0xe8eef0, 16); }
    // la ciudad de la banda occidental, a un lado
    for (let k = 0; k < 4; k++) T.box(-0.1 + k * 0.3, -0.55, 0.2 + (k % 2) * 0.1, 0.22, 0.24, 0.4 + (k % 2) * 0.2, [0xdcc58e, P.brick][k % 2], 2);
    T.motion("wheel", 0.25, 0.1, 0.18, 0.3);
  }),
  "territorio-quebrada-santa-elena": piece("«La quebrada Santa Elena baja 12,7 kilómetros hasta el río»; canalizada, «dio origen a la avenida La Playa».", (T) => {
    // arriba, la quebrada entre piedras, con sus pepitas de oro
    T.gem(-0.8, 0.2, 0.3, 0.7, 0.8, 0.6, 0x59664a, 4);
    for (let k = 0; k < 5; k++) { T.box(-0.5 + k * 0.12, 0.1 - k * 0.04, 0.22 - k * 0.03, 0.14, 0.12, 0.03, 0x2bd0ca, 18, [0, 0.3, -0.3]); T.gem(-0.5 + k * 0.12, 0.25 - k * 0.04, 0.18 - k * 0.02, 0.08, 0.06, 0.06, k % 2 ? 0xa8b0a6 : P.gold, k % 2 ? 16 : 9); }
    // abajo, la avenida que la cubre, con su arboleda
    T.box(0.45, 0.0, 0.1, 1.2, 0.6, 0.2, 0xa8a090, 16); T.box(0.45, 0.0, 0.21, 1.2, 0.3, 0.02, 0x5a5f66, 16);
    T.box(-0.12, 0.0, 0.1, 0.06, 0.36, 0.16, P.ink, 8);
    for (let k = 0; k < 4; k++) for (const s of [-1, 1]) T.plant(0.0 + k * 0.3, s * 0.24, 0.2, 0.3, [P.green, 0x3e7a4a][k % 2]);
    // los cuatro sitios protegidos de Piedras Blancas: cuatro piedras marcadas
    for (let k = 0; k < 4; k++) { T.gem(-0.95 + k * 0.12, -0.45, 0.06, 0.1, 0.08, 0.1, 0x8a8478, 16); T.box(-0.95 + k * 0.12, -0.5, 0.14, 0.02, 0.02, 0.06, 0xf2c14e, 9); }
  }),
  "territorio-valle-aburra": piece("«El valle es angosto»: en La Morena «hay fechas de radiocarbono de 10.060 ± 60 AP».", (T) => {
    // dos cordilleras que se acercan en los extremos
    for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const x = -0.9 + k * 0.45, pinch = Math.abs(k - 2) * 0.08; T.gem(x, s * (0.45 - pinch), 0.32 + (k % 2) * 0.08, 0.5, 0.42, 0.64 + (k % 2) * 0.16, [0x3e7a4a, 0x59664a][(k + (s > 0 ? 1 : 0)) % 2], 4); }
    // el río por el fondo
    T.box(0, 0, 0.04, 2.2, 0.2, 0.04, 0x2bd0ca, 6);
    for (let k = 0; k < 4; k++) T.box(-0.6 + k * 0.4, (k % 2 ? 1 : -1) * 0.14, 0.08, 0.16, 0.08, 0.06, 0xdcc58e, 2);
    // la columna de un sondeo, con sus capas, en La Morena
    for (let k = 0; k < 4; k++) T.cyl(0.85, -0.6, 0.06 + k * 0.1, 0.08, 0.1, [0x2b2420, 0x6b5132, 0x8a683a, 0xb89a55][k], 17);
    T.box(0.85, -0.6, 0.48, 0.02, 0.02, 0.12, P.white, 0); T.box(0.9, -0.6, 0.53, 0.1, 0.01, 0.05, P.white, 0);
  }),
  "territorio-montanas": piece("«En las laderas se cruzan cantos que llegaron de lejos»; en 2022 la ciudad vigilaba «veinte puntos críticos por movimientos en masa, con sensores y cámaras».", (T) => {
    // la ladera empinada con sus casas y su escalera
    T.gem(0, 0.2, 0.5, 2.0, 1.0, 1.0, 0x59664a, 4);
    for (let k = 0; k < 7; k++) T.house(-0.8 + k * 0.27, -0.3 + (k % 3) * 0.2, 0.2, 0.2, 0.18, [P.brick, 0xd58a47, 0xdcc58e, P.white][k % 4], P.steel, 13, 0.1 + (k % 3) * 0.22);
    for (let k = 0; k < 8; k++) T.box(0.15, -0.5 + k * 0.1, 0.06 + k * 0.08, 0.16, 0.1, 0.04, 0xa8b0a6, 16);
    // el sensor con su cámara, y la bocina de los cantos
    T.box(0.75, -0.4, 0.45, 0.04, 0.04, 0.9, P.steel, 5); T.box(0.75, -0.46, 0.86, 0.12, 0.08, 0.08, P.vinyl, 8); T.box(0.75, -0.4, 0.64, 0.14, 0.04, 0.1, 0xf2c14e, 0);
    T.gem(-0.7, -0.45, 0.62, 0.16, 0.16, 0.2, P.silver, 5, [pi / 2, 0, 0]); T.box(-0.7, -0.4, 0.36, 0.03, 0.03, 0.5, P.iron, 5);
    T.motion("speaker", -0.7, -0.5, 0.62, 0.15);
  }),
  "territorio-aire": piece("«Por el aire pasan el clima, las señales y el ruido»: en 2022, una de cada diez personas de la cabecera urbana «vivía afectada por el ruido».", (T) => {
    T.box(0, 0, 0.04, 2.0, 1.3, 0.08, 0x5a5f66, 16);
    // la antena con las ondas que salen de ella
    for (let k = 0; k < 4; k++) T.beam([-0.6 + (k % 2) * 0.24 - 0.12, (k < 2 ? -1 : 1) * 0.12, 0.08], [-0.6, 0, 1.4], 0.025, P.steel);
    for (let k = 0; k < 3; k++) T.ring(-0.6, 0, 1.2 - k * 0.1, 0.2 + k * 0.16, 0.012, 0x7fe9f0, 14, 10);
    T.ball(-0.6, 0, 1.42, 0.06, 0.06, 0.06, 0xd94929, 10);
    // la capa de bruma y la nube
    T.box(0.35, 0, 0.9, 1.1, 1.1, 0.06, 0xb8b0a0, 7); T.ball(0.45, 0.2, 1.2, 0.5, 0.36, 0.22, P.white, 0);
    // el sonómetro en su trípode, midiendo
    for (let k = 0; k < 3; k++) { const a = (k * 2 * pi) / 3; T.beam([0.5 + Math.cos(a) * 0.14, -0.35 + Math.sin(a) * 0.14, 0.08], [0.5, -0.35, 0.46], 0.02, P.iron); }
    T.box(0.5, -0.35, 0.56, 0.1, 0.06, 0.2, 0xf2c14e, 0); T.ball(0.5, -0.35, 0.7, 0.08, 0.08, 0.08, P.vinyl, 8);
    for (let k = 0; k < 5; k++) T.box(0.1 + k * 0.08, -0.55, 0.12 + (k % 3) * 0.04, 0.05, 0.05, 0.08 + (k % 3) * 0.08, 0xff6a2a, 10);
    T.motion("wind", 0.45, 0.2, 1.2, 0.25);
  }),
  "territorio-calles-edificios": piece("«Las direcciones de Medellín se cuentan desde una esquina»; «Por esas calles corrió el tranvía».", (T) => {
    T.box(0, 0, 0.04, 2.2, 1.5, 0.08, 0x5a5f66, 16);
    // el cruce: dos calles y la esquina del cero
    T.box(0, 0, 0.09, 2.2, 0.3, 0.02, 0x3a3a3a, 16); T.box(-0.2, 0, 0.095, 0.3, 1.5, 0.02, 0x3a3a3a, 16);
    T.box(-0.45, -0.25, 0.3, 0.04, 0.04, 0.42, P.iron, 5); T.box(-0.45, -0.25, 0.5, 0.2, 0.02, 0.1, 0x2f5d8a, 0); T.box(-0.45, -0.26, 0.5, 0.06, 0.005, 0.06, P.white, 9);
    // las cuadras con sus edificios
    for (let k = 0; k < 6; k++) { const x = (k % 3) * 0.55 - 0.85 + (k % 3 > 0 ? 0.3 : 0), y = k < 3 ? 0.5 : -0.5; T.box(x, y, 0.3 + (k % 2) * 0.14, 0.4, 0.36, 0.5 + (k % 2) * 0.28, [0xdcc58e, P.brick, 0xe8dcb0][k % 3], 2); }
    // el tranvía sobre sus rieles
    T.rails(-1.0, 1.0, 0, 0.1, 0.12); T.box(0.5, 0, 0.26, 0.44, 0.2, 0.22, 0xf2c14e, 0); T.box(0.5, 0, 0.32, 0.45, 0.21, 0.07, 0x142e32, 3); T.box(0.5, 0, 0.5, 0.02, 0.02, 0.24, P.ink, 8);
    // el puesto del centro, con su toldo
    T.box(0.15, -0.3, 0.16, 0.24, 0.14, 0.14, 0x8a6a45, 0); T.box(0.15, -0.3, 0.32, 0.3, 0.2, 0.02, 0xd94929, 0);
  }),
  "territorio-cloacas-tuneles": piece("«Debajo de la ciudad corre otra, hecha de conducciones»: «El Interceptor Sur es una obra subterránea».", (T) => {
    // la ciudad levantada en corte, sobre su suelo de tierra
    T.box(0, 0, 0.18, 2.2, 1.3, 0.36, 0x6b5132, 17); T.box(0, 0, 0.38, 2.2, 1.3, 0.04, 0x5a5f66, 16);
    for (let k = 0; k < 4; k++) T.box(-0.75 + k * 0.5, 0.35, 0.56, 0.3, 0.3, 0.32, [0xdcc58e, P.brick][k % 2], 2);
    // el interceptor: un tubo grande que corre a la vista por el corte
    T.cyl(0, -0.66, 0.18, 0.16, 2.1, 0x8a9096, 16, [0, pi / 2, 0]); T.cyl(0, -0.67, 0.18, 0.11, 2.12, 0x3a3a3a, 8, [0, pi / 2, 0]);
    T.box(0, -0.67, 0.11, 2.0, 0.12, 0.04, 0x6a5a3a, 18);
    // la boca del pozo y la planta, al final
    T.cyl(-0.3, 0.0, 0.42, 0.12, 0.04, P.iron, 5); T.cyl(-0.3, -0.35, 0.28, 0.08, 0.3, 0x8a9096, 16);
    T.cyl(0.75, -0.1, 0.48, 0.34, 0.16, 0xa8b0a6, 16); T.cyl(0.75, -0.1, 0.56, 0.3, 0.02, 0x6a8a6a, 18); T.box(0.75, -0.1, 0.6, 0.6, 0.03, 0.03, P.steel, 5);
  }),
  "infra-metro-medellin": piece("«El Metro empezó a operar entre Niquía y Poblado el 30 de noviembre de 1995»; la K abrió en 2004, la J en 2008 y el tranvía de Ayacucho en 2016.", (T) => {
    // el viaducto con su tren de tres vagones
    for (const x of [-0.8, -0.2, 0.4]) T.box(x, 0.2, 0.3, 0.1, 0.1, 0.56, 0xa8a090, 16);
    T.box(-0.2, 0.2, 0.62, 1.6, 0.3, 0.08, 0xa8a090, 16);
    for (let k = 0; k < 3; k++) { T.box(-0.6 + k * 0.4, 0.2, 0.76, 0.38, 0.22, 0.2, 0xe6ecea, 3); T.box(-0.6 + k * 0.4, 0.2, 0.8, 0.39, 0.23, 0.05, 0x2f9a6c, 9); }
    // la estación, con su cubierta
    T.box(0.55, 0.2, 0.62, 0.4, 0.5, 0.08, 0xa8a090, 16); T.box(0.55, 0.2, 1.0, 0.46, 0.56, 0.04, P.steel, 13); for (const s of [-1, 1]) T.box(0.55 + s * 0.18, 0.2, 0.82, 0.03, 0.03, 0.36, P.iron, 5);
    // la torre del cable con una cabina, y la parada del tranvía en el suelo
    T.box(0.8, -0.4, 0.55, 0.06, 0.06, 1.1, P.steel, 5); T.beam([0.2, -0.4, 1.0], [1.0, -0.4, 1.12], 0.01, P.ink, 8);
    T.box(0.45, -0.4, 0.94, 0.01, 0.01, 0.1, P.ink, 8); T.box(0.45, -0.4, 0.82, 0.18, 0.16, 0.14, 0xf2c14e, 3);
    T.rails(-1.0, 0.1, -0.45, 0.02, 0.1); T.box(-0.55, -0.45, 0.12, 0.34, 0.14, 0.12, 0xd94929, 0);
  }),
};
