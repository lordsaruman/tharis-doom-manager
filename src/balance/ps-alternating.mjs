import {inventoryIndex,authorizeAbility,linkBonus} from './ps-inventory.mjs';
// Experimental combat subset: MULT-ATAQUE II, FORTALECER II, ATIRADOR, DRENAR.
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const supported=new Set(['MULT-ATAQUE II','FORTALECER II','ATIRADOR','DRENAR','ESCUDO DIVINO','REGENERAÇÃO','REABASTECER','CONVOCAR','HERANÇA','SACRIFÍCIO','INDOMÁVEL','DEBILITAR']);
const has=(c,t)=>c.traits?.includes(t)===true;
function validTraits(c){return (c.traits===undefined||Array.isArray(c.traits)&&c.traits.every(t=>supported.has(t)))&&(!has(c,'MULT-ATAQUE II')||!has(c,'ATIRADOR')||[1,2,3].includes(c.attackLimit))&&(!has(c,'REABASTECER')||nat(c.supplyBonus))&&nat(c.maxV??c.V)&&(c.maxV??c.V)>=c.V;}

export function runAlternating(fixture,{rounds=3,policy='first-legal',commands=[],strictInventory=false}={}){
 if(!Number.isSafeInteger(rounds)||rounds<1||rounds>100||policy!=='first-legal'||!Array.isArray(fixture.players)||fixture.players.length!==2)throw Error('Invalid experiment');
 const players=structuredClone(fixture.players),ids=new Set(),events=[];
 for(const p of players){
 if(!nat(p.castle)||!p.castle||!Array.isArray(p.creatures))throw Error('Invalid player');
 const slots=new Set();
 for(const c of p.creatures){
 if(typeof c.id!=='string'||!c.id||ids.has(c.id)||!['front','rear'].includes(c.row)||!nat(c.column)||c.column>4||![c.A,c.D,c.V].every(nat)||!c.V||!validTraits(c))throw Error('Unsupported creature');
 const slot=c.row+':'+c.column;if(slots.has(slot))throw Error('Occupied slot');slots.add(slot);ids.add(c.id);c.original=structuredClone(c);c.links=c.links??[];c.weakness=0;c.baseA=c.A;c.baseD=c.D;c.ready=false;c.maxV=c.maxV??c.V;c.barrier=has(c,'ESCUDO DIVINO');
 }
 p.banished=[];p.deck=p.deck??[];p.dead=[];p.supplies=0;p.hand=p.hand??[];p.grave=p.grave??[];p.items=p.items??[];p.altarCharges=p.altar? (p.altarCharges??0):0;if(!Array.isArray(p.hand)||p.hand.length>10||!Array.isArray(p.grave)||!Array.isArray(p.items)||!nat(p.altarCharges)||p.altarCharges>10)throw Error('Invalid resources');
 }
 const check=()=>{if(strictInventory)inventoryIndex(players);};check();
 let round=0,side=0,winner=null;
 const emit=(type,data={})=>events.push({sequence:events.length+1,round,side,type,...data});
 const damage=(c,n,type)=>{if(n>0&&c.barrier){c.barrier=false;emit('blocked',{target:c.id,amount:n});n=0}const hit=Math.min(c.V,n);c.V-=hit;emit(type,{target:c.id,amount:hit});return hit};
 const unlink=(c,p)=>{for(const item of c.links??[]){p.grave.push(item);emit('unlink',{target:c.id,item})}c.links=[]};
 const destroyed=(c,p)=>{p.dead.push(c.id);unlink(c,p);emit('destroy',{target:c.id});for(const owner of players)if(owner.altar){owner.altarCharges=Math.min(10,owner.altarCharges+1);emit('altar',{owner:players.indexOf(owner),charges:owner.altarCharges})}if(has(c,'HERANÇA')){for(let i=0;i<(c.inheritQuantity??0)&&(p[c.inheritSource??'items']??[]).length;i++){const stock=p[c.inheritSource??'items'];if(!['items','deck','grave'].includes(c.inheritSource??'items'))throw Error('Unsupported inheritance source');const index=c.inheritItem===undefined?0:stock.findIndex(item=>item===c.inheritItem);if(index<0)break;const [item]=stock.splice(index,1);const zone=p.hand.length<10?'hand':'grave';p[zone].push(item);emit('inherit',{target:c.id,zone,item})}}if(has(c,'SACRIFÍCIO')){const effect=c.sacrificeEffect;emit('sacrifice',{target:c.id,payload:effect??'unresolved'});if(effect){if(!['gain-supplies','heal-castle'].includes(effect.type)||!nat(effect.amount)||!nat(effect.cost??0))throw Error('Unsupported sacrifice payload');if(p.supplies<(effect.cost??0)){emit('sacrifice-unpaid',{target:c.id});}else{p.supplies-=effect.cost??0;if(effect.type==='gain-supplies')p.supplies+=effect.amount;else {if(!nat(p.maxCastle)||p.maxCastle<p.castle)throw Error('Missing castle maximum');p.castle=Math.min(p.maxCastle,p.castle+effect.amount);}emit('sacrifice-resolved',{target:c.id,amount:effect.amount});}}}};
 const legal=p=>p.creatures.filter(c=>c.V>0&&!c.shadows&&(c.row==='front'||!p.creatures.some(a=>a.V>0&&a.row==='front'&&a.column===c.column)));
 for(round=1;round<=rounds&&winner===null;round++){
 for(side=0;side<2&&winner===null;side++){
 const own=players[side],enemy=players[1-side];own.supplies=Math.min(round,10)+own.creatures.filter(c=>c.V&&has(c,'REABASTECER')).reduce((n,c)=>n+c.supplyBonus,0);emit('turn-start',{supplies:own.supplies});
 for(const c of own.creatures){c.activations={};c.ready=c.V>0;c.shadows=false;if(c.V&&has(c,'ESCUDO DIVINO'))c.barrier=true;}
 for(const c of own.creatures)if(c.V&&has(c,'REGENERAÇÃO')&&!c.regenBlocked){const amount=c.maxV-c.V;c.V=c.maxV;emit('regen',{target:c.id,amount});}
 for(const cmd of commands.filter(x=>x.round===round&&x.side===side)){
 const c=own.creatures.find(x=>x.id===cmd.id&&x.V>0);const slot=x=>['front','rear'].includes(x.row)&&nat(x.column)&&x.column<5;const occupied=x=>own.creatures.some(y=>y.V>0&&y.row===x.row&&y.column===x.column);
 if(['banish','silence','destroy-altar'].includes(cmd.type)){const pay=strictInventory?authorizeAbility(own,own.creatures.find(x=>x.id===cmd.sourceId),cmd.abilityId,cmd.type):()=>{};const owner=players[cmd.targetSide];if(!owner)throw Error('Invalid target side');if(cmd.type==='destroy-altar'){if(!owner.altar)throw Error('Missing altar');pay();owner.altar=false;owner.altarCharges=0;emit('altar-destroyed',{targetSide:cmd.targetSide});}else{const t=owner.creatures.find(x=>x.id===cmd.targetId&&x.V>0&&!x.shadows);if(!t)throw Error('Illegal effect target');if(cmd.type==='banish'){if(t.links?.length)throw Error('Unresolved banishment links');pay();owner.banished.push(t.id);t.V=0;t.ready=false;emit('banish',{target:t.id});}else{pay();if(has(t,'INDOMÁVEL')){emit('immune',{target:t.id,effect:'silence'});continue;}unlink(t,owner);t.traits=[];t.A=Math.max(0,t.baseA-t.weakness);t.D=Math.max(0,t.baseD-t.weakness);t.barrier=false;t.regenBlocked=false;emit('silence',{target:t.id});}}}
 else if(cmd.type==='link'){if(!c||!own.hand.includes(cmd.item))throw Error('Illegal link');if(strictInventory){const def=fixture.cardDefinitions?.[cmd.item];const bonus=linkBonus(def);if(!nat(def.cost)||def.cost>10||own.supplies<def.cost)throw Error('Link unavailable');own.supplies-=def.cost;c.A+=bonus.A;c.D+=bonus.D;}own.hand.splice(own.hand.indexOf(cmd.item),1);c.links.push(cmd.item);emit('link',{target:c.id,item:cmd.item});}
 else if(cmd.type==='recover'){const t=own.creatures.find(x=>x.id===cmd.id&&own.dead.includes(x.id));if(!t||!slot(cmd)||occupied(cmd))throw Error('Illegal recovery');if(strictInventory)authorizeAbility(own,own.creatures.find(x=>x.id===cmd.sourceId),cmd.abilityId,'recover')();const original=structuredClone(t.original);Object.assign(t,original,{row:cmd.row,column:cmd.column,A:t.baseA,D:t.baseD,V:t.maxV,traits:original.traits??[],links:[],weakness:0,ready:false,shadows:cmd.row==='rear',barrier:has(original,'ESCUDO DIVINO'),regenBlocked:false});own.dead.splice(own.dead.indexOf(t.id),1);emit('recover',{target:t.id});}
 else if(cmd.type==='move'&&c?.ready&&slot(cmd)&&!occupied(cmd)){c.row=cmd.row;c.column=cmd.column;c.ready=false;emit('move',{id:c.id,row:c.row,column:c.column});}
 else if(cmd.type==='swap'&&c?.ready){const b=own.creatures.find(x=>x.id===cmd.other&&x.V>0&&x.ready&&x!==c);if(!b)throw Error('Illegal swap');[c.row,b.row]=[b.row,c.row];[c.column,b.column]=[b.column,c.column];c.ready=b.ready=false;emit('swap',{id:c.id,other:b.id});}
 else if(cmd.type==='summon'){if(cmd.sourceId){const source=own.creatures.find(x=>x.id===cmd.sourceId&&x.V&&has(x,'CONVOCAR'));if(!source)continue;}const n=cmd.creature;const altar=cmd.payment==='altar';if(cmd.payment!==undefined&&!['altar','supplies'].includes(cmd.payment))throw Error('Invalid payment');if(cmd.sourceId&&n&&nat(cmd.cost)&&(occupied(n)||(altar?(!own.altar||own.altarCharges<2*cmd.cost):own.supplies<cmd.cost))){emit('summon-skipped',{id:n.id,reason:'resources-or-slot'});continue;}if(!n||typeof n.id!=='string'||!n.id||ids.has(n.id)||!slot(n)||occupied(n)||![n.A,n.D,n.V,cmd.cost].every(nat)||!n.V||Math.max(n.A,n.D,n.V,cmd.cost)>10||(altar?(!own.altar||own.altarCharges<2*cmd.cost):own.supplies<cmd.cost)||!validTraits(n)||!['hand','created'].includes(cmd.origin)||typeof cmd.charge!=='boolean')throw Error('Illegal summon');if(strictInventory){if(cmd.sourceId)throw Error('Strict CONVOCAR not yet supported');if(cmd.origin!=='hand'||!own.hand.includes(n.id))throw Error('Missing summon instance');const def=fixture.cardDefinitions?.[n.id];if(!def||def.cost!==cmd.cost||def.A!==n.A||def.D!==n.D||def.V!==n.V||JSON.stringify(def.traits??[])!==JSON.stringify(n.traits??[])||cmd.charge)throw Error('Unsupported summon definition');own.hand.splice(own.hand.indexOf(n.id),1);}if(altar)own.altarCharges-=2*cmd.cost;else own.supplies-=cmd.cost;ids.add(n.id);own.creatures.push({...n,original:structuredClone(n),links:[],weakness:0,baseA:n.A,baseD:n.D,maxV:n.maxV??n.V,barrier:has(n,'ESCUDO DIVINO'),ready:cmd.charge,shadows:n.row==='rear'});emit('summon',{id:n.id,cost:cmd.cost,payment:altar?'altar':'supplies',origin:cmd.origin});}
 else throw Error('Illegal command');
 check();
 }
 for(const c of own.creatures){
 if(!c.ready||!c.V)continue;
 c.ready=false;const limit=has(c,'MULT-ATAQUE II')?(has(c,'ATIRADOR')?c.attackLimit:3):1;
 for(let attack=0;attack<limit&&c.V&&winner===null;attack++){
 const target=legal(enemy)[0];if(!target&&attack>0&&enemy.castle===0)break;c.shadows=false;
 emit('attack',{attacker:c.id,target:target?.id??'castle'});
 if(target){
 const hit=damage(target,c.A,'damage');
 if(has(c,'DRENAR')&&hit>0){const heal=Math.min(hit,c.maxV-c.V);c.V+=heal;emit('heal',{target:c.id,amount:heal});}
 if(hit>0&&has(c,'DEBILITAR')){target.weakness++;target.A=Math.max(0,target.A-1);target.D=Math.max(0,target.D-1);emit('weaken',{target:target.id,A:target.A,D:target.D});}
 damage(c,has(c,'ATIRADOR')?0:target.D,'retaliation');
 if(!target.V)destroyed(target,enemy);if(!c.V)destroyed(c,own);
 if(c.V&&hit>0&&has(c,'FORTALECER II')){c.A+=2;c.D+=2;emit('strengthen',{target:c.id,A:c.A,D:c.D});}
 }else{
 const hit=Math.min(c.A,enemy.castle);enemy.castle-=hit;emit('castle-damage',{amount:hit,targetSide:1-side});if(!enemy.castle){winner=side;emit('victory',{winner});}break;
 }
 }
 }
 check();emit('turn-end');
 }
 }
 return {players,events,winner,policy,power:null,requiresCalibration:true};
}
