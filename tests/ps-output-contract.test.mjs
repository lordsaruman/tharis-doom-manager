import test from 'node:test';
import assert from 'node:assert/strict';
import {executeExperiment} from '../src/balance/ps-executor.mjs';
test('PS rejects unknown family and missing observation windows',()=>{
 assert.throws(()=>executeExperiment({id:'unknown',fixture:{}}));
 assert.throws(()=>executeExperiment({id:'PS01',fixture:{}}));
});
test('PS rejects unapproved execution policy',()=>{
 assert.throws(()=>executeExperiment({id:'PS01',fixture:{turns:[{}]},policy:'unapproved'}));
});

import {evaluate} from '../src/balance/experimental-power.mjs';
test('positive PS and PE require explicit residual PE declaration',()=>{const card={type:'creature',A:4,D:4,V:4};const components={PC:0,PH:0,PS:2,PE:3,PL:0};const blocked=evaluate(card,components);assert.equal(blocked.PT,null);assert.equal(blocked.suggestedCost,null);assert.equal(blocked.overlapReview,true);assert.equal(evaluate(card,{...components,peExcludesSynergy:true}).PT,17);assert.equal(evaluate(card,{...components,PS:0}).PT,15);});
