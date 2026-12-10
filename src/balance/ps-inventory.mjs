// Opt-in experimental identity and ability contract; legacy fixtures remain supported.
const nat=n=>Number.isSafeInteger(n)&&n>=0;
export function inventoryIndex(players){
 const index=new Map();
 const add=(id,side,zone)=>{if(typeof id!=='string'||!id||index.has(id))throw Error('Duplicate or invalid instance: '+id);index.set(id,{side,zone});};
 players.forEach((p,side)=>{
 for(const zone of ['hand','deck','grave','items']){if(!Array.isArray(p[zone]))throw Error('Invalid zone');for(const item of p[zone])add(item,side,zone);}
 for(const c of p.creatures){const dead=p.dead.includes(c.id),banished=p.banished.includes(c.id);if(dead&&banished||Boolean(c.V)===(dead||banished))throw Error('Invalid creature zone');add(c.id,side,dead?'dead':banished?'banished':'field');for(const item of c.links??[])add(item,side,'linked');}
 });return index;
}
export function authorizeAbility(player,source,abilityId,type){
 const a=source?.abilities?.find(x=>x.id===abilityId);
 if(!source?.V||!a||a.type!==type||!nat(a.cost)||typeof a.consumesAction!=='boolean'||!nat(a.limit)||a.limit<1)throw Error('Invalid ability origin');
 if(player.supplies<a.cost||a.consumesAction&&!source.ready||(source.activations?.[abilityId]??0)>=a.limit)throw Error('Ability unavailable');
 return ()=>{player.supplies-=a.cost;if(a.consumesAction)source.ready=false;source.activations??={};source.activations[abilityId]=(source.activations[abilityId]??0)+1;};
}
export function linkBonus(definition){
 const e=definition?.linkEffect;
 if(!e||!nat(e.A)||!nat(e.D))throw Error('Unsupported link effect');
 return e;
}
