// Las piezas de la cubierta de la base. Los tres aros con sus plazas, el taypi y la oída, los glitches, la GPU y
// el Visaje, la fuente y los cinco elementos. Cada juego cabe en su lugar de la placa (navigator-core.mjs):
// ninguno se cruza con el de al lado ni sube hasta las bahías.
import { P, piece } from "./kit.mjs";

const pi = Math.PI, PCB = 0x1e4a38, PCB_DARK = 0x16382b;

export const NUCLEO_1 = {
  // ── el centro ──────────────────────────────────────────────────────────────────────────────────────────────────
  kernel: piece("«El Pachaboard es la placa madre de la ciudad»: tres aros y la RAM en medio, un contacto que «no promete equilibrio».", (T) => {
    T.box(0, 0, 0.06, 2.0, 1.7, 0.12, PCB, 8); T.ring(0, 0, 0.13, 0.95, 0.05, P.gold, 20);
    // la placa en pequeño: tres aros y el centro
    for (let k = 0; k < 3; k++) { const a = pi / 2 + (k * 2 * pi) / 3, x = Math.cos(a) * 0.45, y = Math.sin(a) * 0.45; T.cyl(x, y, 0.17, 0.3, 0.08, PCB_DARK, 8); T.ring(x, y, 0.22, 0.3, 0.03, P.gold, 12); T.beam([0, 0, 0.2], [x * 0.55, y * 0.55, 0.2], 0.05, P.gold); T.chip(x, y, 0.21, 0.22, 0.16, 0.08); }
    T.gem(0, 0, 0.36, 0.26, 0.26, 0.3, 0xd9cfae, 7); T.cyl(0, 0, 0.18, 0.16, 0.06, P.soot, 8);
    // las pistas que salen al canto y los contactos del borde
    for (let k = 0; k < 8; k++) { const a = (k * pi) / 4 + 0.2; T.box(Math.cos(a) * 0.86, Math.sin(a) * 0.74, 0.13, 0.12, 0.06, 0.02, P.gold, 5, [0, 0, a]); }
    // El laminado y sus dedos en el canto delantero dejan visible la placa al elegirla.
    T.rep(1, [0, 0, 0], () => T.box(0, -0.85, 0.055, 1.96, 0.025, 0.032, P.copper, 5), 2);
    T.rep(8, [0.18, 0, 0], () => T.box(-0.63, -0.80, 0.125, 0.085, 0.13, 0.03, P.gold, 5), 2);
    // la placa de fábrica, de pie, hacia afuera
    T.box(0, 0.72, 0.36, 0.9, 0.06, 0.48, P.ink, 8); T.box(0, 0.69, 0.4, 0.7, 0.01, 0.06, P.gold, 9); T.box(0, 0.69, 0.28, 0.5, 0.01, 0.04, 0x7fe9f0, 10);
    T.motion("clock", 0, 0.68, 0.62, 0.18);
  }),
  k06: piece("«La RAM está en el centro del Pachaboard, donde se encuentran los tres aros»: flor y hollín se tocan sin volverse una. «Lo que pasa por el centro se queda rozando».", (T) => {
    T.cyl(0, 0, 0.05, 1.05, 0.1, 0x2b302b, 8);
    // seis módulos de memoria en estrella, claros y oscuros, que no se mezclan
    for (let k = 0; k < 6; k++) { const a = pi / 2 + (k * pi) / 3, x = Math.cos(a) * 0.62, y = Math.sin(a) * 0.62; T.box(x, y, 0.2, 0.7, 0.1, 0.22, k % 2 ? 0xe9e4d6 : 0x1d201d, 8, [0, 0, a]); for (let j = 0; j < 4; j++) T.box(Math.cos(a) * (0.36 + j * 0.15), Math.sin(a) * (0.36 + j * 0.15), 0.2, 0.09, 0.12, 0.1, k % 2 ? 0x1d201d : 0xe9e4d6, 8, [0, 0, a]); }
    // en medio: la mitad flor y la mitad hollín, rozándose
    for (let k = 0; k < 5; k++) { const a = pi / 2 + (k * pi) / 5; T.ball(Math.cos(a) * 0.14, Math.sin(a) * 0.14 * 0.4 + 0.06, 0.26, 0.16, 0.08, 0.1, P.pink, 9, [0, 0, a]); }
    for (let k = 0; k < 4; k++) T.ball(-0.12 + k * 0.08, -0.1 - (k % 2) * 0.05, 0.22, 0.09, 0.09, 0.07, 0x2b302b, 8);
    T.cyl(0, 0, 0.16, 0.2, 0.04, P.gold, 5); T.ring(0, 0, 0.11, 0.34, 0.03, P.gold, 16);
  }),
  "metodo-escucha": piece("«La Oída ch’ixi entra en la ficción sónica local para auscultar lo que contiene, lo que la engendra y lo que distribuye»: flota sobre el taypi para «oír en la contradicción sin buscar síntesis».", (T) => {
    // el pabellón, abierto hacia abajo, hacia el taypi
    for (let k = 0; k < 7; k++) { const z = -0.95 + k * 0.17, r = 0.62 * Math.pow(0.66, k); T.cyl(0, 0, z, r, 0.06, k % 2 ? P.gold : P.copper, 5); }
    for (let k = 0; k < 8; k++) { const a = (k * pi) / 4; T.beam([Math.cos(a) * 0.62, Math.sin(a) * 0.62, -0.95], [Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0.2], 0.03, P.gold); }
    // el tubo que se curva y el oído arriba
    T.beam([0, 0, 0.2], [0, 0.18, 0.45], 0.08, P.copper); T.beam([0, 0.18, 0.45], [0, 0.1, 0.68], 0.08, P.copper);
    T.ball(0, 0.04, 0.74, 0.3, 0.22, 0.24, 0xd9cfae, 7); T.ball(0, 0.0, 0.74, 0.14, 0.12, 0.12, 0x7fe9f0, 10);
    // el halo que la sostiene en el aire, y tres anillos de lo que oye
    T.ring(0, 0, -0.32, 0.78, 0.025, 0x7fe9f0, 18, 10);
    for (let k = 0; k < 3; k++) T.ring(0, 0, -1.02 - k * 0.04, 0.3 + k * 0.2, 0.015, [P.cyan, P.pink, P.lime][k], 14, 10);
    T.motion("speaker", 0, 0, -0.6, 0.35);
  }),

  // ── los tres aros ──────────────────────────────────────────────────────────────────────────────────────────────
  cpu: piece("«La CPU reúne seis operaciones»: «son los verbos con que la ciudad hace lo que su programa manda».", (T) => {
    T.box(0, 0, 0.08, 1.7, 1.7, 0.16, PCB_DARK, 8);
    // el zócalo con sus patas en los cuatro lados
    T.box(0, 0, 0.24, 1.2, 1.2, 0.16, P.vinyl, 8);
    for (let k = 0; k < 6; k++) for (const [sx, sy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) T.box(sx ? sx * 0.66 : -0.45 + k * 0.18, sy ? sy * 0.66 : -0.45 + k * 0.18, 0.18, sx ? 0.14 : 0.06, sy ? 0.14 : 0.06, 0.03, P.gold, 5);
    // el disipador y su ventilador
    T.box(0, 0, 0.36, 1.0, 1.0, 0.08, P.silver, 5);
    for (let k = 0; k < 7; k++) T.box(-0.42 + k * 0.14, 0, 0.5, 0.04, 0.96, 0.22, P.steel, 5);
    T.cyl(0, 0, 0.66, 0.42, 0.08, P.iron, 5); T.cyl(0, 0, 0.72, 0.1, 0.06, P.gold, 5);
    for (let k = 0; k < 6; k++) { const a = (k * pi) / 3; T.box(Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0.72, 0.3, 0.1, 0.02, P.soot, 8, [0.3, 0, a]); }
    T.motion("fan", 0, 0, 0.74, 0.4);
  }),
  "programa-medellin": piece("«El Programa Medellín reúne las seis reglas que la ciudad ejecuta», y «ninguna las corre todas igual».", (T) => {
    T.box(0, 0, 0.06, 1.7, 1.4, 0.12, 0x2a3a34, 8);
    // la lectora de tarjetas: la tolva con seis tarjetas, el tambor y la bandeja de salida
    T.box(-0.35, 0.1, 0.42, 0.62, 0.6, 0.6, P.iron, 5); T.box(-0.35, 0.1, 0.78, 0.68, 0.66, 0.12, P.steel, 5);
    for (let k = 0; k < 6; k++) T.box(-0.35, 0.1, 0.9 + k * 0.05, 0.5, 0.34, 0.02, [0xe8dcb0, 0xd9cfae, 0xf2ede0][k % 3], 0, [0, 0, (k - 2.5) * 0.06]);
    T.cyl(0.2, 0.1, 0.42, 0.22, 0.56, P.copper, 5, [pi / 2, 0, 0]);
    for (let k = 0; k < 8; k++) T.box(0.2, -0.2 + (k % 2) * 0.6, 0.42, 0.04, 0.04, 0.02, P.gold, 5);
    T.box(0.56, 0.1, 0.2, 0.42, 0.46, 0.12, P.steel, 13);
    for (let k = 0; k < 3; k++) T.box(0.56, 0.1, 0.28 + k * 0.03, 0.34, 0.3, 0.02, 0xe8dcb0, 0, [0, 0, k * 0.2]);
    // las perforaciones de la regla que pasa, a la vista
    for (let k = 0; k < 6; k++) T.box(-0.35, -0.21, 0.3 + k * 0.07, 0.4, 0.01, 0.03, k % 2 ? P.gold : 0x7fe9f0, 10);
    T.motion("conveyor", 0.2, 0.1, 0.42, 0.3);
  }),
  "zero-day-bugs": piece("«Los Zero-day bugs son tensiones que corren desde el arranque»: «Lo que el programa no previó sigue ejecutándose a su lado».", (T) => {
    T.box(0, 0, 0.06, 1.7, 1.4, 0.12, 0x2a3a34, 8);
    // el tablero de seis plazas, con una sin interruptor
    T.box(0, 0.2, 0.55, 1.4, 0.24, 0.9, 0x3a4144, 5); T.box(0, 0.07, 0.55, 1.3, 0.02, 0.8, P.ink, 8);
    for (let k = 0; k < 6; k++) { const x = -0.5 + k * 0.2; T.box(x, 0.05, 0.58, 0.14, 0.04, 0.5, k === 4 ? P.ink : 0x1d201d, 8); if (k !== 4) { T.box(x, 0.02, 0.62 + (k % 2) * 0.1, 0.08, 0.04, 0.12, [0xd94929, 0x6dff8a, P.amber, P.pink, 0, P.cyan][k], 10); T.ball(x, 0.03, 0.88, 0.05, 0.05, 0.05, 0x6dff8a, 10); } }
    // los cables que salen por debajo y siguen corriendo
    for (let k = 0; k < 5; k++) T.beam([-0.5 + k * 0.25, 0.1, 0.12], [-0.6 + k * 0.3, -0.5, 0.12], 0.03, [0xd94929, 0x6dff8a, P.amber, P.pink, P.cyan][k], 9);
    T.box(0, -0.52, 0.12, 1.3, 0.1, 0.04, P.copper, 5);
  }),

  // ── la CPU: los verbos ─────────────────────────────────────────────────────────────────────────────────────────
  k05: piece("«Aceleración es subir el ritmo: llegar primero, producir más»; su anclaje es de hierro: «el Ferrocarril de Antioquia se contrató el 14 de febrero de 1874».", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.2, 0.08, PCB_DARK, 8);
    // el volante con sus rayos y la biela
    T.cyl(-0.25, 0.1, 0.5, 0.36, 0.08, P.iron, 5, [pi / 2, 0, 0]); T.ring(-0.25, 0.1, 0.5, 0.36, 0.05, P.gold, 14);
    for (let k = 0; k < 6; k++) { const a = (k * pi) / 3; T.box(-0.25 + Math.cos(a) * 0.17, 0.06, 0.5 + Math.sin(a) * 0.17, 0.3, 0.03, 0.03, P.steel, 5, [0, -a, 0]); }
    T.box(-0.25, 0.1, 0.17, 0.2, 0.14, 0.18, P.iron, 5); T.beam([-0.25, 0.02, 0.62], [0.2, 0.02, 0.3], 0.04, P.steel);
    // el tacómetro, con la aguja casi al final
    T.cyl(0.35, 0.25, 0.42, 0.2, 0.05, P.ink, 8, [pi / 2, 0, 0]); T.cyl(0.35, 0.22, 0.42, 0.17, 0.02, 0xe8dcb0, 0, [pi / 2, 0, 0]);
    T.box(0.42, 0.2, 0.47, 0.16, 0.01, 0.02, 0xd94929, 9, [0, -0.7, 0]); T.box(0.35, 0.25, 0.2, 0.04, 0.04, 0.24, P.iron, 5);
    // el riel y el portal del túnel
    T.rails(-0.6, 0.6, -0.38, 0.08, 0.14);
    T.box(0.48, -0.38, 0.24, 0.12, 0.34, 0.32, 0x8a8a7a, 1); T.box(0.48, -0.38, 0.2, 0.13, 0.18, 0.2, P.ink, 8);
    T.motion("clock", 0.35, 0.22, 0.42, 0.18);
  }),
  "cpu-blanqueamiento": piece("«Blanqueamiento es fabricar una apariencia de pulcritud»: los forasteros comparaban Medellín con «una tacita de plata».", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.2, 0.08, PCB_DARK, 8);
    // un muro de ladrillo que se pinta de blanco por la mitad
    T.box(-0.1, 0.32, 0.4, 1.0, 0.14, 0.72, P.brick, 2); T.box(-0.32, 0.24, 0.4, 0.56, 0.02, 0.74, P.white, 0);
    T.beam([0.0, 0.2, 0.62], [0.12, 0.05, 0.3], 0.03, P.wood, 0); T.box(0.02, 0.22, 0.66, 0.1, 0.05, 0.08, P.white, 0);
    // el balde de cal
    T.cyl(0.36, 0.1, 0.14, 0.13, 0.2, P.steel, 5); T.cyl(0.36, 0.1, 0.25, 0.11, 0.02, P.white, 0);
    // la tacita de plata en su plato
    T.cyl(-0.2, -0.3, 0.1, 0.2, 0.02, P.silver, 5); T.cyl(-0.2, -0.3, 0.18, 0.11, 0.14, P.silver, 5); T.cyl(-0.2, -0.3, 0.25, 0.09, 0.01, 0x7a4a2c, 0);
    T.ring(-0.05, -0.3, 0.18, 0.04, 0.015, P.silver, 8);
    // el disco remozado, más claro que el del lado
    T.disc(0.3, -0.32, 0.1, 0.18, P.white); T.disc(0.28, -0.3, 0.14, 0.15, 0x7a4a2c);
  }),
  "cpu-elevacion": piece("«Elevación es subir: la altura, la imaginación y los cambios de percepción puestos en una sola operación», entre «la montaña, la flor y el volumen bajo».", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.2, 0.08, PCB_DARK, 8);
    // la montaña
    T.gem(-0.25, 0.2, 0.36, 0.7, 0.6, 0.64, 0x59664a, 4); T.gem(-0.25, 0.2, 0.66, 0.22, 0.2, 0.14, P.white, 0);
    // una escalera en espiral que sube hasta la flor
    for (let k = 0; k < 9; k++) { const a = k * 0.75; T.box(0.3 + Math.cos(a) * 0.18, -0.15 + Math.sin(a) * 0.18, 0.1 + k * 0.1, 0.16, 0.07, 0.03, 0xd9cfae, 16, [0, 0, a]); }
    T.cyl(0.3, -0.15, 0.55, 0.03, 1.0, P.gold, 5);
    for (let k = 0; k < 5; k++) { const a = (k * 2 * pi) / 5; T.ball(0.3 + Math.cos(a) * 0.09, -0.15 + Math.sin(a) * 0.09, 1.08, 0.12, 0.06, 0.04, P.violet, 9, [0, 0, a]); }
    T.ball(0.3, -0.15, 1.1, 0.06, 0.06, 0.06, P.amber, 9);
    // tres anillos que suben, cada vez más tenues
    for (let k = 0; k < 3; k++) T.ring(0.3, -0.15, 0.4 + k * 0.25, 0.3 + k * 0.04, 0.012, [P.cyan, P.violet, P.pink][k], 12, 10);
  }),
  k04: piece("«Extracción es convertir algo en recurso»: «quién saca, de dónde, y qué queda en el lugar después de que se lo llevaron».", (T) => {
    // un tajo escalonado en la placa
    for (let k = 0; k < 4; k++) T.box(0, 0, 0.14 - k * 0.03, 1.3 - k * 0.24, 1.2 - k * 0.24, 0.06, [0x8a683a, 0x7a5a32, 0x6b5132, 0x4a3a28][k], 17);
    T.cyl(0, 0, 0.06, 0.18, 0.04, 0x2bd0ca, 18);
    // el castillete con su balde, que sube una pepita
    for (const [x, y] of [[-0.35, -0.3], [0.35, -0.3], [-0.35, 0.3], [0.35, 0.3]]) T.beam([x, y, 0.15], [x * 0.2, y * 0.2, 1.0], 0.04, P.iron);
    T.box(0, 0, 1.02, 0.3, 0.3, 0.06, P.iron, 5); T.cyl(0, 0, 1.1, 0.12, 0.08, P.steel, 5, [pi / 2, 0, 0]);
    T.box(0, 0, 0.72, 0.01, 0.01, 0.6, P.ink, 8); T.cyl(0, 0, 0.38, 0.09, 0.12, P.copper, 5); T.gem(0, 0, 0.48, 0.07, 0.07, 0.06, P.gold, 9);
    // la escombrera de lo que quedó
    T.gem(0.45, 0.38, 0.22, 0.36, 0.3, 0.24, 0x8a8478, 16); T.gem(0.32, 0.46, 0.16, 0.2, 0.18, 0.14, 0x6d6a60, 16);
    T.motion("hoist", 0, 0, 1.1, 0.25);
  }),
  "cpu-destruccion": piece("«Destrucción es tumbar, demoler, interrumpir»; «La violencia no es aquí un reinicio necesario».", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.2, 0.08, PCB_DARK, 8);
    // un muro a medio tumbar, con su escombro
    T.box(0.2, 0.25, 0.35, 0.7, 0.16, 0.62, 0xa8a090, 16);
    for (let k = 0; k < 4; k++) T.box(0.5 - k * 0.04, 0.25, 0.7 + k * 0.03, 0.12, 0.16, 0.1, 0xa8a090, 16, [0, k * 0.3, 0]);
    for (let k = 0; k < 7; k++) T.gem(-0.1 + (k % 4) * 0.18, -0.05 - Math.floor(k / 4) * 0.18, 0.1, 0.16, 0.14, 0.1, [0xa8a090, 0x8a8478, P.brick][k % 3], 16);
    // la grúa con la bola de demolición, quieta
    T.box(-0.45, 0.3, 0.55, 0.08, 0.08, 1.0, 0xf2c14e, 5); T.beam([-0.45, 0.3, 1.04], [0.05, 0.1, 1.12], 0.05, 0xf2c14e);
    T.box(0.05, 0.1, 0.86, 0.01, 0.01, 0.5, P.ink, 8); T.ball(0.05, 0.1, 0.54, 0.2, 0.2, 0.2, P.iron, 5);
    // la pista de cobre cortada: la operación interrumpe también el circuito
    T.box(-0.3, -0.4, 0.09, 0.4, 0.06, 0.02, P.copper, 5); T.box(0.25, -0.4, 0.09, 0.4, 0.06, 0.02, P.copper, 5);
    T.ball(-0.06, -0.4, 0.12, 0.06, 0.06, 0.06, 0xd94929, 10);
  }),

  // ── el Programa Medellín: las reglas ──────────────────────────────────────────────────────────────────────────
  k07: piece("«Patriarcado reparte autoridad y permisos según género, parentesco y posición»; costura, lavado, planchado y venta de agua o leña eran «trabajos remunerados ligados a destrezas domésticas».", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.2, 0.08, 0x2a3a34, 8);
    // la silla de espaldar alto y el tablero de llaves
    T.box(-0.3, 0.25, 0.22, 0.4, 0.4, 0.06, 0x5a3c28, 0); for (const [x, y] of [[-0.47, 0.08], [-0.13, 0.08], [-0.47, 0.42], [-0.13, 0.42]]) T.box(x, y, 0.1, 0.04, 0.04, 0.2, 0x5a3c28, 0);
    T.box(-0.3, 0.43, 0.7, 0.4, 0.05, 0.9, 0x5a3c28, 0); T.gem(-0.3, 0.43, 1.18, 0.18, 0.05, 0.1, P.gold, 9);
    T.box(0.25, 0.48, 0.7, 0.42, 0.04, 0.3, 0x7a4a2c, 0); for (let k = 0; k < 4; k++) { T.box(0.1 + k * 0.1, 0.45, 0.72, 0.02, 0.04, 0.02, P.gold, 5); T.box(0.1 + k * 0.1, 0.45, 0.64, 0.025, 0.01, 0.1, P.gold, 5); }
    // abajo, los oficios pagados: la batea, la plancha, la tinaja y la leña
    T.cyl(0.25, -0.05, 0.1, 0.2, 0.12, P.wood, 0); T.cyl(0.25, -0.05, 0.16, 0.17, 0.02, 0x7fd8e0, 6);
    T.box(-0.25, -0.3, 0.12, 0.16, 0.08, 0.08, P.iron, 5); T.box(-0.25, -0.3, 0.18, 0.06, 0.03, 0.06, P.iron, 5);
    T.cyl(0.0, -0.4, 0.17, 0.08, 0.24, P.brick, 2);
    for (let k = 0; k < 4; k++) T.cyl(0.42, -0.35 + (k % 2) * 0.05, 0.1 + Math.floor(k / 2) * 0.06, 0.025, 0.3, 0x7a5a32, 0, [0, pi / 2, 0.2]);
  }),
  k08: piece("«Comercio pregunta qué circula, quién intercambia y en qué condiciones»; para D’Espagnat la ciudad era «el corazón y el estómago de la región del oro».", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.2, 0.08, 0x2a3a34, 8);
    // la balanza: oro de un lado, un disco del otro
    T.box(0, 0.15, 0.4, 0.05, 0.05, 0.72, P.gold, 5); T.box(0, 0.15, 0.06, 0.3, 0.2, 0.06, P.gold, 5);
    T.box(0, 0.15, 0.76, 0.86, 0.04, 0.04, P.gold, 5, [0, 0.12, 0]);
    for (const [x, z] of [[-0.4, 0.82], [0.4, 0.72]]) { T.beam([x, 0.15, z], [x, 0.15, z - 0.24], 0.01, P.gold); T.cyl(x, 0.15, z - 0.26, 0.15, 0.02, P.gold, 5); }
    for (let k = 0; k < 3; k++) T.gem(-0.42 + k * 0.05, 0.15, 0.6 + (k % 2) * 0.03, 0.06, 0.05, 0.05, 0xf2c14e, 9);
    T.disc(0.4, 0.15, 0.48, 0.12, P.amber);
    // los bultos de la arriería, fiados a la confianza
    for (let k = 0; k < 3; k++) T.box(-0.35 + k * 0.32, -0.35, 0.12 + (k % 2) * 0.04, 0.26, 0.2, 0.18 + (k % 2) * 0.08, [0xc9a46a, 0xb89a55, 0x8a6a45][k], 0);
    for (let k = 0; k < 3; k++) T.box(-0.35 + k * 0.32, -0.35, 0.2 + (k % 2) * 0.08, 0.27, 0.02, 0.02, 0x3a2a22, 0);
  }),
  k01: piece("«Capitalidad pregunta quién se vuelve centro y qué queda alrededor»: «desde 1826 la capital de Antioquia se trasladó a Medellín».", (T) => {
    T.cyl(0, 0, 0.04, 0.65, 0.08, 0x2a3a34, 8);
    // el centro: una columna con su capitel, sobre su plaza
    T.cyl(0, 0, 0.1, 0.2, 0.06, P.stone, 16); T.cyl(0, 0, 0.5, 0.06, 0.8, P.white, 16); T.box(0, 0, 0.94, 0.16, 0.16, 0.06, P.gold, 5);
    // los anillos de distancia, y lo que queda alrededor, cada vez más pequeño
    for (let k = 0; k < 3; k++) T.ring(0, 0, 0.1, 0.28 + k * 0.14, 0.012, P.gold, 16);
    for (let k = 0; k < 6; k++) { const a = (k * pi) / 3 + 0.3, r = 0.55, s = 0.1 + (k % 3) * 0.02; T.house(Math.cos(a) * r, Math.sin(a) * r, s, s, s * 0.8, [P.white, 0xdcc58e, P.brick][k % 3], P.brick, 12, 0.08); }
    // las líneas que miden desde el punto
    for (let k = 0; k < 4; k++) { const a = (k * pi) / 2 + 0.78; T.beam([Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0.11], [Math.cos(a) * 0.6, Math.sin(a) * 0.6, 0.11], 0.015, 0x7fe9f0, 10); }
  }),
  k02: piece("«Limpieza separa lo admisible de lo que se quiere retirar de la imagen de la ciudad»; «El cabildo prohibió los juegos de azar y se siguieron jugando».", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.2, 0.08, 0x2a3a34, 8);
    // el tamiz en su marco: lo que pasa y lo que se queda
    for (const [x, y] of [[-0.42, -0.1], [0.42, -0.1], [-0.42, 0.4], [0.42, 0.4]]) T.box(x, y, 0.36, 0.05, 0.05, 0.64, P.wood, 0);
    T.box(0, 0.15, 0.7, 0.9, 0.56, 0.04, P.wood, 0); T.box(0, 0.15, 0.72, 0.82, 0.48, 0.01, P.silver, 5);
    for (let k = 0; k < 5; k++) T.ball(-0.3 + k * 0.15, 0.15 + (k % 2) * 0.1, 0.78, 0.09, 0.09, 0.07, [0x5a5f66, P.brick, 0x2b302b, P.amber, 0x5a5f66][k], 0);
    // abajo, en la bandeja, solo lo blanco
    T.box(0, 0.15, 0.12, 0.7, 0.42, 0.06, P.white, 0); for (let k = 0; k < 4; k++) T.ball(-0.2 + k * 0.13, 0.15, 0.17, 0.05, 0.05, 0.04, P.white, 0);
    // y los dados que se siguieron jugando, fuera del marco
    for (let k = 0; k < 2; k++) { T.box(-0.3 + k * 0.16, -0.38, 0.13, 0.1, 0.1, 0.1, P.white, 0, [0, 0, k * 0.5]); T.box(-0.3 + k * 0.16, -0.43, 0.13, 0.03, 0.01, 0.03, P.ink, 8, [0, 0, k * 0.5]); }
    T.beam([0.2, -0.45, 0.1], [0.5, -0.2, 0.5], 0.03, P.wood, 0); T.box(0.18, -0.48, 0.1, 0.16, 0.08, 0.1, 0xb89a55, 0, [0, 0, 0.6]);
  }),
  "programa-exito": piece("«Éxito es el mandato de triunfar y de mostrar que se triunfó»; «La regla no iguala las trayectorias».", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.2, 0.08, 0x2a3a34, 8);
    // una escalera que sube a un pedestal iluminado, con su estrella
    for (let k = 0; k < 5; k++) T.box(-0.35 + k * 0.13, 0.1, 0.1 + k * 0.1, 0.14, 0.42, 0.12 + k * 0.2, P.white, 16);
    T.box(0.35, 0.1, 0.62, 0.3, 0.42, 1.1, P.white, 16);
    for (let k = 0; k < 5; k++) { const a = pi / 2 + (k * 2 * pi) / 5; T.box(0.35 + Math.cos(a) * 0.08, 0.1, 1.28 + Math.sin(a) * 0.08, 0.16, 0.04, 0.05, P.gold, 9, [0, -a, 0]); }
    T.box(0.35, -0.12, 1.0, 0.24, 0.01, 0.12, P.gold, 9);
    // la vitrina donde se muestra
    T.box(-0.35, -0.38, 0.22, 0.4, 0.26, 0.34, 0xcfe9ee, 7); T.cyl(-0.35, -0.38, 0.12, 0.06, 0.14, P.gold, 5);
    // y, al pie, un disco caído: la derrota que también se canta
    T.disc(0.3, -0.38, 0.1, 0.14, P.pink);
  }),
  "programa-norte": piece("«Norte es mirar siempre hacia otro y quererlo: parecerse a un afuera, venderle y atraerlo».", (T) => {
    T.cyl(0, 0, 0.04, 0.62, 0.08, 0x2a3a34, 8);
    // la rosa de los vientos, con la aguja hacia afuera
    for (let k = 0; k < 8; k++) { const a = (k * pi) / 4; T.box(Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0.1, k % 2 ? 0.2 : 0.4, 0.04, 0.02, k % 2 ? P.steel : P.gold, 5, [0, 0, a]); }
    T.gem(0, 0.3, 0.14, 0.1, 0.36, 0.05, 0xd94929, 9); T.cyl(0, 0, 0.12, 0.06, 0.04, P.gold, 5);
    // el catalejo en su trípode, mirando hacia afuera y arriba
    for (let k = 0; k < 3; k++) { const a = (k * 2 * pi) / 3 + 0.5; T.beam([-0.3 + Math.cos(a) * 0.16, -0.2 + Math.sin(a) * 0.16, 0.08], [-0.3, -0.2, 0.6], 0.025, P.iron); }
    T.cyl(-0.3, -0.12, 0.72, 0.06, 0.5, P.copper, 5, [-1.0, 0, 0]); T.cyl(-0.3, 0.06, 0.82, 0.08, 0.06, P.gold, 5, [-1.0, 0, 0]);
    // los perfiles lejanos que se quieren: una torre, una fábrica y una palma
    T.box(0.38, 0.4, 0.4, 0.1, 0.1, 0.64, 0x8fa0a6, 14); T.box(0.22, 0.48, 0.2, 0.18, 0.12, 0.24, 0x8a5a40, 2); T.box(0.22, 0.48, 0.42, 0.04, 0.04, 0.2, 0x5a3c28, 2);
    T.box(0.5, 0.15, 0.25, 0.03, 0.03, 0.4, 0x7a5a32, 0); for (let k = 0; k < 4; k++) T.box(0.5 + Math.cos(k * 1.6) * 0.08, 0.15 + Math.sin(k * 1.6) * 0.08, 0.46, 0.16, 0.04, 0.02, P.green, 4, [0.3, 0, k * 1.6]);
  }),

  // ── los Zero-day bugs ──────────────────────────────────────────────────────────────────────────────────────────
  "zd-matrifocalidad": piece("«El padre manda, la cucha gobierna»: mujeres que lavaban ropa por pago «se ayudaban con los encargos cuando una enfermaba».", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.2, 0.08, 0x2a3a34, 8);
    // la casa, abierta por delante, con la mesa larga adentro
    T.box(-0.1, 0.3, 0.3, 0.9, 0.36, 0.5, 0xe8dcb0, 1); T.box(-0.1, 0.32, 0.6, 1.0, 0.5, 0.1, P.brick, 12, [0.15, 0, 0]);
    T.box(-0.1, 0.08, 0.17, 0.6, 0.18, 0.04, 0x7a4a2c, 0); for (const x of [-0.36, 0.16]) T.box(x, 0.08, 0.1, 0.03, 0.12, 0.12, 0x7a4a2c, 0);
    // el charco del lavadero, con sus piedras, y la cuerda de ropa
    T.cyl(0.25, -0.3, 0.06, 0.24, 0.03, 0x7fd8e0, 6); for (let k = 0; k < 4; k++) T.gem(0.1 + k * 0.1, -0.12 - (k % 2) * 0.33, 0.08, 0.1, 0.08, 0.06, 0xa8b0a6, 16);
    for (const x of [-0.5, 0.0]) T.box(x, -0.32, 0.3, 0.025, 0.025, 0.52, P.wood, 0);
    T.box(-0.25, -0.32, 0.54, 0.5, 0.01, 0.01, P.ink, 8);
    for (let k = 0; k < 4; k++) T.box(-0.43 + k * 0.12, -0.32, 0.46, 0.09, 0.01, 0.14, [P.pink, P.white, P.cyan, P.amber][k], 0);
    // la chiva, pequeña, a un lado
    T.box(0.48, 0.15, 0.13, 0.26, 0.18, 0.16, 0xf2c14e, 0); T.box(0.48, 0.15, 0.25, 0.28, 0.2, 0.06, 0xd94929, 0);
  }),
  "zd-convite": piece("«En La Aldea Parte Alta el acueducto se hizo por convites»: «Convite es la economía del don, puesta frente a Comercio».", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.2, 0.08, 0x2a3a34, 8);
    // el canal de guadua que baja hasta el tanque
    for (let k = 0; k < 4; k++) T.cyl(-0.45 + k * 0.24, 0.3 - k * 0.12, 0.5 - k * 0.1, 0.05, 0.28, 0x9dbd37, 4, [0, pi / 2 - 0.35, -0.45]);
    for (let k = 0; k < 4; k++) T.box(-0.45 + k * 0.24, 0.3 - k * 0.12, 0.25 - k * 0.05, 0.03, 0.03, 0.5 - k * 0.1, P.wood, 0);
    T.cyl(0.42, -0.2, 0.25, 0.22, 0.42, 0x8a9096, 16); T.cyl(0.42, -0.2, 0.47, 0.23, 0.03, P.iron, 5); T.cyl(0.42, -0.2, 0.44, 0.19, 0.02, 0x7fd8e0, 6);
    // la pila de guadua cortada y la herramienta del turno
    for (let k = 0; k < 5; k++) T.cyl(-0.3 + (k % 3) * 0.09, -0.35, 0.1 + Math.floor(k / 3) * 0.08, 0.04, 0.5, 0x9dbd37, 4, [0, pi / 2, 0]);
    T.beam([0.0, -0.1, 0.1], [0.15, -0.3, 0.45], 0.02, P.wood, 0); T.box(0.17, -0.32, 0.47, 0.1, 0.02, 0.06, P.steel, 5);
    // la llave de paso del fontanero
    T.cyl(0.15, 0.05, 0.12, 0.04, 0.18, P.steel, 5); T.box(0.15, 0.05, 0.24, 0.14, 0.02, 0.02, 0xd94929, 9);
    T.motion("wheel", 0.42, -0.2, 0.5, 0.2);
  }),
  "zd-pueblo-grande": piece("«Pueblo grande: la capital que nunca deja de ser vereda».", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.2, 0.08, 0x2a3a34, 8);
    // la plaza con su iglesia, como en el pueblo
    T.box(0, 0.25, 0.3, 0.36, 0.3, 0.44, P.white, 1); T.gem(0, 0.25, 0.6, 0.38, 0.32, 0.16, P.brick, 12);
    T.box(0.12, 0.25, 0.62, 0.1, 0.1, 0.52, P.white, 1); T.gem(0.12, 0.25, 0.94, 0.12, 0.12, 0.14, P.brick, 12);
    T.box(0, -0.05, 0.1, 0.5, 0.26, 0.02, 0xa8b0a6, 16); T.plant(-0.15, -0.05, 0.11, 0.22, P.green);
    // alrededor, casas de vereda; y detrás, una torre de la capital
    for (let k = 0; k < 5; k++) T.house(-0.5 + k * 0.25, -0.38, 0.16, 0.16, 0.12, [P.white, 0xdcc58e, 0xe8dcb0][k % 3], P.brick, 12, 0.08);
    T.box(-0.42, 0.35, 0.5, 0.22, 0.22, 0.92, 0x8fa0a6, 14);
    for (let k = 0; k < 3; k++) T.plant(0.42 + (k % 2) * 0.08, 0.1 + k * 0.15, 0.08, 0.16 + k * 0.04, [P.green, P.lime][k % 2]);
  }),
  "zd-picardia": piece("«Picardía es lo maleducado, lo grosero y lo irreverente: la boca sucia frente a la fachada limpia». «Tiene una forma antigua, el rumor».", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.2, 0.08, 0x2a3a34, 8);
    // la fachada limpia, con su marco y sus ventanas
    T.box(-0.1, 0.35, 0.45, 0.9, 0.12, 0.82, P.white, 16); T.box(-0.1, 0.35, 0.88, 0.96, 0.16, 0.06, 0xdcc58e, 1);
    for (let k = 0; k < 3; k++) T.box(-0.4 + k * 0.3, 0.28, 0.6, 0.14, 0.01, 0.2, 0x142e32, 3);
    // y lo que se le escribe encima: trazos de colores
    for (let k = 0; k < 6; k++) T.box(-0.38 + k * 0.12, 0.28, 0.3 + Math.sin(k * 1.7) * 0.06, 0.12, 0.01, 0.03, [P.pink, P.lime, 0xd94929, P.cyan, P.amber, P.violet][k], 10, [0, 0.4 * Math.sin(k * 2.3), 0]);
    // el rumor: conos de papel que van pasando una voz
    for (let k = 0; k < 3; k++) T.gem(-0.35 + k * 0.32, -0.22 - (k % 2) * 0.12, 0.2 + k * 0.05, 0.12, 0.2, 0.1, 0xe8dcb0, 0, [pi / 2, 0, 0.5]);
    for (let k = 0; k < 2; k++) T.beam([-0.35 + k * 0.32, -0.12 - (k % 2) * 0.12, 0.22 + k * 0.05], [-0.03 + k * 0.32, -0.22 - ((k + 1) % 2) * 0.12, 0.22 + k * 0.05], 0.01, P.amber, 10);
    // el manifiesto, enrollado
    T.cyl(0.42, -0.3, 0.1, 0.05, 0.3, 0xf2ede0, 0, [0, pi / 2, 0.4]);
  }),
  "zd-terruno": piece("«Terruño es esa tierrita que se trae y se nombra, puesta frente al deseo de un afuera».", (T) => {
    T.box(0, 0, 0.04, 1.3, 1.2, 0.08, 0x2a3a34, 8);
    // el costal de tierra abierto, con la mata de café
    T.cyl(-0.2, 0.15, 0.22, 0.24, 0.36, 0xc9a46a, 0); T.cyl(-0.2, 0.15, 0.41, 0.22, 0.04, 0x6b5132, 17);
    T.box(-0.2, 0.15, 0.6, 0.04, 0.04, 0.36, 0x2f6a45, 4);
    for (let k = 0; k < 6; k++) T.ball(-0.2 + Math.cos(k) * 0.1, 0.15 + Math.sin(k) * 0.1, 0.55 + (k % 3) * 0.1, 0.16, 0.06, 0.08, 0x2f8a45, 4, [0, 0, k]);
    for (let k = 0; k < 3; k++) T.ball(-0.12 + k * 0.04, 0.12, 0.62 + k * 0.05, 0.04, 0.04, 0.04, 0xb3322a, 9);
    // el baúl del viaje, con su correa
    T.box(0.3, 0.2, 0.18, 0.44, 0.28, 0.28, 0x5a3c28, 0); T.box(0.3, 0.2, 0.33, 0.46, 0.3, 0.03, 0x3a2a22, 0); T.box(0.3, 0.06, 0.2, 0.04, 0.01, 0.3, P.gold, 5);
    // el tramo de carrilera y su bulto
    T.rails(-0.55, 0.55, -0.38, 0.08, 0.14); T.box(0.15, -0.38, 0.16, 0.2, 0.14, 0.12, 0xb89a55, 0);
  }),

  // ── los glitches ───────────────────────────────────────────────────────────────────────────────────────────────
  glitches: piece("«Glitch es lo que falla, se repite, se captura, se interrumpe o se fuga»; «Personas, comunidades y prácticas subalternas no son errores».", (T) => {
    T.box(0, 0, 0.05, 2.0, 1.7, 0.1, 0x1d2420, 8);
    // el monitor con sus barras corridas
    T.box(-0.45, 0.4, 0.5, 0.8, 0.5, 0.7, 0x3a4144, 5); T.box(-0.45, 0.14, 0.52, 0.66, 0.02, 0.54, P.ink, 8);
    for (let k = 0; k < 6; k++) T.box(-0.45 + ((k * 37) % 7 - 3) * 0.04, 0.12, 0.3 + k * 0.08, 0.5 - (k % 3) * 0.1, 0.01, 0.05, [P.pink, 0x6dff8a, P.cyan, 0xd94929][k % 4], 15);
    // lo que se repite: un mismo bloque, corrido tres veces
    for (let k = 0; k < 3; k++) T.box(0.3 + k * 0.12, 0.45 - k * 0.06, 0.2 + k * 0.03, 0.3, 0.3, 0.3, [P.cyan, P.pink, 0x6dff8a][k], k ? 10 : 7);
    // lo que se captura: una jaula a medio abrir
    for (let k = 0; k < 6; k++) { const a = (k * pi) / 3; T.box(0.55 + Math.cos(a) * 0.22, -0.3 + Math.sin(a) * 0.22, 0.3, 0.025, 0.025, 0.5, P.steel, 5); }
    T.cyl(0.55, -0.3, 0.56, 0.24, 0.03, P.steel, 5, [0.5, 0, 0]); T.ball(0.55, -0.3, 0.18, 0.14, 0.14, 0.14, 0x6dff8a, 10);
    // lo que se fuga: un tubo roto que gotea
    T.cyl(-0.5, -0.4, 0.2, 0.06, 0.6, P.copper, 5, [0, pi / 2, 0]); T.cyl(-0.05, -0.38, 0.22, 0.06, 0.24, P.copper, 5, [0, pi / 2, 0.3]);
    for (let k = 0; k < 3; k++) T.ball(-0.18 + k * 0.04, -0.4, 0.14 - k * 0.04, 0.04, 0.04, 0.06, 0x7fe9f0, 10);
  }),
  "glitch-colonialismo-interno": piece("«Colonialismo interno pregunta por las jerarquías que una ciudad reproduce dentro de sí»: «quién nombra y quién es nombradx».", (T) => {
    // las terrazas de la jerarquía, una dentro de otra
    for (let k = 0; k < 4; k++) T.box(0, 0.05, 0.08 + k * 0.16, 1.8 - k * 0.4, 1.5 - k * 0.34, 0.16, [0x6b5132, 0x8a683a, 0xa8a090, P.white][k], [17, 17, 16, 16][k]);
    // arriba, el sello que nombra
    T.cyl(0, 0.05, 0.78, 0.12, 0.14, P.wood, 0); T.box(0, 0.05, 0.69, 0.3, 0.22, 0.05, 0xb3322a, 9); T.ball(0, 0.05, 0.9, 0.12, 0.12, 0.08, P.wood, 0);
    // abajo, la vitrina donde se administra una diferencia, y el mapa con sus alfileres
    T.box(-0.55, -0.55, 0.3, 0.42, 0.24, 0.42, 0xcfe9ee, 7); T.box(-0.55, -0.55, 0.12, 0.44, 0.26, 0.06, P.gold, 5); T.gem(-0.55, -0.55, 0.3, 0.12, 0.12, 0.16, P.pink, 9);
    T.box(0.5, -0.5, 0.18, 0.5, 0.34, 0.04, 0xe8dcb0, 0, [0.2, 0, 0]);
    for (let k = 0; k < 5; k++) { T.box(0.32 + k * 0.09, -0.52 + (k % 2) * 0.1, 0.27, 0.01, 0.01, 0.1, P.steel, 5); T.ball(0.32 + k * 0.09, -0.52 + (k % 2) * 0.1, 0.32, 0.04, 0.04, 0.04, 0xd94929, 9); }
  }),
  "glitch-neoliberalismo": piece("«Neoliberalismo es una fuga: lo que pasa cuando el logro y el intercambio se miden solo por el mercado».", (T) => {
    T.box(0, 0, 0.05, 1.9, 1.5, 0.1, 0x1d2420, 8);
    // el monolito de precio, con su código de barras y su pizarra
    T.box(-0.4, 0.3, 0.7, 0.5, 0.3, 1.3, P.vinyl, 8);
    for (let k = 0; k < 9; k++) T.box(-0.6 + k * 0.05, 0.14, 0.9, 0.012 + (k % 3) * 0.01, 0.01, 0.5, P.white, 0);
    for (let k = 0; k < 4; k++) T.box(-0.4, 0.14, 0.32 + k * 0.08, 0.4, 0.01, 0.05, k % 2 ? 0x6dff8a : 0xd94929, 10);
    // la banda que se lleva prácticas y las vuelve etiqueta
    T.box(0.35, -0.1, 0.25, 1.0, 0.3, 0.06, 0x3a4144, 5, [0, 0, -0.5]);
    for (let k = 0; k < 4; k++) T.box(0.0 + k * 0.22, 0.08 - k * 0.12, 0.34, 0.12, 0.12, 0.12, [P.pink, P.lime, P.cyan, P.white][k], 0, [0, 0, -0.5]);
    T.box(0.75, -0.45, 0.4, 0.2, 0.02, 0.12, P.white, 0, [0, 0.3, -0.5]);
    // la pila de monedas
    for (let k = 0; k < 6; k++) T.cyl(-0.55, -0.45, 0.12 + k * 0.035, 0.12, 0.03, P.gold, 5);
    T.motion("conveyor", 0.35, -0.1, 0.3, 0.3);
  }),
  "glitch-crisis-climatica": piece("«El SIATA la mira con sensores meteorológicos e hidrológicos»; la pieza separa «observar, atribuir una causa y decidir».", (T) => {
    T.box(0, 0, 0.05, 1.9, 1.6, 0.1, 0x1d2420, 8);
    // la estación: el mástil, el anemómetro y el radar
    T.box(-0.5, 0.35, 0.7, 0.05, 0.05, 1.3, P.steel, 5);
    for (let k = 0; k < 3; k++) { const a = (k * 2 * pi) / 3; T.box(-0.5 + Math.cos(a) * 0.1, 0.35 + Math.sin(a) * 0.1, 1.38, 0.18, 0.02, 0.02, P.steel, 5, [0, 0, a]); T.ball(-0.5 + Math.cos(a) * 0.19, 0.35 + Math.sin(a) * 0.19, 1.38, 0.07, 0.07, 0.05, P.white, 0); }
    T.ball(0.2, 0.45, 0.45, 0.44, 0.44, 0.4, P.white, 0); T.cyl(0.2, 0.45, 0.2, 0.18, 0.3, 0xa8b0a6, 16);
    // el pluviómetro y la mira en la quebrada, con sus marcas
    T.cyl(-0.15, -0.05, 0.25, 0.07, 0.4, P.silver, 5);
    T.box(0.15, -0.45, 0.06, 1.2, 0.36, 0.04, 0x2bd0ca, 18); T.box(0.5, -0.36, 0.42, 0.06, 0.04, 0.74, P.white, 0);
    for (let k = 0; k < 5; k++) T.box(0.5, -0.38, 0.18 + k * 0.14, 0.12, 0.02, 0.02, k > 2 ? 0xd94929 : P.ink, 9);
    // tres postes aparte: observar, atribuir y decidir
    for (let k = 0; k < 3; k++) { T.box(-0.6 + k * 0.22, -0.55, 0.22, 0.04, 0.04, 0.34, P.iron, 5); T.box(-0.6 + k * 0.22, -0.56, 0.4, 0.16, 0.02, 0.08, [P.cyan, P.amber, P.lime][k], 9); }
    T.motion("wind", -0.5, 0.35, 1.38, 0.2);
  }),
  "glitch-conflicto-armado": piece("«Desde julio de 2024, de lunes a viernes, las familias buscadoras se turnan para observar la excavación de La Escombrera»; «no vuelve la violencia un error sin responsables».", (T) => {
    T.box(0, 0, 0.05, 1.9, 1.6, 0.1, 0x3a3630, 16);
    // la excavación en terrazas, cercada
    for (let k = 0; k < 3; k++) T.box(0.15, 0.15, 0.12 + k * 0.04, 1.1 - k * 0.28, 0.9 - k * 0.24, 0.04, [0x8a683a, 0x7a5a32, 0x6b5132][k], 17);
    for (let k = 0; k < 10; k++) { const t = k / 10, x = 0.15 + (t < 0.5 ? -0.62 + t * 2.48 : 0.62 - (t - 0.5) * 2.48), y = 0.15 + (t < 0.5 ? -0.52 : 0.52); T.box(x, y, 0.22, 0.03, 0.03, 0.34, 0xe8dcb0, 0); }
    for (const y of [-0.37, 0.67]) T.box(0.15, y, 0.32, 1.24, 0.01, 0.02, 0xf2c14e, 9);
    // el toldo desde donde se observa, con su banca
    for (const [x, y] of [[-0.75, -0.2], [-0.35, -0.2], [-0.75, -0.62], [-0.35, -0.62]]) T.box(x, y, 0.38, 0.03, 0.03, 0.66, P.steel, 5);
    T.box(-0.55, -0.41, 0.73, 0.5, 0.5, 0.03, P.white, 0); T.box(-0.55, -0.41, 0.2, 0.36, 0.1, 0.04, P.wood, 0);
    // al borde, velas y flores, y una placa
    for (let k = 0; k < 5; k++) { T.cyl(0.95 - k * 0.0, -0.5 + k * 0.2, 0.12, 0.025, 0.1, P.white, 0); T.ball(0.95, -0.5 + k * 0.2, 0.2, 0.025, 0.025, 0.04, 0xffe7a3, 10); }
    for (let k = 0; k < 4; k++) T.ball(0.8, -0.45 + k * 0.25, 0.14, 0.1, 0.1, 0.06, [P.white, P.amber, P.pink, P.white][k], 9);
    T.box(-0.55, 0.55, 0.2, 0.4, 0.04, 0.24, 0x5a5f66, 16, [0.3, 0, 0]);
  }),

  // ── la GPU, el Visaje y la fuente ─────────────────────────────────────────────────────────────────────────────
  "runtime-meridiano": piece("«El Meridiano psicotrópico es la GPU: procesa visiones», y lo que procesa «se muestra en el Visaje».", (T) => {
    // la tarjeta con sus dos ventiladores y su disipador
    T.box(0, 0.1, 0.12, 1.8, 0.7, 0.08, PCB, 8); for (let k = 0; k < 12; k++) T.box(-0.8 + k * 0.145, -0.27, 0.1, 0.08, 0.06, 0.04, P.gold, 5);
    T.box(0, 0.12, 0.3, 1.6, 0.6, 0.26, 0x2a2a30, 8);
    for (let k = 0; k < 10; k++) T.box(-0.72 + k * 0.16, 0.12, 0.46, 0.05, 0.56, 0.06, P.steel, 5);
    for (const x of [-0.42, 0.42]) { T.cyl(x, 0.12, 0.52, 0.26, 0.04, P.iron, 5); for (let k = 0; k < 7; k++) { const a = (k * 2 * pi) / 7; T.box(x + Math.cos(a) * 0.13, 0.12 + Math.sin(a) * 0.13, 0.55, 0.18, 0.06, 0.01, 0x7a5a9a, 10, [0.3, 0, a]); } }
    // el prisma que abre las visiones en colores
    T.gem(0, -0.35, 0.55, 0.24, 0.2, 0.36, 0xcfe9ee, 7);
    for (let k = 0; k < 4; k++) T.beam([0.06, -0.35, 0.58], [0.5 + k * 0.08, -0.45 + k * 0.05, 0.8 + k * 0.1], 0.02, [P.pink, P.amber, P.lime, P.violet][k], 10);
    // y una flor pequeña, al pie
    for (let k = 0; k < 5; k++) { const a = (k * 2 * pi) / 5; T.ball(-0.6 + Math.cos(a) * 0.06, -0.4 + Math.sin(a) * 0.06, 0.22, 0.08, 0.04, 0.03, P.violet, 9, [0, 0, a]); }
    T.box(-0.6, -0.4, 0.14, 0.02, 0.02, 0.1, 0x2f6a45, 4);
    T.motion("fan", -0.42, 0.12, 0.56, 0.25); T.motion("fan", 0.42, 0.12, 0.56, 0.25);
  }),
  k03: piece("«Visaje es la interfaz: lo que se muestra y cómo se hace ver»: en el parlache, «la mirada escrutadora que mide el ambiente de un lugar antes de actuar».", (T) => {
    T.box(0, 0, 0.05, 1.8, 1.3, 0.1, 0x1d2420, 8);
    // tres pantallas en arco, hacia adentro
    for (let k = 0; k < 3; k++) { const a = (k - 1) * 0.55, x = Math.sin(a) * 0.65, y = 0.35 - Math.cos(a) * 0.12; T.screen(x, y, 0.62, 0.56, 0.6, [P.pink, 0xf2c14e, P.cyan][k], -a); T.box(x, y + 0.04, 0.2, 0.06, 0.06, 0.24, P.iron, 5, [0, 0, -a]); }
    // la flor de la marca en la pantalla del medio
    for (let k = 0; k < 6; k++) { const a = (k * pi) / 3; T.ball(Math.cos(a) * 0.1, 0.18, 0.66 + Math.sin(a) * 0.1, 0.1, 0.02, 0.06, P.white, 9, [0, -a, 0]); }
    // el ojo de cámara que mide el lugar, en su mástil giratorio
    T.box(0.55, -0.35, 0.45, 0.04, 0.04, 0.8, P.steel, 5); T.box(0.48, -0.35, 0.86, 0.24, 0.14, 0.12, P.vinyl, 8);
    T.cyl(0.37, -0.35, 0.86, 0.05, 0.04, 0x7fe9f0, 10, [0, pi / 2, 0]);
    T.motion("fan", 0.55, -0.35, 0.94, 0.1);
  }),
  psu: piece("«La PSU es la fuente de poder»: «Guadalupe I empezó a generar el 12 de octubre de 1932 con dos unidades de 5 MW».", (T) => {
    // la caja con su rejilla y su ventilador
    T.box(0, 0, 0.32, 1.0, 0.8, 0.6, 0x3a4144, 5); T.box(0, 0, 0.64, 1.04, 0.84, 0.04, P.steel, 5);
    T.cyl(0, 0, 0.67, 0.3, 0.03, P.iron, 5); for (let k = 0; k < 5; k++) T.box(0, 0, 0.69, 0.56 - Math.abs(k - 2) * 0.14, 0.02, 0.01, P.silver, 5, [0, 0, (k - 2) * 0.12 + pi / 2]);
    // las dos unidades, como dos turbinas en su caracol
    for (const x of [-0.27, 0.27]) { T.cyl(x, -0.42, 0.22, 0.17, 0.12, P.copper, 5, [pi / 2, 0, 0]); T.cyl(x, -0.46, 0.22, 0.06, 0.08, P.gold, 5, [pi / 2, 0, 0]); }
    // los cinco cables de colores hacia los elementos
    for (let k = 0; k < 5; k++) { const a = (k * 2 * pi) / 5 + 0.3; T.beam([Math.cos(a) * 0.3, Math.sin(a) * 0.25, 0.1], [Math.cos(a) * 0.56, Math.sin(a) * 0.5, 0.05], 0.04, [0x2bd0ca, 0xff6a2a, 0x8a683a, 0xcfe9ee, P.violet][k], 9); }
    T.box(0.38, 0.3, 0.5, 0.12, 0.02, 0.06, 0xd94929, 10);
    T.motion("fan", 0, 0, 0.7, 0.3); T.motion("wheel", 0.27, -0.44, 0.22, 0.15);
  }),

  // ── los cinco elementos, alrededor de la fuente ────────────────────────────────────────────────────────────────
  elementos: piece("«Agua, Fuego, Tierra, Aire y Éter son los cinco elementos: una matriz de afinidades».", (T) => {
    T.cyl(0, 0, 0.05, 0.42, 0.1, 0x2a2a30, 8);
    // un pentágono de cinco fichas, unidas por sus afinidades
    const pts = [0, 1, 2, 3, 4].map((k) => [Math.cos(pi / 2 + (k * 2 * pi) / 5) * 0.3, Math.sin(pi / 2 + (k * 2 * pi) / 5) * 0.3]);
    pts.forEach(([x, y], k) => { T.cyl(x, y, 0.16, 0.07, 0.12, [0x2bd0ca, 0xff6a2a, 0x8a683a, 0xcfe9ee, P.violet][k], 9); T.box(x, y, 0.08, 0.12, 0.12, 0.04, P.gold, 5); });
    pts.forEach(([x, y], k) => { for (const j of [1, 2]) { const [u, v] = pts[(k + j) % 5]; T.beam([x, y, 0.13], [u, v, 0.13], 0.012, P.gold); } });
    T.gem(0, 0, 0.3, 0.1, 0.1, 0.16, P.white, 7);
  }),
  "elemento-agua": piece("«Agua es el elemento de los cauces y de lo que une adentro con afuera».", (T) => {
    // una pila que rebosa en tres cauces
    T.cyl(0, 0, 0.18, 0.28, 0.36, 0x8a9096, 16); T.cyl(0, 0, 0.37, 0.25, 0.03, 0x2bd0ca, 6);
    for (let k = 0; k < 3; k++) { const a = (k * 2 * pi) / 3 + pi / 2; T.box(Math.cos(a) * 0.32, Math.sin(a) * 0.32, 0.05, 0.22, 0.08, 0.04, 0x2bd0ca, 18, [0, 0, a]); }
    // la nube que llueve dos veces al año
    T.ball(0.05, 0.05, 0.82, 0.36, 0.26, 0.16, P.white, 0); T.ball(-0.1, 0.05, 0.86, 0.2, 0.18, 0.14, P.white, 0);
    for (let k = 0; k < 4; k++) T.box(-0.08 + k * 0.06, 0.05, 0.6 - (k % 2) * 0.06, 0.012, 0.012, 0.12, 0x7fe9f0, 10);
  }),
  "elemento-fuego": piece("«Fuego es transformación, intensidad y resto»: caldera, daño y ceniza son «tres imágenes distintas de un mismo elemento».", (T) => {
    // el brasero de hierro con sus llamas
    T.cyl(0, 0.05, 0.12, 0.26, 0.2, P.iron, 5); T.cyl(0, 0.05, 0.24, 0.3, 0.04, 0x2b302b, 5);
    for (let k = 0; k < 5; k++) { const a = (k * 2 * pi) / 5; T.gem(Math.cos(a) * 0.1, 0.05 + Math.sin(a) * 0.1, 0.42, 0.12, 0.1, 0.32, [0xff6a2a, 0xffb347, 0xd94929][k % 3], 10); }
    T.gem(0, 0.05, 0.56, 0.1, 0.1, 0.4, 0xffe08b, 10);
    // y el resto: un montón de ceniza
    T.gem(0.2, -0.28, 0.06, 0.26, 0.18, 0.1, 0x8a8478, 16); T.gem(0.05, -0.32, 0.04, 0.14, 0.12, 0.06, 0x5a5f66, 16);
  }),
  "elemento-tierra": piece("«Tierra es asentamiento, soporte, pendiente y pertenencia»; en Tres Puertas está «la divisoria entre las aguas».", (T) => {
    // un lomo de tierra con su divisoria
    T.gem(0, 0, 0.22, 0.8, 0.56, 0.44, 0x8a683a, 17); T.box(0, 0, 0.42, 0.04, 0.5, 0.04, 0x5a3c28, 17);
    // el agua que baja a cada lado
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) T.box(s * (0.12 + k * 0.1), 0.0, 0.34 - k * 0.1, 0.1, 0.05, 0.03, 0x2bd0ca, 18, [0, s * 0.7, 0]);
    // las piedras y la mata del alto
    for (let k = 0; k < 3; k++) T.gem(-0.25 + k * 0.25, -0.3, 0.05, 0.1, 0.08, 0.08, 0xa8b0a6, 16);
    T.plant(0.05, 0.12, 0.4, 0.14, P.green);
  }),
  "elemento-aire": piece("«Aire es atmósfera, propagación y altura»; su lado material lo mide el SIATA.", (T) => {
    // la manga de viento en su mástil
    T.box(-0.15, 0, 0.45, 0.03, 0.03, 0.9, P.steel, 5);
    for (let k = 0; k < 4; k++) T.cyl(-0.05 + k * 0.08, 0, 0.84, 0.07 - k * 0.01, 0.08, k % 2 ? P.white : 0xff6a2a, 0, [0, pi / 2 - 0.15, 0]);
    // los anillos que se propagan, cada vez más altos
    for (let k = 0; k < 3; k++) T.ring(0.12, 0, 0.15 + k * 0.18, 0.12 + k * 0.08, 0.012, 0xcfe9ee, 12, 10);
    // una nube suelta
    T.ball(0.2, 0.1, 0.78, 0.26, 0.2, 0.12, P.white, 0);
    T.motion("wind", -0.05, 0, 0.84, 0.15);
  }),
  "elemento-eter": piece("«Por el éter pasa lo que mueve sin pesar: una imagen, una expectativa, una fe»; «Debajo de cada imagen sigue habiendo un soporte».", (T) => {
    // abajo, la infraestructura: un cable y su caja
    T.box(0, 0, 0.06, 0.6, 0.3, 0.12, 0x3a4144, 5); T.cyl(0, 0, 0.14, 0.04, 0.7, P.violet, 9, [0, pi / 2, 0.4]);
    // arriba, lo que circula: cristales que flotan dentro de sus aros
    T.gem(0, 0, 0.62, 0.22, 0.22, 0.34, 0xe0c8ff, 7); T.gem(0.2, 0.1, 0.48, 0.1, 0.1, 0.16, 0xcfe9ee, 7); T.gem(-0.18, -0.08, 0.52, 0.08, 0.08, 0.12, P.violet, 10);
    for (let k = 0; k < 2; k++) T.ring(0, 0, 0.5 + k * 0.24, 0.28 - k * 0.06, 0.012, k ? P.violet : 0x7fe9f0, 14, 10);
    T.box(0, 0, 0.3, 0.012, 0.012, 0.3, P.violet, 10);
  }),
};
