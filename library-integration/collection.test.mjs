import test from 'node:test'
import assert from 'node:assert/strict'
import {publicForgeEnvelope} from './public-card.mjs'
for (const type of ['Criatura','Magias','Itens','Construção']) {
 test('Coleção opcional e independente: '+type,()=>{
  const card={id:'demo',name:'Teste',type,faction:'Thay',alignment:'Luz'}
  const draft={data:{libraryCardId:'demo','Coleção':'Anterior'}}
  const {libraryCard,data}=publicForgeEnvelope(draft,{...card,collectionName:'  Os Purificadores  '})
  assert.deepEqual(libraryCard,{...card,collectionName:'Os Purificadores'})
  assert.equal(data['Coleção'],libraryCard.collectionName)
  const cleared=publicForgeEnvelope({data},{...libraryCard,collectionName:''})
  assert.deepEqual(cleared.libraryCard,card)
  assert.equal(cleared.data['Coleção'],undefined)
  assert.deepEqual(publicForgeEnvelope({data:{libraryCardId:'demo'}},card).libraryCard,card)
 })
}
