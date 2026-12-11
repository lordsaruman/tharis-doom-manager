import assert from 'node:assert/strict';
import test from 'node:test';
import { EventEmitter } from 'node:events';
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createGitHubReader } from './github.mjs';
import { atomicReplace, syncOnce } from './transport.mjs';

const repo = 'lordsaruman/tharis-doom-manager';
const commit = 'a'.repeat(40);
const probe = { id: 'AUTO-PROBE-001', repo, branch: 'governance/automation-pilot', state: 'blocked' };
const task = { id: 'TRANSPORT-001', repo, branch: 'governance/transport-pilot', state: 'claimed' };
const queue = (...tasks) => ({ automationEnabled: false, protectedBranches: ['main'], locks: [], tasks });

async function fixture(t) {
 const directory = await mkdtemp(join(tmpdir(), 'tharis-transport-'));
 t.after(() => rm(directory, { recursive: true, force: true }));
 const options = { directory, wait: async () => {} };
 return { directory, options, inbox: () => readdir(join(directory, 'inbox')),
  state: () => readFile(join(directory, 'state.json'), 'utf8') };
}

function scriptedSend(handler) {
 return (options, callback) => {
  const req = new EventEmitter();
  req.destroy = () => req.emit('close');
  req.end = () => queueMicrotask(() => {
   const { status = 200, headers = {}, body } = handler(options);
   const response = new EventEmitter();
   response.statusCode = status;
   response.headers = headers;
   response.destroy = () => {};
   callback(response);
   response.emit('data', Buffer.isBuffer(body) ? body : Buffer.from(JSON.stringify(body)));
   response.emit('end');
   req.emit('close');
  });
  return req;
 };
}

test('fixture-only end to end: changes, unchanged, evidence updates, dedup and restart', async t => {
 const f = await fixture(t);
 let snapshot = queue(task, probe);
 const calls = [];
 const reader = createGitHubReader({ token: 'fixture-only', send: scriptedSend(options => {
  calls.push(options.path);
  assert.equal(options.hostname, 'api.github.com');
  assert.equal(options.protocol, 'https:');
  assert.equal(options.method, 'GET');
  assert.equal(options.headers.Authorization, 'Bearer fixture-only');
  if (options.path.includes('/contents/')) {
   assert.match(options.path, /TASK_QUEUE\.json\?ref=governance%2Fmultiagent-v1$/);
   return { body: { sha: commit, encoding: 'base64',
    content: Buffer.from(JSON.stringify(snapshot)).toString('base64') } };
  }
  return { body: { sha: options.path.split('/').at(-1), message: 'ignored data' } };
 }) });
 const run = () => syncOnce({ ...f.options, reader });
 assert.deepEqual(await run(), { notifications: 1 });
 assert.deepEqual(await run(), { notifications: 0 });
 snapshot = queue({ ...task, state: 'review', evidence: { commit, url: 'https://invalid.test' } }, probe);
 assert.deepEqual(await run(), { notifications: 1 });
 const updatedCommit = 'b'.repeat(40);
 snapshot.tasks[0].evidence.commit = updatedCommit;
 assert.deepEqual(await run(), { notifications: 1 });
 snapshot.tasks[0].evidence.commit = commit;
 assert.deepEqual(await run(), { notifications: 0 });
 const files = await f.inbox();
 assert.equal(files.length, 3);
 const notices = await Promise.all(files.map(file => readFile(join(f.directory, 'inbox', file), 'utf8')));
 assert.ok(notices.some(text => text.includes(updatedCommit)));
 assert.ok(notices.every(text => !/AUTO-PROBE|invalid\.test|fixture-only/.test(text)));
 assert.equal(JSON.parse(await f.state()).snapshot.find(item => item.id === probe.id).state, 'blocked');
 assert.equal(snapshot.automationEnabled, false);
 assert.equal(calls.filter(path => path.includes('/git/commits/')).length, 2);
});

test('exclusive writer and stale lock are respected', async t => {
 const f = await fixture(t);
 let release, started;
 const waiting = new Promise(resolve => { started = resolve; });
 const gate = new Promise(resolve => { release = resolve; });
 const first = syncOnce({ ...f.options, reader: { readQueue: async () => {
  started();
  await gate;
  return queue(task);
 } } });
 await waiting;
 try {
  await assert.rejects(syncOnce({ ...f.options }), { code: 'EEXIST' });
 } finally {
  release();
  await first;
 }
 await writeFile(join(f.directory, 'writer.lock'), 'stale');
 await assert.rejects(syncOnce({ ...f.options }), { code: 'EEXIST' });
 assert.equal(await readFile(join(f.directory, 'writer.lock'), 'utf8'), 'stale');
});

test('malformed snapshot, read failure and evidence mismatch preserve the snapshot', async t => {
 const f = await fixture(t);
 await syncOnce({ ...f.options, reader: { readQueue: async () => queue(task) } });
 const prior = await f.state();
 for (const reader of [
  { readQueue: async () => queue(task, task) },
  { readQueue: async () => { throw new Error('fixture read failure'); } },
  { readQueue: async () => queue({ ...task, state: 'review', evidence: { commit } }),
   readEvidence: async () => ({ repo, sha: 'b'.repeat(40) }) }
 ]) {
  const waits = [];
  await assert.rejects(syncOnce({ ...f.options, reader, wait: async ms => waits.push(ms) }), /three attempts/);
  assert.deepEqual(waits, [100, 200]);
  assert.equal(await f.state(), prior);
  assert.equal((await f.inbox()).length, 1);
 }
});

test('failed state replacement preserves prior snapshot and outbox replays after interruption', async t => {
 const f = await fixture(t);
 let snapshot = queue(task);
 const options = { ...f.options, reader: { readQueue: async () => snapshot } };
 await syncOnce(options);
 const prior = await f.state();
 snapshot = queue({ ...task, state: 'review' });
 await assert.rejects(syncOnce({ ...options, replace: async () => { throw new Error('interrupted commit'); } }), /interrupted commit/);
 assert.equal(await f.state(), prior);
 await assert.rejects(syncOnce({ ...options, replace: async (path, data) => {
  if (JSON.parse(path.endsWith('state.json') ? data : '{}').inbox?.length === 2) {
   throw new Error('interrupted acknowledgment');
  }
  await atomicReplace(path, data);
 } }), /interrupted acknowledgment/);
 assert.equal(JSON.parse(await f.state()).outbox.length, 1);
 const files = await f.inbox();
 assert.equal(files.length, 2);
 await syncOnce(options);
 assert.deepEqual(await f.inbox(), files);
 const state = JSON.parse(await f.state());
 assert.equal(state.inbox.length, 2);
 assert.equal(state.outbox.length, 0);
});

test('forbidden destinations, methods and evidence references never reach the sender', async () => {
 const reader = createGitHubReader({ send: () => assert.fail('unexpected network call') });
 const valid = 'https://api.github.com/repos/' + repo + '/git/commits/' + commit;
 assert.throws(() => reader.read('POST', valid), /Forbidden/);
 for (const url of [valid.replace('https:', 'http:'), valid.replace('github.com', 'github.com.invalid'),
  valid.replace('api.github.com', 'api.github.com:443'), valid + '?next=any',
  valid.replace(repo, 'other/tharis-doom-manager'), valid.replace('/git/commits/', '/issues/')]) {
  assert.throws(() => reader.read('GET', url), /Forbidden/);
 }
 await assert.rejects(reader.readEvidence(repo, '../main'), /Forbidden/);
 await assert.rejects(reader.readEvidence('other/tharis-doom-manager', commit), /Forbidden/);
});

test('redirect and response size limit fail closed', async () => {
 for (const response of [
  { status: 302, headers: { location: 'https://invalid.test' }, body: '' },
  { headers: { 'content-length': 1048577 }, body: '' },
  { body: Buffer.alloc(1048577) }
 ]) {
  let hits = 0;
  const reader = createGitHubReader({ send: scriptedSend(() => { hits++; return response; }) });
  await assert.rejects(reader.readQueue(), /GitHub read failed/);
  assert.equal(hits, 1);
 }
});

test('production modules have only allowlisted static dependencies and no execution hooks', async () => {
 const allowed = new Set(['node:crypto', 'node:https', 'node:fs/promises',
  'node:path', 'node:timers/promises', './core.mjs']);
 for (const name of ['core.mjs', 'github.mjs', 'transport.mjs']) {
  const source = await readFile(new URL(name, import.meta.url), 'utf8');
  const imports = [...source.matchAll(/^import .* from '([^']+)';$/gm)].map(match => match[1]);
  assert.equal(imports.length, source.match(/^import /gm).length);
  assert.ok(imports.every(dependency => allowed.has(dependency)));
  assert.doesNotMatch(source, /\b(?:eval|Function|require|import)\s*\(|child_process|api\.openai\.com|automation\/adapter/);
 }
});
