import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,join,extname,sep} from 'node:path';
import {chromium} from 'playwright';

const root=resolve('.');
const server=createServer(async(req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const name=resolve(root,'.'+pathname.replace(/\/+$/,'/index.html'));
  if(name!==root&&!name.startsWith(root+sep))throw Error('Invalid path');
  const content=await readFile(name);
  const mime={'.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.json':'application/json','.css':'text/css','.png':'image/png','.webp':'image/webp'}[extname(name)]||'application/octet-stream';
  res.writeHead(200,{'Content-Type':mime});res.end(content);
 }catch{res.writeHead(404);res.end()}
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const origin='http://127.0.0.1:'+server.address().port;
const browserInstance=await chromium.launch({headless:true});
try{
 const page=await browserInstance.newPage();
 await page.route('https://lordsaruman.github.io/tharis-doom-manager/**',async route=>{
  const path=new URL(route.request().url()).pathname.replace(/^\/tharis-doom-manager\//,'');
  const response=await route.fetch({url:origin+'/'+path});
  await route.fulfill({response});
 });
 await page.route('https://api.github.com/repos/lordsaruman/tharis-doom-library/git/ref/heads/preview/library-v1',route=>route.fulfill({json:{object:{sha:'a'.repeat(40)}}}));
 await page.route('https://raw.githubusercontent.com/lordsaruman/tharis-doom-library/**',route=>route.fulfill({json:{format:'tharis-library-catalog',version:1,cards:[]}}));
 let authorized=false;
 await page.route('https://api.github.com/user',route=>route.fulfill({json:{login:authorized?'lordsaruman':'visitor',id:authorized?7:8}}));
 await page.route('https://api.github.com/repos/lordsaruman/tharis-doom-library',route=>route.fulfill({json:{full_name:'lordsaruman/tharis-doom-library',owner:{login:'lordsaruman',id:7},permissions:{push:true,admin:true}}}));
 await page.goto('https://lordsaruman.github.io/tharis-doom-manager/',{waitUntil:'domcontentloaded'});
 const connect=page.locator('#tdGithubAdminConnect');
 await connect.waitFor({state:'visible',timeout:30000});
 assert.equal(await page.locator('#newBtn').isVisible(),false);
 await connect.click();
 await page.locator('dialog input[type=password]').fill('fixture-token');
 await page.locator('dialog button[value=ok]').click();
 await page.locator('#tdGithubAdminStatus').filter({hasText:'Acesso negado'}).waitFor({timeout:15000});
 assert.equal(await page.locator('#newBtn').isVisible(),false);
 authorized=true;
 await connect.click();
 await page.locator('dialog input[type=password]').fill('fixture-token');
 await page.locator('dialog button[value=ok]').click();
 await page.locator('#tdGithubAdminStatus').filter({hasText:'Administrador de cartas'}).waitFor({timeout:15000});
 assert.equal(await page.locator('#newBtn').isVisible(),true);
 await page.locator('#tdGithubAdminLogout').click();
 assert.equal(await page.locator('#newBtn').isVisible(),false);
 console.log('PASS: visitor denied, owner authenticated, card editor unlocked, logout locked');
}finally{await browserInstance.close();await new Promise(ok=>server.close(ok))}
