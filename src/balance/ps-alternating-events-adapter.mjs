import {runAlternating} from './ps-alternating.mjs';
const defs={PS04:['ESCUDO DIVINO','REGENERAÇÃO'],PS05:['REABASTECER','CONVOCAR'],PS06:['HERANÇA','SACRIFÍCIO','altar']};
export function compareEventAlternating({id,fixture,subjectId,options={}}){
 const effects=defs[id];if(!effects)throw Error('Unknown family');
 const scenarios=Array.from({length:2**effects.length},(_,mask)=>{
 const f=structuredClone(fixture),p=f.players[0],c=p.creatures.find(c=>c.id===subjectId);if(!c||c.traits?.length)throw Error('Baseline required');
 c.traits=effects.filter((t,i)=>t!=='altar'&&(mask&(1<<i)));if(id==='PS06'){p.altar=!!(mask&4);p.altarCharges=0}
 const r=runAlternating(f,options),e=r.events;const sum=t=>e.filter(x=>x.type===t&&x.target===subjectId).reduce((n,x)=>n+x.amount,0);
 return {mask,result:r,metrics:{remainingLife:r.players[0].creatures.find(x=>x.id===subjectId).V,damageBlocked:sum('blocked'),healing:sum('regen'),created:e.filter(x=>x.type==='summon'&&x.side===0&&x.origin==='created').length,itemsToHand:e.filter(x=>x.type==='inherit'&&x.target===subjectId&&x.zone==='hand').length,sacrificeTriggers:e.filter(x=>x.type==='sacrifice'&&x.target===subjectId).length,altarCharges:r.players[0].altarCharges}};
 });
 const interactions={};for(const s of scenarios){const bits=n=>n.toString(2).replace(/0/g,'').length;if(bits(s.mask)<2)continue;interactions[s.mask]=Object.fromEntries(Object.keys(s.metrics).map(k=>[k,scenarios.filter(x=>(x.mask&s.mask)===x.mask).reduce((n,x)=>n+(-1)**(bits(s.mask)-bits(x.mask))*x.metrics[k],0)]))}
 return {id,scenarios,interactions,power:null,requiresCalibration:true};
}
