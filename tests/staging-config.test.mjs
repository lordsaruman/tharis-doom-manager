import test from 'node:test';
import assert from 'node:assert/strict';
import {parseWebConfig,validateWebConfig} from '../staging/web-config.mjs';

const web={projectId:'tharis-doom-staging',authDomain:'tharis-doom-staging.firebaseapp.com',
 apiKey:'AIza'+'x'.repeat(35),appId:'1:123:web:abc',messagingSenderId:'123'};

test('Staging extrai apenas os campos Web sem executar código',()=>{
 const snippet=JSON.stringify({...web,extra:true}).replaceAll('"','\'');
 assert.deepEqual(parseWebConfig('throw Error(); const cfg='+snippet),web);
});

test('Staging rejeita Beta, domínio externo e identificadores incompatíveis',()=>{
 for(const change of [{projectId:'tharis-doom-identity'},{authDomain:'elsewhere.invalid'},
  {messagingSenderId:'456'},{apiKey:''},{appId:'1:123:android:abc'}]){
  assert.throws(()=>validateWebConfig({...web,...change}),/inválido/);
 }
 assert.throws(()=>parseWebConfig(''),/inválido/);
});
