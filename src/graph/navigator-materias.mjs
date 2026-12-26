// Muestras en el marco del cauce: desplazamiento lateral, altura y avance, tres diámetros,
// color, material, malla y gesto. El build las hornea, la consola sólo las instancia por ruta.
const grain = (i, salt) => {
  const wave = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return wave - Math.floor(wave);
};
const sample = (speed, spacing, limit, draw) => ({
  speed, spacing, limit,
  beds: Array.from({ length: 13 }, (_, i) => draw(i, k => grain(i, k))
    .map(part => part.map(value => Math.round(value * 1000) / 1000))),
});

export const MATTER = {
  water: sample(5.4, 1.05, 95, (_, v) => {
    const x = (v(1) - .5) * .16;
    const sheet = [x, .18, 0, .24 + .14 * v(2), .035, .85 + .56 * v(3), 0x48bdc9, 6, 3, 0];
    const crest = [-x, .203, .12, .045 + .06 * v(4), .024, .42 + .35 * v(5), 0xb0ebeb, 6, 3, 0];
    return [sheet, crest];
  }),
  blood: sample(.83, .57, 200, (i, v) => [
    [(v(1) - .5) * .07, .17, 0, .31 + .09 * v(2), .17 + .08 * v(3), .87 + .25 * v(4),
      [0x700e22, 0x98192b, 0x570f21][i % 3], 21, 3, 4],
  ]),
  oil: sample(.36, .43, 120, (i, v) => [
    [0, .18, 0, .46 + .09 * v(1), .16, 1.17 + .24 * v(2), 0x191720, 22, 3, 0],
    [(v(3) - .5) * .28, .247, .08, .11 + .07 * v(4), .041, .75 + .31 * v(5),
      [0x484458, 0x3e565c, 0x37363e][i % 3], 22, 3, 0],
  ]),
  snow: sample(1.35, .43, 94, (_, v) => {
    // Una acumulación pegada al canal, con seis motas de polvo a distintas alturas.
    const bed = [(v(1) - .5) * .14, .13, 0, .28 + .13 * v(2), .052, .51 + .22 * v(3), 0xdadbe0, 4, 3, 0];
    return [bed, ...Array.from({ length: 6 }, (_, j) => {
      const size = .026 + .047 * v(4 + j);
      return [(v(14 + j) - .5) * .39, .16 + .15 * v(24 + j), (v(34 + j) - .5) * .43,
        size, size * .73, size * 1.12, j % 3 ? 0xf8f5ee : 0xbfc7d0, 4, 2, 3];
    })];
  }),
  // Los datos viajan en grupos cortos separados por silencio; una brasa deja una chispa.
  signal: sample(4.4, 1.65, 70, (_, v) => [
    [0, .19, 0, .085, .085, .33 + .15*v(1), 0x939df3, 9, 0, 0],
    [0, .19, -.38, .065, .065, .1, 0xddc6ff, 9, 0, 0],
  ]),
  money: sample(2.8, 1.35, 84, (_, v) => [
    [0, .21, 0, .22, .22, .035, 0xcfd6d8, 5, 1, 0],
    [.035, .22, -.08 - .14*v(1), .18, .18, .028, 0xcfd6d8, 5, 1, 0],
  ]),
  fire: sample(3.25, 1.42, 75, (i, v) => [
    [0, .21, 0, .18, .23, .25 + .13*v(1), [0xffbc57, 0xf58735, 0xd94929][i%3], 10, 2, 2],
    [v(2)*.14-.07, .35, -.19, .06, .08, .14, 0xffe08b, 10, 2, 2],
  ]),
  gold: sample(2.05, .78, 125, (i, v) => Array.from({ length: 3 }, (_, j) => {
    const size = j ? .085 + .11 * v(j) : .2 + .21 * v(3);
    return [(v(4 + j) - .5) * .31, .2, (v(7 + j) - .5) * .48, size * (.69 + v(10 + j)),
      size * (.51 + .48 * v(13 + j)), size * (.87 + .62 * v(16 + j)),
      [0xedbc59, 0xa46824, 0xd09937, 0xf6cf7a][(i + j) % 4], 5, 2, 1];
  })),
};
