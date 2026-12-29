import test from 'node:test'
import assert from 'node:assert/strict'
import {evaluate,extract} from './peo-window.mjs'
const now=1800000000000, reset=now/1000+600
const point=(used,extra={})=>({minutes:300,used,time:now,reset,...extra})
test('limiares inclusivos e apenas o mais alto',()=>{
 for(const [used,level] of [[0,0],[39.9,0],[40,40],[59,40],[60,60],[74,60],[75,75],[84,75],[85,85],[94,85],[95,95],[100,95]]){
  const r=evaluate([point(used)],now)
  assert.equal(r.level,level)
  assert.equal(r.avisar,level>0)
 }
})
test('última leitura de 300 min sem somar sessões ou semana',()=>{
 const r=evaluate([point(90,{time:now-1}),point(43),point(99,{minutes:10080})],now)
 assert.equal(r.usado,43)
})
test('renovação, repetição e salto entre faixas',()=>{
 const seen=[{reset:reset-1,level:75}]
 assert.equal(evaluate([point(80)],now,seen).avisar,false)
 assert.equal(evaluate([point(96)],now,seen).avisar,true)
 assert.equal(evaluate([point(80)],reset*1000,seen).status,'indisponível')
 assert.equal(evaluate([point(42,{time:now+610000,reset:reset+18000})],now+610000,seen).avisar,true)
})
test('dados ausentes, anteriores ou inválidos não geram alertas',()=>{
 for(const x of [[],[point(110)],[point(null)],[point(98,{time:now-601000})],[point(99,{time:now+100})]]){
  assert.ok(!evaluate(x,now).avisar)
 }
})
test('extrai somente indicadores de cinco horas',()=>{
 const line=JSON.stringify({timestamp:new Date(now).toISOString(),payload:{type:'token_count',rate_limits:{
  secondary:{used_percent:43,window_minutes:300,resets_at:reset},
  primary:{used_percent:99,window_minutes:10080,resets_at:reset+300000}}}})
 assert.deepEqual(extract(line),[point(43)])
 assert.deepEqual(extract('incompleto'),[])
})
