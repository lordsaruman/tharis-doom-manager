// Experimental conventional combat only, pre-deployed creatures without traits.
const nat=n=>Number.isSafeInteger(n)&&n>=0;
export function runAlternating(fixture,{rounds=3,policy='first-legal',commands=[]}={}){
 if(!Number.isSafeInteger(rounds)||rounds<1||rounds>100||policy!=='first-legal'||!Array.isArray(fixture.players)||fixture.players.length!==2)throw Error('Invalid experiment');
 const players=structuredClone(fixture.players),ids=new Set(),events=[];
 for(const p of players){
 if(!nat(p.castle)||!p.castle||!Array.isArray(p.creatures))throw Error('Invalid player');
 const slots=new Set();
 for(const c of p.creatures){
 if(typeof c.id!=='string'||!c.id||ids.has(c.id)||!['front','rear'].includes(c.row)||!nat(c.column)||c.column>4||![c.A,c.D,c.V].every(nat)||!c.V||c.traits?.length)throw Error('Unsupported creature');
 const slot=c.row+':'+c.column;if(slots.has(slot))throw Error('Occupied slot');slots.add(slot);ids.add(c.id);c.ready=false;
 }
 p.supplies=0;
 }
 let round=0,side=0,winner=null;
 const emit=(type,data={})=>events.push({sequence:events.length+1,round,side,type,...data});
 const legal=p=>p.creatures.filter(c=>c.V>0&&!c.shadows&&(c.row==='front'||!p.creatures.some(a=>a.V>0&&a.row==='front'&&a.column===c.column)));
 for(round=1;round<=rounds&&winner===null;round++){
 for(side=0;side<2&&winner===null;side++){
 const own=players[side],enemy=players[1-side];own.supplies=Math.min(round,10);emit('turn-start',{supplies:own.supplies});
 for(const c of own.creatures){c.ready=c.V>0;c.shadows=false;}
 for(const cmd of commands.filter(x=>x.round===round&&x.side===side)){
 const c=own.creatures.find(x=>x.id===cmd.id&&x.V>0);const slot=x=>['front','rear'].includes(x.row)&&nat(x.column)&&x.column<5;const occupied=x=>own.creatures.some(y=>y.V>0&&y.row===x.row&&y.column===x.column);
 if(cmd.type==='move'&&c?.ready&&slot(cmd)&&!occupied(cmd)){c.row=cmd.row;c.column=cmd.column;c.ready=false;emit('move',{id:c.id,row:c.row,column:c.column});}
 else if(cmd.type==='swap'&&c?.ready){const b=own.creatures.find(x=>x.id===cmd.other&&x.V>0&&x.ready&&x!==c);if(!b)throw Error('Illegal swap');[c.row,b.row]=[b.row,c.row];[c.column,b.column]=[b.column,c.column];c.ready=b.ready=false;emit('swap',{id:c.id,other:b.id});}
 else if(cmd.type==='summon'){const n=cmd.creature;if(!n||typeof n.id!=='string'||!n.id||ids.has(n.id)||!slot(n)||occupied(n)||![n.A,n.D,n.V,cmd.cost].every(nat)||!n.V||Math.max(n.A,n.D,n.V,cmd.cost)>10||own.supplies<cmd.cost||n.traits?.length||!['hand','created'].includes(cmd.origin)||typeof cmd.charge!=='boolean')throw Error('Illegal summon');own.supplies-=cmd.cost;ids.add(n.id);own.creatures.push({...n,ready:cmd.charge,shadows:n.row==='rear'});emit('summon',{id:n.id,cost:cmd.cost,origin:cmd.origin});}
 else throw Error('Illegal command');
 }
 for(const c of own.creatures){
 if(!c.ready||!c.V)continue;
 const target=legal(enemy)[0];c.ready=false;c.shadows=false;
 emit('attack',{attacker:c.id,target:target?.id??'castle'});
 if(target){
 const hit=Math.min(c.A,target.V);target.V-=hit;emit('damage',{target:target.id,amount:hit});
 const loss=Math.min(c.V,target.D);c.V-=loss;emit('retaliation',{target:c.id,amount:loss});
 if(!target.V)emit('destroy',{target:target.id});if(!c.V)emit('destroy',{target:c.id});
 }else{
 const hit=Math.min(c.A,enemy.castle);enemy.castle-=hit;emit('castle-damage',{amount:hit,targetSide:1-side});if(!enemy.castle){winner=side;emit('victory',{winner});break}
 }
 }
 emit('turn-end');
 }
 }
 return {players,events,winner,policy,power:null,requiresCalibration:true};
}
