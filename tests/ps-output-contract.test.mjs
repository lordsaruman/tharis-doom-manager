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
