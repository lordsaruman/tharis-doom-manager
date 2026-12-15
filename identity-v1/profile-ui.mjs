import {bindReviews} from './reviews.mjs';
import {workspace} from './workspace.mjs';
let account=null;
import {createIdentitySession} from './session.mjs';
import {createFirebaseIdentityBridge} from './service-bridge.mjs';
const $=id=>document.getElementById(id);
const modal=$('authModal'), message=$('authMessage');
const button=$('loginBtn').cloneNode(true);$('loginBtn').replaceWith(button);
button.textContent='Entrar com Firebase';
const out=$('logoutBtn').cloneNode(true);$('logoutBtn').replaceWith(out);
const reset=document.createElement('button');reset.type='button';reset.textContent='Redefinir senha';
const verify=document.createElement('button');verify.type='button';verify.textContent='Verificar e-mail';verify.hidden=true;
button.parentElement.append(reset,verify);
let client, connecting;
function connect(){return connecting ||= initialize().catch(e=>{connecting=null;throw e})}
async function initialize(){
 const [app,auth,db,config]=await Promise.all([import('https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js'),import('https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js'),import('https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js'),import('./firebase-config.mjs')]);
 const instance=app.initializeApp(config.default,'identity-v1');
 const a=auth.getAuth(instance);await auth.setPersistence(a,auth.browserSessionPersistence);
 const d=db.getFirestore(instance);
 client={a,auth,db:d,firestore:db,session:createIdentitySession({auth:a,db:d,sdk:{...auth,...db}}),bridge:createFirebaseIdentityBridge({auth:a,db:d,sdk:db})};
 return client;
}

let active=null;
export function canEditForge(){return active?.status==='ready' && active.uid===client?.a.currentUser?.uid && active.profile.role==='admin'}
function announceForge(){window.tdFirebaseAdminVerified=canEditForge();paintHeader();window.dispatchEvent(new Event('td-firebase-profile-change'));refreshNotifications()}
// ID-05: expose only verified header data; never masquerade as a Supabase user.
const safeImage=value=>{try{const url=new URL(value);return url.protocol==='https:'?url.href:''}catch{return ''}};
function paintHeader(){
 const ready=active?.status==='ready'&&active.uid===client?.a.currentUser?.uid;
 const profile=ready?active.profile:null;
 const gold=Number(profile?.wallet?.balance);
 window.tdFirebaseHeaderProfile=profile?{
  name:String(client.a.currentUser?.displayName||profile.displayName||profile.display_name||client.a.currentUser?.email?.split('@')[0]||'Jogador'),
  gold:profile?.wallet?.balance!=null&&Number.isFinite(gold)?gold:null,
  avatar:safeImage(client.a.currentUser?.photoURL||profile.avatarUrl||profile.avatar_url||profile.profile?.avatar_url)
 }:null;
}
function openFirebaseIdentityMenu(){
 if(!active||!window.tdFirebaseHeaderProfile)return;
 const state=window.tdFirebaseHeaderProfile;
 $('profileDisplayName').value=state.name;
 $('profileAvatarUrl').value=state.avatar;
 $('profileAvatarPreview').src=state.avatar||'';
 $('profileAvatarPreview').style.display=state.avatar?'block':'none';
 $('profileNameStatus').textContent='Nome salvo na identidade Firebase; o perfil histórico permanece preservado.';
 $('profileAvatarStatus').textContent='Use uma URL HTTPS pública para a foto. Envio de arquivo requer Storage autorizado.';
 for(const id of ['profileDisplayName','profileAvatarUrl','profileNameSave','profileAvatarSave'])$(id).disabled=false;
 for(const id of ['profileAvatarFile','tdBannerSelect','tdFrameSelect','tdBannerPosition','tdBannerFlip','tdBannerCenter','tdBannerSave'])$(id).disabled=true;
 $('profileAvatarLogout').disabled=false;
 $('profileAvatarModal').classList.add('open');
}

function setActive(result){
 active=result;
 account=active?.status==='ready'?workspace(client,result,()=>active===result&&client.a.currentUser?.uid===result.uid):null;
 announceForge();
 window.tdBindIdentity(account);bindReviews(account);
}

async function saveFirebaseName(){
 const value=$('profileDisplayName').value.trim();
 const status=$('profileNameStatus');
 if(!value||value.length>80){status.textContent='Informe um nome de 1 a 80 caracteres.';return}
 const uid=active?.uid,button=$('profileNameSave');button.disabled=true;status.textContent='Salvando no Firebase…';
 try{const c=await connect();if(active?.uid!==uid||c.a.currentUser?.uid!==uid)throw Error('Sessão alterada');
  await c.auth.updateProfile(c.a.currentUser,{displayName:value});
  if(active?.uid!==uid)return;
  paintHeader();window.dispatchEvent(new Event('td-firebase-profile-change'));put('playerWelcome',value);status.textContent='Nome salvo na conta Firebase.'
 }catch(error){status.textContent='Não foi possível salvar o nome: '+(error?.code||error?.message||'falha')}
 finally{button.disabled=false}
}
async function saveFirebasePhoto(){
 const value=$('profileAvatarUrl').value.trim(),status=$('profileAvatarStatus');
 if(value&&!safeImage(value)){status.textContent='Informe uma URL HTTPS válida.';return}
 const uid=active?.uid,button=$('profileAvatarSave');button.disabled=true;status.textContent='Salvando imagem no Firebase…';
 try{const c=await connect();if(active?.uid!==uid||c.a.currentUser?.uid!==uid)throw Error('Sessão alterada');
  await c.auth.updateProfile(c.a.currentUser,{photoURL:value||null});
  if(active?.uid!==uid)return;
  paintHeader();paintAvatar(active.profile);window.dispatchEvent(new Event('td-firebase-profile-change'));
  status.textContent='Imagem atualizada na conta Firebase.';
 }catch(error){status.textContent='Não foi possível salvar a imagem: '+(error?.code||error?.message||'falha')}
 finally{button.disabled=false}
}


const notificationsBtn=$('tdNotificationsBtn');
const notifList=$('tdNotificationList');
const notifCount=$('tdNotifCount');
let notificationRows=[],notificationLoading=false;
const timeLabel=value=>{try{return value?.toDate?.().toLocaleString('pt-BR')||new Date(value).toLocaleString('pt-BR')}catch{return ''}};
function renderFirebaseNotifications(){
 const unread=notificationRows.filter(n=>!n.readAt).length;
 notifCount.textContent=String(unread>99?'99+':unread);
 notificationsBtn.classList.toggle('has-unread',unread>0);
 notificationsBtn.setAttribute('aria-label',unread+' notificações não lidas');
 notifList.replaceChildren();
 if(!notificationRows.length){const p=document.createElement('div');p.className='activity-empty';p.textContent='Nenhuma notificação Firebase disponível.';notifList.append(p);return}
 for(const n of notificationRows){const item=document.createElement('article');item.className='td-notification'+(!n.readAt?' unread':'');
  const title=document.createElement('strong');title.textContent=n.title||'Aviso';
  const body=document.createElement('p');body.textContent=n.body||'';
  const small=document.createElement('small');small.textContent=(timeLabel(n.createdAt)||'')+(n.readAt?' · Lida':' · Não lida');
  item.append(title,body,small);notifList.append(item)}
}
async function refreshNotifications(){
 notificationsBtn.style.display=active?.status==='ready'?'inline-flex':'none';
 if(active?.status!=='ready'){notificationRows=[];renderFirebaseNotifications();$('tdHubModal').classList.remove('open');return}
 if(notificationLoading)return;
 notificationLoading=true;
 try{const identity=active.uid;const rows=await client.bridge.listNotifications({uid:identity});
  if(active?.uid!==identity)return;
  notificationRows=rows;renderFirebaseNotifications();
 }catch(e){if(active?.status==='ready'){notifList.textContent='Notificações indisponíveis: '+(e?.code||'falha de leitura');notifCount.textContent='—'}}
 finally{notificationLoading=false}
}
function openFirebaseNotifications(){
 $('tdHubModal').classList.add('open');
 $('tdAnnouncementForm').style.display='none';
 $('tdMarkAllRead').disabled=!account;
 refreshNotifications();
}


const array=v=>Array.isArray(v)?v:[];
const avatar=$('tdPv1Avatar');
function paintAvatar(p){avatar.hidden=true;avatar.removeAttribute('src');const value=client?.a.currentUser?.photoURL||p.avatarUrl||p.avatar_url||p.profile?.avatar_url;try{const u=new URL(value);if(u.protocol==='https:'){avatar.onload=()=>{avatar.hidden=false};avatar.onerror=()=>{avatar.hidden=true};avatar.src=u.href}}catch{}}

const put=(id,value)=>{const e=$(id);if(e)e.textContent=String(value??'—')};
const rows=(id,items,format)=>{const e=$(id);if(!e)return;e.replaceChildren();for(const item of items){const row=document.createElement('div');row.className='player-admin-row';row.textContent=format(item);e.append(row)}};
const portal=$('playerPortal');
const notice=document.createElement('p');notice.className='hint';notice.textContent='Perfil Firebase · permissões conforme o cargo. Dados da conta autenticada.';notice.hidden=true;$('tdProfileMain').prepend(notice);
function show(){
 if(!active)return;
 const p=active.profile;paintAvatar(p);
 document.querySelectorAll('.sector-view').forEach(e=>e.classList.toggle('active',e===portal));
 document.querySelectorAll('[data-sector]').forEach(e=>e.classList.toggle('active',e.dataset.sector==='profile'));
 portal.style.display='block';notice.hidden=false;
 put('playerWelcome',client.a.currentUser.displayName||p.displayName);put('playerEmailLabel',client.a.currentUser.email);put('tdProfileRole',({admin:'Administrador',collaborator:'Colaborador',player:'Jogador'})[p.role]);
 for(const id of ['tdPv1Gold','tdPv1ResourceGold','playerBalance'])put(id,p.wallet?.balance);
 put('tdPv1Decks',Array.isArray(p.decks)?p.decks.length:'—');
 put('playerEarned',p.wallet?.total_earned);put('playerSpent',p.wallet?.total_spent);
 rows('playerDecksList',array(p.decks),d=>d.name||'Deck sem nome');
 rows('tdPv1MedalHint',array(p.medals),m=>[m.metric,m.rank].filter(Boolean).join(' · ')||'Medalha');
 const history=array(p.transactions??p.walletTransactions);
 if(history.length)rows('playerTransactions',history,t=>[t.reason||t.description,t.amount].join(' · '));
 else put('playerTransactions','Nenhuma movimentação disponível no perfil Firebase.');
 put('tdPv1Activity','Atividades não disponíveis nesta integração.');
 $('playerDeckCreateForm').hidden=!account;window.tdShowIdentityDecks?.();
 modal.classList.remove('open');
}
document.addEventListener('click',e=>{
 if(!active)return;
 const target=e.target.closest('button');if(!target)return;
 if(target.id==='authBtn'){e.preventDefault();e.stopImmediatePropagation();message.textContent='Sessão Firebase conectada.';modal.classList.add('open');return}
 if(target.id==='tdMarkAllRead'){
  e.preventDefault();e.stopImmediatePropagation();
  const session=account;target.disabled=true;
  session.markRead(notificationRows).then(()=>{if(session.valid())refreshNotifications()}).catch(()=>{if(session.valid())notifList.textContent='Falha ao registrar a leitura.'}).finally(()=>{if(session.valid())target.disabled=false});return
 }
 if(target.id==='tdNotificationsBtn'){e.preventDefault();e.stopImmediatePropagation();openFirebaseNotifications();return}
 if(target.id==='headerAvatarButton'){e.preventDefault();e.stopImmediatePropagation();openFirebaseIdentityMenu();return}
 if(target.id==='profileAvatarLogout'){e.preventDefault();e.stopImmediatePropagation();out.click();$('profileAvatarModal').classList.remove('open');return}
 if(target.id==='profileNameSave'){e.preventDefault();e.stopImmediatePropagation();saveFirebaseName();return}
 if(target.id==='profileAvatarSave'){e.preventDefault();e.stopImmediatePropagation();saveFirebasePhoto();return}
 if(target.id==='playerProfileNav'){e.preventDefault();e.stopImmediatePropagation();show();return}
 if(target.dataset.sector&&target.dataset.sector!=='profile'){portal.style.display='none';return}
 if(portal.contains(target)){e.preventDefault();e.stopImmediatePropagation();const page=target.dataset.profileGo;
 if(page==='decks')$('playerDecksPanel').scrollIntoView();
 else if(page==='wallet')$('tdPv1Wallet').scrollIntoView();
 else if(page==='medals')$('tdPv1MedalHint').scrollIntoView();
 else if(page==='overview')portal.scrollIntoView();
 else notice.scrollIntoView();
 }
},true);
const run=fn=>async()=>{button.disabled=reset.disabled=verify.disabled=out.disabled=true;try{await fn(await connect())}catch{message.textContent='Operação indisponível. Confira a configuração e tente novamente.'}finally{button.disabled=reset.disabled=verify.disabled=out.disabled=false}};
button.onclick=run(async c=>{const password=$('authPassword');let result;setActive(null);try{result=await c.session.signIn($('authEmail').value.trim(),password.value)}finally{password.value=''}if(result.status!=='ready'){verify.hidden=result.status!=='verification-required';message.textContent=verify.hidden?'Perfil ainda não provisionado.':'Verifique seu e-mail antes de acessar o perfil.';return}setActive(result);out.style.display='inline-block';verify.hidden=true;show()});
reset.onclick=run(async c=>{await c.session.resetPassword($('authEmail').value.trim());message.textContent='Se a conta estiver disponível, consulte seu e-mail.'});
verify.onclick=run(async c=>{if(!c.a.currentUser)throw Error('No session');await c.auth.sendEmailVerification(c.a.currentUser);message.textContent='Verificação solicitada.'});
out.onclick=run(async c=>{await c.session.signOut();setActive(null);paintAvatar({});notice.hidden=true;portal.style.display='none';portal.classList.remove('active');document.querySelector('[data-sector="library"]')?.click();for(const id of ['playerWelcome','playerEmailLabel','tdProfileRole','tdPv1Gold','tdPv1ResourceGold','playerBalance','tdPv1Decks','playerEarned','playerSpent','playerDecksList','tdPv1MedalHint'])put(id,'—');$('playerDeckCreateForm').hidden=false;out.style.display='none';for(const id of ['profileDisplayName','profileAvatarUrl','profileAvatarFile','profileNameSave','profileAvatarSave','tdBannerSelect','tdFrameSelect','tdBannerPosition','tdBannerFlip','tdBannerCenter','tdBannerSave'])$(id).disabled=false;message.textContent='Sessão encerrada.'});

// Restore only a freshly verified owner profile, never cached roles.
connect().then(async c=>{await c.a.authStateReady();if(c.a.currentUser&&!active){const result=await c.session.readProfile(c.a.currentUser);if(result?.status==='ready'){setActive(result);out.style.display='inline-block';show()}}}).catch(()=>{});

// Disabled until the staging origin is independently approved.
const adminEndpoint=null;
let adminMount;
export async function connectAdministration(){
 if(!adminEndpoint||!canEditForge()||!$('tdFirebaseAdminNotice'))return;
 if(!adminMount)adminMount=Promise.all([import('./admin-client.mjs'),import('./admin-controls.mjs')])
  .then(([{adminClient},{mount}])=>{
   const call=adminClient({endpoint:adminEndpoint,currentUser:()=>canEditForge()?client.a.currentUser:null,
    getToken:user=>client.auth.getIdToken(user)});
   return mount(call,{demo:adminEndpoint==='https://admin.test.invalid/v1/admin'});
  }).catch(err=>{adminMount=null;throw err});
 return adminMount;
}
if(adminEndpoint)document.querySelector('[data-sector="admin"]').addEventListener('click',()=>{
 connectAdministration().catch(()=>{const note=$('tdFirebaseAdminNotice');if(note)note.textContent='Serviço administrativo indisponível.'});
});
