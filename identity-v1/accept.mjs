import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js'
import * as auth from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js'
import * as firestore from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js'
import config from './firebase-config.mjs'
import {redeem} from './accounts.mjs'

const url=location.href,id=new URL(url).searchParams.get('invite')
history.replaceState(null,'',location.pathname)
const app=initializeApp(config,'invite')
const a=auth.initializeAuth(app,{persistence:auth.inMemoryPersistence})
const db=firestore.getFirestore(app)
const form=document.querySelector('#accept'),password=document.querySelector('#password')
const status=document.querySelector('#status')
if(id&&auth.isSignInWithEmailLink(a,url)){
 form.querySelector('button').disabled=false
 status.textContent=''
}else status.textContent='Link inválido. Solicite um novo convite.'
async function finish(){
 await auth.signOut(a)
 password.hidden=true
 status.textContent='Cadastro confirmado. Entre no Gerenciador com seu e-mail e senha.'
}
form.onsubmit=async e=>{
 e.preventDefault()
 const button=form.querySelector('button')
 button.disabled=true
 status.textContent='Confirmando o convite…'
 try{
  const credential=await auth.signInWithEmailLink(a,form.querySelector('input').value.trim().toLowerCase(),url)
  const result=await redeem({db,firestore},credential.user,id)
  form.hidden=true
  if(auth.getAdditionalUserInfo(credential)?.isNewUser){
   await auth.updateProfile(credential.user,{displayName:result.name})
   password.hidden=false
   status.textContent='E-mail confirmado. Defina a senha para entrar.'
  }else await finish()
 }catch{
  await auth.signOut(a)
  status.textContent='Não foi possível concluir. Confira o e-mail ou solicite outro convite. Se a conta já existir, use a redefinição de senha no Gerenciador.'
  button.disabled=false
 }
}
password.onsubmit=async e=>{
 e.preventDefault()
 const input=password.querySelector('input'),button=password.querySelector('button')
 button.disabled=true
 try{await auth.updatePassword(a.currentUser,input.value);await finish()}
 catch{status.textContent='Senha não salva. Tente outra senha ou use a redefinição no Gerenciador.'}
 finally{input.value='';button.disabled=false}
}
