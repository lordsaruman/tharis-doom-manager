import {synergyInteraction} from './synergy-interaction.mjs';
const natural=n=>Number.isSafeInteger(n)&&n>=0;
const check=(...v)=>{if(!v.every(natural))throw Error('Invalid fixture')};
export function shieldRegen(f,{shield=false,regen=false}={}){
 check(f.maxLife,...f.damageBefore,...f.damageAfter);if(!f.maxLife)throw Error('Invalid life');
 let life=f.maxLife,barrier=shield,avoided=0,healed=0,damage=0;
 const hit=n=>{if(!life||!n)return;if(barrier){barrier=false;avoided+=n;return}const d=Math.min(life,n);life-=d;damage+=d};
 f.damageBefore.forEach(hit);
 if(life){if(shield)barrier=true;if(regen){healed=f.maxLife-life;life=f.maxLife}}
 f.damageAfter.forEach(hit);
 return {remainingLife:life,damageReceived:damage,damageBlocked:avoided,healing:healed};
}
// One own turn, active source, one optional paid activation creating creatures.
export function supplySummon(f,{supply=false,summon=false}={}){
 check(f.round,f.bonus,f.activationCost,f.freeSlots,f.quantity);if(!f.round||!f.activationCost)throw Error('Invalid turn/cost');
 const capacity=Math.min(10,f.round)+(supply?f.bonus:0);
 const activated=summon&&f.freeSlots>0&&f.quantity>0&&capacity>=f.activationCost;
 const created=activated?Math.min(f.freeSlots,f.quantity):0;
 return {capacity,created,suppliesRemaining:capacity-(activated?f.activationCost:0),immediateActions:created*(f.charge?1:0)};
}
// One removal event; sacrifice payload is deliberately a recorded trigger, not an invented effect.
export function destruction(f,{inherit=false,sacrifice=false,altar=false}={}){
 check(f.handSize,f.itemAvailable,f.itemQuantity,f.charges);if(f.handSize>10||f.charges>10||!['destroy','banish','remove'].includes(f.event))throw Error('Invalid event');
 const destroyed=f.event==='destroy';
 const items=destroyed&&inherit&&!f.silenced?Math.min(f.itemAvailable,f.itemQuantity):0;
 const hand=Math.min(items,10-f.handSize);
 return {itemsToHand:hand,itemsToGrave:items-hand,sacrificeTriggers:destroyed&&sacrifice&&!f.silenced?1:0,altarCharges:altar?Math.min(10,f.charges+(destroyed?1:0)):0};
}
export function comparePair(sim,f,x,y){
 const scenarios={base:sim(f),x:sim(f,{[x]:true}),y:sim(f,{[y]:true}),combined:sim(f,{[x]:true,[y]:true})};
 return {scenarios,interactions:Object.fromEntries(Object.keys(scenarios.base).map(metric=>[metric,synergyInteraction({metric,...Object.fromEntries(Object.entries(scenarios).map(([k,v])=>[k,v[metric]]))})]))};
}
export function compareDestruction(f){
 const scenarios=Array.from({length:8},(_,mask)=>destruction(f,{inherit:!!(mask&1),sacrifice:!!(mask&2),altar:!!(mask&4)}));
 const thirdOrder=Object.fromEntries(Object.keys(scenarios[0]).map(k=>[k,scenarios[7][k]-scenarios[6][k]-scenarios[5][k]-scenarios[3][k]+scenarios[4][k]+scenarios[2][k]+scenarios[1][k]-scenarios[0][k]]));
 return {scenarios,thirdOrder,power:null,requiresCalibration:true};
}
