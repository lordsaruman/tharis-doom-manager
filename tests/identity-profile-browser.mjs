import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {resolve,sep,extname} from 'node:path';
import {readFile} from 'node:fs/promises';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN});
try{
 const page=await browser.newPage();
 await page.route('**/*',route=>route.abort());
 await page.route('https://api.github.com/**',route=>route.fulfill({status:403,headers:{'access-control-allow-origin':'*'},body:'{}'}));

 await page.route('https://www.gstatic.com/firebasejs/**',async route=>{
 const name=route.request().url();
 const body=name.endsWith('firebase-app.js')?'export const initializeApp=()=>({});':name.endsWith('firebase-auth.js')?`const user={uid:'fixture',email:'fixture@example.com',emailVerified:true};const a={currentUser:null,authStateReady:async()=>{user.displayName=sessionStorage.getItem('firebaseName')||null;user.photoURL=sessionStorage.getItem('firebasePhoto')||null;if(sessionStorage.getItem('fixture'))a.currentUser=user}};export const getAuth=()=>a,browserSessionPersistence={},setPersistence=async()=>{},reload=async()=>{},getIdToken=async()=>'',signInWithEmailAndPassword=async()=>{a.currentUser=user;sessionStorage.setItem('fixture','1');return {user}},signOut=async()=>{a.currentUser=null;sessionStorage.removeItem('fixture')},initializeAuth=()=>a,inMemoryPersistence={},isSignInWithEmailLink=()=>true,signInWithEmailLink=async(_,email)=>{a.currentUser={uid:'invited',email,emailVerified:true};return {user:a.currentUser}},getAdditionalUserInfo=()=>({isNewUser:true}),updatePassword=async(u,p)=>{if(u.uid!=='invited'||p.length<12)throw Error('bad password')},sendSignInLinkToEmail=async(_,email,settings)=>sessionStorage.setItem('sent',JSON.stringify({email,...settings})),sendPasswordResetEmail=async()=>{},sendEmailVerification=async()=>{},updateProfile=async(user,fields)=>{Object.assign(user,fields);if('displayName'in fields)sessionStorage.setItem('firebaseName',fields.displayName||'');if('photoURL'in fields)sessionStorage.setItem('firebasePhoto',fields.photoURL||'')};`:`export const getFirestore=()=>({}),doc=(_, ...path)=>path.join('/'),getDocFromServer=async path=>{const data=JSON.parse(sessionStorage.getItem(path)||'null');return {exists:()=>!!data,data:()=>data}},setDoc=async(p,d)=>sessionStorage.setItem(p,JSON.stringify(d)),serverTimestamp=()=>({seconds:1}),getDocsFromServer=async path=>({docs:Object.keys(sessionStorage).filter(k=>k.startsWith(path+'/')).map(k=>({id:k.split('/')[1],data:()=>JSON.parse(sessionStorage.getItem(k))}))}),runTransaction=async(_,fn)=>fn({get:getDocFromServer,update:(p,d)=>sessionStorage.setItem(p,JSON.stringify(d)),set:(p,d)=>sessionStorage.setItem(p,JSON.stringify(d))}),where=()=>({}),getDoc=async()=>({exists:()=>true,data:()=>({legacyId:'fixture',role:sessionStorage.getItem('testRole')||'admin',displayName:'Fixture Admin',wallet:{balance:7},decks:[{name:'Deck A'}],medals:[{metric:'test',rank:'gold'}]})}),collection=(_, ...p)=>p.join('/'),query=path=>path,orderBy=()=>({}),limit=()=>({}),updateDoc=async(p,d)=>sessionStorage.setItem(p,JSON.stringify(d)),getDocs=async path=>path==='cardReviews'?{docs:sessionStorage.getItem('cardReviews/fixture')?[]:[{id:'fixture',data:()=>({payload:JSON.stringify({'Nome da Carta':'Pendente'})})}]} :({docs:[{id:'n1',data:()=>({title:'Aviso seguro',body:'Firebase',readAt:null})}]});`;
 await route.fulfill({contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body});
 });
 await page.route('https://lordsaruman.github.io/tharis-doom-manager/**',async route=>{
  const path=decodeURIComponent(new URL(route.request().url()).pathname.slice('/tharis-doom-manager/'.length))||'index.html'
  const file=resolve(path)
  if(!file.startsWith(process.cwd()+sep))return route.abort()
  const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.json':'application/json','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'}
  const body=await readFile(file).catch(()=>null)
  return body?route.fulfill({body,contentType:types[extname(file)]||'application/octet-stream'}):route.fulfill({status:404,body:''})
 })
 await page.goto('https://lordsaruman.github.io/tharis-doom-manager/');
 await page.waitForFunction(()=>document.querySelector('style')&&document.querySelector('#tdFirebaseForgeEntry'));
 assert.equal(await page.locator('#newBtn').isVisible(),false);
 await page.waitForFunction(()=>document.querySelector('#loginBtn')?.parentElement.textContent.includes('Redefinir senha'));
 assert.equal(await page.locator('#loginBtn').textContent(),'Entrar com Firebase');
 await page.evaluate(()=>{document.querySelector('#authModal').classList.add('open');document.querySelector('#authEmail').value='fixture@example.com';document.querySelector('#authPassword').value='fixture';document.querySelector('#loginBtn').click()});
 await page.waitForFunction(()=>document.querySelector('#playerWelcome').textContent==='Fixture Admin');
 assert.equal(await page.locator('#tdPv1Gold').textContent(),'7');
 await page.waitForFunction(()=>document.body.classList.contains('td-firebase-forge-admin'));
 await page.waitForFunction(()=>document.querySelector('#headerPlayerProfile').style.display==='flex');
 assert.equal(await page.locator('#authBtn').isVisible(),false);
 assert.equal(await page.locator('#headerPlayerName').textContent(),'Fixture Admin');
 assert.equal(await page.locator('#headerPlayerGold').textContent(),'7');
 assert.equal(await page.locator('#storeGoldBalance').textContent(),'7');
 await page.waitForFunction(()=>document.querySelector('#storeAdminToolbar').style.display==='flex');
 await page.locator('#storeBtn').click();
 assert.ok(await page.locator('#storeAdminToolbar').isVisible());
 assert.ok(await page.locator('#storeBuyButton').isEnabled());
 await page.locator('[data-store-action="edit-row"]').first().click();
 assert.ok(await page.locator('#storeEditorModal').isVisible());
 await page.locator('#storeEditorCancel').click();
 await page.locator('#storeAddRowBtn').click();
 await page.evaluate(()=>document.querySelector('#storeSaveDraftBtn').click());
 await page.waitForFunction(()=>sessionStorage.getItem('storefront/draft'));
 await page.evaluate(()=>document.querySelector('#playerProfileNav').click());
 await page.waitForFunction(()=>document.querySelector('#tdReviewCount').textContent==='1');
 await page.evaluate(()=>document.querySelector('[data-sector="library"]').click());
 await page.getByText('Revisar cartas (1)',{exact:true}).click();
 page.once('dialog',d=>d.accept());
 await page.getByText('Rejeitar carta',{exact:true}).click();
 await page.waitForFunction(()=>document.querySelector('#tdReviewCount').textContent==='0');
 assert.equal(await page.evaluate(()=>JSON.parse(sessionStorage.getItem('cardReviews/fixture')).status),'rejected');
 await page.locator('dialog[open]').getByText('Fechar',{exact:true}).click();
 await page.evaluate(()=>document.querySelector('#playerProfileNav').click());
 assert.equal(await page.evaluate(()=>sessionStorage.getItem('storefront/published')),null);
 page.once('dialog',d=>d.accept());
 await page.evaluate(()=>document.querySelector('#storePublishBtn').click());
 await page.waitForFunction(()=>sessionStorage.getItem('storefront/published'));
 assert.equal(await page.evaluate(()=>JSON.parse(sessionStorage.getItem('storefront/published')).payload===JSON.parse(sessionStorage.getItem('storefront/draft')).payload),true);
 await page.evaluate(()=>{const el=document.querySelector('#playerDeckName');el.value='Novo';el.form.requestSubmit()});
 await page.waitForFunction(()=>sessionStorage.getItem('identityProfiles/fixture/preferences/decks'));
 assert.equal(await page.evaluate(()=>JSON.parse(JSON.parse(sessionStorage.getItem('identityProfiles/fixture/preferences/decks')).payload).length),2);

 await page.waitForFunction(()=>document.querySelector('#tdNotificationsBtn').style.display==='inline-flex');
 await page.evaluate(()=>document.querySelector('#tdNotificationsBtn').click());
 await page.waitForFunction(()=>document.querySelector('#tdNotificationList').textContent.includes('Aviso seguro'));
 assert.equal(await page.locator('#tdNotifCount').textContent(),'1');
 await page.evaluate(()=>document.querySelector('#tdHubClose').click());
 await page.evaluate(()=>document.querySelector('#headerAvatarButton').click());
 assert.equal(await page.locator('#profileAvatarModal').evaluate(e=>e.classList.contains('open')),true);
 assert.equal(await page.locator('#profileNameSave').isEnabled(),true);
 assert.equal(await page.locator('#profileAvatarSave').isEnabled(),true);
 assert.equal(await page.locator('#profileAvatarFile').isEnabled(),false);
 await page.evaluate(()=>{document.querySelector('#profileDisplayName').value='Nome Firebase';document.querySelector('#profileNameSave').click()});
 await page.waitForFunction(()=>document.querySelector('#headerPlayerName').textContent==='Nome Firebase');
 assert.equal(await page.locator('#headerPlayerGold').textContent(),'7');
 await page.evaluate(()=>{document.querySelector('#profileAvatarUrl').value='http://untrusted.invalid/photo.png';document.querySelector('#profileAvatarSave').click()});
 assert.match(await page.locator('#profileAvatarStatus').textContent(),/HTTPS/);
 await page.evaluate(()=>document.querySelector('#profileAvatarClose').click());
 await page.evaluate(()=>document.querySelector('[data-sector="admin"]').click());
 await page.waitForFunction(()=>document.querySelector('#sector-admin').classList.contains('active'));
 assert.equal(await page.locator('#adminStaffView').isVisible(),true);
 assert.equal(await page.locator('#adminPlayerView').isVisible(),false);
 assert.equal(await page.locator('#tdAdminNav [data-td-admin-tab="overview"]').getAttribute('aria-pressed'),'true');
 assert.equal(await page.locator('#tdAdmOverview').isVisible(),true);
 await page.evaluate(()=>document.querySelector('#tdAdminNav [data-td-admin-tab="players"]').click());
 const invite=page.locator('[data-forge-invite]')
 assert.equal(await invite.isVisible(),true)
 assert.equal(await page.locator('#playerForm').isVisible(),false)
 await invite.locator('input').first().fill('Jogador de teste')
 await invite.locator('[type=email]').fill('teste@example.com')
 await invite.locator('button').click()
 await page.waitForFunction(()=>sessionStorage.getItem('sent'))
 const sent=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('sent')))
 assert.equal(sent.email,'teste@example.com')
 assert.equal(sent.handleCodeInApp,true)
 assert.equal(new URL(sent.url).pathname,'/tharis-doom-manager/convite.html')
 assert.equal(new URL(sent.url).searchParams.has('email'),false)
 await page.locator('[data-forge-admin=players]').getByText('Cancelar convite',{exact:true}).waitFor()
 await page.evaluate(()=>document.querySelector('#tdAdminNav [data-td-admin-tab="tools"]').click());
 assert.equal(await page.locator('#adminStaffView [data-td-admin-page="tools"]').isVisible(),true);
 assert.equal(await page.locator('#tdAdminNav [data-td-admin-tab="tools"]').isEnabled(),true);
 assert.equal(await page.locator('#adminStaffView button:not(#tdAdminNav [data-td-admin-tab]):not(#tdAdmOverview [data-td-adm-go]):not([data-forge-admin] button):enabled').count(),0);
 assert.equal(await page.evaluate(()=>Boolean(window.tdFirebaseAdminVerified)),true);
 await page.evaluate(()=>document.querySelector('[data-sector="library"]').click());
 assert.equal(await page.locator('#newBtn').isVisible(),true);
 await page.evaluate(()=>document.querySelector('#tdFirebaseForgeEntry').click());
 await page.waitForFunction(()=>location.hash==='#tdForge');
 assert.equal(await page.locator('#tdForge').isVisible(),true);
 const save=page.locator('[data-library-save]');
 assert.equal(await save.textContent(),'Salvar e enviar à biblioteca');
 page.on('dialog',dialog=>dialog.accept());
 await page.locator('#tdForge .td-draft-transfer input[type=file]').setInputFiles({
  name:'fixture.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({
   format:'tharis-forge-card',version:1,id:'fixture',step:0,data:{'Nome da Carta':'Teste Beta','Tipo de Carta':'Criatura'}
  }))
 });
 await page.waitForFunction(()=>document.querySelector('#tdForge [role=status]').textContent.includes('importada'));
 await save.evaluate(b=>b.click());
 await page.locator('dialog[open] button[value=cancel]').click();
 await page.waitForFunction(()=>!document.querySelector('[data-library-save]').disabled);
 assert.match(await page.locator('#tdForge [role=status]').textContent(),/autorizar|conecte|autorização/i);
 let head='a'.repeat(40),tree=[],writes=0;
 const blobs=new Map();
 await page.route('https://api.github.com/**',async route=>{
  const req=route.request(),path=new URL(req.url()).pathname.replace('/repos/lordsaruman/tharis-doom-library','');
  const headers={'access-control-allow-origin':'*','access-control-allow-headers':'authorization,content-type,accept','access-control-allow-methods':'GET, POST, PATCH'};
  const send=json=>route.fulfill({json,headers});
  if(req.method()==='OPTIONS')return route.fulfill({headers,status:204});
  if(req.headers().authorization!=='Bearer synthetic')return route.fulfill({headers,status:403});
  const owner={login:'lordsaruman',id:42};
  if(path==='/user')return send(owner);
  if(!path)return send({owner,full_name:'lordsaruman/tharis-doom-library',permissions:{admin:true,push:true}});
  if(path.startsWith('/git/ref/'))return send({object:{sha:head}});
  if(path==='/contents/catalogo.json')return send({content:btoa(JSON.stringify({format:'tharis-library-catalog',version:1,cards:[]}))});
  if(path.startsWith('/git/commits/'))return send({tree:{sha:head}});
  if(path==='/git/blobs'){const sha=String(blobs.size+1).padStart(40,'0');blobs.set(sha,Buffer.from(req.postDataJSON().content,'base64'));return send({sha})}
  if(path==='/git/trees'){tree=req.postDataJSON().tree;return send({sha:'d'.repeat(40)})}
  if(path==='/git/commits')return send({sha:'b'.repeat(40)});
  if(req.method()==='PATCH'){head=req.postDataJSON().sha;writes++;return send({})}
  const entry=tree.find(e=>'/contents/'+e.path===path);
  if(entry?.content)return send({content:Buffer.from(entry.content).toString('base64')});
  if(entry?.sha)return route.fulfill({body:blobs.get(entry.sha),headers});
  return route.abort();
 });
 await save.evaluate(b=>b.click());
 await page.locator('dialog input[type=password]').fill('synthetic');
 await page.locator('dialog[open] button[value=ok]').click();

 await page.waitForFunction(()=>!document.querySelector('[data-library-save]').disabled);
 assert.match(await page.locator('#tdForge [role=status]').textContent(),/Carta salva na Biblioteca central/);
 assert.equal(writes,1);
 await page.evaluate(()=>document.querySelector('#tdAdminNav [data-td-admin-tab="access"]').click());
 assert.match(await page.locator('[data-forge-admin="access"]').textContent(),/Administrador/);
 assert.equal(await page.locator('[data-forge-admin="access"] input').isEnabled(),true);
 assert.equal(await page.evaluate(()=>JSON.parse(sessionStorage.getItem(Object.keys(sessionStorage).find(k=>k.startsWith('forgeAuthorship/')))).author),'fixture');
 assert.equal(await page.locator('[data-forge-admin="tools"] button').first().isEnabled(),true);
 assert.ok(tree.some(e=>e.path==='catalogo.json'));
 assert.ok(tree.some(e=>e.path.startsWith('artes/')));


 assert.equal(await page.locator('dialog input[type=password]').count(),0);
 assert.equal(await page.locator('#tdProfileRole').textContent(),'Administrador');
 assert.equal(await page.locator('#authModal').evaluate(e=>e.classList.contains('open')),false);
 assert.equal(await page.locator('#playerDeckCreateForm').evaluate(e=>e.hidden),false);
 await page.reload();await page.waitForFunction(()=>document.querySelector('#playerWelcome').textContent==='Nome Firebase');
 assert.equal(await page.locator('#headerPlayerName').textContent(),'Nome Firebase');
 await page.evaluate(()=>document.querySelector('#logoutBtn').click());
 await page.waitForFunction(()=>document.querySelector('#playerWelcome').textContent==='—');
 assert.equal(await page.evaluate(()=>Boolean(window.tdFirebaseAdminVerified)),false);
 assert.equal(await page.locator('#headerPlayerProfile').isVisible(),false);
 assert.equal(await page.locator('#tdNotificationsBtn').isVisible(),false);
 assert.equal(await page.locator('#authBtn').isVisible(),true);
 await page.evaluate(()=>document.querySelector('[data-sector="admin"]').click());
 assert.equal(await page.locator('#adminStaffView').isVisible(),false);
 assert.equal(await page.locator('#newBtn').isVisible(),false);
 await page.evaluate(()=>location.hash='tdForge');
 await page.waitForFunction(()=>location.hash!=='#tdForge');
 await page.reload();await page.waitForFunction(()=>document.querySelector('#loginBtn')?.parentElement.textContent.includes('Redefinir senha'));
 assert.notEqual(await page.locator('#playerWelcome').textContent(),'Fixture Admin');
 assert.equal(await page.locator('#newBtn').isVisible(),false);
 for(const role of ['collaborator','player']){
  await page.evaluate(value=>{sessionStorage.setItem('testRole',value);sessionStorage.setItem('fixture','1')},role);
  await page.reload();
  await page.waitForFunction(()=>document.querySelector('#playerDecksList').textContent.includes('Novo'));
  await page.locator('#storeBtn').click();
  if(role==='collaborator')await page.waitForFunction(()=>document.querySelector('#storeAdminToolbar').style.display==='flex');
  assert.equal(await page.locator('#storeAdminToolbar').isVisible(),role==='collaborator');
  assert.equal(await page.locator('#storePublishBtn').isVisible(),false);
  assert.equal(await page.locator('#storeBuyButton').isEnabled(),role==='collaborator');
  assert.equal(await page.locator('#tdFirebaseForgeEntry').isVisible(),false);
  assert.equal(await page.locator('#storeCategories [data-store-action=edit-row]').count(),role==='collaborator'?3:0);
 }
 await page.goto(sent.url+'&mode=signIn&oobCode=synthetic')
 await page.locator('#accept input').fill(sent.email)
 await page.locator('#accept button').click()
 await page.locator('#password input').fill('synthetic-only-password')
 await page.locator('#password button').click()
 await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('Cadastro confirmado'))
 assert.equal(new URL(page.url()).search,'')
 assert.deepEqual(await page.evaluate(()=>JSON.parse(sessionStorage.getItem('identityProfiles/invited'))),{role:'player',legacyId:'invited'})
}finally{await browser.close()}
