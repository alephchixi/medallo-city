import {defaultRepository as repo} from './repository';
import {FLOW_DEFINITIONS} from '../data/flows';
/** All receivers consume this exact projection of the repository, including direction and kind. */
export function buildFlows(){
 const nodes=repo.getAllNodes(),relations=repo.getAllRelations();
 return FLOW_DEFINITIONS.map(flow=>({...flow,relations:flow.relations.map(id=>{const r=relations.find(r=>r.id===id);if(!r)throw Error('Flujo sin relación canónica: '+id);return {id:r.id,sourceId:r.sourceId,targetId:r.targetId,label:r.label,kind:r.kind};}),nodes:[...new Set(flow.relations.flatMap(id=>{const r=relations.find(r=>r.id===id)!;return [r.sourceId,r.targetId];}))].map(id=>{const n=nodes.find(n=>n.id===id)!;return {id:n.id,title:n.title,kind:n.kind,parentId:n.parentId??null};})}));
}

/** Compact transport is derived here; no receiver maintains a second classification. */
