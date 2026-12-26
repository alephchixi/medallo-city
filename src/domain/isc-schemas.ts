/* Generado por preparar_dominio.py. Los refinamientos de calendario/identidad amplían su control estructural. No
 * afirma suficiencia semántica ni lectura de fuentes. */
import { z } from 'zod';
import { validBound, boundRange, BOUND_VALUE } from './time-bounds';
// Los límites admiten años antes de la era común, década y siglo; la validación vive en time-bounds.ts y conserva
// la de año, mes y día.
function validDateBound(bound: {value: string; precision: string}): boolean {
  return validBound(bound);
}

// Contrato SHA-256: 4392839c0a5e1d88dd4c4c2d2e071497e823c0e636975e87d04499c9c653c955

export const ProvenanceSchema = z.object({
  "kind": z.enum(["decision", "source", "inherited", "fixture"]),
  "ref": z.string(),
  "recordedAt": z.iso.datetime({ offset: true })
}).strict();
export type Provenance = z.infer<typeof ProvenanceSchema>;

export const FacetSchema = z.union([z.object({
  "dimension": z.literal("classification"),
  "value": z.enum(["git", "algorithm", "infrastructure", "cultural", "method"]),
  "rationale": z.string(),
  "status": z.enum(["project-decision", "interpretation", "pending-verification", "documented", "disputed"]),
  "claimIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados"),
  "provenance": ProvenanceSchema
}).strict(), z.object({
  "dimension": z.literal("computationalRole"),
  "value": z.enum(["hardware", "software", "firmware", "interface", "input-output", "gateway", "runtime", "configuration", "operation", "fault", "user-position"]),
  "rationale": z.string(),
  "status": z.enum(["project-decision", "interpretation", "pending-verification", "documented", "disputed"]),
  "claimIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados"),
  "provenance": ProvenanceSchema
}).strict(), z.object({
  "dimension": z.literal("stackLayer"),
  "value": z.enum(["earth", "cloud", "city", "address", "interface", "user"]),
  "rationale": z.string(),
  "status": z.enum(["project-decision", "interpretation", "pending-verification", "documented", "disputed"]),
  "claimIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados"),
  "provenance": ProvenanceSchema
}).strict(), z.object({
  "dimension": z.literal("scale"),
  "value": z.enum(["body", "street", "neighborhood", "commune", "city", "valley", "regional", "planetary"]),
  "rationale": z.string(),
  "status": z.enum(["project-decision", "interpretation", "pending-verification", "documented", "disputed"]),
  "claimIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados"),
  "provenance": ProvenanceSchema
}).strict(), z.object({
  "dimension": z.literal("gitRole"),
  "value": z.enum(["origin", "version", "commit", "branch", "fork", "crash", "reboot", "distribution"]),
  "rationale": z.string(),
  "status": z.enum(["project-decision", "interpretation", "pending-verification", "documented", "disputed"]),
  "claimIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados"),
  "provenance": ProvenanceSchema
}).strict(), z.object({
  // Procedencia del código.
  "dimension": z.literal("codeProvenance"),
  "value": z.enum(["indigenous", "colonial", "enslaved", "republican", "industrial", "narco", "global"]),
  "rationale": z.string(),
  "status": z.enum(["project-decision", "interpretation", "pending-verification", "documented", "disputed"]),
  "claimIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados"),
  "provenance": ProvenanceSchema
}).strict()]);

export const NodeExtensionSchema = z.object({
  "nodeId": z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$")),
  "facets": z.array(FacetSchema),
  "eventIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados"),
  "ficheId": z.union([z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$")), z.null()]),
  "glossaryIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados"),
  "evidenceReviewIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados"),
  "provenance": ProvenanceSchema
}).strict();

export const SelectorSchema = z.object({
  "nodeIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados"),
  "relationIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados"),
  "facets": z.object({
  "classification": z.array(z.enum(["git", "algorithm", "infrastructure", "cultural", "method", "unclassified"])).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados"),
  "computationalRole": z.array(z.enum(["hardware", "software", "firmware", "interface", "input-output", "gateway", "runtime", "configuration", "operation", "fault", "user-position", "unclassified"])).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados"),
  "stackLayer": z.array(z.enum(["earth", "cloud", "city", "address", "interface", "user", "unclassified"])).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados"),
  "scale": z.array(z.enum(["body", "street", "neighborhood", "commune", "city", "valley", "regional", "planetary", "unclassified"])).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados"),
  "gitRole": z.array(z.enum(["origin", "version", "commit", "branch", "fork", "crash", "reboot", "distribution", "unclassified"])).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados")
}).strict(),
  "match": z.literal("or-within-and-between")
}).strict();

export const ConditionSchema = z.union([z.object({
  "kind": z.literal("historical"),
  "note": z.string(),
  "eventIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados"),
  "claimIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados"),
  "applicability": z.enum(["applies", "does-not-apply", "unknown"])
}).strict(), z.object({
  "kind": z.literal("view"),
  "selector": SelectorSchema
}).strict()]);

export const AsymmetrySchema = z.object({
  "nodeIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados"),
  "attribution": z.string().min(1),
  "effects": z.string(),
  "response": z.union([z.string(), z.null()]),
  "claimIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados")
}).strict();

export const CriterionSchema = z.object({
  "criterion": z.enum(["persistent-difference", "transformation-without-forced-synthesis", "asymmetry", "temporality", "situated-enunciation-listening", "opacity"]),
  "state": z.enum(["described", "unknown", "not-applicable"]),
  "note": z.string(),
  "claimIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados")
}).strict();

export const GitOperationSchema = z.enum(["commit", "import", "branch", "mod", "merge", "patch", "refactor", "crash", "reboot"]);

export const RelationExtensionSchema = z.object({
  "relationId": z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$")),
  "scopeNote": z.string(),
  "supportMode": z.enum(["material", "symbolic", "institutional", "interpretive", "unknown"]),
  "mechanism": z.union([z.string(), z.null()]),
  "eventIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados"),
  "conditions": z.array(ConditionSchema),
  "asymmetries": z.array(AsymmetrySchema),
  "chixi": z.array(CriterionSchema).max(6),
  "glitchModes": z.array(z.enum(["failure", "structural-reproduction", "capture", "interruption", "escape"])).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados"),
  "evidenceReviewIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados"),
  "provenance": ProvenanceSchema,
  // Operación del Git urbano que la relación lee; no cambia su tipo.
  "gitOperation": GitOperationSchema.optional()
}).strict();
export type RelationExtension = z.infer<typeof RelationExtensionSchema>;

// C., década y siglo).
export const DateBoundSchema = z.object({
  "value": z.string().regex(BOUND_VALUE),
  "precision": z.enum(["year", "month", "day", "decade", "century"]),
  "qualifier": z.enum(["exact", "approximate", "not-before", "not-after"])
}).strict().refine(validDateBound, "Fecha o precisión inválida");

export const CalendarAlternativeSchema = z.object({
  "from": z.union([DateBoundSchema, z.null()]),
  "to": z.union([DateBoundSchema, z.null()]),
  "note": z.string(),
  "claimIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados")
}).strict();

// Fecha de radiocarbono tal como la publica la fuente. AP = antes del presente (1950), edad convencional.
// `calibration` declara si la fuente calibra o convierte la edad a años de calendario; sin ella, el
// acontecimiento no se sitúa en el calendario.
export const RadiocarbonSchema = z.object({
  "age": z.number().int().positive(),
  "error": z.number().int().positive(),
  "lab": z.union([z.string(), z.null()]),
  "calibration": z.union([z.object({
    "kind": z.enum(["calibrated", "converted"]),
    "note": z.string()
  }).strict(), z.null()]),
  "claimIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).min(1).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados")
}).strict();
export type Radiocarbon = z.infer<typeof RadiocarbonSchema>;

export const TimeSchema = z.union([z.object({
  "kind": z.literal("unknown"),
  "reason": z.string().min(1)
}).strict(), z.object({
  "kind": z.literal("relative"),
  "eventId": z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$")),
  "relation": z.enum(["before", "after", "overlaps", "same-context"]),
  "note": z.string()
}).strict(), z.object({
  "kind": z.literal("calendar"),
  "from": z.union([DateBoundSchema, z.null()]),
  "to": z.union([DateBoundSchema, z.null()]),
  "endState": z.enum(["bounded", "open", "unknown"]),
  "certainty": z.enum(["documented", "approximate", "disputed", "unknown"]),
  "alternatives": z.array(CalendarAlternativeSchema),
  // Opcional; ausente en los acontecimientos anteriores.
  "radiocarbon": z.array(RadiocarbonSchema).min(1).optional()
}).strict()]).superRefine((time, ctx) => {
  if (time.kind !== "calendar") return;
  if ((time.endState === "bounded") !== (time.to !== null)) ctx.addIssue({code: "custom", message: "Fin y endState incompatibles"});
  if (time.certainty === "disputed" && time.alternatives.length < 2) ctx.addIssue({code: "custom", message: "Fecha disputada sin alternativas"});
  const valid = (b: {value: string; precision: string} | null) => !!b && validBound(b);
  if (valid(time.from) && valid(time.to) && boundRange(time.from!)[0] > boundRange(time.to!)[1]) ctx.addIssue({code: "custom", message: "Intervalo invertido"});
  if (time.radiocarbon) {
    // El sistema no calibra: sin calibración ni conversión publicadas no hay límites de calendario.
    const placed = time.radiocarbon.some(r => r.calibration !== null);
    if (!placed && (time.from !== null || time.to !== null)) ctx.addIssue({code: "custom", message: "Radiocarbono sin calibración publicada con límites de calendario"});
    if (time.certainty === "documented") ctx.addIssue({code: "custom", message: "Una fecha de radiocarbono no es una fecha documentada exacta"});
  }
});
export type Time = z.infer<typeof TimeSchema>;

export const EventSchema = z.object({
  "id": z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$")),
  "title": z.string().min(1),
  "kind": z.enum(["occurrence", "name-use", "work", "policy", "relation", "infrastructure"]),
  "nodeIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados"),
  "relationIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados"),
  "time": TimeSchema,
  "status": z.enum(["project-decision", "interpretation", "pending-verification", "documented", "disputed"]),
  "scopeNote": z.string(),
  "claimIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados"),
  "timeClaimIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados"),
  "evidenceReviewIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados"),
  "provenance": ProvenanceSchema
}).strict().refine(event => event.nodeIds.length + event.relationIds.length > 0, "Acontecimiento sin referente");
export type Event = z.infer<typeof EventSchema>;

export const EvidenceReviewSchema = z.object({
  "id": z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$")),
  "claimId": z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$")),
  "sourceId": z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$")),
  "locator": z.string(),
  "support": z.enum(["supports", "qualifies", "contradicts"]),
  "method": z.enum(["visual", "web", "epub", "listening", "audiovisual", "official-data"]),
  "captureRef": z.string(),
  "captureSha256": z.string().regex(new RegExp("^[a-f0-9]{64}$")),
  "reviewedAt": z.iso.datetime({ offset: true }),
  "reviewedBy": z.string(),
  "scope": z.string(),
  "materialType": z.enum(["original", "fixture"])
}).strict();

export const SectionSchema = z.object({
  "key": z.enum(["identity", "urban-configuration", "computational-function-limits", "layers-scales", "events", "dependencies-exchanges", "tensions-glitches", "evidence-pending", "onward-navigation"]),
  "title": z.string().min(1),
  "text": z.union([z.string(), z.null()]),
  "absenceReason": z.union([z.string(), z.null()]),
  "claimIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados"),
  "nodeIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados"),
  "eventIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados"),
  "culturalRefIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados")
}).strict();

export const CulturalRefSchema = z.object({
  "id": z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$")),
  "reference": z.string().min(1),
  "entity": z.enum(["work", "recording", "edition", "reissue", "film", "text", "image"]),
  "sourceIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados"),
  "locator": z.union([z.string(), z.null()]),
  "verification": z.enum(["metadata-only", "read", "listened", "viewed", "lyrics-compared", "pending"]),
  "scopeNote": z.string(),
  "eventIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados")
}).strict();

export const MediaSlotSchema = z.object({
  "id": z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$")),
  "kind": z.enum(["auditory", "visual", "audiovisual"]),
  "culturalRefId": z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$")),
  "status": z.enum(["reserved", "pending", "ready"]),
  "locator": z.union([z.string(), z.null()]),
  "caption": z.string().min(1),
  "accessibleAlternative": z.union([z.string(), z.null()])
}).strict();

export const FicheSchema = z.object({
  "id": z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$")),
  "nodeId": z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$")),
  "profile": z.enum(["core", "functional", "brief", "contextual"]),
  "rationale": z.string(),
  "sections": z.array(SectionSchema).min(1).max(9),
  "culturalRefs": z.array(CulturalRefSchema),
  "mediaSlots": z.array(MediaSlotSchema),
  "provenance": ProvenanceSchema
}).strict();
export type Fiche = z.infer<typeof FicheSchema>;

export const RequirementSchema = z.object({
  "id": z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$")),
  "kind": z.enum(["evidence", "content", "implementation"]),
  "note": z.string(),
  "state": z.enum(["pending", "met"]),
  "nodeIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados")
}).strict();

export const ActionSchema = z.object({
  "kind": z.enum(["reveal", "conceal", "highlight"]),
  "nodeIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados"),
  "relationIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados")
}).strict();

export const StepSchema = z.object({
  "id": z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$")),
  "title": z.string().min(1),
  "order": z.number().int().min(0),
  "nodeIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados"),
  "relationIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados"),
  "eventIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados"),
  "actions": z.array(ActionSchema),
  "note": z.string()
}).strict();

export const JourneySchema = z.object({
  "id": z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$")),
  "title": z.string().min(1),
  "mode": z.enum(["historical", "reverse-engineering", "thematic", "computational"]),
  "status": z.enum(["prepared", "ready"]),
  "intent": z.string().min(1),
  "criterion": z.string().min(1),
  "anchorNodeIds": z.array(z.string().regex(new RegExp("^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$"))).refine(items => new Set(items.map(item => JSON.stringify(item))).size === items.length, "Valores duplicados"),
  "requirements": z.array(RequirementSchema),
  "steps": z.array(StepSchema)
}).strict();
export type Journey = z.infer<typeof JourneySchema>;

export const ISCEnvelopeSchema = z.object({
  "schemaVersion": z.literal("isc-domain/v1"),
  "seedHashes": z.object({
  "nodes.ts": z.string().regex(new RegExp("^[a-f0-9]{64}$")),
  "relations.ts": z.string().regex(new RegExp("^[a-f0-9]{64}$")),
  "claims.ts": z.string().regex(new RegExp("^[a-f0-9]{64}$")),
  "sources.ts": z.string().regex(new RegExp("^[a-f0-9]{64}$"))
}).strict(),
  "nodeExtensions": z.array(NodeExtensionSchema),
  "relationExtensions": z.array(RelationExtensionSchema),
  "events": z.array(EventSchema),
  "evidenceReviews": z.array(EvidenceReviewSchema),
  "ficheConfigs": z.array(FicheSchema),
  "journeys": z.array(JourneySchema)
}).strict();
export type ISCExtension = z.infer<typeof ISCEnvelopeSchema>;
