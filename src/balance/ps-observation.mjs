import {simulateControlled} from './ps-controlled-combat.mjs';
import {synergyInteraction} from './synergy-interaction.mjs';
export const profiles=Object.freeze([[4,4,4],[10,1,1],[1,10,1],[1,1,10]].map(([A,D,V])=>Object.freeze({A,D,V,maxV:V})));
const integer=n=>Number.isSafeInteger(n)&&n>=0;
// Own-turn observation windows, scripted distinct legal targets, no opponent actions.
export function observeTurns({attacker,turns,castleLife,initialCardsConsumed=0,...flags}){
 if(!integer(castleLife)||!integer(initialCardsConsumed)||!Array.isArray(turns)||!turns.length)throw Error('Invalid observation');
 let state={...attacker},castle=castleLife;const totals={effectiveDamage:0,retaliationDamage:0,remainingLife:state.V,survivalTurns:0,usefulActions:0,castleDamage:0,castleOpportunities:0,cardsConsumed:initialCardsConsumed};const trace=[];
 for(const turn of turns){
 if(!state.V)break;
 if(!Array.isArray(turn.targets)||typeof turn.castleLegal!=='boolean')throw Error('Invalid turn');
 // Policy: attack creatures if supplied; otherwise attack legal castle once.
 if(turn.castleLegal&&castle>0)totals.castleOpportunities++;
 if(turn.targets.length){
 const r=simulateControlled({attacker:state,targets:turn.targets,...flags});
 totals.effectiveDamage+=r.effectiveDamage;totals.retaliationDamage+=r.retaliationDamage;
 totals.usefulActions+=r.effectiveDamage>0?1:0;
 state={...state,A:r.finalAttack,D:r.finalDefense,V:r.remainingLife};
 }else if(turn.castleLegal&&castle>0){
 if(flags.multi||flags.strengthen||flags.drain)throw Error('Castle effect interaction not modeled');
 const hit=Math.min(castle,state.A);castle-=hit;totals.castleDamage+=hit;totals.usefulActions+=hit>0?1:0;
 // Castle attack without additional effects.
 }
 totals.remainingLife=state.V;if(state.V>0)totals.survivalTurns++;
 trace.push({state:{...state},castle});
 if(castle===0)break;
 }
 return {...totals,trace};
}
export function compareTurns(f,x,y){
 const scenarios={base:observeTurns(f),x:observeTurns({...f,[x]:true}),y:observeTurns({...f,[y]:true}),combined:observeTurns({...f,[x]:true,[y]:true})};
 return {scenarios,interactions:Object.fromEntries(Object.keys(scenarios.base).filter(k=>k!=='trace').map(metric=>[metric,synergyInteraction({metric,...Object.fromEntries(Object.entries(scenarios).map(([k,v])=>[k,v[metric]]))})]))};
}
export function altarPayment({charges,cost,resource,supplies}){
 if(![charges,cost,supplies].every(integer)||charges>10||cost>10||!['altar','supplies'].includes(resource))throw Error('Invalid payment');
 const paid=resource==='altar'?charges>=2*cost:supplies>=cost;
 return {paid,charges:charges-(paid&&resource==='altar'?2*cost:0),supplies:supplies-(paid&&resource==='supplies'?cost:0)};
}
