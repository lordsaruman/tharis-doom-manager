import {runAlternating} from './ps-alternating.mjs';
const pairs={PS01:['MULT-ATAQUE II','FORTALECER II'],PS02:['MULT-ATAQUE II','ATIRADOR'],PS03:['MULT-ATAQUE II','DRENAR']};
export function compareAlternating({id,fixture,subjectId,attackLimit,options}){
 const pair=pairs[id];if(!pair)throw Error('Unsupported family');
 const scenarios=Array.from({length:4},(_,mask)=>{
 const f=structuredClone(fixture);const subject=f.players[0].creatures.find(c=>c.id===subjectId);if(!subject||subject.traits?.length)throw Error('Expected baseline subject');
 subject.traits=pair.filter((_,i)=>mask&(1<<i));if(id==='PS02'&&mask===3)subject.attackLimit=attackLimit;
 const r=runAlternating(f,options);const events=r.events;const sum=(type,predicate)=>events.filter(e=>e.type===type&&predicate(e)).reduce((n,e)=>n+e.amount,0);
 const metrics={effectiveDamage:0,retaliationDamage:sum('retaliation',e=>e.target===subjectId),healing:sum('heal',e=>e.target===subjectId),remainingLife:r.players[0].creatures.find(c=>c.id===subjectId).V};
 for(let i=0;i<events.length;i++)if(events[i].type==='attack'&&events[i].attacker===subjectId&&events[i+1]?.type==='damage')metrics.effectiveDamage+=events[i+1].amount;
 return {mask,metrics,result:r};
 });
 return {id,scenarios,interactions:Object.fromEntries(Object.keys(scenarios[0].metrics).map(k=>[k,scenarios[3].metrics[k]-scenarios[1].metrics[k]-scenarios[2].metrics[k]+scenarios[0].metrics[k]])),power:null,requiresCalibration:true};
}
