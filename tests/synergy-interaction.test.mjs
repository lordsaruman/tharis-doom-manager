import test from 'node:test';
import assert from 'node:assert/strict';
import {synergyInteraction} from '../src/balance/synergy-interaction.mjs';
const sample={base:2,x:4,y:5,combined:9,metric:'synthetic'};
test('positive incremental interaction',()=>{const r=synergyInteraction(sample);assert.equal(r.interaction,2);assert.equal(r.classification,'positive');assert.equal(r.power,null);assert.equal(r.requiresCalibration,true)});
test('additive and negative interaction',()=>{assert.equal(synergyInteraction({...sample,combined:7}).classification,'additive');assert.equal(synergyInteraction({...sample,combined:6}).interaction,-1)});
test('missing or invalid observations remain pending',()=>{for(const patch of [{base:null},{x:'4'},{y:Infinity},{combined:NaN},{metric:''}])assert.equal(synergyInteraction({...sample,...patch}).interaction,null)});
test('zero observations valid and overflow rejected',()=>{assert.equal(synergyInteraction({base:0,x:0,y:0,combined:0,metric:'synthetic'}).interaction,0);assert.equal(synergyInteraction({...sample,combined:Number.MAX_VALUE,x:-Number.MAX_VALUE}).interaction,null)});
