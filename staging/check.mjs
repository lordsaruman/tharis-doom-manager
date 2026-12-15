import config from '../identity-v1/firebase-config.mjs';
import {getApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {getAuth} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {getFirestore,getDocFromServer,doc} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
const bar=document.getElementById('tdStage');
try{
 await import('../identity-v1/profile-ui.mjs');
 let app;
 for(let i=0;i<60&&!app;i++){
  try{app=getApp('identity-v1')}catch{await new Promise(resolve=>setTimeout(resolve,100))}
 }
 if(!app||app.options.projectId!==config.projectId)throw Error();
 const auth=getAuth(app);
 await auth.authStateReady();
 const res=await fetch('https://identitytoolkit.googleapis.com/v1/projects?key='+encodeURIComponent(config.apiKey),{redirect:'error'});
 if(!res.ok||String((await res.json()).projectId)!==config.messagingSenderId)throw Error();
 bar.textContent='Homologação · Auth confirmado · verificando Firestore';
 try{
  await getDocFromServer(doc(getFirestore(app),'adminWorkspace','staging'));
  bar.textContent='Homologação · atenção, leitura direta inesperada';
 }catch(error){
  if(error.code!=='permission-denied')throw error;
  bar.textContent='Homologação · tharis-doom-staging · Auth confirmado · acesso direto ao painel bloqueado';
 }
}catch{bar.textContent='Homologação · falha na verificação da conexão'}
