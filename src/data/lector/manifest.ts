import pilot from './piloto.json';
import { versionFolios, versionTargets } from './versiones';
import { readerModel } from '../../domain/reader-model.mjs';

// Estas direcciones conservan la edición histórica. Ninguna concede tiempo o entra en la búsqueda.
export const historical = [
  'ana-data', 'ana-operacion', 'ana-sonico', 'detroit-data', 'detroit-sonico', 'eterna-data', 'eterna-sonico',
  'medallo-city-data', 'medallo-city-sonico', 'medellinnovation-data', 'medellinnovation-sonico',
  'metrallo-data', 'metrallo-operacion', 'metrallo-sonico', 'mierdallo-data', 'mierdallo-sonico', 'villa-data', 'villa-sonico',
];
export const pilotRules = readerModel(pilot).rules;
export const activePilot = pilotRules.fragments.filter(f => !versionTargets[f.target.id]);
export const activeFolios = [...activePilot, ...versionFolios].map(f => f.id);
