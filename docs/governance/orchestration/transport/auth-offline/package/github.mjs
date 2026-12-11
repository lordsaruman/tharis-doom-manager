import { request } from 'node:https';
import { commitSha } from './core.mjs';

const origin = 'https://api.github.com';
const owner = 'lordsaruman';
const repos = ['tharis-doom-manager', 'tharis-doom-investor-experience',
 'tharis-doom-agent', 'tharis-doom-cinema-beta'];
const queuePath = '/repos/lordsaruman/tharis-doom-manager/contents/docs/governance/orchestration/TASK_QUEUE.json?ref=governance%2Fmultiagent-v1';
const maxBytes = 1024 * 1024;
const timeoutMs = 5000;
const evidencePath = (repo, sha) => '/repos/' + repo + '/git/commits/' + sha;

function allowedPath(path) {
 if (path === queuePath) return true;
 return repos.some(repo => {
  const prefix = evidencePath(owner + '/' + repo, '');
  return path.startsWith(prefix) && commitSha.test(path.slice(prefix.length));
 });
}

export function createGitHubReader({ token, send = request } = {}) {
 if (token !== undefined && (typeof token !== 'string' || !/^[A-Za-z0-9_.-]+$/.test(token))) {
  throw new Error('Invalid GitHub credential');
 }

 function read(method, destination) {
  const path = typeof destination === 'string' && destination.startsWith(origin + '/')
   ? destination.slice(origin.length) : '';
  if (method !== 'GET' || !allowedPath(path)) throw new Error('Forbidden GitHub request');
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'Tharis-Transport',
   'X-GitHub-Api-Version': '2022-11-28' };
  if (token) headers.Authorization = 'Bearer ' + token;
  return new Promise((resolve, reject) => {
   const fail = () => reject(new Error('GitHub read failed'));
   const req = send({ protocol: 'https:', hostname: 'api.github.com', port: 443,
    method, path, headers }, response => {
    response.on('error', fail);
    response.on('aborted', fail);
    if (response.statusCode !== 200 || Number(response.headers['content-length']) > maxBytes) {
     response.destroy();
     fail();
     return;
    }
    let size = 0;
    const chunks = [];
    response.on('data', chunk => {
     size += chunk.length;
     if (size > maxBytes) {
      response.destroy();
      fail();
      return;
     }
     chunks.push(chunk);
    });
    response.on('end', () => {
     try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); } catch { fail(); }
    });
   });
   const deadline = setTimeout(() => { req.destroy(); fail(); }, timeoutMs);
   req.on('error', fail);
   req.on('close', () => clearTimeout(deadline));
   req.end();
  }).catch(() => { throw new Error('GitHub read failed'); });
 }

 return {
  read,
  async readQueue() {
   const blob = await read('GET', origin + queuePath);
   if (!commitSha.test(blob?.sha ?? '') || blob.encoding !== 'base64' ||
       typeof blob.content !== 'string') throw new Error('Invalid GitHub queue envelope');
   try { return JSON.parse(Buffer.from(blob.content, 'base64').toString('utf8')); }
   catch { throw new Error('Invalid GitHub queue JSON'); }
  },
  async readEvidence(repo, sha) {
   if (typeof repo !== 'string' || !repos.includes(repo.slice(owner.length + 1)) ||
       !repo.startsWith(owner + '/') || typeof sha !== 'string' || !commitSha.test(sha)) {
    throw new Error('Forbidden evidence reference');
   }
   const metadata = await read('GET', origin + evidencePath(repo, sha));
   if (metadata?.sha !== sha) throw new Error('Invalid GitHub evidence metadata');
   return { repo, sha };
  }
 };
}
