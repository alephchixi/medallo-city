/* El glosario, por familias y en el orden en que se lee. Las definiciones viven en la semilla
 * (`src/data/seed/glossary.ts`); aquí están los títulos de las familias y la línea que sale en `man`, en
 * «Explicar» y en el archivo del glosario. Un solo texto para los tres. */
import { SEED_GLOSSARY, type GlossaryEntry } from '../data/seed/glossary';
import { cleanTags } from './public-meta';

export const GLOSSARY_FAMILIES = [
  ['el-aparato', 'El aparato'],
  ['la-placa', 'La computadora: placa, energía y puertas'],
  ['el-tiempo', 'El tiempo: palabras de Git'],
  ['lo-que-se-desajusta', 'Lo que se desajusta'],
  ['quien-entra', 'Quién entra'],
  ['las-capas-del-stack', 'Las capas del Stack'],
  ['palabras-andinas', 'Palabras andinas'],
  ['el-metodo', 'El método'],
  ['las-fuentes', 'Las fuentes'],
  ['el-valle-antiguo', 'El valle antiguo'],
] as const;

/** Las entradas de cada familia, en el orden de la semilla. */
export const glossaryFamilies = GLOSSARY_FAMILIES.map(([key, title]) => ({ key, title, entries: SEED_GLOSSARY.filter((g) => g.family === key) }));

/** Qué es y qué es aquí, seguidos. */
export const glossaryText = (g: GlossaryEntry) => cleanTags([g.technicalOrSituatedMeaning, g.projectUse].filter(Boolean).join(' '));
