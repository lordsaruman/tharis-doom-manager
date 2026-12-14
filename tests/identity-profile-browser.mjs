import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const server=createServer(async(req,res)=>{try{const path=new URL(req.url,'http://localhost').pathname;const file=path==='/'?'index.html':'.'+path;const data=await readFile(file);res.setHeader('Content-Type',file.endsWith('.mjs')?'text/javascript':file.endsWith('.html')?'text/html':'application/octet-stream');res.end(data)}catch{res.statusCode=404;res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN});
try{
 const page=await browser.newPage();
 await page.route('**/*',route=>route.abort());
 await page.route('https://api.github.com/**',route=>route.fulfill({status:403,headers:{'access-control-allow-origin':'*'},body:'{}'}));

 await page.route('https://www.gstatic.com/firebasejs/**',async route=>{
 const name=route.request().url();
 const body=name.endsWith('firebase-app.js')?'export const initializeApp=()=>({});':name.endsWith('firebase-auth.js')?`const user={uid:'fixture',email:'fixture@example.com',emailVerified:true};const a={currentUser:null,authStateReady:async()=>{if(sessionStorage.getItem('fixture'))a.currentUser=user}};export const getAuth=()=>a,browserSessionPersistence={},setPersistence=async()=>{},reload=async()=>{},getIdToken=async()=>'',signInWithEmailAndPassword=async()=>{a.currentUser=user;sessionStorage.setItem('fixture','1');return {user}},signOut=async()=>{a.currentUser=null;sessionStorage.removeItem('fixture')},sendPasswordResetEmail=async()=>{},sendEmailVerification=async()=>{};`:`export const getFirestore=()=>({}),doc=()=>({}),getDoc=async()=>({exists:()=>true,data:()=>({legacyId:'fixture',role:'admin',displayName:'Fixture Admin',wallet:{balance:7},decks:[{name:'Deck A'}],medals:[{metric:'test',rank:'gold'}]})});`;
 await route.fulfill({contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body});
 });
 const origin='http://127.0.0.1:'+server.address().port;
 await page.route('https://lordsaruman.github.io/tharis-doom-manager/**',async route=>{const path=new URL(route.request().url()).pathname.replace(/^\/tharis-doom-manager\//,'');await route.fulfill({response:await route.fetch({url:origin+'/'+path})})});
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
 await page.evaluate(()=>document.querySelector('#headerAvatarButton').click());
 assert.equal(await page.locator('#profileAvatarModal').evaluate(e=>e.classList.contains('open')),true);
 assert.equal(await page.locator('#profileNameSave').isEnabled(),false);
 assert.equal(await page.locator('#profileAvatarSave').isEnabled(),false);
 await page.evaluate(()=>document.querySelector('#profileAvatarClose').click());
 await page.evaluate(()=>document.querySelector('[data-sector="admin"]').click());
 await page.waitForFunction(()=>document.querySelector('#sector-admin').classList.contains('active'));
 assert.equal(await page.locator('#adminStaffView').isVisible(),true);
 assert.equal(await page.locator('#adminPlayerView').isVisible(),false);
 assert.equal(await page.locator('#tdAdminNav [data-td-admin-tab="overview"]').getAttribute('aria-pressed'),'true');
 assert.equal(await page.locator('#tdAdmOverview').isVisible(),true);
 await page.evaluate(()=>document.querySelector('#tdAdminNav [data-td-admin-tab="tools"]').click());
 assert.equal(await page.locator('#adminStaffView [data-td-admin-page="tools"]').isVisible(),true);
 assert.equal(await page.locator('#tdAdminNav [data-td-admin-tab="tools"]').isEnabled(),true);
 assert.equal(await page.locator('#adminStaffView button:not(#tdAdminNav [data-td-admin-tab]):not(#tdAdmOverview [data-td-adm-go]):enabled').count(),0);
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
 await page.getByText('Autorizar Biblioteca',{exact:true}).evaluate(b=>b.click());
 await page.locator('dialog input[type=password]').fill('synthetic');
 await page.locator('dialog[open] button[value=ok]').click();
 await page.waitForFunction(()=>document.querySelector('#tdForge [role=status]').textContent.includes('autorizada nesta sessão'));
 await save.evaluate(b=>b.click());
 await page.waitForFunction(()=>!document.querySelector('[data-library-save]').disabled);
 assert.match(await page.locator('#tdForge [role=status]').textContent(),/Carta salva na Biblioteca central/);
 assert.equal(writes,1);
 assert.ok(tree.some(e=>e.path==='catalogo.json'));
 assert.ok(tree.some(e=>e.path.startsWith('artes/')));


 assert.equal(await page.locator('dialog input[type=password]').count(),0);
 assert.equal(await page.locator('#tdProfileRole').textContent(),'Administrador');
 assert.equal(await page.locator('#authModal').evaluate(e=>e.classList.contains('open')),false);
 assert.equal(await page.locator('#playerDeckCreateForm').evaluate(e=>e.hidden),true);
 await page.reload();await page.waitForFunction(()=>document.querySelector('#playerWelcome').textContent==='Fixture Admin');
 assert.equal(await page.locator('#headerPlayerName').textContent(),'Fixture Admin');
 await page.evaluate(()=>document.querySelector('#logoutBtn').click());
 await page.waitForFunction(()=>document.querySelector('#playerWelcome').textContent==='—');
 assert.equal(await page.evaluate(()=>Boolean(window.tdFirebaseAdminVerified)),false);
 assert.equal(await page.locator('#headerPlayerProfile').isVisible(),false);
 assert.equal(await page.locator('#authBtn').isVisible(),true);
 await page.evaluate(()=>document.querySelector('[data-sector="admin"]').click());
 assert.equal(await page.locator('#adminStaffView').isVisible(),false);
 assert.equal(await page.locator('#newBtn').isVisible(),false);
 await page.evaluate(()=>location.hash='tdForge');
 await page.waitForFunction(()=>location.hash!=='#tdForge');
 await page.reload();await page.waitForFunction(()=>document.querySelector('#loginBtn')?.parentElement.textContent.includes('Redefinir senha'));
 assert.notEqual(await page.locator('#playerWelcome').textContent(),'Fixture Admin');
 assert.equal(await page.locator('#newBtn').isVisible(),false);
}finally{await browser.close();server.close()}
