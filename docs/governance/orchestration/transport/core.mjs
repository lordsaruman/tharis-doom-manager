import { createHash } from 'node:crypto';

const states = new Set(['draft', 'ready', 'claimed', 'review', 'accepted', 'blocked']);
const taskId = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;
const repoName = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const branchName = /^[A-Za-z0-9][A-Za-z0-9._/-]{0,199}$/;
export const commitSha = /^[a-f0-9]{40}$/;
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const matches = (value, pattern) => typeof value === 'string' && pattern.test(value);
const identity = task => JSON.stringify([task.repo, task.branch, task.id]);
export const eventId = task => createHash('sha256')
 .update(JSON.stringify([identity(task), task.state, task.commit])).digest('hex');

export function validateSnapshot(queue) {
 if (!record(queue) || typeof queue.automationEnabled !== 'boolean' ||
     !Array.isArray(queue.tasks) || !Array.isArray(queue.locks) ||
     !Array.isArray(queue.protectedBranches) ||
     !queue.protectedBranches.every(branch => matches(branch, branchName))) {
  throw new Error('Invalid queue snapshot');
 }
 const ids = new Set();
 const tasks = queue.tasks.map(task => {
  if (!record(task) || !matches(task.id, taskId) || ids.has(task.id) ||
      !matches(task.repo, repoName) || !matches(task.branch, branchName) ||
      !states.has(task.state) || (task.evidence != null && !record(task.evidence)) ||
      (task.evidence?.commit != null && !matches(task.evidence.commit, commitSha))) {
   throw new Error('Invalid queue task');
  }
  ids.add(task.id);
  return { id: task.id, repo: task.repo, branch: task.branch, state: task.state,
   commit: task.evidence?.commit ?? null };
 });
 const targets = new Set();
 for (const lock of queue.locks) {
  if (!record(lock) || !matches(lock.id, taskId) || !matches(lock.repo, repoName) ||
      !matches(lock.branch, branchName) || targets.has(JSON.stringify([lock.repo, lock.branch])) ||
      !queue.tasks.some(task => task.id === lock.id && task.repo === lock.repo &&
       ((task.branch === lock.branch && ['claimed', 'blocked', 'review'].includes(task.state)) ||
        (task.state === 'review' && task.evidence?.branch === lock.branch &&
         matches(task.evidence?.commit, commitSha))))) {
   throw new Error('Invalid queue reservation');
  }
  targets.add(JSON.stringify([lock.repo, lock.branch]));
 }
 return tasks;
}

export function newEvents(previous, current, seen) {
 const prior = new Map(previous.map(task => [identity(task), eventId(task)]));
 return current.flatMap(task => {
  const id = eventId(task);
  // Restricted probes are visible in the snapshot but never produce local work.
  if (task.id === 'AUTO-PROBE-001' || prior.get(identity(task)) === id || seen.has(id)) return [];
  return [{ id, task }];
 });
}
