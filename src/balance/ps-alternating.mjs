// Experimental conventional combat only, pre-deployed creatures without traits.
const nat=n=>Number.isSafeInteger(n)&&n>=0;
export function runAlternating(fixture,{rounds=3,policy='first-legal'}={}){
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
 const legal=p=>p.creatures.filter(c=>c.V>0&&(c.row==='front'||!p.creatures.some(a=>a.V>0&&a.row==='front'&&a.column===c.column)));
 for(round=1;round<=rounds&&winner===null;round++){
 for(side=0;side<2&&winner===null;side++){
 const own=players[side],enemy=players[1-side];own.supplies=Math.min(round,10);emit('turn-start',{supplies:own.supplies});
 for(const c of own.creatures)c.ready=c.V>0;
 for(const c of own.creatures){
 if(!c.ready||!c.V)continue;
 const target=legal(enemy)[0];c.ready=false;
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
