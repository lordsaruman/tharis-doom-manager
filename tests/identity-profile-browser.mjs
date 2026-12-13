import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const server=createServer(async(req,res)=>{try{const path=new URL(req.url,'http://localhost').pathname;const file=path==='/'?'index.html':'.'+path;const data=await readFile(file);res.setHeader('Content-Type',file.endsWith('.mjs')?'text/javascript':file.endsWith('.html')?'text/html':'application/octet-stream');res.end(data)}catch{res.statusCode=404;res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage();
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
 await page.evaluate(()=>{document.querySelector('#authModal').classList.add('open');document.querySelector('#authEmail').value='fixture@example.com';document.querySelector('#authPassword').value='fixture';document.querySelector('#loginBtn').click()});
 await page.waitForFunction(()=>document.querySelector('#playerWelcome').textContent==='Fixture Admin');
 assert.equal(await page.locator('#tdPv1Gold').textContent(),'7');
 await page.waitForFunction(()=>document.body.classList.contains('td-firebase-forge-admin'));
 await page.evaluate(()=>document.querySelector('[data-sector="library"]').click());
 assert.equal(await page.locator('#newBtn').isVisible(),true);
 await page.evaluate(()=>document.querySelector('#tdFirebaseForgeEntry').click());
 await page.waitForFunction(()=>location.hash==='#tdForge');
 assert.equal(await page.locator('dialog input[type=password]').count(),0);
 assert.equal(await page.locator('#tdProfileRole').textContent(),'Administrador');
 assert.equal(await page.locator('#authModal').evaluate(e=>e.classList.contains('open')),false);
 assert.equal(await page.locator('#playerDeckCreateForm').evaluate(e=>e.hidden),true);
 await page.reload();await page.waitForFunction(()=>document.querySelector('#playerWelcome').textContent==='Fixture Admin');
 await page.evaluate(()=>document.querySelector('#logoutBtn').click());
 await page.waitForFunction(()=>document.querySelector('#playerWelcome').textContent==='—');
 await page.reload();await page.waitForFunction(()=>document.querySelector('#loginBtn')?.parentElement.textContent.includes('Redefinir senha'));
 assert.notEqual(await page.locator('#playerWelcome').textContent(),'Fixture Admin');
 assert.equal(await page.locator('#newBtn').isVisible(),false);
}finally{await browser.close();server.close()}
