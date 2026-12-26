// Atenuación hacia −23 LUFS integrados en los recortes de Reproductor. Conserva los archivos y evita realzar
// picos.
const trimsDb: Record<string, number> = {
  'tacita-de-plata': -4.6,
  'capital-industrial': -4.6,
  'eterna-primavera': -4.9,
  'medellin-de-las-nieves': -5.4,
  debora: -4.7,
  gonzalo: -5.1,
  'maluma-aviso': -4.3,
};

export const playbackTrim: Record<string, number> = Object.fromEntries(
  Object.entries(trimsDb).map(([source, db]) => [source, 10 ** (db / 20)]),
);
