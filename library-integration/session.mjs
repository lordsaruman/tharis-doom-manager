import {githubAdapter} from './github.mjs';
import {publishAtomic} from './atomic.mjs';
let token='';
export function clearSession(){token=''}
export async function publishForgeCard(v,card){
 if(!token){const dialog=document.createElement('dialog');const form=document.createElement('form');form.method='dialog';const label=document.createElement('label');label.textContent='Token GitHub restrito à biblioteca (somente nesta sessão)';const input=document.createElement('input');input.type='password';input.autocomplete='off';label.append(input);const ok=document.createElement('button');ok.textContent='Conectar';ok.value='ok';const cancel=document.createElement('button');cancel.textContent='Cancelar';cancel.value='cancel';form.append(label,ok,cancel);dialog.append(form);document.body.append(dialog);try{token=await new Promise(resolve=>{dialog.addEventListener('close',()=>resolve(dialog.returnValue==='ok'?input.value.trim():''),{once:true});dialog.showModal()})}finally{input.value='';dialog.remove()}}
 if(!token)throw Error('Autenticação cancelada');
 try{return await publishAtomic(githubAdapter(token),{...v,libraryCard:card},{approved:true})}catch(e){clearSession();throw e}
}
