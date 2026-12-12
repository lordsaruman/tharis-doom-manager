import { randomUUID } from 'node:crypto';
import { select } from './select.mjs';

const allowed = [{ repo: 'lordsaruman/tharis-doom-manager', branch: 'governance/automation-pilot' }];

function ownsReservation(snapshot, task, owner) {
 const locks = snapshot.queue.locks.filter(lock => lock.repo === task.repo && lock.branch === task.branch);
 const current = snapshot.queue.tasks.find(item => item.id === task.id);
 return current?.state === 'claimed' && current.repo === task.repo &&
  current.branch === task.branch && current.base === task.base &&
  locks.length === 1 && locks[0].id === task.id && locks[0].owner === owner;
}

export async function tick(io) {
 const { queue, sha, heads } = await io.read();
 const task = select(queue, allowed, heads).find(item => item.id === 'AUTO-PROBE-001');
 if (!task) return 'idle';

 const owner = randomUUID();
 const claimed = structuredClone(queue);
 claimed.tasks.find(item => item.id === task.id).state = 'claimed';
 claimed.locks.push({ repo: task.repo, branch: task.branch, id: task.id, owner });
 if (!await io.cas(sha, claimed)) return 'conflict';

 const current = await io.read();
 const target = task.repo + '@' + task.branch;
 if (current.queue.automationEnabled !== true || current.heads[target] !== task.base ||
  !ownsReservation(current, task, owner)) return 'blocked';

 const result = await io.runProbe();
 const safeErrorCodes = new Set(['command_not_found','timeout','codex_execution_failed','response_missing','response_mismatch']);
 const evidence = {
  exitCode: result.exitCode,
  kind: 'codex-read-only-probe',
  verifiedResponse: result.verifiedResponse === true,
  ...(safeErrorCodes.has(result.errorCode) ? {errorCode:result.errorCode} : {})
 };
 try {
  const latest = await io.read();
  if (latest.heads[target] !== task.base || !ownsReservation(latest, task, owner)) {
   throw new Error('Reservation or target changed after probe');
  }
  const next = structuredClone(latest.queue);
  const completed = next.tasks.find(item => item.id === task.id);
  completed.state = evidence.exitCode === 0 && evidence.verifiedResponse ? 'review' : 'blocked';
  completed.evidence = evidence;
  if (completed.state === 'review') next.locks = next.locks.filter(lock => lock.owner !== owner);
  if (!await io.cas(latest.sha, next)) throw new Error('Queue conflict after probe');
  return completed.state;
 } catch (cause) {
  throw Object.assign(new Error('Could not confirm probe evidence in queue', { cause }), {
   taskId: task.id, owner, evidence
  });
 }
}
