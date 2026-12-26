// Reúne lo que acompaña a las piezas y las conexiones: facetas, acontecimientos, pasajes y fichas.
import { SEED_SEMANTICS } from './semantics';
import { SEED_EVENTS } from './events';
import { SEED_EVIDENCE_REVIEWS } from './evidence-reviews';
import { SEED_FICHE_CONFIGS } from './dossiers';
import { SEED_JOURNEYS } from './journeys';
import { SEED_HASHES } from './isc-manifest';
export const SEED_ISC_EXTENSION = {
  schemaVersion: 'isc-domain/v1', seedHashes: SEED_HASHES,
  ...SEED_SEMANTICS, events: SEED_EVENTS, evidenceReviews: SEED_EVIDENCE_REVIEWS,
  ficheConfigs: SEED_FICHE_CONFIGS, journeys: SEED_JOURNEYS
};
