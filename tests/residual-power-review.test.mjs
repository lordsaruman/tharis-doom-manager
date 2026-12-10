import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewResidualPower} from '../src/balance/residual-power-review.mjs';
test('residual evidence is qualitative and excludes prior components',()=>{const e={id:'a',dimension:'tempo',evidence:'ação antecipada',excludesPC:true,excludesPH:true,excludesPS:true};const r=reviewResidualPower([e,{...e,id:'b',excludesPS:false}]);assert.deepEqual(r.rows.map(x=>x.eligibleForReview),[true,false]);assert.equal(r.power,null);assert.equal(r.requiresCalibration,true);assert.throws(()=>reviewResidualPower([e,e]));});
test('unsupported dimension and empty evidence are not eligible',()=>{assert.deepEqual(reviewResidualPower([{id:'a',dimension:'dano'},{id:'b',dimension:'territorio',evidence:' '}]).rows.map(x=>x.eligibleForReview),[false,false]);});
