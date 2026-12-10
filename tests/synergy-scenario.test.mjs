import test from 'node:test';import assert from 'node:assert/strict';import {evaluateScenario} from '../src/balance/synergy-scenario.mjs';
const context={round:'1',position:'frente',cost:'3',opponent:'teste',availableLife:'8',effectX:'X',effectY:'Y'};
test('complete context preserves raw result without calibration',()=>{const r=evaluateScenario({context,metric:'dano',base:2,x:4,y:5,combined:9});assert.equal(r.interaction,2);assert.equal(r.power,null);assert.deepEqual(r.missingContext,[])});
test('missing context blocks result',()=>{const r=evaluateScenario({context:{...context,opponent:''},metric:'dano',base:2,x:4,y:5,combined:9});assert.equal(r.interaction,null);assert.deepEqual(r.missingContext,['opponent'])});
