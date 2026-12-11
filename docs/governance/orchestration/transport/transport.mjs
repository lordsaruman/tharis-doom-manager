import { mkdir, open, readFile, rename, unlink } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { eventId, newEvents, validateSnapshot } from './core.mjs';

export async function atomicReplace(path, contents) {
 const temp = path + '.' + randomUUID() + '.tmp';
 const file = await open(temp, 'wx', 0o600);
 try {
  try {
   await file.writeFile(contents, 'utf8');
   await file.sync();
  } finally {
   await file.close();
  }
  await rename(temp, path);
 } finally {
  await unlink(temp).catch(error => { if (error.code !== 'ENOENT') throw error; });
 }
}

async function load(path) {
 let data;
 try { data = await readFile(path, 'utf8'); }
 catch (error) {
  if (error.code === 'ENOENT') return { version: 1, snapshot: [], inbox: [], outbox: [] };
  throw error;
 }
 const state = JSON.parse(data);
 const validEvent = event => event?.task && /^[a-f0-9]{64}$/.test(event.id) &&
  event.id === eventId(event.task);
 if (state?.version !== 1 || !Array.isArray(state.snapshot) ||
     !Array.isArray(state.inbox) || !state.inbox.every(validEvent) ||
     !Array.isArray(state.outbox) || !state.outbox.every(validEvent)) {
  throw new Error('Invalid local transport state');
 }
 return state;
}

async function readWithRetry(operation, wait) {
 for (const delay of [100, 200, null]) {
  try { return await operation(); }
  catch {
   if (delay === null) throw new Error('Transport read failed after three attempts');
   await wait(delay);
  }
 }
}

function notification({ id, task, evidence }) {
 return [
  'Event: ' + id, 'Task: ' + task.id, 'Repository: ' + task.repo,
  'Branch: ' + task.branch, 'State: ' + task.state,
  'Evidence commit: ' + (evidence?.sha ?? 'none'), ''
 ].join('\n');
}

export async function syncOnce({ directory, reader, wait = sleep, replace = atomicReplace }) {
 await mkdir(directory, { recursive: true, mode: 0o700 });
 const lockPath = join(directory, 'writer.lock');
 const lock = await open(lockPath, 'wx', 0o600);
 try {
  const inboxPath = join(directory, 'inbox');
  const statePath = join(directory, 'state.json');
  await mkdir(inboxPath, { recursive: true, mode: 0o700 });
  const state = await load(statePath);
  const save = () => replace(statePath, JSON.stringify(state, null, 2) + '\n');

  async function deliverOutbox() {
   if (!state.outbox.length) return;
   for (const event of state.outbox) {
    await replace(join(inboxPath, event.id + '.txt'), notification(event));
   }
   state.inbox.push(...state.outbox);
   state.outbox = [];
   await save();
  }

  await deliverOutbox();
  const snapshot = await readWithRetry(async () => validateSnapshot(await reader.readQueue()), wait);
  const events = newEvents(state.snapshot, snapshot, new Set(state.inbox.map(event => event.id)));
  for (const event of events) {
   const { repo, commit } = event.task;
   if (commit) {
    event.evidence = await readWithRetry(async () => {
     const result = await reader.readEvidence(repo, commit);
     if (result?.repo !== repo || result.sha !== commit) throw new Error('Mismatched evidence');
     return { repo, sha: commit };
    }, wait);
   }
  }
  if (JSON.stringify(snapshot) !== JSON.stringify(state.snapshot)) {
   state.snapshot = snapshot;
   state.outbox = events;
   await save();
   await deliverOutbox();
  }
  return { notifications: events.length };
 } finally {
  await lock.close();
  await unlink(lockPath);
 }
}
