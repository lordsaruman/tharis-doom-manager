import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewLimitation} from '../src/balance/limitation-review.mjs';
const e={restriction:'sacrifício',context:'rodada 2',comparison:'sem sacrifício',source:'playtest',burden:'perda de criatura',classification:'onerosa',excludesPH:true,excludesPE:true,benefitReviewed:true};
test('PL requires observed burden and non-overlap declarations',()=>{assert.equal(reviewLimitation(e).eligibleForReview,true);for(const k of ['excludesPH','excludesPE','benefitReviewed'])assert.equal(reviewLimitation({...e,[k]:false}).eligibleForReview,false);assert.equal(reviewLimitation({...e,burden:''}).eligibleForReview,false)});
test('compensated, irrelevant and indeterminate restrictions never receive automatic discount',()=>{for(const classification of ['compensada','irrelevante','indeterminada']){const r=reviewLimitation({...e,classification});assert.equal(r.eligibleForReview,false);assert.equal(r.power,null);assert.equal(r.requiresCalibration,true)}assert.equal(reviewLimitation({}).classification,'indeterminada')});
