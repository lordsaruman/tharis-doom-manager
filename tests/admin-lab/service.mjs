// Test harness only. Never import this module into the hosted application.
import {initializeApp, deleteApp} from 'firebase-admin/app';
import {getFirestore, FieldValue} from 'firebase-admin/firestore';
import {createCommands} from '../../admin-service/commands.mjs';

const host='127.0.0.1:18487';
if(process.env.FIRESTORE_EMULATOR_HOST!==host) throw Error('Local emulator required');
const app=initializeApp({projectId:'demo-tharis'},'admin-lab');
const db=getFirestore(app);
db.settings({host,ssl:false});
export const close=()=>deleteApp(app);
const profile=uid=>db.collection('identityProfiles').doc(uid);
const lab=db.collection('adminTest').doc();
export const fixturePath=lab.path;
export const notificationId=id=>lab.id+'-'+id;
const actors=['fixture','writer','alice','bob'];
const ref=(name,id)=>lab.collection(name).doc(id);
export async function seed(){
 const batch=db.batch();
 for(const [i,uid] of actors.entries()){
  const role=['admin','collaborator','player','player'][i];
  batch.set(profile(uid),{legacyId:uid,role});
  batch.set(ref('directory',uid),{name:['Admin Teste','Equipe Teste','Alice Teste','Bob Teste'][i],role});
  batch.set(ref('wallets',uid),{target:uid,gold:0,inventory:{},revision:0});
 }
 await batch.commit();
}
export async function revoke(){await profile('fixture').update({role:'player'})}

export const session=createCommands(db,lab,actors);
