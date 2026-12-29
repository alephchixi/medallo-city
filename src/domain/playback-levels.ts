// Nivelación de sonoridad hacia −16 LUFS integrados. Solo atenúa (<= 0 dB) para conservar los archivos sin
// realzar picos; las señales bajo −16 LUFS quedan en 0 dB (1,0).
export const TARGET_LUFS = -16;

const dbToLinear = (db: number) => Math.min(1, Math.max(0, 10 ** (Math.min(0, db) / 20)));

/** Atenuación (dB <= 0) de la pista principal (archivos de `pistas/`, voces y originales de archive.org). */
export const mainTrimsDb: Record<string, number> = {

  aputeria: -4.4, // −11,6 LUFS → −16,0 LUFS
  'dsum-ciudad-futura': -4.2, // −11,8 LUFS → −16,0 LUFS
  'nanay-hiperb': -4.5, // −11,5 LUFS → −16,0 LUFS
  'nanay-mierdallo': -3.4, // −12,6 LUFS → −16,0 LUFS
  'bala-polvora': 0, // −18,7 LUFS (bajo objetivo: sin atenuación adicional) Originales completos de archive.org
  codigo: 0, // corte −23,0 LUFS (+10,2 dB) → original ~−33,2 LUFS
  'tacita-de-plata': 0, // corte −18,4 LUFS (+13,94 dB) → original ~−32,3 LUFS
  'eterna-primavera': -3.7, // corte −18,1 LUFS (−5,82 dB) → original ~−12,3 LUFS → −16,0 LUFS
  'medellin-de-las-nieves': -9.3, // corte −17,6 LUFS (−10,9 dB) → original ~−6,7 LUFS → −16,0 LUFS
  // Voces locales / archive.org
  debora: 0, // −18,3 LUFS (sin atenuar hacia −23 LUFS)
  'maluma-aviso': 0, // −18,7 LUFS (bajo objetivo: sin atenuación adicional)
};

/** Atenuación (dB <= 0) de los cortes locales de respaldo (`public/experiencia/sonido/` e `intro/`). */
export const cutTrimsDb: Record<string, number> = {
  codigo: 0, // −23,0 LUFS
  'tacita-de-plata': 0, // −18,4 LUFS
  'eterna-primavera': 0, // −18,1 LUFS
  'medellin-de-las-nieves': 0, // −17,6 LUFS
  'maluma-aviso': 0, // −18,7 LUFS
};

export const playbackTrim: Record<string, number> = Object.fromEntries(
  Object.entries(mainTrimsDb).map(([source, db]) => [source, dbToLinear(db)]),
);

export const playbackCutTrim: Record<string, number> = Object.fromEntries(
  Object.entries(cutTrimsDb).map(([source, db]) => [source, dbToLinear(db)]),
);
