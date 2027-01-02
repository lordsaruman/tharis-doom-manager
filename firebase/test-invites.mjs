import assert from 'node:assert/strict'
import {initializeApp,deleteApp} from 'firebase/app'
import * as auth from 'firebase/auth'
import * as firestore from 'firebase/firestore'
import {initializeTestEnvironment} from '@firebase/rules-unit-testing'
import {accounts,redeem} from '../identity-v1/accounts.mjs'
import {readFileSync} from 'node:fs'

const projectId='demo-tharis'
const host=process.env.FIREBASE_AUTH_EMULATOR_HOST
if(!/^127\.0\.0\.1:\d+$/.test(host)||!/^127\.0\.0\.1:\d+$/.test(process.env.FIRESTORE_EMULATOR_HOST))throw Error('Local emulators only')
const env=await initializeTestEnvironment({projectId,firestore:{rules:readFileSync('firebase/firestore.rules','utf8')}})
const app=initializeApp({projectId,apiKey:'demo-key'})
const a=auth.getAuth(app)
auth.connectAuthEmulator(a,'http://'+host,{disableWarnings:true})
const email='invite-'+crypto.randomUUID()+'@example.com'
globalThis.location=new URL('https://localhost/tharis-doom-manager/')
try{
 await env.withSecurityRulesDisabled(ctx=>firestore.setDoc(firestore.doc(ctx.firestore(),'identityProfiles/admin'),{role:'admin',legacyId:'admin'}))
 const db=env.authenticatedContext('admin',{email_verified:true}).firestore()
 const service=accounts({a,auth,db,firestore},{uid:'admin',profile:{role:'admin'}},()=>{})
 await service.invite('Teste',email)
 const [invite]=(await service.pending()).filter(r=>r.email===email)
 assert.ok(invite)
 await service.manage(invite.id,false)
 const codes=await (await fetch('http://'+host+'/emulator/v1/projects/'+projectId+'/oobCodes')).json()
 const link=new URL(codes.oobCodes.filter(c=>c.email===email).at(-1).oobLink)
 const dest=new URL(link.searchParams.get('continueUrl'))
 assert.equal(dest.pathname,'/tharis-doom-manager/convite.html')
 assert.equal(dest.searchParams.get('invite'),invite.id)
 for(const key of ['mode','oobCode','apiKey'])dest.searchParams.set(key,link.searchParams.get(key))
 const cred=await auth.signInWithEmailLink(a,email,dest.href)
 assert.equal(cred.user.emailVerified,true)
 const userDb=firestore.getFirestore(app)
 const port=Number(process.env.FIRESTORE_EMULATOR_HOST.split(':')[1])
 firestore.connectFirestoreEmulator(userDb,'127.0.0.1',port)
 assert.equal((await redeem({db:userDb,firestore},cred.user,invite.id)).fresh,true)
 await assert.rejects(redeem({db:userDb,firestore},cred.user,invite.id))
 const password=crypto.randomUUID()
 await auth.updatePassword(cred.user,password)
 await auth.signOut(a)
 const signed=await auth.signInWithEmailAndPassword(a,email,password)
 const profile=(await firestore.getDoc(firestore.doc(userDb,'identityProfiles',signed.user.uid))).data()
 assert.deepEqual(profile,{legacyId:signed.user.uid,role:'player'})
 const row={id:signed.user.uid,role:'player'}
 await firestore.setDoc(firestore.doc(userDb,'forgeDirectory',row.id),{role:row.role,name:'Teste',lastSeen:firestore.serverTimestamp()})
 await service.changeRole(row,'collaborator')
 await assert.rejects(service.changeRole(row,'admin'))
 await service.changeRole({...row,role:'collaborator'},'player')
 assert.equal((await firestore.getDocFromServer(firestore.doc(userDb,'identityProfiles',row.id))).data().role,'player')
 console.log('Role change and restore passed')
 console.log('Invite, resend, verified claim, replay denial and password login passed')
}finally{await env.cleanup();await deleteApp(app)}
