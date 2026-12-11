import test from 'node:test';
import assert from 'node:assert/strict';
import {integrateCost} from '../src/balance/cost-integration.mjs';
const card=Object.freeze({type:'creature',A:3,D:3,V:3,cost:7});
const components=Object.freeze({PC:2,PH:3,PS:0,PE:0,PL:0});
test('integrates six powers without modifying intended or official cost',()=>{const r=integrateCost(card,components,7);assert.equal(r.evaluation.PT,14);assert.equal(r.evaluation.suggestedCost,4);assert.equal(r.intendedCost,7);assert.equal(r.officialCostAdjustment,null);assert.equal(card.cost,7)});
test('preserves missing values, zero and overlap review',()=>{assert.equal(integrateCost(card,null,0).evaluation.PT,null);assert.equal(integrateCost(card,components,0).intendedCost,0);assert.equal(integrateCost(card,{...components,PS:1,PE:1},7).evaluation.PT,null);assert.equal(integrateCost(card,components,'7').intendedCost,null)});
