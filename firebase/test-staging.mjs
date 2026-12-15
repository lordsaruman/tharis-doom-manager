import {initializeTestEnvironment,assertFails,assertSucceeds} from '@firebase/rules-unit-testing';
import {doc,collection,getDocs,getDoc,setDoc,updateDoc,deleteDoc,serverTimestamp} from 'firebase/firestore';
import {readFileSync} from 'node:fs';
if(process.env.FIRESTORE_EMULATOR_HOST!=='127.0.0.1:18487') throw Error('Local emulator required');
const env=await initializeTestEnvironment({projectId:'demo-tharis',firestore:{rules:readFileSync('firebase/staging.rules','utf8')}});
try{
 const roles=['admin','collaborator','player'];
 await env.withSecurityRulesDisabled(async ctx=>{
  const db=ctx.firestore();
  for(const role of roles)await setDoc(doc(db,'identityProfiles',role),{legacyId:role,role});
  await setDoc(doc(db,'identityProfiles/bad'),{legacyId:'admin',role:'admin'});
  await setDoc(doc(db,'identityProfiles/player/notifications/n'),{body:'fixture',readAt:null});
 });
 const [a,c,p,b,m]=[...roles,'bad','missing'].map(uid=>env.authenticatedContext(uid,{email_verified:true}).firestore());
 const u=env.authenticatedContext('admin',{email_verified:false}).firestore();
 const anon=env.unauthenticatedContext().firestore();
 const read=(db,path)=>getDoc(doc(db,path)),no=assertFails,yes=assertSucceeds;
 const admin='identityProfiles/admin',player='identityProfiles/player',n=player+'/notifications/n';
 await yes(read(a,admin));await yes(read(p,player));await yes(read(m,'identityProfiles/missing'));
 await no(read(b,'identityProfiles/bad'));await no(read(p,admin));await no(read(a,player));await no(read(u,admin));
 for(const db of [a,c,p,b,u,m,anon]){
  await no(getDocs(collection(db,'identityProfiles')));
  for(const path of ['adminWorkspace/staging/audit/x','adminWorkspace/staging/wallets/player','identityProfiles/player/private/coins']){
   await no(read(db,path));await no(setDoc(doc(db,path),{role:'admin'}));
  }
  for(const path of [admin,player,'storefront/draft','storefront/published','cardReviews/x',player+'/preferences/decks'])
   await no(setDoc(doc(db,path),{role:'admin'}));
 }
 for(const db of [p,u,b,m,anon]){await no(read(db,'storefront/draft'));await no(getDocs(collection(db,'cardReviews')))}
 for(const db of [a,c]){await yes(read(db,'storefront/draft'));await yes(getDocs(collection(db,'cardReviews')))}
 await yes(read(p,'storefront/published'));await no(read(m,'storefront/published'));await no(read(anon,'storefront/published'));
 await yes(read(p,player+'/preferences/decks'));await no(read(c,player+'/preferences/decks'));
 await yes(read(p,n));await no(read(c,n));await no(updateDoc(doc(a,n),{readAt:serverTimestamp()}));
 await no(updateDoc(doc(p,n),{body:'alterado'}));await no(updateDoc(doc(p,n),{readAt:1}));
 await yes(updateDoc(doc(p,n),{readAt:serverTimestamp()}));await no(deleteDoc(doc(p,n)));
 console.log('PASS staging profile, notification, staff and administrative isolation');
}finally{await env.cleanup()}
