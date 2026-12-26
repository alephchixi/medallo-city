// Las piezas de Metrallo y de Mierdallo. El asedio se lee en muros, rejas, luces y cuentas; la violencia, en lo
// que deja.
import { P, piece } from "./kit.mjs";

const pi = Math.PI;

export const BAHIAS_2 = {
  // ── Metrallo ────────────────────────────────────────────────────────────────────────────────────────────────────
  "b04-aeronautica": piece("«Aeronáutica pregunta cómo una ruta se vuelve pista, aparato y maniobra».", (T) => {
    T.box(0, 0, 0.04, 1.35, 1.15, 0.08, 0x3a4144, 16);
    // el hangar de arco, abierto
    for (let k = 0; k < 7; k++) { const a = (k * pi) / 6; T.box(-0.2 + Math.cos(a) * 0.42, 0.2, 0.08 + Math.sin(a) * 0.42, 0.14, 0.62, 0.05, P.steel, 13, [0, -a + pi / 2, 0]); }
    T.box(-0.2, 0.5, 0.25, 0.84, 0.03, 0.34, P.steel, 13);
    // el aparato: una avioneta adentro, de perfil bajo
    T.box(-0.2, 0.12, 0.18, 0.12, 0.42, 0.1, P.white, 0); T.box(-0.2, 0.14, 0.2, 0.62, 0.1, 0.02, P.white, 0); T.box(-0.2, 0.34, 0.26, 0.02, 0.06, 0.12, 0xd94929, 0);
    // la ruta que se vuelve pista: una línea a trazos en el suelo
    for (let k = 0; k < 5; k++) T.box(0.42, -0.45 + k * 0.2, 0.09, 0.05, 0.12, 0.01, P.white, 9);
    T.box(0.42, 0.0, 0.085, 0.3, 1.0, 0.01, 0x2b3330, 8);
    // la manga de viento de la maniobra
    T.box(0.55, 0.35, 0.36, 0.02, 0.02, 0.6, P.steel, 5); T.cyl(0.55, 0.22, 0.62, 0.05, 0.22, 0xff953b, 9, [pi / 2, 0, 0]);
    T.motion("wind", 0.55, 0.15, 0.62, 0.25);
  }),
  "b04-aire-radio": piece("«Alfredo Daniels había montado en Medellín el primer transmisor de onda corta, de 50 vatios, con el distintivo HKO»; de ese aire sale la pregunta por las radios «todavía sin aparato ni uso identificado».", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.1, 0.08, 0x3a4144, 16);
    // la torre de onda corta, en celosía
    for (const [x, y] of [[-0.55, 0.15], [-0.25, 0.15], [-0.4, 0.42]]) T.beam([x, y, 0.08], [-0.4, 0.24, 1.45], 0.025, P.steel);
    for (let k = 1; k < 5; k++) { const z = k * 0.28, s = 1 - z / 1.5; T.ring(-0.4, 0.24, z, 0.17 * s, 0.015, P.steel, 3); }
    T.ball(-0.4, 0.24, 1.48, 0.07, 0.07, 0.07, 0xff5050, 10); T.beam([-0.4, 0.24, 1.3], [0.4, 0.4, 0.6], 0.008, P.ink, 8);
    // la consola de radio de 1935, con su dial
    T.box(0.3, 0.25, 0.3, 0.46, 0.26, 0.44, 0x7a4a2c, 0); T.ball(0.3, 0.25, 0.52, 0.46, 0.26, 0.2, 0x7a4a2c, 0);
    T.box(0.3, 0.11, 0.38, 0.3, 0.01, 0.12, 0xc9a46a, 0); T.cyl(0.3, 0.12, 0.22, 0.1, 0.01, 0xe8dcb0, 9, [pi / 2, 0, 0]);
    for (const s of [-1, 1]) T.cyl(0.3 + s * 0.14, 0.11, 0.38, 0.025, 0.02, P.gold, 5, [pi / 2, 0, 0]);
    // el localizador: una caja negra sin pantalla, todavía sin uso identificado
    T.box(0.25, -0.35, 0.12, 0.18, 0.08, 0.1, P.vinyl, 8); T.box(0.25, -0.39, 0.15, 0.12, 0.005, 0.03, 0x3a4144, 8);
    T.motion("wind", -0.4, 0.24, 1.6, 0.3);
  }),
  "b04-despecho": piece("«En la cantina y en la rocola el despecho junta pena y duelo»: La Cuchilla, en la voz de Las Hermanas Calle.", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.1, 0.08, 0x5a3c28, 0);
    // la rocola, con su arco de luz y sus discos adentro
    T.box(-0.32, 0.25, 0.4, 0.46, 0.3, 0.64, 0x7a2a3a, 0); T.cyl(-0.32, 0.25, 0.72, 0.23, 0.3, 0x7a2a3a, 0, [pi / 2, 0, 0]);
    T.cyl(-0.32, 0.09, 0.74, 0.18, 0.02, 0xff953b, 10, [pi / 2, 0, 0]); T.box(-0.32, 0.09, 0.48, 0.3, 0.02, 0.2, 0xcfe9ee, 7);
    for (let k = 0; k < 5; k++) T.cyl(-0.32, 0.18, 0.4 + k * 0.03, 0.1, 0.008, P.vinyl, 8);
    for (const s of [-1, 1]) T.box(-0.32 + s * 0.24, 0.09, 0.4, 0.03, 0.02, 0.6, 0xffe08b, 10);
    // el mostrador de la cantina, con sus butacos
    T.box(0.32, 0.3, 0.3, 0.56, 0.24, 0.5, 0x3a2a22, 0); T.box(0.32, 0.3, 0.56, 0.62, 0.3, 0.04, 0x8a6a45, 0);
    for (const x of [0.18, 0.46]) { T.cyl(x, -0.02, 0.18, 0.025, 0.32, P.iron, 5); T.cyl(x, -0.02, 0.35, 0.09, 0.04, 0xb3322a, 0); }
    for (const x of [0.22, 0.4]) { T.cyl(x, 0.32, 0.66, 0.035, 0.16, 0x2f6a45, 7); T.cyl(x, 0.32, 0.76, 0.015, 0.05, 0x2f6a45, 7); }
    // un bombillo solo
    T.box(0.0, 0.0, 0.92, 0.01, 0.01, 0.16, P.ink, 8); T.ball(0.0, 0.0, 0.83, 0.07, 0.07, 0.08, 0xffe08b, 10);
    T.motion("reel", -0.32, 0.25, 0.9, 0.18);
  }),
  "b04-fiesta-dolor": piece("«Entre 1989 y 1992, en la época de las bombas, Latina Estéreo programó dos festivales de salsa que llenaron las calles de Manrique y Castilla»; y Nadie es eterno, de Darío Gómez.", (T) => {
    // el piso de baile, sobre una bóveda de piedra
    T.box(0, 0.05, 0.12, 1.2, 0.9, 0.24, 0xa8b0a6, 16);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) T.box(-0.45 + i * 0.18, -0.22 + j * 0.18, 0.25, 0.17, 0.17, 0.02, (i + j) % 2 ? P.white : 0x1d201d, 0);
    T.box(0, -0.42, 0.12, 0.3, 0.02, 0.18, 0x3a2a22, 0); T.cyl(0, -0.42, 0.21, 0.15, 0.02, 0x3a2a22, 0, [pi / 2, 0, 0]);
    // los parlantes de la calle, a los dos lados
    for (const s of [-1, 1]) { T.box(s * 0.55, 0.38, 0.5, 0.24, 0.22, 0.5, P.vinyl, 8); for (const z of [0.38, 0.62]) T.cyl(s * 0.55, 0.26, z, 0.08, 0.02, 0x4a4f55, 5, [pi / 2, 0, 0]); }
    // la guirnalda de bombillos y las velas del duelo
    for (let k = 0; k < 7; k++) T.ball(-0.45 + k * 0.15, 0.4, 0.86 - Math.sin((k / 6) * pi) * 0.1, 0.05, 0.05, 0.05, [0xffe7a3, 0xff953b, P.pink][k % 3], 10);
    T.beam([-0.55, 0.4, 0.86], [0.55, 0.4, 0.86], 0.008, P.ink, 8);
    for (let k = 0; k < 4; k++) { T.cyl(-0.3 + k * 0.2, -0.36, 0.3, 0.025, 0.1, P.white, 0); T.ball(-0.3 + k * 0.2, -0.36, 0.37, 0.025, 0.025, 0.04, 0xffe08b, 10); }
    T.motion("speaker", -0.55, 0.26, 0.5, 0.4);
  }),
  "b04-medellificacion": piece("«Con el nombre de Medellín viaja algo más que el nombre»: la marca de 2021 y el contranombre Metrallo, «una frente a la otra».", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.0, 0.08, 0x3a4144, 16);
    // la valla de la flor, de un lado
    for (const s of [-1, 1]) T.box(-0.42 + s * 0.16, 0.0, 0.34, 0.04, 0.04, 0.6, P.iron, 5);
    T.box(-0.42, 0.0, 0.8, 0.5, 0.06, 0.4, P.white, 0, [0, 0, 0.5]);
    for (let k = 0; k < 6; k++) { const a = (k * pi) / 3; T.ball(-0.42 + Math.cos(a) * 0.08 * Math.cos(0.5), 0.04 + Math.cos(a) * 0.08 * Math.sin(0.5), 0.8 + Math.sin(a) * 0.08, 0.09, 0.03, 0.09, [P.pink, 0xf28a1e, P.lime][k % 3], 9); }
    // la del contranombre, del otro, en plomo
    for (const s of [-1, 1]) T.box(0.42 + s * 0.16, 0.0, 0.34, 0.04, 0.04, 0.6, P.iron, 5);
    T.box(0.42, 0.0, 0.8, 0.5, 0.06, 0.4, 0x4a4f55, 5, [0, 0, -0.5]);
    for (let k = 0; k < 4; k++) T.box(0.36 + k * 0.05, -0.04, 0.8, 0.03, 0.01, 0.22, 0x8a9096, 5, [0, 0, -0.5]);
    // entre las dos, el camino por donde viaja el nombre
    for (let k = 0; k < 5; k++) T.box(-0.2 + k * 0.1, -0.15 + Math.sin(k) * 0.05, 0.09, 0.08, 0.08, 0.02, P.gold, 5);
  }),
  "b04-meridiano": piece("«El 12 de marzo de 1984 se halló Tranquilandia»; el meridiano psicotrópico pregunta «por los circuitos que exceden la ciudad y la atan a un mercado global».", (T) => {
    // el claro en la selva, con su pista de tierra
    T.box(0, 0, 0.04, 1.35, 1.15, 0.08, 0x2f4a2a, 4); T.box(0.05, 0.0, 0.09, 0.28, 1.0, 0.02, 0x8a683a, 17);
    for (let k = 0; k < 8; k++) { const x = k < 4 ? -0.52 : 0.55, y = -0.45 + (k % 4) * 0.3; T.box(x, y, 0.22, 0.04, 0.04, 0.26, 0x5a3c28, 0); T.ball(x, y, 0.42, 0.26, 0.26, 0.2, [0x1f5a3a, 0x2f6a45][k % 2], 4); }
    // el meridiano: una línea de oro que cruza y sale del cuadro
    T.beam([-0.7, 0.3, 0.6], [0.7, -0.3, 0.6], 0.025, P.gold);
    // el globo del mercado, atravesado por ella
    T.ball(0.2, -0.08, 0.6, 0.32, 0.32, 0.32, 0x2f5d8a, 7); T.ring(0.2, -0.08, 0.6, 0.17, 0.012, P.gold, 14);
    T.box(0.2, -0.08, 0.32, 0.03, 0.03, 0.24, P.iron, 5);
  }),
  "b04-metrallo": piece("«Metrallo, el contranombre, tiene su propia historia escrita, aparte de la cuenta»: aquí se juntan «para leer una ciudad sitiada»; «Las dos cifras se conservan».", (T) => {
    T.box(0, 0, 0.04, 1.35, 1.2, 0.08, 0x4a4f55, 16);
    // el barrio cerrado por su muro, con las casas adentro
    for (const [x, y, w, d] of [[0, 0.52, 1.2, 0.06], [0, -0.32, 1.2, 0.06], [-0.6, 0.1, 0.06, 0.84], [0.6, 0.1, 0.06, 0.84]]) T.box(x, y, 0.22, w, d, 0.28, 0xa8b0a6, 16);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const h = 0.22 + ((i + j) % 2) * 0.12; T.box(-0.36 + i * 0.36, -0.08 + j * 0.34, 0.08 + h / 2, 0.26, 0.24, h, [P.brick, 0xd58a47, 0xc9683c][i], 2); T.box(-0.36 + i * 0.36, -0.08 + j * 0.34, 0.1 + h, 0.3, 0.28, 0.03, P.steel, 13); }
    for (let k = 0; k < 8; k++) T.box(-0.56 + k * 0.16, -0.34, 0.42, 0.015, 0.015, 0.14, P.iron, 5);
    // la luz que vigila desde una esquina, hacia el cielo
    T.box(0.56, 0.48, 0.5, 0.04, 0.04, 0.9, P.iron, 5); T.cyl(0.56, 0.48, 0.97, 0.08, 0.1, 0xffe7a3, 10);
    // las dos cifras, en dos placas que no se funden
    for (const s of [-1, 1]) { T.box(s * 0.16, -0.48, 0.18, 0.24, 0.06, 0.24, 0x2b3330, 8); for (let k = 0; k < 4; k++) T.box(s * 0.16 - 0.07 + k * 0.045, -0.52, 0.2, 0.025, 0.01, 0.1, P.silver, 5); }
  }),
  "b04-miami": piece("«Miami aparece en Metrallo como puerto, tráfico y aviación»; y la diáspora colombiana del sur de Florida «es otra relación entre los dos lugares».", (T) => {
    // el muelle y el agua
    T.box(0, 0.32, 0.04, 1.35, 0.5, 0.06, P.water, 6); T.box(0, -0.2, 0.08, 1.35, 0.6, 0.16, 0xa8b0a6, 16);
    for (let k = 0; k < 6; k++) T.box(-0.6 + k * 0.24, 0.08, 0.2, 0.04, 0.04, 0.16, P.iron, 5);
    // los contenedores del puerto
    [[-0.42, -0.2, 0xd94929], [-0.12, -0.2, 0x2f5d8a], [-0.27, -0.2, P.lime]].forEach(([x, y, c], k) => T.box(x, y + (k === 2 ? 0 : 0), 0.24 + (k === 2 ? 0.16 : 0), 0.28, 0.16, 0.16, c, 5));
    // la cola de un avión y una palmera
    T.box(0.5, -0.32, 0.4, 0.04, 0.24, 0.3, P.white, 0, [0.3, 0, 0]); T.box(0.5, -0.24, 0.28, 0.3, 0.08, 0.02, P.white, 0);
    T.beam([0.2, -0.38, 0.16], [0.26, -0.36, 0.8], 0.04, 0x8a6a45, 0);
    for (let k = 0; k < 5; k++) { const a = (k * 2 * pi) / 5; T.box(0.26 + Math.cos(a) * 0.14, -0.36 + Math.sin(a) * 0.14, 0.76, 0.28, 0.06, 0.02, P.green, 4, [0, 0.4, a]); }
    // la casa de quien migró, con su maleta en la puerta
    T.house(0.42, 0.0, 0.26, 0.24, 0.24, 0xf2ede0, P.cyan, 13, 0.16); T.box(0.42, -0.14, 0.24, 0.1, 0.06, 0.14, 0x2f5d8a, 0);
  }),
  "b04-nieve": piece("«Nieve es otro nombre de la cocaína, y aquí la pregunta por lo que una sustancia le hace al dinero».", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.1, 0.08, 0x3a4144, 16);
    // un pico blanco, solo cristales
    T.gem(-0.35, 0.15, 0.36, 0.5, 0.46, 0.6, 0xf2f4f6, 7); for (let k = 0; k < 6; k++) T.gem(-0.35 + Math.cos(k) * 0.24, 0.15 + Math.sin(k) * 0.2, 0.12, 0.08, 0.08, 0.1, 0xe8eef0, 7);
    // el canal por donde baja, hasta una balanza de cuentas
    T.box(-0.02, 0.0, 0.1, 0.38, 0.06, 0.03, 0xe8eef0, 7, [0, 0, -0.4]);
    T.box(0.32, -0.12, 0.26, 0.04, 0.04, 0.4, P.steel, 5); T.box(0.32, -0.12, 0.46, 0.5, 0.03, 0.03, P.steel, 5);
    T.cyl(0.1, -0.12, 0.38, 0.1, 0.02, P.silver, 5); T.cyl(0.54, -0.12, 0.3, 0.1, 0.02, P.silver, 5);
    for (let k = 0; k < 4; k++) T.box(0.54, -0.12, 0.33 + k * 0.025, 0.14, 0.07, 0.02, 0x4f7a3a, 0);
    // el dial que se dispara
    T.cyl(0.36, 0.38, 0.32, 0.14, 0.03, P.white, 0, [pi / 2 - 0.3, 0, 0]); T.box(0.36, 0.34, 0.36, 0.012, 0.01, 0.12, 0xd94929, 9, [0, 1.1, 0]);
    T.box(0.36, 0.4, 0.14, 0.04, 0.04, 0.2, P.iron, 5);
  }),
  "b04-perifericos": piece("«La moto, el arma y la ropa se llevan como si fueran parte del cuerpo»; ningún joven de barrio queda definido por esos objetos.", (T) => {
    // una vitrina vacía de objetos, sin nadie que los lleve
    T.box(0, 0, 0.06, 1.3, 1.0, 0.12, 0x2b3330, 8);
    // la moto, en su pedestal
    T.box(-0.25, 0.0, 0.16, 0.6, 0.3, 0.08, P.stone, 16);
    for (const x of [-0.45, -0.05]) T.cyl(x, 0.0, 0.32, 0.12, 0.05, P.vinyl, 8, [pi / 2, 0, 0]);
    T.box(-0.25, 0.0, 0.42, 0.3, 0.1, 0.1, 0xd94929, 0); T.box(-0.32, 0.0, 0.5, 0.16, 0.08, 0.05, P.ink, 8);
    T.beam([-0.08, 0.0, 0.34], [-0.05, 0.0, 0.58], 0.025, P.silver); T.box(-0.05, 0.0, 0.6, 0.02, 0.22, 0.02, P.silver, 5);
    // la chaqueta en su gancho
    T.box(0.38, 0.25, 0.86, 0.02, 0.02, 0.1, P.steel, 5); T.box(0.38, 0.25, 0.8, 0.2, 0.02, 0.02, P.steel, 5);
    T.box(0.38, 0.25, 0.62, 0.24, 0.08, 0.32, 0x2f5d8a, 0); for (const s of [-1, 1]) T.box(0.38 + s * 0.16, 0.25, 0.6, 0.06, 0.06, 0.28, 0x2f5d8a, 0);
    // el radioteléfono, apagado
    T.box(0.38, -0.25, 0.22, 0.08, 0.05, 0.2, P.vinyl, 8); T.box(0.4, -0.25, 0.38, 0.015, 0.015, 0.14, P.vinyl, 8);
    // el vidrio de la vitrina
    T.box(0, -0.48, 0.42, 1.24, 0.02, 0.72, 0xcfe9ee, 7);
  }),
  "b04-poder": piece("«La palabra cartel llegó de afuera»: en Medellín hubo, «más bien, una red»; la pieza pregunta qué cambia «cuando la capacidad de comprar y de ostentar se vuelve un lugar de mando».", (T) => {
    T.box(0, 0, 0.04, 1.35, 1.15, 0.08, 0x3a4144, 16);
    // la portada dorada de la ostentación, cerrada
    for (const s of [-1, 1]) T.box(s * 0.38, 0.35, 0.4, 0.14, 0.14, 0.72, P.cream, 1);
    for (let k = 0; k < 7; k++) T.box(-0.26 + k * 0.087, 0.35, 0.34, 0.02, 0.02, 0.56, P.gold, 5);
    T.box(0, 0.35, 0.66, 0.66, 0.04, 0.05, P.gold, 5); T.ball(0, 0.35, 0.76, 0.12, 0.06, 0.12, P.gold, 5);
    // la red: nudos unidos por hilos, sobre una mesa
    T.box(0, -0.2, 0.22, 0.9, 0.5, 0.04, 0x5a3c28, 0); for (const [x, y] of [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.0], [0.4, 0.0]]) T.box(x, y, 0.12, 0.04, 0.04, 0.2, 0x5a3c28, 0);
    const nodes = [[-0.32, -0.3], [-0.1, -0.08], [0.12, -0.32], [0.3, -0.1], [0.0, -0.36], [-0.25, -0.05]];
    nodes.forEach(([x, y], k) => T.ball(x, y, 0.3, 0.07, 0.07, 0.07, k === 1 ? P.gold : P.silver, 5));
    for (const [a, b] of [[0, 1], [1, 2], [1, 3], [2, 4], [0, 4], [3, 2], [5, 1], [5, 0]]) T.beam([...nodes[a], 0.3], [...nodes[b], 0.3], 0.01, P.gold);
  }),
  "framework-b04": piece("«Plata o plomo se dice de un tirón»; la disyuntiva «Es una manera de leer el asedio y no dice cómo era quien vivió en la ciudad».", (T) => {
    T.box(0, 0, 0.06, 1.25, 1.1, 0.12, 0x3a4144, 16);
    // un camino que se parte en dos
    T.box(0, -0.35, 0.13, 0.22, 0.4, 0.02, 0xa8b0a6, 16);
    for (const s of [-1, 1]) T.box(s * 0.22, 0.1, 0.13, 0.2, 0.56, 0.02, 0xa8b0a6, 16, [0, 0, -s * 0.5]);
    // al final de cada rama, un disco en su atril: plata de un lado, plomo del otro
    for (const [s, c, m] of [[-1, P.silver, 7], [1, 0x5a5f66, 5]]) {
      T.box(s * 0.38, 0.4, 0.2, 0.16, 0.16, 0.14, P.stone, 16);
      T.cyl(s * 0.38, 0.4, 0.5, 0.18, 0.05, c, m, [pi / 2, 0, 0]); T.cyl(s * 0.38, 0.37, 0.5, 0.12, 0.01, c === P.silver ? 0xe8eef0 : 0x4a4f55, m, [pi / 2, 0, 0]);
      T.box(s * 0.38, 0.4, 0.3, 0.04, 0.04, 0.12, P.iron, 5);
    }
    // el letrero que separa las dos ramas
    T.box(0, 0.08, 0.36, 0.04, 0.04, 0.5, P.iron, 5); T.box(0, 0.08, 0.6, 0.34, 0.03, 0.08, P.white, 0);
  }),
  "zd-despecho": piece("«La derrota también se canta»: Nadie es eterno salió de una conversación «en una cantina levantada donde antes hubo un cementerio», y la carrilera debe su nombre a las fondas de la vía del tren.", (T) => {
    T.box(0, 0, 0.04, 1.35, 1.15, 0.08, P.earth, 17);
    // la cantina junto a la vía
    T.house(-0.15, 0.2, 0.62, 0.42, 0.42, 0xdcc58e, P.steel, 13, 0.08);
    T.box(-0.15, -0.02, 0.28, 0.2, 0.02, 0.32, 0x3a2a22, 0); for (const x of [-0.38, 0.08]) T.box(x, -0.02, 0.36, 0.14, 0.02, 0.12, 0xffe08b, 10);
    T.box(-0.15, -0.03, 0.62, 0.34, 0.02, 0.08, 0xb3322a, 9);
    // la vía del tren, por delante
    T.rails(-0.65, 0.65, -0.35);
    // atrás, la cruz de lo que hubo antes
    T.box(0.48, 0.42, 0.24, 0.04, 0.04, 0.36, P.white, 0); T.box(0.48, 0.42, 0.34, 0.16, 0.04, 0.04, P.white, 0); T.box(0.48, 0.42, 0.1, 0.18, 0.12, 0.04, P.stone, 16);
    // la guitarra recostada
    T.box(0.35, 0.0, 0.2, 0.2, 0.05, 0.26, 0x8a6a45, 0, [0, 0.3, 0]); T.box(0.42, 0.0, 0.46, 0.05, 0.03, 0.3, 0x5a3c28, 0, [0, 0.3, 0]);
  }),

  // ── Mierdallo ───────────────────────────────────────────────────────────────────────────────────────────────────
  "api-rizoma-punk": piece("«Antes de internet, la manera más rápida de oír la movida local era un casete compilado»; hubo tres que se llamaron Punk Medallo.", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.1, 0.08, 0x2b2530, 8);
    // tres casetes, uno tras otro
    for (let k = 0; k < 3; k++) {
      const x = -0.4 + k * 0.4, z = 0.2 + k * 0.08;
      T.box(x, 0.2, z, 0.36, 0.06, 0.24, P.vinyl, 8, [0.2, 0, 0]); T.box(x, 0.16, z + 0.04, 0.3, 0.01, 0.1, [P.white, 0xd94929, P.lime][k], 0, [0.2, 0, 0]);
      for (const s of [-1, 1]) T.cyl(x + s * 0.08, 0.16, z - 0.02, 0.035, 0.01, P.white, 0, [pi / 2 - 0.2, 0, 0]);
    }
    // el rizoma: raíces que se rompen y rebrotan
    const pts = [[-0.55, -0.4], [-0.3, -0.25], [-0.05, -0.42], [0.2, -0.2], [0.45, -0.38], [0.6, -0.1], [-0.2, -0.05]];
    for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [1, 6], [3, 6]]) T.beam([...pts[a], 0.1], [...pts[b], 0.12], 0.03, 0x5a3c28, 0);
    pts.forEach(([x, y], k) => { if (k % 2) T.plant(x, y, 0.1, 0.14, P.lime); });
  }),
  "b05-ciudad-podrida": piece("Bravo escribe que las hierbas del punk «eran una disconformidad en el jardín de la eterna primavera»: «Es el mismo suelo que alimenta la flor».", (T) => {
    // el cantero del jardín, roto
    T.box(0, 0, 0.1, 1.2, 1.0, 0.2, 0x3a2a22, 17);
    for (const [x, y, w, d, r] of [[0, 0.5, 1.2, 0.06, 0], [0, -0.5, 1.2, 0.06, 0.1], [-0.6, 0, 0.06, 1.0, 0], [0.6, 0.05, 0.06, 0.9, 0.2]]) T.box(x, y, 0.26, w, d, 0.12, P.white, 0, [0, r, 0]);
    T.box(0.15, -0.5, 0.3, 0.3, 0.06, 0.12, P.white, 0, [0.8, 0.3, 0.2]);
    // lo que se pudre abajo, en manchas
    for (let k = 0; k < 6; k++) T.ball(-0.4 + k * 0.17, -0.2 + Math.sin(k * 2) * 0.2, 0.21, 0.18, 0.14, 0.04, [0x5a3c28, 0x4a5a2a, 0x3a2a22][k % 3], 17);
    // la flor de la primavera, a un lado; las hierbas desordenadas, por todas partes
    T.beam([-0.38, 0.28, 0.2], [-0.38, 0.28, 0.6], 0.02, 0x2f6a45, 4); T.ball(-0.38, 0.28, 0.62, 0.16, 0.16, 0.06, P.pink, 4);
    for (let k = 0; k < 9; k++) { const x = -0.2 + (k % 3) * 0.28, y = -0.3 + Math.floor(k / 3) * 0.28, h = 0.28 + (k % 4) * 0.08; T.beam([x, y, 0.2], [x + 0.05, y + 0.03, 0.2 + h], 0.025, 0x2f4a2a, 4); T.beam([x, y, 0.2], [x - 0.06, y - 0.02, 0.2 + h * 0.7], 0.02, 0x3e5a2a, 4); }
  }),
  "b05-corrupted-state": piece("La Comisión de la Verdad describe a Los Pepes «como una red de alianzas»: «un mando que no cabe en una sola unidad, hecho de relaciones entre instituciones, fuerzas y actores».", (T) => {
    T.box(0, 0, 0.05, 1.3, 1.1, 0.1, 0x4a4352, 16);
    // la fachada institucional, partida por una grieta
    T.box(0, 0.3, 0.12, 1.0, 0.36, 0.08, P.stone, 16);
    for (let k = 0; k < 5; k++) T.cyl(-0.4 + k * 0.2, 0.22, 0.5, 0.05, 0.7, P.cream, 1);
    T.box(-0.2, 0.3, 0.9, 0.62, 0.38, 0.1, P.cream, 1); T.box(0.32, 0.3, 0.86, 0.36, 0.38, 0.1, P.cream, 1, [0, 0.2, 0]);
    T.gem(0.0, 0.3, 1.05, 0.9, 0.4, 0.22, P.cream, 1, [0, 0.08, 0]);
    T.box(0.11, 0.12, 0.6, 0.02, 0.01, 0.6, P.ink, 8, [0, 0.2, 0]);
    // la maraña de cables que sale de ella: nadie es una sola unidad
    const knots = [[-0.4, -0.3, 0.2], [-0.1, -0.2, 0.3], [0.2, -0.35, 0.15], [0.45, -0.15, 0.35], [0.05, -0.05, 0.4]];
    knots.forEach(([x, y, z]) => T.ball(x, y, z, 0.06, 0.06, 0.06, 0xd94929, 5));
    for (let a = 0; a < knots.length; a++) for (let b = a + 1; b < knots.length; b++) if ((a + b) % 2 || b === a + 1) T.beam(knots[a], knots[b], 0.012, [0xd94929, P.gold, P.ink][(a + b) % 3], 5);
    T.beam([0.05, -0.05, 0.4], [0, 0.15, 0.7], 0.012, P.ink, 8);
  }),
  "b05-crash": piece("«El crash es una discontinuidad: la promesa de progreso deja de correr»; las vidas y los futuros de ese tiempo «no se reducen a una sola trayectoria».", (T) => {
    T.box(0, 0, 0.04, 1.35, 1.1, 0.08, 0x4a4352, 16);
    // el viaducto que se corta en el aire
    for (const x of [-0.5, -0.15]) T.box(x, 0.0, 0.32, 0.12, 0.14, 0.56, P.stone, 16);
    T.box(-0.3, 0.0, 0.64, 0.7, 0.24, 0.08, P.stone, 16); T.rails(-0.62, 0.02, 0.0, 0.68, 0.12);
    // el tramo caído, inclinado sobre los escombros
    T.box(0.35, 0.0, 0.32, 0.5, 0.24, 0.08, P.stone, 16, [0, 0.7, 0]);
    for (let k = 0; k < 5; k++) T.gem(0.3 + Math.cos(k * 1.3) * 0.2, Math.sin(k * 1.3) * 0.25, 0.1, 0.12, 0.1, 0.1, P.stone, 16, [k, k, 0]);
    // el reloj detenido, a la orilla
    T.box(0.5, 0.42, 0.4, 0.04, 0.04, 0.72, P.iron, 5); T.cyl(0.5, 0.38, 0.8, 0.12, 0.04, P.white, 0, [pi / 2, 0, 0]);
    T.box(0.5, 0.36, 0.83, 0.012, 0.01, 0.08, P.ink, 8); T.box(0.52, 0.36, 0.8, 0.06, 0.01, 0.012, P.ink, 8);
    // los brotes de otros caminos, que siguieron
    for (const [x, y] of [[-0.45, -0.38], [0.05, -0.42], [0.55, -0.3]]) T.plant(x, y, 0.08, 0.16, P.lime);
  }),
  "b05-futuro-roto": piece("«Cuando el destino prometido deja de estar disponible se abren bifurcaciones»; el rizoma del punk, «con sus rupturas y sus brotes nuevos, da la forma de esa apertura».", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.15, 0.08, 0x3a2a22, 17);
    // el camino recto que se interrumpe, y la valla rota
    T.box(0, -0.4, 0.09, 0.2, 0.3, 0.02, 0xa8b0a6, 16); for (const s of [-1, 1]) T.box(s * 0.2, -0.22, 0.2, 0.18, 0.04, 0.12, 0xd94929, 0, [0, 0, s * 0.3]);
    // las bifurcaciones: ramas que se abren, cada una con su brote
    const tips = [];
    for (let k = 0; k < 5; k++) { const a = pi * (0.15 + k * 0.175), x = Math.cos(a) * 0.52, y = -0.15 + Math.sin(a) * 0.62; T.beam([0, -0.22, 0.1], [x, y, 0.1], 0.06, 0xc9a46a, 17); tips.push([x, y]); }
    tips.forEach(([x, y], k) => { for (let j = 0; j < 2; j++) T.beam([x, y, 0.1], [x + (j ? 0.12 : -0.1), y + 0.1, 0.1], 0.035, 0xc9a46a, 17); T.plant(x, y, 0.1, 0.16 + (k % 3) * 0.06, [P.lime, P.green, 0x9dbd37][k % 3]); });
  }),
  "b05-mala-hierba": piece("«Después de la aceleración total quedan cenizas y un vacío»; en lo quemado algo rebrota, como el punk que Bravo sigue en Mala hierba.", (T) => {
    // la ceniza, en montones grises, y los tocones quemados
    T.box(0, 0, 0.04, 1.3, 1.1, 0.08, 0x3a3a3c, 17);
    for (let k = 0; k < 6; k++) T.ball(-0.45 + (k % 3) * 0.32, -0.28 + Math.floor(k / 3) * 0.4, 0.1, 0.32, 0.26, 0.12, [0x6a6a6e, 0x8a8a8e, 0x5a5a5e][k % 3], 17);
    for (const [x, y, h] of [[-0.3, 0.2, 0.3], [0.25, -0.15, 0.22], [0.45, 0.32, 0.36]]) { T.cyl(x, y, 0.08 + h / 2, 0.07, h, 0x1d1a18, 8); T.cyl(x, y, 0.09 + h, 0.06, 0.02, 0xff753b, 10); }
    // el vacío: un hueco oscuro en medio
    T.cyl(0.0, 0.05, 0.085, 0.2, 0.01, 0x0a0a0c, 8);
    // lo que rebrota, entre la ceniza
    for (const [x, y] of [[-0.12, -0.3], [0.1, 0.3], [-0.5, 0.35], [0.4, -0.4]]) T.plant(x, y, 0.1, 0.18, P.lime);
    // el libro, cerrado, sobre una piedra
    T.box(0.42, 0.0, 0.12, 0.2, 0.2, 0.08, P.stone, 16); T.box(0.42, 0.0, 0.2, 0.22, 0.3, 0.05, 0x2f6a45, 0, [0, 0, 0.3]); T.box(0.42, 0.0, 0.23, 0.2, 0.28, 0.01, P.white, 0, [0, 0, 0.3]);
  }),
  "b05-nadaismo": piece("En 1939 Débora Arango mostró acuarelas que «despertaron una fuerte polémica sobre la moral en el arte»; en 1958 salió el Primer Manifiesto Nadaísta. «Son dos desacatos anteriores al punk».", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.1, 0.08, P.stone, 16);
    // el caballete con la acuarela, de manchas abiertas
    T.beam([-0.5, 0.2, 0.08], [-0.35, 0.1, 1.0], 0.03, P.wood, 0); T.beam([-0.2, 0.2, 0.08], [-0.35, 0.1, 1.0], 0.03, P.wood, 0); T.beam([-0.35, 0.4, 0.08], [-0.35, 0.12, 0.9], 0.03, P.wood, 0);
    T.box(-0.35, 0.06, 0.62, 0.42, 0.03, 0.5, P.white, 0);
    for (let k = 0; k < 5; k++) T.ball(-0.48 + k * 0.07, 0.04, 0.5 + Math.sin(k * 2) * 0.12, 0.12, 0.01, 0.1, [0xd94929, 0xf28a1e, P.cyan, P.pink, P.lime][k], 0);
    // el pedestal del orden consagrado, volcado
    T.box(0.3, 0.3, 0.12, 0.3, 0.3, 0.08, P.stone, 16); T.cyl(0.38, 0.0, 0.14, 0.12, 0.42, P.cream, 1, [0, pi / 2 - 0.1, 0.5]); T.ball(0.6, -0.08, 0.16, 0.2, 0.2, 0.18, P.cream, 1);
    // el manifiesto, en pliegos apilados recién impresos
    for (let k = 0; k < 5; k++) T.box(0.1, -0.36, 0.1 + k * 0.012, 0.3, 0.22, 0.01, k === 4 ? 0xe8dcb0 : P.white, 0, [0, 0, k * 0.08]);
    T.box(0.1, -0.36, 0.17, 0.18, 0.01, 0.04, P.ink, 8);
  }),
  "b05-no-futuro": piece("En Rodrigo D. No futuro, de 1990, suenan canciones de Mutantex; «El exploit ataca el tiempo: quita el porvenir de la lista de cosas disponibles».", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.1, 0.08, 0x2b2530, 8);
    // el proyector de cine, con sus dos bobinas
    T.box(-0.3, 0.1, 0.3, 0.42, 0.3, 0.26, 0x3a4144, 5); T.cyl(-0.12, 0.1, 0.3, 0.07, 0.12, P.steel, 5, [0, pi / 2, 0]);
    for (const [x, z] of [[-0.42, 0.62], [-0.16, 0.62]]) { T.cyl(x, 0.1, z, 0.15, 0.04, P.vinyl, 8, [pi / 2, 0, 0]); T.cyl(x, 0.1, z, 0.04, 0.06, P.silver, 5, [pi / 2, 0, 0]); }
    T.box(-0.3, 0.1, 0.12, 0.3, 0.3, 0.06, P.iron, 5);
    // el haz que va a la pantalla
    T.beam([-0.05, 0.1, 0.3], [0.45, -0.1, 0.55], 0.06, 0xfff3c0, 10);
    T.screen(0.48, -0.2, 0.6, 0.36, 0.42, 0x8a8a8e, 0.4); for (const s of [-1, 1]) T.box(0.48 + s * 0.16, -0.2, 0.2, 0.02, 0.02, 0.4, P.iron, 5);
    // el reloj sin manecillas
    T.cyl(0.2, 0.4, 0.4, 0.13, 0.04, P.white, 0, [pi / 2, 0, 0]); T.cyl(0.2, 0.38, 0.4, 0.15, 0.02, P.ink, 8, [pi / 2, 0, 0]); T.box(0.2, 0.4, 0.15, 0.03, 0.03, 0.18, P.iron, 5);
    T.motion("reel", -0.29, 0.1, 0.62, 0.16);
  }),
  "b05-parabellum": piece("«Sacrilegio gira a 45 revoluciones»: Parabellum, Madre Muerte en la cara A, Engendro 666 en la B, Discos Fuentes.", (T) => {
    T.box(0, 0, 0.05, 1.3, 1.1, 0.1, 0x2b2530, 8);
    // el tocadiscos, con el disco de 45 girando
    T.box(-0.12, 0.05, 0.16, 0.74, 0.64, 0.12, 0x3a4144, 5); T.cyl(-0.18, 0.05, 0.24, 0.28, 0.03, P.silver, 5);
    T.disc(-0.18, 0.05, 0.27, 0.26, 0xd94929); T.cyl(-0.18, 0.05, 0.3, 0.02, 0.04, P.silver, 5);
    T.box(0.16, 0.28, 0.27, 0.04, 0.04, 0.08, P.steel, 5); T.beam([0.16, 0.28, 0.3], [-0.02, 0.1, 0.3], 0.02, P.steel);
    T.cyl(0.12, -0.18, 0.24, 0.04, 0.03, P.gold, 5);
    // las dos etiquetas, la cara A y la B, puestas a la vista
    for (const [x, c] of [[0.42, 0xd94929], [0.42, 0x1d201d]]) { const y = c === 0xd94929 ? 0.25 : -0.12; T.cyl(x, y, 0.36, 0.13, 0.02, c, 9, [pi / 2 - 0.5, 0, 0]); T.cyl(x, y + 0.01, 0.36, 0.035, 0.03, P.white, 0, [pi / 2 - 0.5, 0, 0]); T.box(x, y + 0.06, 0.22, 0.04, 0.04, 0.16, P.iron, 5); }
    // la funda de Discos Fuentes, recostada
    T.box(-0.35, -0.42, 0.24, 0.32, 0.02, 0.32, 0xe8dcb0, 0, [0.4, 0, 0]); T.cyl(-0.35, -0.42, 0.24, 0.1, 0.01, 0x2f5d8a, 9, [pi / 2 + 0.4, 0, 0]);
    T.motion("reel", -0.18, 0.05, 0.4, 0.2);
  }),
  "b05-rizoma-punk": piece("«Entre 1989 y 1991 llegaron a editarse unos doce fanzines al mismo tiempo, escritos a máquina y por eso con la misma letra»; Fértil Miseria sacó el EP Cadenas en 1994.", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.1, 0.08, 0x3a2a22, 0);
    // la máquina de escribir, con su hoja puesta
    T.box(-0.25, 0.1, 0.18, 0.5, 0.4, 0.16, 0x2b302b, 5); T.box(-0.25, -0.02, 0.27, 0.46, 0.18, 0.04, 0x1d201d, 8, [0.3, 0, 0]);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) T.cyl(-0.43 + i * 0.05, -0.05 + j * 0.05, 0.3 + j * 0.02, 0.016, 0.01, P.white, 0);
    T.cyl(-0.25, 0.26, 0.3, 0.05, 0.54, P.ink, 8, [0, pi / 2, 0]); T.box(-0.25, 0.3, 0.46, 0.3, 0.01, 0.3, P.white, 0, [0.15, 0, 0]);
    // los fanzines, en pilas de a doce
    for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) T.box(0.2 + (k % 2) * 0.22, 0.2 - Math.floor(k / 2) * 0.28, 0.1 + j * 0.02, 0.18, 0.24, 0.015, j === 2 ? [0xd94929, P.lime, P.white, P.pink][k] : P.white, 0, [0, 0, k * 0.2]);
    // la cadena, eslabón por eslabón
    for (let k = 0; k < 7; k++) T.cyl(-0.5 + k * 0.1, -0.4, 0.1, 0.05, 0.02, P.steel, 5, [k % 2 ? pi / 2 : 0, 0, 0]);
    T.motion("reel", 0.42, -0.35, 0.3, 0.14);
  }),
  "b05-ultrametal": piece("Masacre «decidió desde el principio que su música hablaría de la muerte»; Reencarnación grabó en 1988 «con guitarra clásica y violín». El ultrametal se oye aquí como un sismógrafo.", (T) => {
    T.box(0, 0, 0.05, 1.3, 1.1, 0.1, 0x2b2530, 8);
    // el sismógrafo: su tambor y su aguja, con la línea que se dispara
    T.box(-0.15, 0.15, 0.2, 0.7, 0.4, 0.18, 0x3a4144, 5);
    T.cyl(-0.15, 0.15, 0.42, 0.14, 0.62, P.white, 0, [0, pi / 2, 0]);
    for (let k = 0; k < 12; k++) T.box(-0.42 + k * 0.05, 0.01, 0.42 + (k % 2 ? 1 : -1) * (0.02 + (k % 5) * 0.022), 0.05, 0.01, 0.012, 0xd94929, 9, [0, (k % 2 ? 1 : -1) * 0.9, 0]);
    T.beam([0.3, 0.15, 0.62], [0.0, 0.03, 0.44], 0.012, P.steel); T.box(0.32, 0.15, 0.42, 0.06, 0.06, 0.42, P.iron, 5);
    // el violín y la guitarra clásica, recostados
    T.box(-0.4, -0.3, 0.12, 0.14, 0.32, 0.05, 0x8a4a2a, 0, [0, 0, 0.4]); T.box(-0.33, -0.12, 0.13, 0.04, 0.22, 0.03, 0x3a2a22, 0, [0, 0, 0.4]);
    T.box(0.3, -0.3, 0.12, 0.24, 0.3, 0.06, 0xc9a46a, 0, [0, 0, -0.3]); T.cyl(0.3, -0.3, 0.16, 0.05, 0.01, P.ink, 8); T.box(0.42, -0.08, 0.13, 0.05, 0.3, 0.04, 0x5a3c28, 0, [0, 0, -0.3]);
    T.motion("reel", -0.15, 0.15, 0.6, 0.16);
  }),
  "framework-b05": piece("«No futuro venía en el título de una película»; como marco, «una consigna que toma la negación del porvenir prometido y la vuelve propia».", (T) => {
    T.box(0, 0, 0.06, 1.25, 1.1, 0.12, 0x4a4352, 16);
    // la calle sin salida, con su barrera a franjas
    T.box(0, -0.15, 0.13, 0.4, 0.8, 0.02, 0x5a5f66, 16);
    for (const s of [-1, 1]) T.box(s * 0.3, 0.25, 0.3, 0.05, 0.05, 0.4, P.iron, 5);
    for (let k = 0; k < 5; k++) T.box(-0.24 + k * 0.12, 0.25, 0.42, 0.12, 0.04, 0.12, k % 2 ? P.white : 0xd94929, 0);
    // el muro detrás, rayado con la consigna
    T.box(0, 0.48, 0.5, 1.15, 0.1, 0.8, 0x8a8a8e, 16);
    for (let k = 0; k < 6; k++) T.box(-0.42 + k * 0.17, 0.42, 0.62 + Math.sin(k * 1.7) * 0.08, 0.14, 0.01, 0.04, [P.pink, P.lime, P.white][k % 3], 9, [0, k * 0.4, 0]);
    T.box(0, 0.42, 0.36, 0.7, 0.01, 0.05, 0xd94929, 9);
    // un brote que pasa por debajo de la barrera
    T.plant(0.08, 0.2, 0.14, 0.2, P.lime);
  }),
};
