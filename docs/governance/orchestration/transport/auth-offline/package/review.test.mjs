import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { validateSnapshot } from './core.mjs';
import { syncOnce } from './transport.mjs';

const repo = 'lordsaruman/tharis-doom-investor-experience';
const branch = 'codex/cin-01-dragon-review';
const commit = 'a'.repeat(40);
const lock = { id: 'CIN-01', repo, branch };
const task = { id: lock.id, repo, branch: 'preview/abertura-cinematografica',
 state: 'review', evidence: { branch, commit } };

function queue(tasks = [task], locks = [lock]) {
 return { automationEnabled: false, protectedBranches: ['main'], tasks, locks };
}

test('same-branch review reservation is valid; alternate review requires a commit SHA', () => {
 const sameBranch = { ...task, branch, evidence: undefined };
 assert.equal(validateSnapshot(queue([sameBranch])).length, 1);
 for (const evidence of [{ branch }, { branch, commit: 'invalid' }]) {
  assert.throws(() => validateSnapshot(queue([{ ...task, evidence }])), /Invalid queue/);
 }
});

test('review accepts an explicit alternate branch with valid evidence', () => {
 assert.deepEqual(validateSnapshot(queue()), [
  { id: task.id, repo, branch: task.branch, state: 'review', commit }
 ]);
});

test('an unrelated branch or a non-review alternate reservation is rejected', () => {
 assert.throws(() => validateSnapshot(queue([task], [{ ...lock, branch: 'codex/unrelated' }])),
  /Invalid queue reservation/);
 assert.throws(() => validateSnapshot(queue([{ ...task, state: 'claimed' }])),
  /Invalid queue reservation/);
});

test('an alternate review reservation for another repository is rejected', () => {
 assert.throws(() => validateSnapshot(queue([task], [{ ...lock, repo: 'example/other' }])),
  /Invalid queue reservation/);
});

test('two individually valid reservations for the same target are rejected', () => {
 const second = { ...task, id: 'CIN-02' };
 assert.throws(() => validateSnapshot(queue([task, second], [lock, { ...lock, id: second.id }])),
  /Invalid queue reservation/);
});

test('offline local sync accepts review reservations and deduplicates on restart', async t => {
 const directory = await mkdtemp(join(tmpdir(), 'tharis-transport-review-'));
 t.after(() => rm(directory, { recursive: true, force: true }));
 const snapshot = queue();
 const original = structuredClone(snapshot);
 let evidenceReads = 0;
 const reader = {
  readQueue: async () => snapshot,
  readEvidence: async (repository, sha) => {
   evidenceReads++;
   assert.equal(repository, repo);
   assert.equal(sha, commit);
   return { repo: repository, sha };
  }
 };
 assert.deepEqual(await syncOnce({ directory, reader }), { notifications: 1 });
 assert.deepEqual(await syncOnce({ directory, reader }), { notifications: 0 });
 assert.equal(evidenceReads, 1);
 assert.equal((await readdir(join(directory, 'inbox'))).length, 1);
 assert.deepEqual(snapshot, original);
});
