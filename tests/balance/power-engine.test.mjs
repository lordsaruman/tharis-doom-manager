import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateBase} from '../../modules/balance/power-engine.mjs';
const card={type:'Criatura',attack:6,defense:5,life:8};
test('PB experimental',()=>assert.equal(evaluateBase(card).PB,19));
test('unknown components remain null',()=>{const r=evaluateBase(card);for(const k of ['PC','PH','PS','PE','PL','PT','suggestedCost','efficiency'])assert.equal(r[k],null)});
test('invalid or missing inputs',()=>{for(const attack of [null,undefined,-1,NaN,Infinity,'3',1.5])assert.equal(evaluateBase({...card,attack}).PB,null)});
test('other card types not evaluated',()=>assert.equal(evaluateBase({...card,type:'Magia'}).PB,null));
test('zero attributes remain valid',()=>assert.equal(evaluateBase({...card,attack:0,defense:0,life:0}).PB,0));

test('printed attributes range 0–10',()=>{for(const k of ['attack','defense','life'])assert.equal(evaluateBase({...card,[k]:11}).PB,null);assert.equal(evaluateBase({...card,attack:10,defense:10,life:10}).PB,30)});
