import test from 'node:test';
import assert from 'node:assert/strict';
import {costPreviewModel,mountCostPreview} from '../src/balance/cost-preview.mjs';
const card=Object.freeze({type:'creature',A:3,D:3,V:3,cost:7});
test('read-only preview exposes missing values and never changes official cost',()=>{
 const x=costPreviewModel({card,components:{PC:2,PH:3},manualCost:7});
 assert.deepEqual(x.missing,['PS','PE','PL']);assert.equal(x.PT,null);assert.equal(x.suggestedCost,null);assert.equal(x.intendedCost,7);assert.equal(x.officialCostAdjustment,null);assert.equal(card.cost,7);
});
test('complete scenario shows only experimental recommendation and PS/PE overlap blocks it',()=>{
 const c={PC:2,PH:3,PS:0,PE:0,PL:0};const result=costPreviewModel({card,components:c,manualCost:7});
 assert.equal(result.PT,14);assert.equal(result.suggestedCost,4);assert.equal(result.intendedCost,7);assert.equal(result.costDelta,-3);assert.equal(result.requiresReview,false);
 const overlap=costPreviewModel({card,components:{...c,PS:1,PE:1},manualCost:7});assert.equal(overlap.PT,null);assert.equal(overlap.suggestedCost,null);assert.equal(overlap.costDelta,null);assert.match(overlap.reasons.join(' '),/Sobreposição/);
});
test('preview DOM refresh does not mutate draft or create inputs',()=>{
 const old=globalThis.document;
 try{
  globalThis.document={createElement(tag){return {tagName:tag,children:[],textContent:'',attributes:{},append(...children){this.children.push(...children)},setAttribute(k,v){this.attributes[k]=v}}}};
  const host={children:[],append(x){this.children.push(x)}};const preview=mountCostPreview(host);const input={card,components:{PC:2,PH:3},manualCost:7};const before=JSON.stringify(input);preview.refresh(input);
  assert.equal(JSON.stringify(input),before);assert.equal(host.children.length,1);assert.equal(host.children[0].attributes['data-cost-preview'],'');
  assert.match(host.children[0].children.find(x=>Object.hasOwn(x.attributes,'data-cost-preview-result')).textContent,/Custo sugerido experimental: indisponível/);
  assert.ok(host.children[0].children.every(x=>x.tagName!=='input'));
 }finally{if(old===undefined)delete globalThis.document;else globalThis.document=old}
});

test('comparison handles higher, equal, missing and zero costs without mutating input',()=>{
 const c=Object.freeze({PC:2,PH:3,PS:0,PE:0,PL:0});
 assert.equal(costPreviewModel({card,components:c,manualCost:0}).costDelta,4);
 assert.equal(costPreviewModel({card,components:c,manualCost:4}).costDelta,0);
 assert.equal(costPreviewModel({card,components:c,manualCost:undefined}).costDelta,null);
 assert.equal(costPreviewModel({card,components:{PC:2,PH:3},manualCost:7}).costDelta,null);
 assert.equal(card.cost,7);assert.equal(c.PC,2);
});

import {evaluate} from '../src/balance/experimental-power.mjs';
import {buildCalculationMemory,replayCalculationMemory} from '../src/balance/calculation-memory.mjs';
test('weighted experimental PB is shared by cost and reproducible memory',()=>{const components={PC:2,PH:3,PS:0,PE:0,PL:0};const evaluation=evaluate(card,{...components,pbWeights:[2,1,1]});evaluation.pbProfile={id:'synthetic',revision:1,weights:[2,1,1]};assert.equal(evaluation.PT,17);assert.equal(costPreviewModel({card,components,manualCost:7,evaluation}).PT,17);const memory=buildCalculationMemory(evaluation,{A:3,D:3,V:3});assert.equal(memory.profileApplied,true);assert.equal(replayCalculationMemory(memory).consistent,true);assert.equal(card.cost,7);});
