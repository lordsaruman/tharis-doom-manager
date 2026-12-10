import test from 'node:test';import assert from 'node:assert/strict';import {evaluate,thresholds} from '../src/balance/experimental-power.mjs';import {calculateScenario,normalizeScenario,reviewUncertainty} from '../src/balance/uncertainty-review.mjs';
const card={type:'creature',A:0,D:0,V:0,cost:7};const zero={PC:0,PH:0,PS:0,PE:0,PL:0};
test('all cost boundaries and monotonicity',()=>{for(const [i,n] of thresholds.entries()){assert.equal(evaluate(card,{...zero,PC:n}).suggestedCost,i+1);assert.equal(evaluate(card,{...zero,PC:n+.001}).suggestedCost,i===9?null:i+2)}let prev=0;for(let n=1;n<=68;n++){const c=evaluate(card,{...zero,PC:n}).suggestedCost;assert.ok(c>=prev);prev=c}assert.equal(card.cost,7)});
test('missing, zero, PL and overlap invariants',()=>{assert.equal(evaluate(card).PT,null);assert.equal(evaluate(card,zero).PT,0);assert.equal(evaluate(card,{...zero,PC:4,PL:2}).PT,2);assert.equal(evaluate(card,{...zero,PS:1,PE:1}).PT,null)});
test('scenario arithmetic agrees with engine',()=>{for(let n=0;n<20;n++){const v={PB:0,...zero,PC:n,PL:2};assert.equal(calculateScenario(v).PT,evaluate(card,v).PT)}assert.equal(calculateScenario({PB:0,...zero,PS:1,PE:1}).PT,null);assert.equal(calculateScenario({PB:0,...zero,PC:null}).PT,null)});

test('scenario sensitivity and residual declaration across component grid',()=>{
 for(const PB of [0,3,30])for(const PC of [0,1,7])for(const PH of [0,2])for(const PS of [0,3])for(const PE of [0,4])for(const PL of [0,2,80]){
  const v={PB,PC,PH,PS,PE,PL};const c={...card,A:PB/3,D:PB/3,V:PB/3};
  for(const residual of [false,true]){
   const a=calculateScenario(v,residual);const b=evaluate(c,{...v,peExcludesSynergy:residual});
   assert.equal(a.PT,b.PT);assert.deepEqual(a.missing,b.missing);
   if(a.PT!==null){assert.equal(calculateScenario({...v,PL:PL+1},residual).PT,a.PT-1);assert.equal(calculateScenario({...v,PC:PC+1},residual).PT,a.PT+1)}
   assert.equal(c.cost,7);
  }
 }
});
test('invalid and absent components cannot become zero',()=>{
 for(const k of ['PB','PC','PH','PS','PE','PL'])for(const bad of [null,undefined,NaN,Infinity,-1,'0']){
  const v={PB:0,...zero,[k]:bad};const r=calculateScenario(v);assert.equal(r.PT,null);assert.ok(r.missing.includes(k));
 }
 assert.equal(calculateScenario({PB:Number.MAX_VALUE,...zero,PC:Number.MAX_VALUE}).PT,null);
});

test('absent scenario object is not a zero scenario',()=>{for(const v of [null,undefined]){const r=calculateScenario(v);assert.equal(r.PT,null);assert.deepEqual(r.missing,['PB','PC','PH','PS','PE','PL']);assert.equal(r.overlapReview,false)}});

test('persisted scenarios preserve provenance and reject inconsistent calculations',()=>{const base={PT:3,assumption:' hypothesis ',source:' reference '};assert.deepEqual(normalizeScenario(base),{PT:3,assumption:'hypothesis',source:'reference',kind:'declared'});const components={PB:3,...zero};assert.equal(normalizeScenario({...base,components}).kind,'calculated');for(const bad of [null,{...base,source:' '},{...base,PT:4,components},{...base,kind:'calculated'},{...base,components:{...components,PS:1,PE:1}}])assert.equal(normalizeScenario(bad),null)});
test('large scenario ranges and malformed collections remain safe',()=>{const r=reviewUncertainty({},Array.from({length:200000},(_,PT)=>({PT})));assert.equal(r.scenarioCount,200000);assert.deepEqual(r.observedRange,{min:0,max:199999});assert.equal(reviewUncertainty({},null).scenarioCount,0);assert.equal(r.confidenceInterval,null);assert.equal(r.costAdjustment,null)});
