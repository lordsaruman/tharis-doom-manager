// Test harness only. Never import this module into the hosted application.
import {initializeApp, deleteApp} from 'firebase-admin/app';
import {getFirestore, FieldValue} from 'firebase-admin/firestore';
import {createHash} from 'node:crypto';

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
const tables=['directory','inbox','missions','medals','posts','imports','wallets','access','audit','visuals'];
const ref=(name,id)=>lab.collection(name).doc(id);
const stamp=()=>FieldValue.serverTimestamp();
function requireThat(ok,reason='forbidden'){if(!ok)throw Error(reason)}
function text(value,max=500){
 requireThat(typeof value==='string'&&value.trim().length>0&&value.length<=max,'invalid text');
 return value.trim();
}
function key(value){
 requireThat(typeof value==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(value),'invalid key');
 return value;
}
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

// A fixture represents a verified server context, never a role supplied in a payload.
export function session(uid,verified=true){
 requireThat(actors.includes(uid));
 return async function command(op,data={}){
  requireThat(verified===true);
  return db.runTransaction(async tx=>{
   const user=(await tx.get(profile(uid))).data();
   requireThat(user?.legacyId===uid&&['admin','player','collaborator'].includes(user.role));
   const admin=user.role==='admin',staff=admin||user.role==='collaborator';
   if(op==='list'){
    const table=data.table;
    requireThat(tables.includes(table));
    let query=lab.collection(table);
    if(!admin){
     if(table==='inbox'&&!staff)query=query.where('owner','==',uid);
     else if(table==='missions'&&staff)query=query.where('target','==',uid);
     else if(table==='posts')query=query.where('state','==','published');
     else if(['wallets','medals'].includes(table))query=query.where('target','==',uid);
     else requireThat(table==='inbox'&&staff);
    }
    if(['audit','access'].includes(table))query=query.orderBy('at','desc');
    return (await tx.get(query.limit(50))).docs.map(d=>({id:d.id,...d.data()}));
   }
   const id=key(data.id);
   if(!['access','message'].includes(op))requireThat(op==='reply'?staff:op==='purchase'?data.target===uid:admin);
   const fingerprint=createHash('sha256').update(JSON.stringify([uid,op,data])).digest('hex');
   const receipt=ref('audit',id);
   const prior=(await tx.get(receipt)).data();
   if(prior){
    requireThat(prior.fingerprint===fingerprint,'operation conflict');
    return 'duplicate';
   }
   let subject=uid;
   if(op==='access'){
    requireThat(['enter','exit'].includes(data.event),'invalid event');
    tx.create(ref('access',id),{uid,event:data.event,at:stamp()});
   }else if(op==='message'){
    tx.create(ref('inbox',id),{owner:uid,message:text(data.body),state:'open'});
   }else if(op==='reply'){
    const target=ref('inbox',key(data.message));
    const item=(await tx.get(target)).data();
    requireThat(item?.state==='open','message unavailable');
    subject=item.owner;
    tx.update(target,{reply:text(data.body),author:uid,state:'answered'});
    tx.create(profile(subject).collection('notifications').doc(notificationId(id)),{body:'Resposta da equipe',message:data.message,readAt:null});
   }else{
    if(op==='draft'){
     tx.create(ref('posts',id),{title:text(data.title,120),body:text(data.body,4000),state:'draft',author:uid});
    }else if(op==='publish'){
     const post=ref('posts',key(data.post));
     requireThat((await tx.get(post)).data()?.state==='draft','invalid state');
     tx.update(post,{state:'published',at:stamp()});
     subject=data.post;
    }else if(op==='stage'){
     const cards=data.cards;
     requireThat(Array.isArray(cards)&&cards.length>0&&cards.length<=100,'invalid batch');
     const preview=cards.map(c=>({id:key(c.id),name:text(c.name,150)}));
     requireThat(new Set(preview.map(c=>c.id)).size===preview.length,'duplicate card');
     tx.create(ref('imports',id),{preview,state:'preview',author:uid});
    }else if(op==='visual'){
     requireThat(['front','back'].includes(data.slot)&&['sample-a','sample-b'].includes(data.asset),'invalid sample');
     tx.set(ref('visuals',data.slot),{asset:data.asset,author:uid});
    }else{
     subject=key(data.target);
     requireThat(actors.includes(subject),'unknown target');
     const target=(await tx.get(profile(subject))).data();
     requireThat(target?.legacyId===subject);
     if(op==='mission'||op==='medal'){
      if(op==='mission')requireThat(target.role==='collaborator');
      tx.create(ref(op==='mission'?'missions':'medals',id),{target:subject,label:text(data.label,120),author:uid});
     }else if(op==='grant'||op==='purchase'){
      requireThat(target.role==='player');
      const wallet=ref('wallets',subject);
      const current=(await tx.get(wallet)).data();
      requireThat(Number.isSafeInteger(data.amount)&&data.amount>0&&data.amount<=10000,'invalid amount');
      const gold=current.gold+(op==='grant'?data.amount:-data.amount);
      requireThat(Number.isSafeInteger(gold)&&gold>=0,'insufficient funds');
      const inventory={...current.inventory};
      if(op==='purchase'){
       requireThat(data.item==='sample-pack'&&data.amount===5,'invalid sample price');
       inventory['sample-pack']=(inventory['sample-pack']||0)+1;
      }
      tx.update(wallet,{gold,inventory,revision:current.revision+1});
      tx.create(ref('ledger',id),{target:subject,before:current.gold,after:gold,op,actor:uid,at:stamp()});
     }else throw Error('unknown operation');
    }
   }
   tx.create(receipt,{op,uid,subject,fingerprint,at:stamp()});
   return 'saved';
  });
 };
}
