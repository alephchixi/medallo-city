/** Proyección de estructuras de la semilla. Las reglas textuales viven en public-text;
 * este módulo conserva campos, identidades y referencias y no muta la entrada. */
import { cleanMeta, cleanTags, cleanMetaOr, cleanLocator } from './public-text';

/** Y las que se llamaban por lo que faltaba: se llaman por lo que traen. */
const SECTION_TITLE: Record<string, string> = { 'Investigación pendiente': 'Alcance de la lectura', 'Fuentes y pendientes': 'Fuentes y límites', 'Apoyos y pendientes': 'Apoyos y límites' };

/** La semilla tal como se publica: las mismas piezas, fuentes y lecturas, sin las etiquetas del trabajo. */
export function publicSources<T extends { notes?: string; locator?: string }>(sources: T[]): T[] {
  return sources.map((s) => ({ ...s, ...(s.notes ? { notes: cleanMeta(s.notes) || undefined } : {}), ...(s.locator ? { locator: cleanLocator(s.locator) } : {}) }));
}
export function publicExtensionView<X extends Record<string, any>>(ext: X): X {
  const strip = (p: any) => (p && typeof p === 'object' ? { ...p, ref: '' } : p);
  return {
    ...ext,
    relationExtensions: (ext.relationExtensions ?? []).map((r: any) => ({
      ...r,
      scopeNote: cleanMetaOr(r.scopeNote, 'Conexión interpretativa.'),
      ...(r.mechanism ? { mechanism: cleanTags(r.mechanism) } : {}),
      chixi: (r.chixi ?? []).map((c: any) => ({ ...c, note: cleanMeta(c.note) })),
      asymmetries: (r.asymmetries ?? []).map((a: any) => ({ ...a, effects: cleanMeta(a.effects) })),
      conditions: (r.conditions ?? []).map((c: any) => (c.note ? { ...c, note: cleanMeta(c.note) } : c)),
      provenance: strip(r.provenance)
    })),
    nodeExtensions: (ext.nodeExtensions ?? []).map((n: any) => ({
      ...n,
      facets: (n.facets ?? []).map((f: any) => ({ ...f, rationale: f.rationale ? cleanMeta(f.rationale) : f.rationale, provenance: strip(f.provenance) })),
      provenance: strip(n.provenance)
    })),
    events: (ext.events ?? []).map((e: any) => ({ ...e, scopeNote: cleanMetaOr(e.scopeNote, ''), provenance: strip(e.provenance) })),
    ficheConfigs: (ext.ficheConfigs ?? []).map((f: any) => ({
      ...f,
      rationale: f.rationale ? cleanMeta(f.rationale) : f.rationale,
      sections: (f.sections ?? []).map((s: any) => ({ ...s, title: SECTION_TITLE[s.title] ?? s.title, ...(s.text ? { text: cleanTags(s.text) } : {}), ...(s.absenceReason ? { absenceReason: cleanTags(s.absenceReason) } : {}) })).filter((s: any) => s.text !== '' || ['claimIds', 'eventIds', 'nodeIds', 'culturalRefIds'].some(key => (s[key] ?? []).length) || s.absenceReason),
      culturalRefs: (f.culturalRefs ?? []).map((c: any) => ({ ...c, scopeNote: cleanMeta(c.scopeNote), locator: cleanLocator(c.locator) })),
      mediaSlots: (f.mediaSlots ?? []).map((m: any) => ({ ...m, ...(m.locator ? { locator: cleanLocator(m.locator) } : {}), ...(m.accessibleAlternative ? { accessibleAlternative: cleanTags(m.accessibleAlternative) } : {}) })),
      provenance: strip(f.provenance)
    })),
    evidenceReviews: (ext.evidenceReviews ?? []).map((v: any) => ({ ...v, scope: cleanMeta(v.scope), reviewedBy: '', ...(v.locator ? { locator: cleanLocator(v.locator) } : {}) }))
  };
}

/** Si los límites de una pieza eran solo etiquetas, queda el que dice su estatuto. */
const STATUS_LIMIT: Record<string, string> = {
  interpretation: 'Es una lectura situada: no se presenta como hecho.',
  'project-decision': 'Es una convención de la arquitectura: no verifica ningún hecho de la ciudad.',
  'pending-verification': 'La interpretación queda abierta. Sus fuentes delimitan qué se puede afirmar.',
  documented: 'Sus fuentes dicen hasta dónde llega.',
  disputed: 'Sus fuentes no coinciden.'
};
export const publicNodes = <T extends { summary: string; limits?: string; status?: string }>(nodes: T[]): T[] =>
  nodes.map((n) => ({ ...n, summary: cleanTags(n.summary), ...(n.limits ? { limits: cleanTags(n.limits) || STATUS_LIMIT[n.status ?? ''] || n.limits } : {}) }));
export const publicRelations = <T extends { explanation: string }>(relations: T[]): T[] => relations.map((r) => ({ ...r, explanation: cleanTags(r.explanation) }));
export const publicClaims = <T extends { text: string; evidence: { locator: string }[] }>(claims: T[]): T[] =>
  claims.map((c) => ({ ...c, text: cleanTags(c.text), evidence: c.evidence.map((e) => ({ ...e, locator: cleanLocator(e.locator) })) }));
