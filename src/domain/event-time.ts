/** Event bounds retain precision and uncertainty; never dates of city versions. */
import type {Event,Time} from './isc-schemas';
import {boundRange,boundLabel,isBce,formatAge} from './time-bounds';
/* Exact bounds expand for comparison only, retaining their display precision. */
export function certainInterval(time: Time): [number,number] | null {
  if (time.kind !== 'calendar' || time.certainty !== 'documented' || time.endState !== 'bounded' || !time.from || !time.to || time.from.qualifier !== 'exact' || time.to.qualifier !== 'exact') return null;
  return [boundRange(time.from)[0], boundRange(time.to)[1]];
}
export function historicalGroups(events: readonly Event[]) {
  const placed = events.flatMap(event => {const range=certainInterval(event.time);return event.status==='documented' && range ? [{event,range}] : [];}).sort((a,b)=>a.range[0]-b.range[0] || a.event.id.localeCompare(b.event.id));
  const groups: Event[][]=[]; let high=-Infinity;
  for (const item of placed) {
    if (item.range[0] > high) { groups.push([]); high=item.range[1]; }
    else high=Math.max(high,item.range[1]);
    groups[groups.length-1].push(item.event);
  }
  const included=new Set(placed.map(x=>x.event.id));
  return {groups:groups.map(g=>g.sort((a,b)=>a.id.localeCompare(b.id))), unplaced:events.filter(e=>!included.has(e.id))};
}

const qualifiers:Record<string,string>={approximate:'aproximada','not-before':'no antes de','not-after':'no después de'};
const calibrationLabel:Record<string,string>={calibrated:'calibración publicada por la fuente',converted:'conversión publicada por la fuente'};
/* Edad de radiocarbono como la publica la fuente; el sistema no calibra. */
function radiocarbonLabel(time: Extract<Time,{kind:'calendar'}>): string {
  return (time.radiocarbon??[]).map(r=>` · ${formatAge(r.age)} ± ${formatAge(r.error)} AP${r.lab?` (${r.lab})`:''}, ${r.calibration?calibrationLabel[r.calibration.kind]:'sin calibración publicada'}`).join('');
}
export function eventTimeLabel(time:Time,titles=new Map<string,string>()):string {
  if(time.kind==='unknown')return `Sin fecha: ${time.reason}`;
  if(time.kind==='relative')return `${({before:'antes de',after:'después de',overlaps:'se solapa con','same-context':'mismo contexto que'})[time.relation]} ${titles.get(time.eventId)??time.eventId}. ${time.note}`;
  const withEra=isBce(time.from)||isBce(time.to);
  const label=(b:typeof time.from)=>{
    if(!b)return 'límite desconocido';
    return `${boundLabel(b,withEra)}${b.qualifier==='exact'?'':` (${qualifiers[b.qualifier]})`}`;
  };
  const span=time.from||time.to||!time.radiocarbon?`${label(time.from)}${time.to&&(time.to.value!==time.from?.value||time.to.qualifier!==time.from?.qualifier||time.to.precision!==time.from?.precision)?' — '+label(time.to):''}`:'Sin límites de calendario';
  return `${span}${time.endState==='open'?' · fin abierto':time.endState==='unknown'?' · final desconocido':''}${({documented:'',approximate:' · fecha aproximada',unknown:' · certeza desconocida',disputed:' · fecha disputada'})[time.certainty]}${radiocarbonLabel(time)}`;
}
