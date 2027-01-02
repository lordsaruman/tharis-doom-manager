import {accounts} from './accounts.mjs'
import {directory} from './directory.mjs'
// Only the audited admin batch can change a non-admin role. Wallets and inventory remain read-only.
export function workspace(client,identity,valid){
 const {uid,profile}=identity
 const {db,firestore:s}=client
 const staff=['admin','collaborator'].includes(profile.role),admin=profile.role==='admin'
 const assert=()=>{if(!valid()||client.a.currentUser?.uid!==uid)throw Error('Sessão alterada.')}
 const ref=path=>s.doc(db,...path.split('/'))
 const versions=new Map()
 const deckPath='identityProfiles/'+uid+'/preferences/decks'
 async function read(path,fallback){
  assert()
  const doc=await s.getDocFromServer(ref(path))
  assert()
  const data=doc.data()
  const rows=doc.exists()?JSON.parse(data.payload):fallback
  if(!Array.isArray(rows))throw Error('Formato incompatível.')
  versions.set(path,data?.revision??0)
  return rows
 }
 async function save(paths,rows){
  assert()
  const payload=JSON.stringify(rows)
  if(new TextEncoder().encode(payload).length>=950000)throw Error('Arquivo muito grande. Reduza as imagens.')
  const expected=paths.map(p=>versions.get(p))
  await s.runTransaction(db,async tx=>{
   const refs=paths.map(ref)
   const docs=await Promise.all(refs.map(r=>tx.get(r)))
   assert()
   if(docs.some((d,i)=>(d.data()?.revision??0)!==expected[i]))throw Error('Versão alterada. Reabra antes de salvar.')
   refs.forEach((r,i)=>tx.set(r,{revision:expected[i]+1,payload}))
  })
  assert()
  paths.forEach((p,i)=>versions.set(p,expected[i]+1))
 }
 return {
  uid,staff,admin,profile,valid,
  ...directory(client,identity,assert),
  ...accounts(client,identity,assert),
  async shop(defaults){
   const published=await read('storefront/published',defaults)
   const draft=staff?await read('storefront/draft',structuredClone(published)):[]
   return {published,draft}
  },
  saveShop(rows,publish){
   if(!staff||publish&&!admin)throw Error('Sem permissão para publicar a loja.')
   return save(publish?['storefront/draft','storefront/published']:['storefront/draft'],rows)
  },
  decks:()=>read(deckPath,profile.decks||[]),
  saveDecks:rows=>save([deckPath],rows),
  async markRead(items){
   assert()
   const batch=s.writeBatch(db)
   for(const item of items)if(!item.readAt)batch.update(ref('identityProfiles/'+uid+'/notifications/'+item.id),{readAt:s.serverTimestamp()})
   await batch.commit()
   assert()
  },
  async reviews(){
   assert()
   const snapshot=await s.getDocs(s.query(s.collection(db,'cardReviews'),s.where('status','==','pending'),s.limit(50)))
   assert()
   return snapshot.docs.map(d=>({id:d.id,author:d.data().author,payload:d.data().payload}))
  },
  async submit(data){
   assert()
   const payload=JSON.stringify(data)
   if(new TextEncoder().encode(payload).length>=950000)throw Error('A revisão privada aceita até 950 kB. Reduza a arte.')
   await s.setDoc(ref('cardReviews/'+crypto.randomUUID()),{payload,status:'pending',author:uid})
   assert()
  },
  async decide(id,sha=''){
   assert()
   if(!admin||!/^[-\w]{1,128}$/.test(id))throw Error('Revisão inválida.')
   await s.updateDoc(ref('cardReviews/'+id),{reviewer:uid,status:sha?'approved':'rejected',sha})
   assert()
  }
 }
}
