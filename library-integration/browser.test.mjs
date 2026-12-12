import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const browser=process.argv[2];
assert.ok(browser,'Provide the Chromium executable path');
const directory=mkdtempSync(join(tmpdir(),'library-browser-'));
const source=name=>readFileSync(new URL(name,import.meta.url),'utf8').replace(/^import .*;\r?\n/gm,'');
try{
 const script=[
  source('./library.mjs'),source('./publish.mjs'),source('./atomic.mjs'),
  source('./public-card.mjs'),source('./github.mjs'),source('./session.mjs'),
  `(async()=>{
   const assert=(ok,name)=>{if(!ok)throw Error(name)};
   let calls=0;
   window.fetch=async(url,options)=>{
    calls++;
    assert(options.headers.Authorization==='Bearer fixture-only','header');
    return {ok:true,json:async()=>url.endsWith('/user')?
     {login:'synthetic-editor'}:{full_name:'lordsaruman/tharis-doom-library',permissions:{push:true}}};
   };
   const opening=connectSession();
   const input=document.querySelector('dialog input');
   assert(input?.type==='password','password field');
   input.value='fixture-only';
   document.querySelector('dialog button[value=ok]').click();
   assert(await opening==='synthetic-editor'&&calls===2,'independent editor access');
   assert(input.value===''&&!document.querySelector('dialog'),'cleared popup');
   assert(await connectSession()==='synthetic-editor'&&calls===2,'session reuse');
   clearSession();
   assert(sessionLogin()===null,'disconnect');
   document.body.dataset.result='passed';
  })().catch(error=>document.body.dataset.result=error.message);`
 ].join('\n');
 const file=join(directory,'fixture.html');
 writeFileSync(file,`<!doctype html><body data-result="pending"><script type="module" >${script}</script>`);
 const result=spawnSync(browser,['--headless=new','--disable-gpu','--no-first-run',
  '--disable-background-networking','--disable-component-update','--host-resolver-rules=MAP * ~NOTFOUND',
  '--dump-dom','--virtual-time-budget=3000','--user-data-dir='+join(directory,'profile'),
  pathToFileURL(file).href],{encoding:'utf8',timeout:20000});
 if(result.error)throw result.error;
 assert.equal(result.status,0,result.stderr);
 assert.equal(result.stdout.match(/data-result="([^"]+)"/)?.[1],"passed");
 console.log('Chromium: session dialog, GitHub permission, credential clearing and disconnect passed.');
}finally{
 rmSync(directory,{recursive:true,force:true,maxRetries:4,retryDelay:200});
}
