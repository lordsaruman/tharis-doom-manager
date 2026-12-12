import test from 'node:test';import assert from 'node:assert/strict';import {structuredPH} from '../src/balance/structured-ph.mjs';import {createCoefficientProfile,editCoefficient} from '../src/balance/coefficient-profile.mjs';
const state={effectId:'damage',triggerId:'field.enter',values:{'Frequência':'Na entrada','Duração':'Instantâneo','Cobertura':'Individual','Quantidade de alvos':'1','Método de seleção':'determinado',Intensidade:'3'}};
test('explicit simple effect uses experimental profile and rejects ambiguous cases',()=>{assert.equal(structuredPH(state).value,3);const p=editCoefficient(createCoefficientProfile('test'),'PH.efeitos.dano',2,'synthetic');assert.equal(structuredPH(state,p).value,6);assert.equal(structuredPH({...state,values:{...state.values,'Condição 1':'conditional'}}),null);assert.equal(structuredPH({...state,additionalEffects:[{}]}),null);assert.equal(structuredPH({...state,values:{...state.values,Intensidade:''}}),null);});

test('explicit multiple targets and selected range use existing experimental factors',()=>{const x=structuredPH({...state,values:{...state.values,Cobertura:'Múltiplos','Quantidade de alvos':'2','Método de seleção':'escolhido'}});assert.equal(x.value,3*2*1.2);assert.equal(structuredPH({...state,effectId:'draw'}).value,9);});

import {compoundPH} from '../src/balance/structured-ph.mjs';
test('compound groups distinguish cumulative, choice, random and conditional effects',()=>{
 const e=(id,probability=1)=>({id,state,probability});
 assert.equal(compoundPH([{mode:'cumulative',effects:[e('a'),e('b',0.5)]}]).value,4.5);
 assert.equal(compoundPH([{mode:'choice',effects:[e('a'),e('b')]}]).value,3);
 assert.equal(compoundPH([{mode:'random',effects:[e('a',0.4),e('b',0.6)]}]).value,3);
 assert.equal(compoundPH([{mode:'random',effects:[e('a',0.4)]}]),null);
 assert.equal(compoundPH([{mode:'cumulative',effects:[e('a'),e('a')]}]),null);
});

import {configuredCompoundPH} from '../src/balance/structured-ph.mjs';
test('M02 compound configuration requires explicit confirmation and probabilities',()=>{
 const draft={...state,additionalEffects:[{slot:1,effectId:'heal',intensity:'2',frequency:'Na entrada',duration:'Instantâneo'}]};
 const config={confirmed:true,rows:[{id:'primary',group:'a',mode:'cumulative',probability:1},{id:'1',group:'a',mode:'cumulative',probability:0.5}]};
 assert.equal(configuredCompoundPH(draft,config).value,3.7);
 assert.equal(configuredCompoundPH(draft,{...config,confirmed:false}),null);
 assert.equal(configuredCompoundPH(draft,{...config,rows:[config.rows[0],{...config.rows[1],probability:null}]}),null);
});
