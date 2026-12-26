/* Valida referencias y alcance estructural antes de indexar la extensión. */
import { ISCEnvelopeSchema, type ISCExtension } from './isc-schemas';
import { SEED_GLOSSARY } from '../data/seed/glossary';
import type { NodeRecord, RelationRecord, ClaimRecord, SourceRecord } from './types';
import {detectCycle} from './cycles';
export interface ISCSeed { nodes: NodeRecord[]; relations: RelationRecord[]; claims: ClaimRecord[]; sources: SourceRecord[] }
export function readISCExtension(raw: unknown, seed: ISCSeed): { compatible: true; data: ISCExtension } | { compatible: false; reason: string } {
  if (!raw || typeof raw !== 'object' || !('schemaVersion' in raw) || raw.schemaVersion !== 'isc-domain/v1') {
    return { compatible: false, reason: 'Versión de extensión desconocida: usar ficha canónica.' };
  }
  const parsed = ISCEnvelopeSchema.parse(raw);
  const errors = iscReferenceIssues(parsed, seed);
  if (errors.length) throw new Error(`Extensión ISC inválida:\n${errors.join('\n')}`);
  return { compatible: true, data: parsed };
}
export function iscReferenceIssues(data: ISCExtension, seed: ISCSeed): string[] {
  const errors: string[] = [];
  const ids = (items: {id:string}[]) => new Set(items.map(item=>item.id));
  const nodes=ids(seed.nodes), relations=ids(seed.relations), claims=ids(seed.claims), sources=ids(seed.sources);
  const glossary=new Set<string>(SEED_GLOSSARY.map(g=>g.id));
  const events=ids(data.events), reviews=ids(data.evidenceReviews), fiches=ids(data.ficheConfigs);
  const check=(values: string[], allowed: Set<string>, where:string) => {
    for (const value of values) if (!allowed.has(value)) errors.push(`${where}: referencia inexistente ${value}`);
  };
  const unique=(values:string[],where:string) => {if(new Set(values).size!==values.length)errors.push(`${where}: identidad duplicada`);};
  for (const [key,values] of Object.entries({nodes:data.nodeExtensions.map(x=>x.nodeId),relations:data.relationExtensions.map(x=>x.relationId),events:data.events.map(x=>x.id),reviews:data.evidenceReviews.map(x=>x.id),fiches:data.ficheConfigs.map(x=>x.id),ficheNodes:data.ficheConfigs.map(x=>x.nodeId),journeys:data.journeys.map(x=>x.id)}))unique(values,key);
  const claimById=new Map(seed.claims.map(c=>[c.id,c]));

  const originalReview=(r:ISCExtension['evidenceReviews'][number])=>r.materialType==='original'
    && !!claimById.get(r.claimId)?.evidence.some(e=>e.sourceId===r.sourceId && e.locator===r.locator && e.support===r.support);
  const positiveReview=(claimId:string, reviewIds?:string[])=>claimById.get(claimId)?.status==='supported'
    && data.evidenceReviews.some(r=>r.claimId===claimId && (!reviewIds || reviewIds.includes(r.id))
      && r.support!=='contradicts' && originalReview(r));
  for(const r of data.evidenceReviews){
    check([r.claimId],claims,r.id);check([r.sourceId],sources,r.id);
    const claim=claimById.get(r.claimId);
    if(claim && !claim.evidence.some(e=>e.sourceId===r.sourceId && e.locator===r.locator && e.support===r.support))errors.push(`${r.id}: cotejo ajeno al enunciado/localizador`);
  }
  for(const n of data.nodeExtensions){
    check([n.nodeId],nodes,n.nodeId);check(n.eventIds,events,n.nodeId);check(n.glossaryIds,glossary,n.nodeId);check(n.evidenceReviewIds,reviews,n.nodeId);
    if(n.ficheId){check([n.ficheId],fiches,n.nodeId);if(data.ficheConfigs.find(f=>f.id===n.ficheId)?.nodeId!==n.nodeId)errors.push(`${n.nodeId}: ficha de otro nodo`);}
    unique(n.facets.map(f=>`${f.dimension}/${f.value}`),n.nodeId);
    for(const f of n.facets){check(f.claimIds,claims,n.nodeId);if(f.status==='documented' && (!f.claimIds.length || !f.claimIds.some(c=>positiveReview(c))))errors.push(`${n.nodeId}: faceta documentada sin revisión pertinente`);}
  }
  for(const r of data.relationExtensions){
    check([r.relationId],relations,r.relationId);check(r.eventIds,events,r.relationId);check(r.evidenceReviewIds,reviews,r.relationId);
    unique(r.chixi.map(c=>c.criterion),r.relationId);
    for(const c of r.chixi)check(c.claimIds,claims,r.relationId);
    for(const a of r.asymmetries){check(a.nodeIds,nodes,r.relationId);check(a.claimIds,claims,r.relationId);}
    for(const c of r.conditions){if(c.kind==='historical'){check(c.eventIds,events,r.relationId);check(c.claimIds,claims,r.relationId);}else{check(c.selector.nodeIds,nodes,r.relationId);check(c.selector.relationIds,relations,r.relationId);}}
  }
  for(const e of data.events){
    check(e.nodeIds,nodes,e.id);check(e.relationIds,relations,e.id);check(e.claimIds,claims,e.id);check(e.timeClaimIds,claims,e.id);check(e.evidenceReviewIds,reviews,e.id);
    if(e.time.kind==='calendar')for(const a of e.time.alternatives)check(a.claimIds,claims,e.id);
    if(e.time.kind==='calendar')for(const r of e.time.radiocarbon??[])check(r.claimIds,claims,e.id);
    if(e.time.kind==='relative'){check([e.time.eventId],events,e.id);if(e.time.eventId===e.id)errors.push(`${e.id}: tiempo autorreferente`);}
    if(e.status==='documented' && (!e.timeClaimIds.length || !e.timeClaimIds.some(id=>e.evidenceReviewIds.some(rid=>data.evidenceReviews.some(r=>r.id===rid && r.claimId===id && positiveReview(id,[rid]))))))errors.push(`${e.id}: fecha documentada sin cotejo propio`);
  }
  const temporalEdges=data.events.flatMap(e=>e.time.kind!=='relative'?[]:e.time.relation==='before'?[{sourceId:e.id,targetId:e.time.eventId}]:e.time.relation==='after'?[{sourceId:e.time.eventId,targetId:e.id}]:[]);
  const temporalCycle=detectCycle(temporalEdges);
  if(temporalCycle)errors.push(`tiempo: ciclo de orden ${temporalCycle.join(' → ')}`);
  for(const f of data.ficheConfigs){
    check([f.nodeId],nodes,f.id);unique(f.sections.map(s=>s.key),f.id);
    const refs=ids(f.culturalRefs);
    for(const s of f.sections){check(s.claimIds,claims,f.id);check(s.nodeIds,nodes,f.id);check(s.eventIds,events,f.id);check(s.culturalRefIds,refs,f.id);if((s.text===null)===(s.absenceReason===null))errors.push(`${f.id}/${s.key}: texto o ausencia explícita necesarios`);}
    for(const r of f.culturalRefs){check(r.sourceIds,sources,f.id);check(r.eventIds,events,f.id);}
    for(const m of f.mediaSlots)check([m.culturalRefId],refs,f.id);
  }
  if(data.journeys.length)errors.push('RG-5: los recorridos operativos están retirados; conservar sus notas y registro documental.');
  // En otros lotes, ISC recibe las fuentes enlazadas aquí; los otros apoyos conservan la puerta del registro
  // exacto.
  const receivedClaims=new Set(data.evidenceReviews.map(r=>r.claimId));
  for(const c of seed.claims.filter(c=>c.status==='supported' && (c.id.startsWith('isc2-') || receivedClaims.has(c.id)))){
    const complete=c.id.startsWith('isc2-');
    if(complete && !positiveReview(c.id))errors.push(c.id+': recibido sin apoyo positivo cotejado');
    const received=c.evidence.filter(e=>complete || data.evidenceReviews.some(r=>r.claimId===c.id && r.sourceId===e.sourceId));
    for(const e of received)if(!data.evidenceReviews.some(r=>r.claimId===c.id
      && r.sourceId===e.sourceId && r.locator===e.locator && r.support===e.support && originalReview(r))){
      errors.push(c.id+': recibido sin cotejo del apoyo '+e.sourceId+' / '+e.locator+' / '+e.support);
    }
  }
  // Documents sigue reservado: el dominio de aristas son nodos, no fuentes.
  if(seed.relations.some(r=>r.kind==='documents'))errors.push('documents: tipo reservado, usar claims/cotejos');
  return errors;
}
