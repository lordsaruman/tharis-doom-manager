import test from 'node:test';import assert from 'node:assert/strict';import {tick} from './executor.mjs';
function fixture(){const repo='lordsaruman/tharis-doom-manager',branch='governance/automation-pilot';let sha=0;let queue={automationEnabled:true,protectedBranches:['main'],locks:[],tasks:[{id:'AUTO-PROBE-001',repo,branch,base:'abc',state:'ready',agent:'codex',automationApproved:true}]};let calls=0;return {read:async()=>({queue:structuredClone(queue),sha,heads:{[repo+'@'+branch]:'abc'}}),cas:async(s,q)=>{if(s!==sha)return false;queue=q;sha++;return true},runProbe:async()=>{calls++;return {exitCode:0,verifiedResponse:true}},calls:()=>calls}}
test('dispatch and publish once',async()=>{const io=fixture();assert.equal(await tick(io),'review');assert.equal(await tick(io),'idle');assert.equal(io.calls(),1)});
test('concurrent claim',async()=>{const io=fixture();assert.deepEqual((await Promise.all([tick(io),tick(io)])).sort(),['conflict','review']);assert.equal(io.calls(),1)});
test('failed probe retains lock',async()=>{const io=fixture();io.runProbe=async()=>({exitCode:1});assert.equal(await tick(io),'blocked');assert.equal((await io.read()).queue.locks.length,1)});

for (const phase of ['claim', 'completion']) {
 test('ambiguous CAS during ' + phase + ' does not retry or release the reservation', async () => {
  const io = fixture();
  const cas = io.cas;
  let writes = 0;
  io.cas = async (...args) => {
   writes++;
   const applied = writes === 1 && await cas(...args);
   if ((phase === 'claim' && writes === 1) || writes === 2) throw new Error('timeout');
   return applied;
  };
  await assert.rejects(tick(io), error => phase === 'claim'
   ? error.message === 'timeout'
   : error.cause?.message === 'timeout' && error.evidence?.verifiedResponse === true);
  const {queue} = await io.read();
  assert.equal(queue.tasks[0].state, 'claimed');
  assert.equal(queue.locks.length, 1);
  assert.equal(await tick(io), 'idle');
  assert.equal(io.calls(), phase === 'claim' ? 0 : 1);
 });
}

for (const phase of ['before', 'after']) {
 test('stale reservation ' + phase + ' probe cannot advance queue', async () => {
  const io = fixture();
  const read = io.read;
  let reads = 0;
  io.read = async () => {
   const snapshot = await read();
   if (++reads === (phase === 'before' ? 2 : 3)) snapshot.queue.locks[0].owner = 'other';
   return snapshot;
  };
  if (phase === 'before') assert.equal(await tick(io), 'blocked');
  else await assert.rejects(tick(io), error => error.evidence.verifiedResponse === true);
  assert.equal(io.calls(), phase === 'before' ? 0 : 1);
  assert.equal((await read()).queue.locks.length, 1);
 });
}

test('exit zero without verified response retains lock', async () => {
 const io = fixture();
 io.runProbe = async () => ({exitCode: 0});
 assert.equal(await tick(io), 'blocked');
 assert.equal((await io.read()).queue.locks.length, 1);
});
