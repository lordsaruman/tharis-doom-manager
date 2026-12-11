import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { EventEmitter } from 'node:events';
import { readFileSync } from 'node:fs';
import { lstat, mkdtemp, readFile, rename } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { Readable } from 'node:stream';
import { fileURLToPath } from 'node:url';
import { path } from './auth.mjs';
import { validateSnapshot } from './core.mjs';
import { createGitHubReader } from './github.mjs';
import { consume } from './preflight.mjs';
import { atomicReplace, syncOnce } from './transport.mjs';

const script = fileURLToPath(new URL('./Verify-PrivateStorage.ps1', import.meta.url));
const offline = { requestBudget: 0, credentialVerified: false, permissionVerified: false,
 costVerified: false, liveRelease: false };

export function verifyWindowsStorage(directory) {
 if (process.platform !== 'win32' || !process.env.SystemRoot) throw Error('acl');
 const powershell = join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
 const body = readFileSync(script, 'utf8');
 const output = execFileSync(powershell, ['-NoProfile', '-NonInteractive', '-Command',
  '& {\n' + body + '\n} -Directory $env:THARIS_ACL_DIRECTORY'],
 { encoding: 'utf8', timeout: 10000, windowsHide: true,
  env: { SystemRoot: process.env.SystemRoot, THARIS_ACL_DIRECTORY: directory },
  stdio: ['ignore', 'pipe', 'ignore'] }).trim();
 if (!/^[a-f0-9]{64}$/.test(output)) throw Error('acl');
 return output;
}

// This package exposes only the fixed offline fixture and local recovery.
export async function runWindowsSimulation(directory) {
 return simulateAuthorized({ directory, verify: verifyWindowsStorage,
  send: fixtureSender(), authorized: true });
}

export async function recoverWindowsSimulation(directory) {
 return simulateAuthorized({ directory, verify: verifyWindowsStorage, recover: true, authorized: true });
}

function decode(envelope) {
 if (envelope?.encoding !== 'base64' || typeof envelope.content !== 'string' ||
     !/^[a-f0-9]{40}$/.test(envelope.sha)) throw Error('envelope');
 const bytes = Buffer.from(envelope.content, 'base64');
 if (bytes.toString('base64') !== envelope.content.replace(/\s/g, '') ||
     createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex') !== envelope.sha) {
  throw Error('envelope');
 }
 const snapshot = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
 validateSnapshot(snapshot);
 if (snapshot.automationEnabled !== false) throw Error('automation');
 return snapshot;
}

export async function verifyPath(directory, verify, inspect = lstat) {
 const paths = [];
 for (let location = resolve(directory); ; location = dirname(location)) {
  paths.unshift(location);
  if (dirname(location) === location) break;
 }
 const ids = [];
 for (const location of paths) {
  const status = await inspect(location, { bigint: true });
  if (!status.isDirectory() || status.isSymbolicLink()) throw Error('storage');
  ids.push([String(status.dev), String(status.ino)]);
 }
 const acl = await verify(directory);
 if (typeof acl !== 'string' || acl.length === 0) throw Error('acl');
 return JSON.stringify([ids, acl]);
}

async function readPrivateFile(path) {
 const info = await lstat(path);
 if (!info.isFile() || info.isSymbolicLink() || info.nlink !== 1) throw Error('storage');
 return readFile(path, 'utf8');
}

export async function simulateAuthorized({ directory, verify, send, recover = false, authorized = false }) {
 const report = { ...offline, attempts: 0, stage: 'authorization', success: false };
 if (authorized !== true) return report;
 try {
  report.stage = 'acl';
  if (typeof directory !== 'string' || !directory || resolve(directory) !== directory) return report;
  const fingerprint = await verifyPath(directory, verify);
  const recheck = async () => {
   if (await verifyPath(directory, verify) !== fingerprint) throw Error('acl changed');
  };
  const marker = join(directory, 'attempt.consumed');
  const cache = join(directory, 'verified-snapshot.json');
  let envelope;
  if (recover) {
   report.stage = 'recover-cache';
   if (await readPrivateFile(marker) !== 'consumed\n') return report;
   envelope = JSON.parse(await readPrivateFile(cache));
  } else {
   report.stage = 'consume';
   await recheck();
   await consume(directory);
   report.stage = 'acl';
   await recheck();
   report.stage = 'request';
   const reader = createGitHubReader({ token: 'fixture-only', send(options, callback) {
    if (report.attempts !== 0) throw Error('attempt consumed');
    report.attempts++;
    return send({ ...options, agent: false, rejectUnauthorized: true }, callback);
   } });
   envelope = await reader.read('GET', 'https://api.github.com' + path);
  }
  report.stage = 'validate';
  const snapshot = decode(envelope);
  if (!recover) {
   report.stage = 'persist';
   await recheck();
   await atomicReplace(cache, JSON.stringify(envelope));
  }
  report.stage = 'process';
  await recheck();
  // Each replay has its own lock and outbox. Only a completed projection is visible.
  const published = join(directory, 'projection');
  if (!(await lstat(published).catch(error => {
   if (error.code !== 'ENOENT') throw error;
  }))) {
   const staging = await mkdtemp(join(directory, 'projection-staging-'));
   const reader = { readQueue: async () => snapshot, readEvidence: async (repo, sha) => ({ repo, sha }) };
   await syncOnce({ directory: staging, reader });
   await recheck();
   try { await rename(staging, published); }
   catch (error) {
    // Another local replay can win the publish race.
    if (!['EEXIST', 'ENOTEMPTY', 'EPERM'].includes(error.code) ||
        !(await lstat(published)).isDirectory()) throw error;
   }
  }
  report.stage = 'complete';
  report.success = true;
 } catch { /* Return only the fixed stage and counters. */ }
 return report;
}

export function fixtureSender(snapshot = {
 automationEnabled: false, protectedBranches: ['main'], locks: [],
 tasks: [{ id: 'TRANSPORT-001', repo: 'lordsaruman/tharis-doom-manager',
  branch: 'governance/transport-pilot', state: 'review', evidence: { commit: 'a'.repeat(40) } }]
}) {
 const bytes = Buffer.from(JSON.stringify(snapshot));
 const sha = createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');
 return (_options, callback) => {
  const request = new EventEmitter();
  request.destroy = () => request.emit('close');
  request.end = () => {
   const response = Readable.from([Buffer.from(JSON.stringify({
    encoding: 'base64', content: bytes.toString('base64'), sha
   }))]);
   response.statusCode = 200;
   response.headers = {};
   response.once('close', () => request.emit('close'));
   callback(response);
  };
  return request;
 };
}
