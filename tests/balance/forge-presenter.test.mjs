import test from 'node:test';
import assert from 'node:assert/strict';
import {refreshBasePower} from '../../modules/balance/forge-presenter.mjs';
test('updates output without modifying draft',()=>{const output={textContent:''};const draft=Object.freeze({'Tipo de Carta':'Criatura',Ataque:'6',Defesa:'5',Vida:'8'});assert.equal(refreshBasePower(output,draft).PB,19);assert.equal(output.textContent,'19');refreshBasePower(output,{...draft,Ataque:'0'});assert.equal(output.textContent,'13');refreshBasePower(output,{...draft,Ataque:''});assert.equal(output.textContent,'—');});
test('missing draft is not evaluated',()=>{const output={textContent:'19'};assert.equal(refreshBasePower(output,null).PB,null);assert.equal(output.textContent,'—');});
