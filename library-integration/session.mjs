import { githubAdapter } from './github.mjs';
import { publishAtomic } from './atomic.mjs';
import { publicForgeEnvelope } from './public-card.mjs';
import { externalizeAssets, hydrateAssets } from './assets.mjs';

let session;
let connecting;
let adminVerified=false;
function announceAdminChange(){
 if(typeof window!=='undefined')window.dispatchEvent(new Event('td-github-admin-change'));
}
export function clearSession(){session=undefined;adminVerified=false;announceAdminChange()}
export function sessionLogin(){return session?.login ?? null}
export function isAdminSession(){return adminVerified&&session?.login?.toLowerCase()==='lordsaruman'}

async function askToken(){
 const dialog=document.createElement('dialog'), form=document.createElement('form');
 form.method='dialog';
 const label=document.createElement('label');label.textContent='Autorização desta sessão · Token restrito a tharis-doom-library, Contents: Read and write. ';
 const input=document.createElement('input');input.type='password';input.autocomplete='off';label.append(input);
 const ok=document.createElement('button');ok.textContent='Conectar';ok.value='ok';
 const cancel=document.createElement('button');cancel.textContent='Cancelar';cancel.value='cancel';
 form.append(label,ok,cancel);dialog.append(form);document.body.append(dialog);
 try{
  return await new Promise(resolve=>{
   dialog.addEventListener('close',()=>resolve(dialog.returnValue==='ok'?input.value.trim():''),{once:true});
   dialog.showModal();
  });
 }finally{input.value='';dialog.remove()}
}

export async function connectSession(){
 if(session)return session.login;
 if(!connecting)connecting=(async()=>{
  const token=await askToken();
  if(!token)throw Error('Autenticação cancelada.');
  const adapter=githubAdapter(token), login=await adapter.verifyWriteAccess();
  session={adapter,login};
  return login;
 })().finally(()=>{connecting=undefined});
 return connecting;
}

export async function connectAdminSession(){
 await connectSession();
 try{
  const confirmed=await session.adapter.verifyAdminAccess();
  if(confirmed.toLowerCase()!==session.login.toLowerCase())throw Error('A identidade GitHub mudou durante a autenticação.');
  adminVerified=true;
  announceAdminChange();
  return confirmed;
 }catch(error){clearSession();throw error}
}

export async function publishVerified(adapter,draft,card,{approved=false}={}){
 if(approved!==true)throw Error('A publicação exige aprovação explícita.');
 const envelope=publicForgeEnvelope(draft,card);
 const {stored,assets}=await externalizeAssets(envelope);
 if(new TextEncoder().encode(JSON.stringify(stored,null,2)).length>900000){
  throw Error('Os metadados da carta excedem 900 kB.');
 }
 const sha=await publishAtomic(adapter,stored,{approved,assets});
 const readback=await adapter.readPublished(envelope.data.libraryCardId,sha);
 if(JSON.stringify(readback)!==JSON.stringify(stored))throw Error('A releitura da carta publicada divergiu.');
 const reopened=await hydrateAssets(readback,path=>adapter.readAsset(path,sha));
 return {sha,card:{...reopened.libraryCard,forgeData:reopened.data,approvalStatus:'approved'}};
}

export async function publishForgeCard(v,card,{approved=false}={}){
 if(approved!==true)throw Error('A publicação exige aprovação explícita.');
 await connectAdminSession();
 try{return await publishVerified(session.adapter,v,card,{approved})}
 catch(error){clearSession();throw error}
}
