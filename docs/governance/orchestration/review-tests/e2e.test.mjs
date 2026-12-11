import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync,existsSync} from 'node:fs';
import {adapter,poll} from './adapter.mjs';
function fixture({enabled=true,state='ready',answer='THARIS_PROBE_OK',failPublish=false,failCAS=false}={}){
 const repo='lordsaruman/tharis-doom-manager',branch='governance/automation-pilot';
 let q={automationEnabled:enabled,protectedBranches:['main'],locks:[],tasks:[{id:'AUTO-PROBE-001',repo,branch,base:'abc',state,agent:'codex',automationApproved:true}]},sha=0,probes=0,posts=0,pr=[],cwd;
 const io=adapter((cmd,args,opts)=>{
  if(cmd==='codex'){probes++;assert.equal(q.tasks[0].state,'claimed');assert.equal(q.locks.length,1);cwd=opts.cwd;assert.ok(args.includes('read-only'));writeFileSync(args[args.indexOf('--output-last-message')+1],answer);return '';}
  assert.equal(cmd,'gh');assert.equal(args[0],'api');
  if(args[1]==='--method'){
   const b=JSON.parse(opts.input);
   if(args[2]==='PUT'){assert.equal(b.branch,'governance/automation-queue');if(b.sha!==String(sha)||(failCAS&&sha===1))throw Object.assign(Error('conflict'),{stderr:'HTTP 409'});q=JSON.parse(Buffer.from(b.content,'base64'));sha++;return '{}';}
   assert.equal(args[2],'POST');assert.equal(b.draft,true);assert.equal(b.base,branch);posts++;if(failPublish&&posts===1)throw Error('simulated outage');pr=[{html_url:'https://example.invalid/pr/1'}];return JSON.stringify(pr[0]);
  }
  if(args[1].includes('/contents/'))return JSON.stringify({sha:String(sha),content:Buffer.from(JSON.stringify(q)).toString('base64')});
  if(args[1].includes('/git/ref/'))return JSON.stringify({object:{sha:'abc'}});
  if(args[1].includes('/pulls?'))return JSON.stringify(pr);
  throw Error('unexpected mock command');
 });
 return {io,get:()=>({q,probes,posts,sha,cwd})};
}
test('disabled queue: no probe or publication',async()=>{const f=fixture({enabled:false});assert.equal(await poll(f.io),'idle');assert.equal(f.get().probes+f.get().posts+f.get().sha,0)});
test('blocked task: no probe or publication',async()=>{const f=fixture({state:'blocked'});assert.equal(await poll(f.io),'idle');assert.equal(f.get().probes+f.get().posts+f.get().sha,0)});
test('full simulated success, evidence, cleanup, PR reuse',async()=>{const f=fixture();assert.equal(await poll(f.io),'review');assert.equal(await poll(f.io),'idle');const x=f.get();assert.equal(x.probes,1);assert.equal(x.posts,1);assert.equal(x.q.locks.length,0);assert.equal(x.q.tasks[0].evidence.verifiedResponse,true);assert.equal(existsSync(x.cwd),false)});
test('invalid response retains reservation and blocks publication',async()=>{const f=fixture({answer:'WRONG'});assert.equal(await poll(f.io),'blocked');const x=f.get();assert.equal(x.q.locks.length,1);assert.equal(x.q.tasks[0].evidence.verifiedResponse,false);assert.equal(x.posts,0)});
test('publication retry does not rerun probe',async()=>{const f=fixture({failPublish:true});assert.equal(await poll(f.io),'publication-pending');assert.equal(await poll(f.io),'idle');assert.equal(f.get().probes,1);assert.equal(f.get().posts,2)});
test('concurrent pollers reserve once',async()=>{const f=fixture();const r=await Promise.all([poll(f.io),poll(f.io)]);assert.deepEqual(r.sort(),['conflict','review']);assert.equal(f.get().probes,1);assert.equal(f.get().posts,1)});
test('ambiguous evidence CAS preserves lock and prevents rerun',async()=>{const f=fixture({failCAS:true});await assert.rejects(poll(f.io),e=>e.evidence.verifiedResponse===true);assert.equal(await poll(f.io),'idle');assert.equal(f.get().q.locks.length,1);assert.equal(f.get().probes,1);assert.equal(f.get().posts,0)});
test('continuous watch recovers publication without another probe',async()=>{const f=fixture({failPublish:true});const read=f.io.read;f.io.read=async()=>{const snapshot=await read();if(f.get().posts===2){snapshot.queue.automationEnabled=false;throw Error('simulated watch shutdown')}return snapshot};await assert.rejects(poll(f.io,{once:false,interval:1}),/simulated watch shutdown/);assert.equal(f.get().probes,1);assert.equal(f.get().posts,2);assert.equal(f.get().q.locks.length,0);assert.equal(f.get().q.tasks[0].state,'review')});
