import test from 'node:test';import assert from 'node:assert/strict';
import {mkdtemp,rm,readFile,writeFile} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';import {spawn} from 'node:child_process';import {fileURLToPath} from 'node:url';
import {consume,preflight,liveRead,senderOptions,httpsSender} from './preflight.mjs';
const worker=fileURLToPath(new URL('./consume-worker.mjs',import.meta.url));
const run=d=>new Promise((resolve,reject)=>{const p=spawn(process.execPath,[worker,d],{stdio:'ignore'});p.on('error',reject);p.on('exit',resolve);});
async function dir(t){const d=await mkdtemp(join(tmpdir(),'tharis-pre-'));t.after(()=>rm(d,{recursive:true,force:true}));return d;}
test('default and asserted approvals remain blocked',()=>{assert.equal(preflight().allowed,false);assert.equal(preflight({acl:true,credential:true,cost:true,authorized:true}).allowed,false);});
test('live sender cannot run',async()=>{assert.deepEqual(await liveRead(),{stage:'release-blocked',attempts:0,success:false});assert.throws(()=>httpsSender('github_pat_fixture',()=>{}),/release-blocked/);});
test('fixed authenticated HTTPS options',()=>{const o=senderOptions('github_pat_fixture');assert.equal(o.hostname,'api.github.com');assert.equal(o.method,'GET');assert.equal(o.rejectUnauthorized,true);assert.equal(o.agent,false);assert.throws(()=>senderOptions('bad token'));});
test('concurrent processes consume only once',async t=>{const d=await dir(t);const results=await Promise.all([run(d),run(d),run(d)]);assert.deepEqual(results.sort(),[0,1,1]);assert.equal(await run(d),1);assert.equal(await readFile(join(d,'attempt.consumed'),'utf8'),'consumed\n');});
test('partial marker fails closed',async t=>{const d=await dir(t);await writeFile(join(d,'attempt.consumed'),'');await assert.rejects(consume(d));});
test('missing storage fails closed',async t=>{const d=await dir(t);await assert.rejects(consume(join(d,'missing')));});
