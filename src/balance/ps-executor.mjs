import {compareAlternating} from './ps-alternating-adapter.mjs';
import {compareEventAlternating} from './ps-alternating-events-adapter.mjs';
import {observeTurns} from './ps-observation.mjs';
import {defensiveRounds,supplyRounds,destructionRounds} from './ps-temporal-events.mjs';
const definitions={PS01:['multi','strengthen'],PS02:['multi','shooter'],PS03:['multi','drain'],PS04:['shield','regen'],PS05:['supply','summon'],PS06:['inherit','sacrifice','altar']};
const metrics=['effectiveDamage','retaliationDamage','remainingLife','survivalTurns','usefulActions','castleDamage','castleOpportunities','cardsConsumed','damageReceived','damageBlocked','healing','created','occupied','suppliesRemaining','itemsToHand','itemsToGrave','sacrificeTriggers','altarCharges'];
export function executeExperiment({id,fixture,policy='scripted-v1',subjectId,attackLimit,options}){
 if(policy==='alternating-v1'){
 const effects=definitions[id];if(!effects)throw Error('Unknown family');
 const r=(['PS01','PS02','PS03'].includes(id)?compareAlternating:compareEventAlternating)({id,fixture,subjectId,attackLimit,options});
 const scenarios=r.scenarios.map(s=>({mask:s.mask,flags:Object.fromEntries(effects.map((e,i)=>[e,!!(s.mask&(1<<i))])),metrics:Object.fromEntries(metrics.map(k=>[k,typeof s.metrics[k]==='number'&&Number.isFinite(s.metrics[k])?s.metrics[k]:null])),trace:s.result.events}));
 const bits=n=>n.toString(2).replace(/0/g,'').length;
 const interactions=Object.fromEntries(scenarios.filter(s=>bits(s.mask)>=2).map(s=>{const subset=scenarios.filter(x=>(x.mask&s.mask)===x.mask);return [s.mask,Object.fromEntries(metrics.map(k=>[k,subset.some(x=>x.metrics[k]===null)?null:subset.reduce((n,x)=>n+(-1)**(bits(s.mask)-bits(x.mask))*x.metrics[k],0)]))]}));
 return {id,policy,scenarios,interactions,scheduleKind:'executed_per_scenario',opponentModel:'first-legal',power:null,requiresCalibration:true};
 }
 const effects=definitions[id];if(!effects||policy!=='scripted-v1'||!fixture)throw Error('Unsupported experiment');
 const windows=fixture.rounds??fixture.turns;if(!Array.isArray(windows)||!windows.length)throw Error('Missing windows');
 const schedule=windows.flatMap((_,i)=>[{round:i+1,side:'own'},{round:i+1,side:'opponent'}]);
 const scenarios=Array.from({length:2**effects.length},(_,mask)=>{
 const flags=Object.fromEntries(effects.map((e,i)=>[e,!!(mask&(1<<i))]));
 const r=id==='PS04'?defensiveRounds(fixture,flags):id==='PS05'?supplyRounds(fixture,flags):id==='PS06'?destructionRounds(fixture,flags):observeTurns({...fixture,...flags});
 const observed=Object.fromEntries(metrics.map(k=>[k,typeof r[k]==='number'&&Number.isFinite(r[k])?r[k]:null]));
 // Externally supplied card counts are not measured by a simulator.
 if(id!=='PS04'&&id!=='PS06')observed.cardsConsumed=null;
 return {mask,flags,metrics:observed,trace:r.trace};
 });
 const interaction=mask=>Object.fromEntries(metrics.map(k=>{
 const subset=scenarios.filter(s=>(s.mask&mask)===s.mask);
 const count=n=>n.toString(2).replace(/0/g,'').length;
 return [k,subset.some(s=>s.metrics[k]===null)?null:subset.reduce((sum,s)=>sum+(-1)**(count(mask)-count(s.mask))*s.metrics[k],0)];
 }));
 const interactions=Object.fromEntries(scenarios.filter(s=>s.mask.toString(2).replace(/0/g,'').length>=2).map(s=>[s.mask,interaction(s.mask)]));
 return {id,policy,schedule,scheduleKind:'planned_windows_not_executed_turn_log',opponentModel:id==='PS04'||id==='PS05'||id==='PS06'?'scripted_events':'not_simulated',scenarios,interactions,power:null,requiresCalibration:true};
}
