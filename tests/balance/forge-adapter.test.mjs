import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateForgeDraft} from '../../modules/balance/forge-adapter.mjs';
const draft={'Tipo de Carta':'Criatura',Ataque:'6',Defesa:'5',Vida:'8',unknown:'preserve'};
test('maps current forge fields without mutating draft',()=>{const before=JSON.stringify(draft);assert.equal(evaluateForgeDraft(draft).PB,19);assert.equal(JSON.stringify(draft),before)});
test('blank and missing attributes are not zero',()=>{for(const Ataque of ['', ' ', undefined, null])assert.equal(evaluateForgeDraft({...draft,Ataque}).PB,null)});
test('explicit zero is valid',()=>assert.equal(evaluateForgeDraft({...draft,Ataque:'0'}).PB,13));
test('missing or other type remains unevaluated',()=>{for(const type of ['',undefined,'Magias'])assert.equal(evaluateForgeDraft({...draft,'Tipo de Carta':type}).PB,null)});
