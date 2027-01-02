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
 dialog.style.cssText='box-sizing:border-box;width:min(92vw,440px);padding:24px;background:#201a1b;color:#f1d9a4;border:1px solid #a48147;border-radius:10px'
 form.style.cssText='display:grid;gap:14px;line-height:1.45'
 const title=document.createElement('strong');title.textContent='Autorizar Biblioteca';title.style.fontSize='21px'
 const info=document.createElement('div');info.textContent='O rascunho está salvo. Para enviar, autorize a escrita no GitHub nesta aba. A autorização fica somente na memória até recarregar ou sair.'
 const help=document.createElement('a');help.href='https://github.com/settings/personal-access-tokens';help.target='_blank';help.rel='noopener noreferrer';help.style.color='#f1d9a4';help.textContent='Conferir permissões no GitHub ↗'
 const label=document.createElement('label');label.textContent='Token de lordsaruman · tharis-doom-library · Contents: Read and write'
 form.append(title,info,help)
 const input=document.createElement('input');input.type='password';input.autocomplete='off';input.style.cssText='box-sizing:border-box;width:100%;margin-top:8px;padding:10px';label.append(input);
 const ok=document.createElement('button');ok.textContent='Autorizar e continuar';ok.style.cssText='padding:10px;background:#edce87;color:#271c13';ok.value='ok';
 const cancel=document.createElement('button');cancel.textContent='Voltar à Forja';cancel.value='cancel';
 form.append(label,ok,cancel);dialog.append(form);document.body.append(dialog);
 try{
  return await new Promise(resolve=>{
   dialog.addEventListener('close',()=>resolve(dialog.returnValue==='ok'?input.value.trim():''),{once:true});
   dialog.showModal();
  });
 }finally{input.value='';dialog.remove()}
}

async function previewRequest(body){
 const {libraryIdentityToken}=await import('../identity-v1/profile-ui.mjs')
 const payload=JSON.stringify(body)
 if(new TextEncoder().encode(payload).length>4000000)throw Error('Carta acima do limite de 4 MB do Preview. Rascunho preservado.')
 const response=await fetch('/api/library-app',{method:'POST',mode:'same-origin',redirect:'error',credentials:'same-origin',
  headers:{Authorization:'Bearer '+await libraryIdentityToken(),'Content-Type':'application/json'},body:payload})
 if(response.status===409)throw Error('Preview em modo de teste. Nenhuma carta enviada.')
 if(!response.ok)throw Error('Falha na autorização do Preview. Confira o acesso e o catálogo antes de repetir o envio.')
 return response.json()
}

export async function connectSession(){
 if(session)return session.login;
 if(!connecting)connecting=(async()=>{
  if(globalThis.location?.protocol==='https:'&&location.hostname.endsWith('.vercel.app')&&document.querySelector('meta[name=td-library-preview]')){
   const verifyAdminAccess=async()=> (await previewRequest({action:'authorize'})).login
   const login=await verifyAdminAccess()
   session={login,adapter:{verifyAdminAccess,publishPreview:envelope=>previewRequest({action:'publish',approved:true,envelope})}}
   return login
  }
  const token=await askToken();
  if(!token)throw Error('Autorização cancelada. Rascunho preservado.');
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
 if(adapter.publishPreview)return adapter.publishPreview(envelope);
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
