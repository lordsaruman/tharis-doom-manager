import {initializeTestEnvironment,assertFails,assertSucceeds} from '@firebase/rules-unit-testing'
import {doc,setDoc,getDoc,updateDoc,serverTimestamp,writeBatch} from 'firebase/firestore'
import {readFileSync} from 'node:fs'
const env=await initializeTestEnvironment({projectId:'demo-tharis',firestore:{rules:readFileSync('firebase/firestore.rules','utf8')}})
try{
 const roles=['admin','collaborator','player']
 await env.withSecurityRulesDisabled(async c=>{
  const db=c.firestore()
  for(const role of roles)await setDoc(doc(db,'identityProfiles',role),{role,legacyId:role})
  await setDoc(doc(db,'identityProfiles/player/notifications/n'),{body:'test'})
 })
 const [a,c,p,u]=[...roles,'unverified'].map(uid=>env.authenticatedContext(uid==='unverified'?'admin':uid,{email_verified:uid!=='unverified'}).firestore())
 const data={revision:1,payload:'[]'},draft='storefront/draft',pub='storefront/published'
 const put=(db,path,v=data)=>setDoc(doc(db,path),v)
 const get=(db,path)=>getDoc(doc(db,path))
 const no=assertFails,yes=assertSucceeds
 await no(get(env.unauthenticatedContext().firestore(),pub))
 await no(get(u,draft))
 await no(get(p,draft))
 await no(put(p,draft))
 await yes(put(c,draft))
 await no(put(c,pub))
 await no(put(a,draft))
 const batch=writeBatch(a)
 batch.set(doc(a,draft),{...data,revision:2})
 batch.set(doc(a,pub),data)
 await yes(batch.commit())
 await yes(get(p,pub))
 const fresh=env.authenticatedContext('newuser',{email_verified:true,firebase:{sign_in_provider:'password'}}).firestore()
 const initial={legacyId:'newuser',role:'player'}
 await no(put(fresh,'identityProfiles/newuser',{...initial,role:'admin'}))
 await yes(put(fresh,'identityProfiles/newuser',initial))
 await no(put(fresh,'identityProfiles/newuser',{...initial,role:'collaborator'}))
 const decks='identityProfiles/player/preferences/decks'
 await yes(put(p,decks))
 await no(get(a,decks))
 await no(put(c,decks))
 await no(put(p,decks))
 await no(put(p,'identityProfiles/player',{role:'admin'}))
 await no(put(a,'wallets/player'))
 await no(put(a,'collection/player'))
 const n='identityProfiles/player/notifications/n'
 await no(get(c,n))
 await no(updateDoc(doc(p,n),{body:'changed'}))
 await yes(updateDoc(doc(p,n),{readAt:serverTimestamp()}))
 const r='cardReviews/fixture',item={status:'pending',author:'collaborator',payload:'{}'}
 await no(put(p,r,item))
 await yes(put(c,r,item))
 await no(get(p,r))
 const review={status:'approved',reviewer:'admin',sha:'a'.repeat(40)}
 await no(updateDoc(doc(c,r),review))
 await no(updateDoc(doc(a,r),{...review,payload:'changed'}))
 await yes(updateDoc(doc(a,r),review))
 await no(updateDoc(doc(a,r),{...review,status:'rejected',sha:''}))
 const member={role:'player',name:'Jogador',lastSeen:serverTimestamp()},path='forgeDirectory/player'
 await no(put(p,path,{...member,role:'admin'}))
 await no(put(p,path,{...member,email:'private'}))
 await no(put(p,path,{...member,lastSeen:null}))
 await yes(put(p,path,member))
 await yes(get(a,path))
 await no(get(c,path))
 await no(put(a,path,member))
 const record={author:'collaborator',editor:'admin',sha:review.sha,updatedAt:serverTimestamp()}
 const link='forgeAuthorship/fixture'
 await no(put(c,link,record))
 await no(put(a,link,{...record,author:'admin'}))
 await yes(put(a,link,record))
 await no(get(p,link))
 await no(put(a,link,{...record,author:null}))
 await yes(put(a,link,{...record,sha:'b'.repeat(40)}))
 await no(put(a,'forgeAuthorship/direct',record))
 await yes(put(a,'forgeAuthorship/direct',{...record,author:'admin'}))
 await yes(put(a,'forgeAuthorship/legacy',{...record,author:null}))
 console.log('Firestore isolation passed')
}finally{await env.cleanup()}
