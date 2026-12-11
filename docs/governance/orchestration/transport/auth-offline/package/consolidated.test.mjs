import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { lstat, mkdir, mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { fixtureSender, simulateAuthorized, verifyPath } from './consolidated.mjs';

async function fixture(t) {
 const directory = await mkdtemp(join(tmpdir(), 'transport-consolidated-'));
 t.after(() => rm(directory, { recursive: true, force: true }));
 return { directory, authorized: true, verify: async () => 'test-acl', send: fixtureSender() };
}

async function interrupt(directory, mode) {
 const script = fileURLToPath(new URL('./consolidated-worker.mjs', import.meta.url));
 const guard = fileURLToPath(new URL('./guard.cjs', import.meta.url));
 return new Promise((resolve, reject) => {
  const child = spawn(process.execPath, ['--require', guard, script, directory, mode],
   { stdio: ['ignore', 'ignore', 'ignore', 'ipc'] });
  child.once('message', message => {
   if (message === 'interrupt') child.kill('SIGKILL');
  });
  child.once('error', reject);
  child.once('exit', (code, signal) => code === null && signal === 'SIGKILL' ? resolve() :
   reject(Error('Fixture child did not terminate abruptly')));
 });
}

test('authorization and changed ACL block simulated emission', async t => {
 const f = await fixture(t);
 let checks = 0;
 const verify = async () => ++checks < 3 ? 'before' : 'after';
 assert.equal((await simulateAuthorized({ ...f, authorized: false, verify })).stage, 'authorization');
 assert.equal(checks, 0);
 const blocked = await simulateAuthorized({ ...f, verify });
 assert.equal(blocked.stage, 'acl');
 assert.equal(blocked.attempts, 0);
 assert.equal(await readFile(join(f.directory, 'attempt.consumed'), 'utf8'), 'consumed\n');
});

test('an ancestor junction blocks authorization before the ACL callback', async t => {
 const f = await fixture(t);
 const alias = join(f.directory, 'alias');
 const child = join(alias, 'child');
 await mkdir(child, { recursive: true });
 let checked = false;
 await assert.rejects(verifyPath(child, async () => { checked = true; return 'test-acl'; },
  (location, options) => location === alias ?
   { isDirectory: () => true, isSymbolicLink: () => true } : lstat(location, options)), /storage/);
 assert.equal(checked, false);
});

test('one durable attempt feeds one published projection', async t => {
 const f = await fixture(t);
 let sends = 0;
 const send = (...args) => { sends++; return f.send(...args); };
 const results = await Promise.all([simulateAuthorized({ ...f, send }), simulateAuthorized({ ...f, send })]);
 assert.equal(results.filter(result => result.success).length, 1);
 assert.equal(sends, 1);
 assert.equal((await readdir(join(f.directory, 'projection', 'inbox'))).length, 1);
 assert.equal((await simulateAuthorized({ ...f, recover: true })).attempts, 0);
});

test('enabled automation consumes the attempt without caching the snapshot', async t => {
 const f = await fixture(t);
 const report = await simulateAuthorized({ ...f,
  send: fixtureSender({ automationEnabled: true, tasks: [], locks: [], protectedBranches: ['main'] }) });
 assert.equal(report.stage, 'validate');
 assert.equal(report.attempts, 1);
 assert.equal(report.requestBudget, 0);
 assert.equal(report.costVerified, false);
 assert.equal(report.permissionVerified, false);
 await assert.rejects(lstat(join(f.directory, 'verified-snapshot.json')), { code: 'ENOENT' });
});

test('abrupt death before response consumes the attempt without replaying it', async t => {
 const f = await fixture(t);
 await interrupt(f.directory, 'before-response');
 const recover = await simulateAuthorized({ ...f, recover: true });
 assert.equal(recover.stage, 'recover-cache');
 assert.equal(recover.attempts, 0);
 assert.equal((await simulateAuthorized(f)).stage, 'consume');
});

test('abrupt death before publish is recovered from the verified local cache', async t => {
 const f = await fixture(t);
 await interrupt(f.directory, 'before-publish');
 await assert.rejects(lstat(join(f.directory, 'projection')), { code: 'ENOENT' });
 assert.ok((await readdir(f.directory)).some(name => name.startsWith('projection-staging-')));
 const recover = await simulateAuthorized({ ...f, recover: true });
 assert.equal(recover.success, true);
 assert.equal(recover.attempts, 0);
 assert.equal((await readdir(join(f.directory, 'projection', 'inbox'))).length, 1);
 assert.equal((await simulateAuthorized({ ...f, recover: true })).success, true);
 assert.equal((await readdir(join(f.directory, 'projection', 'inbox'))).length, 1);
});
