import {synergyInteraction} from './synergy-interaction.mjs';
// Controlled creature combat only. Fixed target order, no other effects or responses.
export function simulateControlled({attacker,targets,multi=false,strengthen=false,shooter=false,drain=false,attackLimit}){
 const valid=n=>Number.isInteger(n)&&n>=0;
 if(!attacker||![attacker.A,attacker.D,attacker.V,attacker.maxV].every(valid)||attacker.V>attacker.maxV||!Array.isArray(targets)||!targets.every(t=>t&&valid(t.D)&&valid(t.V)&&t.V>0))throw Error('Invalid fixture');
 if(multi&&shooter&&(!valid(attackLimit)||attackLimit<1||attackLimit>3))throw Error('Explicit attack limit required');
 let {A,D,V,maxV}=attacker,damage=0,retaliation=0,healing=0;const trace=[];
 const limit=multi?(shooter?attackLimit:3):1;
 for(const target of targets.slice(0,limit)){
 if(V<=0)break;
 const hit=Math.min(A,target.V);damage+=hit;
 const heal=drain?Math.min(hit,maxV-V):0;V+=heal;healing+=heal;
 const loss=shooter?0:Math.min(V,target.D);V-=loss;retaliation+=loss;
 if(strengthen&&hit>0&&V>0){A+=2;D+=2}
 trace.push({hit,heal,loss,A,D,V,targetLife:target.V-hit});
 }
 return {effectiveDamage:damage,retaliationDamage:retaliation,remainingLife:V,attacks:trace.length,healing,finalAttack:A,finalDefense:D,trace};
}
export function compareControlled(fixture,x,y){
 const scenarios={base:simulateControlled(fixture),x:simulateControlled({...fixture,[x]:true}),y:simulateControlled({...fixture,[y]:true}),combined:simulateControlled({...fixture,[x]:true,[y]:true})};
 const interactions=Object.fromEntries(['effectiveDamage','retaliationDamage','remainingLife','attacks','healing'].map(metric=>[metric,synergyInteraction({metric,...Object.fromEntries(Object.entries(scenarios).map(([k,v])=>[k,v[metric]]))})]));
 return {scenarios,interactions};
}
