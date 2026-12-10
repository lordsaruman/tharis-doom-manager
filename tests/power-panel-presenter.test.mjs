import test from 'node:test';
import assert from 'node:assert/strict';
import { formatPowerSummary, formatPowerResult } from '../src/balance/power-panel-presenter.mjs';
test('summary preserves pending and zero',()=>{assert.equal(formatPowerSummary('PH',{total:null,rows:[{value:null}]}),'PH individual: pendente · 0/1 avaliadas');assert.equal(formatPowerSummary('PC',{total:0,rows:[{value:0}]}),'PC individual: 0 · 1/1 avaliadas')});
test('result preserves JSON and manual cost',()=>{const r={PT:14,suggestedCost:4};assert.equal(formatPowerResult(r,7),JSON.stringify(r,null,2)+'\nCusto previsto: 7');assert.equal(formatPowerResult(r,''),JSON.stringify(r,null,2)+'\nCusto previsto: —')});
