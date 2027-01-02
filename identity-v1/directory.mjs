// Private metadata only. Never serialize Firebase identifiers into public cards.
export function directory(client, identity, assert) {
 const {firestore:s,db,a}=client
 const {uid,profile}=identity
 const admin=profile.role==='admin'
 const ref=(path,id)=>s.doc(db,path,id)
 async function list(path){
  assert()
  if(!admin)throw Error('Somente administração.')
  const rows=await s.getDocsFromServer(s.collection(db,path))
  assert()
  return rows.docs.map(d=>({...d.data(),id:d.id}))
 }
 return {
  async syncName(login=false){
   assert()
   const name=String(a.currentUser.displayName||profile.displayName||profile.display_name||'Jogador').trim().slice(0,80)
   const target=ref('forgeDirectory',uid)
   const old=(await s.getDocFromServer(target)).data()
   assert()
   if(login||old?.name!==name||old?.role!==profile.role){
    await s.setDoc(target,{name,role:profile.role,lastSeen:s.serverTimestamp()})
    assert()
   }
  },
  members:()=>list('forgeDirectory'),
  authors:()=>list('forgeAuthorship'),
  async prepareAuthor(id){
   assert()
   if(!admin||!/^[-\w]{1,128}$/.test(id))throw Error('Publicação inválida.')
   const target=ref('forgeAuthorship',id)
   const review=ref('cardReviews',id)
   const [old,submission]=await Promise.all([target,review].map(r=>s.getDocFromServer(r)))
   assert()
   const author=submission.data()?.author??uid
   return async (sha,isNew)=>{
    assert()
    // Existing catalog entries without evidence stay unattributed.
    const creator=old.exists()?old.data().author:(submission.exists()||isNew?author:null)
    await s.setDoc(target,{author:creator,editor:uid,sha,updatedAt:s.serverTimestamp()})
    assert()
    return creator
   }
  }
 }
}
