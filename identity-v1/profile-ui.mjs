import {createIdentitySession} from './session.mjs';
const modal=document.getElementById('authModal');
const button=document.createElement('button');button.type='button';button.textContent='Entrar com Firebase (prévia)';
const reset=document.createElement('button');reset.type='button';reset.textContent='Redefinir senha Firebase';
const verify=document.createElement('button');verify.type='button';verify.textContent='Enviar verificação de e-mail';
const out=document.createElement('button');out.type='button';out.textContent='Sair do Firebase';
const panel=document.createElement('section');panel.setAttribute('aria-live','polite');
modal.querySelector('.dialog').append(button,reset,verify,out,panel);
let client;
async function connect(){
 if(client)return client;
 const [app,auth,db,config]=await Promise.all([import('https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js'),import('https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js'),import('https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js'),import('./firebase-config.mjs')]);
 const instance=app.initializeApp(config.default,'identity-v1');
 const a=auth.getAuth(instance);await auth.setPersistence(a,auth.browserSessionPersistence);
 const d=db.getFirestore(instance);
 client={a,auth,session:createIdentitySession({auth:a,db:d,sdk:{...auth,...db}})};
 return client;
}
const run=fn=>async()=>{button.disabled=reset.disabled=verify.disabled=out.disabled=true;try{await fn(await connect())}catch{panel.textContent='Operação indisponível. Confira a configuração e tente novamente.'}finally{button.disabled=reset.disabled=verify.disabled=out.disabled=false}};
const email=()=>document.getElementById('authEmail').value.trim();
button.onclick=run(async c=>{const password=document.getElementById('authPassword');let result;try{result=await c.session.signIn(email(),password.value)}finally{password.value=''}panel.replaceChildren();if(result.status!=='ready'){panel.textContent=result.status==='verification-required'?'Verifique seu e-mail antes de acessar o perfil.':'Perfil ainda não provisionado.';return}const p=result.profile;for(const value of [p.displayName,'Cargo recuperado: '+p.role,'Ouro: '+(p.wallet?.balance??'—'),'Decks: '+(p.decks?.length??0),'Medalhas: '+(p.medals?.length??0),'Prévia somente leitura. Permissões dos módulos antigos não foram ativadas.']){const line=document.createElement('p');line.textContent=value;panel.append(line)}});
reset.onclick=run(async c=>{await c.session.resetPassword(email());panel.textContent='Se a conta estiver disponível, consulte seu e-mail.'});
verify.onclick=run(async c=>{if(!c.a.currentUser)throw Error('No session');await c.auth.sendEmailVerification(c.a.currentUser);panel.textContent='Verificação solicitada.'});
out.onclick=run(async c=>{await c.session.signOut();panel.textContent='Sessão Firebase encerrada.'});
