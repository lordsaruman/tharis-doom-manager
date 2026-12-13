import {createIdentitySession} from './session.mjs';
const $=id=>document.getElementById(id);
const modal=$('authModal'), message=$('authMessage');
const button=$('loginBtn').cloneNode(true);$('loginBtn').replaceWith(button);
const out=$('logoutBtn').cloneNode(true);$('logoutBtn').replaceWith(out);
const reset=document.createElement('button');reset.type='button';reset.textContent='Redefinir senha';
const verify=document.createElement('button');verify.type='button';verify.textContent='Verificar e-mail';verify.hidden=true;
button.parentElement.append(reset,verify);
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

let active=null;
const put=(id,value)=>{const e=$(id);if(e)e.textContent=String(value??'—')};
const rows=(id,items,format)=>{const e=$(id);if(!e)return;e.replaceChildren();for(const item of items){const row=document.createElement('div');row.className='player-admin-row';row.textContent=format(item);e.append(row)}};
const portal=$('playerPortal');
const notice=document.createElement('p');notice.className='hint';notice.textContent='Perfil Firebase · consulta de dados. Edição e operações administrativas antigas ainda indisponíveis.';notice.hidden=true;$('tdProfileMain').prepend(notice);
function show(){
 if(!active)return;
 const p=active.profile;
 document.querySelectorAll('.sector-view').forEach(e=>e.classList.toggle('active',e===portal));
 document.querySelectorAll('[data-sector]').forEach(e=>e.classList.toggle('active',e.dataset.sector==='profile'));
 portal.style.display='block';notice.hidden=false;
 put('playerWelcome',p.displayName);put('playerEmailLabel',client.a.currentUser.email);put('tdProfileRole',({admin:'Administrador',collaborator:'Colaborador',player:'Jogador'})[p.role]);
 for(const id of ['tdPv1Gold','tdPv1ResourceGold','playerBalance'])put(id,p.wallet?.balance);
 put('tdPv1Decks',Array.isArray(p.decks)?p.decks.length:'—');
 put('playerEarned',p.wallet?.total_earned);put('playerSpent',p.wallet?.total_spent);
 rows('playerDecksList',p.decks||[],d=>d.name||'Deck sem nome');
 rows('tdPv1MedalHint',p.medals||[],m=>[m.metric,m.rank].filter(Boolean).join(' · ')||'Medalha');
 put('playerTransactions','Histórico não disponível nesta integração.');
 put('tdPv1Activity','Atividades não disponíveis nesta integração.');
 $('playerDeckCreateForm').hidden=true;
 modal.classList.remove('open');
}
document.addEventListener('click',e=>{
 if(!active)return;
 const target=e.target.closest('button');if(!target)return;
 if(target.id==='playerProfileNav'){e.preventDefault();e.stopImmediatePropagation();show();return}
 if(portal.contains(target)){e.preventDefault();e.stopImmediatePropagation();const page=target.dataset.profileGo;
 if(page==='decks')$('playerDecksPanel').scrollIntoView();
 else if(page==='wallet')$('tdPv1Wallet').scrollIntoView();
 else if(page==='medals')$('tdPv1MedalHint').scrollIntoView();
 else if(page==='overview')portal.scrollIntoView();
 else notice.scrollIntoView();
 }
},true);
const run=fn=>async()=>{button.disabled=reset.disabled=verify.disabled=out.disabled=true;try{await fn(await connect())}catch{message.textContent='Operação indisponível. Confira a configuração e tente novamente.'}finally{button.disabled=reset.disabled=verify.disabled=out.disabled=false}};
button.onclick=run(async c=>{const password=$('authPassword');let result;try{result=await c.session.signIn($('authEmail').value.trim(),password.value)}finally{password.value=''}if(result.status!=='ready'){verify.hidden=result.status!=='verification-required';message.textContent=verify.hidden?'Perfil ainda não provisionado.':'Verifique seu e-mail antes de acessar o perfil.';return}active=result;out.style.display='inline-block';verify.hidden=true;show()});
reset.onclick=run(async c=>{await c.session.resetPassword($('authEmail').value.trim());message.textContent='Se a conta estiver disponível, consulte seu e-mail.'});
verify.onclick=run(async c=>{if(!c.a.currentUser)throw Error('No session');await c.auth.sendEmailVerification(c.a.currentUser);message.textContent='Verificação solicitada.'});
out.onclick=run(async c=>{await c.session.signOut();active=null;notice.hidden=true;portal.style.display='none';portal.classList.remove('active');for(const id of ['playerWelcome','playerEmailLabel','tdProfileRole','tdPv1Gold','tdPv1ResourceGold','playerBalance','tdPv1Decks','playerEarned','playerSpent','playerDecksList','tdPv1MedalHint'])put(id,'—');$('playerDeckCreateForm').hidden=false;out.style.display='none';message.textContent='Sessão encerrada.'});
