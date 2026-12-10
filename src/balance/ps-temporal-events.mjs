import {destruction} from './ps-controlled-events.mjs';
const nat=n=>Number.isSafeInteger(n)&&n>=0;
function requireNat(...ns){if(!ns.every(nat))throw Error('Invalid observation')}
export function defensiveRounds({maxLife,rounds},{shield=false,regen=false}={}){
 requireNat(maxLife);if(!maxLife||!Array.isArray(rounds))throw Error('Invalid fixture');
 let life=maxLife,barrier=shield,blocked=0,healed=0,received=0,survivalTurns=0;const trace=[];
 for(const r of rounds){
 if(!life)break;
 if(!Array.isArray(r.opponentDamage))throw Error('Missing adversary events');
 requireNat(...r.opponentDamage);
 if(shield)barrier=true;
 if(regen&&!r.regenBlocked){healed+=maxLife-life;life=maxLife}
 for(const hit of r.opponentDamage){if(!life||!hit)continue;if(barrier){barrier=false;blocked+=hit;continue}const loss=Math.min(life,hit);life-=loss;received+=loss}
 if(life)survivalTurns++;
 trace.push({life,barrier});
 }
 return {remainingLife:life,damageReceived:received,damageBlocked:blocked,healing:healed,survivalTurns,trace};
}
export function supplyRounds({bonus,cost,quantity,slots,rounds},{supply=false,summon=false}={}){
 requireNat(bonus,cost,quantity,slots);if(!Array.isArray(rounds))throw Error('Invalid rounds');
 let occupied=0,sourceAlive=true,created=0,cardsConsumed=0,remaining=0;const trace=[];
 for(let i=0;i<rounds.length;i++){
 const r=rounds[i];requireNat(r.opponentRemoves,r.cardsPlayed??0);
 remaining=Math.min(10,i+1)+(supply&&sourceAlive?bonus:0);
 const n=summon&&sourceAlive&&remaining>=cost?Math.min(slots-occupied,quantity):0;
 if(n){remaining-=cost;occupied+=n;created+=n}
 cardsConsumed+=r.cardsPlayed??0;
 occupied-=Math.min(occupied,r.opponentRemoves);
 if(r.destroySource)sourceAlive=false;
 trace.push({round:i+1,occupied,sourceAlive,remaining});
 }
 return {created,occupied,cardsConsumed,suppliesRemaining:remaining,trace};
}
export function destructionRounds({handSize,itemAvailable,charges,rounds},flags={}){
 requireNat(handSize,itemAvailable,charges);if(handSize>10||charges>10||!Array.isArray(rounds))throw Error('Invalid fixture');
 let itemsToHand=0,itemsToGrave=0,sacrificeTriggers=0,altarAlive=!!flags.altar;const trace=[];
 for(const r of rounds){
 requireNat(r.itemQuantity,r.otherDestroyed??0,r.cardsPlayed??0);
 if((r.cardsPlayed??0)>handSize)throw Error('Invalid hand expenditure');
 handSize-=r.cardsPlayed??0;
 const result=destruction({handSize,itemAvailable,itemQuantity:r.itemQuantity,charges,event:r.event,silenced:!!r.silenced},{...flags,altar:altarAlive});
 itemsToHand+=result.itemsToHand;itemsToGrave+=result.itemsToGrave;sacrificeTriggers+=result.sacrificeTriggers;
 handSize+=result.itemsToHand;itemAvailable-=result.itemsToHand+result.itemsToGrave;
 charges=altarAlive?Math.min(10,result.altarCharges+(r.otherDestroyed??0)):0;
 if(r.destroyAltar){altarAlive=false;charges=0}
 trace.push({handSize,itemAvailable,charges,altarAlive});
 }
 return {itemsToHand,itemsToGrave,sacrificeTriggers,altarCharges:charges,trace};
}
