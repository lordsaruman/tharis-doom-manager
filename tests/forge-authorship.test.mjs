import test from 'node:test'
import assert from 'node:assert/strict'
import {directory} from '../identity-v1/directory.mjs'
import {publicForgeEnvelope} from '../library-integration/public-card.mjs'
import {publishAtomic} from '../library-integration/atomic.mjs'

const sha='a'.repeat(40)
function fixture(role='admin'){
 const docs=new Map()
 const firestore={
  doc:(_,path,id)=>path+'/'+id,
  getDocFromServer:async path=>{
   const row=docs.get(path)
   return {exists:()=>!!row,data:()=>row}
  },
  setDoc:async (path,row)=>docs.set(path,row),
  serverTimestamp:()=>1
 }
 let valid=true
 const account=directory({firestore,a:{currentUser:{displayName:'Nome'}}},
  {uid:'editor',profile:{role}},()=>{if(!valid)throw Error('Sessão alterada')})
 return {account,docs,logout:()=>{valid=false}}
}
test('New direct, submitted, re-edited and historic authors',async()=>{
 const {account,docs}=fixture()
 docs.set('cardReviews/r',{author:'creator'})
 docs.set('forgeAuthorship/e',{author:'first'})
 for(const [id,fresh,author] of [['r',true,'creator'],['e',false,'first'],['new',true,'editor'],['legacy',false,null]]){
  await (await account.prepareAuthor(id))(sha,fresh)
  assert.deepEqual(docs.get('forgeAuthorship/'+id),{author,editor:'editor',sha,updatedAt:1})
 }
})
test('Deny non-admin, invalid ID and stale session',async()=>{
 await assert.rejects(fixture('player').account.prepareAuthor('abc'))
 const {account,logout,docs}=fixture()
 await assert.rejects(account.prepareAuthor('../x'))
 const commit=await account.prepareAuthor('abc')
 logout()
 await assert.rejects(commit(sha,true))
 assert.equal(docs.size,0)
})
test('No private metadata in public envelope and newness from catalog snapshot',async()=>{
 const secret={createdBy:'private-uid',editor:'private-uid',author:'private-uid'}
 const env=publicForgeEnvelope({data:{libraryCardId:'abc',...secret}},{id:'abc',name:'Carta',...secret})
 assert.ok(!JSON.stringify(env).includes('private-uid'))
 const catalog={format:'tharis-library-catalog',version:1,cards:[]}
 const adapter={snapshot:async()=>({catalog,head:sha}),commit:async()=>sha}
 for(const fresh of [true,false]){
  let actual
  await publishAtomic(adapter,env,{approved:true,onStage:v=>{actual=v}})
  assert.equal(actual,fresh)
  if(fresh)catalog.cards.push({id:'abc',status:'approved',path:'cartas/abc.tharis.json'})
 }
})
