import test from 'node:test';import assert from 'node:assert/strict';import {poll,adapter} from './adapter.mjs';
test('failed publication retries without rerunning Codex',async()=>{let attempts=0;const queue={automationEnabled:true,protectedBranches:['main'],locks:[],tasks:[{id:'AUTO-PROBE-001',state:'review',evidence:{exitCode:0,verifiedResponse:true}}]};const io={read:async()=>({queue,sha:'x',heads:{}}),runProbe:async()=>{throw Error('must not run')},publishReview:async()=>{if(++attempts===1)throw Error('network');return 'pr'}};assert.equal(await poll(io),'publication-pending');assert.equal(await poll(io),'idle');assert.equal(attempts,2)});
test('existing PR reused',async()=>{let calls=0;const io=adapter(()=>{calls++;return JSON.stringify([{html_url:'https://github.com/example/pr/1'}])});assert.equal(await io.publishReview(),'https://github.com/example/pr/1');assert.equal(calls,1)});
test('disabled queue does not publish',async()=>{const io={read:async()=>({queue:{automationEnabled:false},sha:'x',heads:{}}),publishReview:async()=>{throw Error('must not publish')}};assert.equal(await poll(io),'idle')});

test('watch recovers an ambiguous publication by reusing the open PR without rerunning Codex', async () => {
 const repo = 'lordsaruman/tharis-doom-manager';
 const branch = 'governance/automation-pilot';
 const queue = {
  automationEnabled: true, protectedBranches: ['main'], locks: [],
  tasks: [{id: 'AUTO-PROBE-001', repo, branch, base: 'abc', state: 'ready',
   agent: 'codex', automationApproved: true}]
 };
 let sha = 0, probes = 0, posts = 0, lookups = 0;
 const url = 'https://github.com/example/pr/1';
 const stop = new Error('stop after verified recovery');
 const publisher = adapter((cmd, args) => {
  assert.equal(cmd, 'gh');
  if (args.includes('POST')) {
   posts++;
   throw Error('response lost after creation');
  }
  return JSON.stringify(++lookups === 1 ? [] : [{html_url: url}]);
 });
 const io = {
  read: async () => {
   if (lookups === 2) throw stop;
   return {queue: structuredClone(queue), sha, heads: {[repo + '@' + branch]: 'abc'}};
  },
  cas: async (expected, next) => {
   assert.equal(expected, sha++);
   Object.assign(queue, next);
   return true;
  },
  runProbe: async () => {
   probes++;
   return {exitCode: 0, verifiedResponse: true};
  },
  publishReview: publisher.publishReview
 };
 await assert.rejects(poll(io, {once: false, interval: 0}), error => error === stop);
 assert.equal(queue.tasks[0].state, 'review');
 assert.equal(probes, 1);
 assert.equal(posts, 1);
 assert.equal(lookups, 2);
});
