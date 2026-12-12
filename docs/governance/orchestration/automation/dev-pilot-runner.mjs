// Isolated documentation pilot, NOT an automatic scheduler. No model call without a separately approved queue transition.
// AUTO-DEV-PILOT-001 only. Do not reuse for main, production or functional changes.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, mkdirSync, copyFileSync, lstatSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { randomUUID } from 'node:crypto';

export const ID = 'AUTO-DEV-PILOT-001';
export const REPO = 'lordsaruman/tharis-doom-manager';
export const BRANCH = 'governance/auto-dev-pilot-001-docs';
export const QUEUE_BRANCH = 'governance/multiagent-v1';
export const QUEUE_PATH = 'docs/governance/orchestration/TASK_QUEUE.json';
export const OUTPUT_PATH = 'docs/governance/orchestration/automation/AUTO-DEV-PILOT-001-RESULT.md';
const allowedErrors = new Set(['codex_failed', 'missing_output', 'unexpected_changes', 'invalid_output', 'unauthorized_credentials', 'publication_failed', 'head_changed']);

function listGeneratedFiles(root, subdir = '') {
  return readdirSync(join(root, subdir), { withFileTypes: true }).flatMap(entry => {
    const rel = subdir ? subdir + '/' + entry.name : entry.name;
    return entry.isDirectory() ? listGeneratedFiles(root, rel) : [rel];
  });
}
function run(bin, args, opts = {}) {
  return execFileSync(bin, args, {
    encoding: 'utf8', windowsHide: true, timeout: 120000,
    maxBuffer: 1024 * 1024, stdio: ['pipe', 'pipe', 'pipe'], ...opts
  });
}
function ghApi(args, input) {
  return run('gh', ['api', ...args], input === undefined ? {} : { input });
}
export function validate(snapshot) {
  const { queue, heads } = snapshot;
  const tasks = queue?.tasks?.filter(t => t.id === ID) ?? [];
  const t = tasks[0];
  if (queue?.automationEnabled !== false || tasks.length !== 1 ||
      !t || t.state !== 'ready' || t.agent !== 'codex' ||
      t.repo !== REPO || t.branch !== BRANCH ||
      t.automationApproved !== true || t.modelInvocationAuthorized !== true ||
      t.executionGuards?.singleInvocationAuthorized !== true ||
      t.authorization?.maxInvocations !== 1 ||
      t.executionGuards?.paidApi !== false ||
      t.executionGuards?.paidCredits !== false ||
      t.executionGuards?.paidFallback !== false ||
      t.allowedPaths?.length !== 1 || t.allowedPaths[0] !== OUTPUT_PATH ||
      !/^[0-9a-f]{40}$/.test(t.base ?? '') ||
      heads?.[REPO + '@' + BRANCH] !== t.base ||
      (queue.locks ?? []).some(lock => lock.repo === REPO && lock.branch === BRANCH) ||
      t.reservation?.lockActive !== false) {
    throw new Error('PREFLIGHT_BLOCKED');
  }
  return t;
}
function owns(queue, task, owner) {
  const locks = (queue.locks ?? []).filter(x => x.repo === REPO && x.branch === BRANCH);
  const current = queue.tasks.find(t => t.id === ID);
  return current?.state === 'claimed' && current.base === task.base &&
    locks.length === 1 && locks[0].id === ID && locks[0].owner === owner;
}
export async function executeOnce(io) {
  const first = await io.read();
  const task = validate(first);
  const owner = randomUUID();
  const claimed = structuredClone(first.queue);
  const entry = claimed.tasks.find(t => t.id === ID);
  entry.state = 'claimed';
  entry.reservation = { ...entry.reservation, status: 'claimed', lockActive: true, owner };
  claimed.locks.push({ id: ID, repo: REPO, branch: BRANCH, owner, agent: 'codex' });
  if (!await io.cas(first.sha, claimed)) throw new Error('CLAIM_CONFLICT');
  // A claimed task must NEVER be automatically retried, including after interruption.
  let evidence = { kind: 'isolated_document_change', exitCode: 1, verifiedOutput: false };
  try {
    const again = await io.read();
    if (!owns(again.queue, task, owner) || again.queue.automationEnabled !== false ||
        again.heads[REPO + '@' + BRANCH] !== task.base)
      throw new Error('HEAD_OR_RESERVATION_CHANGED');
    const result = await io.perform(task);
    evidence = {
      kind: 'isolated_document_change', exitCode: result.exitCode,
      verifiedOutput: result.verifiedOutput === true,
      ...(result.commit ? { commit: result.commit } : {}),
      ...(allowedErrors.has(result.errorCode) ? { errorCode: result.errorCode } : {})
    };
  } catch {
    evidence.errorCode = 'publication_failed'; // No raw stderr, URLs, tokens or prompts in GitHub.
  }
  const last = await io.read();
  // A post-push HEAD change is expected only when matching our independently returned commit.
  const expectedHead = evidence.commit ?? task.base;
  if (!owns(last.queue, task, owner) || last.heads[REPO + '@' + BRANCH] !== expectedHead)
    throw new Error('AMBIGUOUS_RESULT_PRESERVE_LOCK');
  const success = evidence.exitCode === 0 && evidence.verifiedOutput && !!evidence.commit;
  const next = structuredClone(last.queue);
  const done = next.tasks.find(t => t.id === ID);
  done.state = success ? 'review' : 'blocked';
  done.evidence = evidence;
  // On failure keep lock for explicit reconciliation; on success release atomically.
  if (success) {
    next.locks = next.locks.filter(lock => lock.owner !== owner);
    done.reservation = { ...done.reservation, status: 'released', lockActive: false };
  } else {
    done.reservation = { ...done.reservation, status: 'needs_reconciliation', lockActive: true };
  }
  if (!await io.cas(last.sha, next)) throw new Error('FINAL_CAS_CONFLICT_PRESERVE_LOCK');
  return done.state;
}
export function makeAdapter(root) {
  const api = 'repos/' + REPO + '/contents/' + QUEUE_PATH;
  const git = (...args) => run('git', ['-C', root, ...args]);
  return {
    async read() {
      const file = JSON.parse(ghApi([api + '?ref=' + QUEUE_BRANCH]));
      const head = JSON.parse(ghApi(['repos/' + REPO + '/git/ref/heads/' + BRANCH]));
      return { sha: file.sha,
        queue: JSON.parse(Buffer.from(file.content, 'base64').toString('utf8')),
        heads: { [REPO + '@' + BRANCH]: head.object.sha } };
    },
    async cas(sha, queue) {
      const body = JSON.stringify({ sha, branch: QUEUE_BRANCH,
        message: 'Isolated documentation pilot queue transition',
        content: Buffer.from(JSON.stringify(queue, null, 2) + '\n').toString('base64') });
      try { ghApi(['--method', 'PUT', api, '--input', '-'], body); return true; }
      catch (e) {
        if (/HTTP (409|422)/.test(String(e?.stderr ?? ''))) return false;
        throw new Error('QUEUE_WRITE_FAILED');
      }
    },
    async perform(task) {
      const dir = mkdtempSync(join(tmpdir(), 'tharis-doc-worktree-'));
      const sandbox = mkdtempSync(join(tmpdir(), 'tharis-doc-sandbox-'));
      let attached = false;
      try {
        const denied = ['OPENAI_API_KEY', 'CODEX_API_KEY', 'CODEX_ACCESS_TOKEN', 'OPENAI_BASE_URL'];
        if (denied.some(name => process.env[name]))
          return { exitCode: 1, verifiedOutput: false, errorCode: 'unauthorized_credentials' };
        if (git('status', '--porcelain').trim())
          return { exitCode: 1, verifiedOutput: false, errorCode: 'unexpected_changes' };
        git('fetch', 'origin', 'refs/heads/' + BRANCH);
        if (git('rev-parse', 'FETCH_HEAD').trim() !== task.base)
          return { exitCode: 1, verifiedOutput: false, errorCode: 'head_changed' };

        // Codex runs in an empty folder and cannot see this repository through its workspace.
        const prompt = 'Create exactly one Markdown file at ' + OUTPUT_PATH +
          ' with a heading, a section named ## Objetivo and a section named ## Evidência ' +
          'that contains AUTO_DEV_PILOT_001_OK. Do not edit any other file.';
        const args = ['exec', '--sandbox', 'workspace-write', '--skip-git-repo-check', prompt];
        const environment = { ...process.env };
        for (const key of [...denied, 'GH_TOKEN', 'GITHUB_TOKEN', 'GIT_ASKPASS', 'SSH_ASKPASS'])
          delete environment[key];
        try {
          if (process.platform === 'win32')
            run('cmd.exe', ['/d', '/c', 'codex.cmd', ...args], { cwd: sandbox, env: environment });
          else run('codex', args, { cwd: sandbox, env: environment });
        } catch { return { exitCode: 1, verifiedOutput: false, errorCode: 'codex_failed' }; }

        const generated = listGeneratedFiles(sandbox);
        if (generated.length !== 1 || generated[0] !== OUTPUT_PATH)
          return { exitCode: 1, verifiedOutput: false, errorCode: 'unexpected_changes' };
        const output = resolve(sandbox, OUTPUT_PATH);
        let body;
        try {
          if (!lstatSync(output).isFile()) throw new Error('not regular file');
          body = readFileSync(output, 'utf8');
        } catch { return { exitCode: 1, verifiedOutput: false, errorCode: 'missing_output' }; }
        if (body.length > 4096 || !body.includes('## Objetivo') ||
            !body.includes('## Evidência') || !body.includes('AUTO_DEV_PILOT_001_OK'))
          return { exitCode: 1, verifiedOutput: false, errorCode: 'invalid_output' };

        // Only a verified allowlisted document may enter the isolated git worktree.
        git('worktree', 'add', '--detach', dir, task.base);
        attached = true;
        const target = join(dir, OUTPUT_PATH);
        mkdirSync(dirname(target), { recursive: true });
        copyFileSync(output, target);
        const status = run('git', ['-C', dir, 'status', '--porcelain', '-z']);
        if (status !== '?? ' + OUTPUT_PATH + '\0')
          return { exitCode: 1, verifiedOutput: false, errorCode: 'unexpected_changes' };
        run('git', ['-C', dir, 'add', '--', OUTPUT_PATH]);
        run('git', ['-C', dir, '-c', 'user.name=Tharis Automation Pilot',
          '-c', 'user.email=tharis-pilot@users.noreply.github.com',
          'commit', '-m', 'Add isolated AUTO-DEV-PILOT-001 documentation result']);
        const commit = run('git', ['-C', dir, 'rev-parse', 'HEAD']).trim();
        try { run('git', ['-C', dir, 'push', 'origin', 'HEAD:refs/heads/' + BRANCH]); }
        catch { return { exitCode: 1, verifiedOutput: false, errorCode: 'publication_failed' }; }
        return { exitCode: 0, verifiedOutput: true, commit };
      } finally {
        if (attached) {
          try { git('worktree', 'remove', '--force', dir); } catch { /* no automatic retry */ }
        }
        rmSync(dir, { recursive: true, force: true });
        rmSync(sandbox, { recursive: true, force: true });
      }
    }
  };
}
// Deliberately opt-in, requires explicit --execute; current canonical task is draft and blocks execution.
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  if (!process.argv.includes('--execute') || !process.argv.includes('--one-shot'))
    throw new Error('NOT_AUTHORIZED_USE_EXPLICIT_APPROVAL_AND_ONE_SHOT_FLAGS');
  const root = process.env.LOCALAPPDATA
    ? join(process.env.LOCALAPPDATA, 'TharisDoom', 'automation-pilot') : '';
  if (!root) throw new Error('WINDOWS_EXECUTOR_ROOT_REQUIRED');
  executeOnce(makeAdapter(root)).then(s => { console.log('DOC_PILOT_RESULT:', s); })
    .catch(() => { console.error('DOC_PILOT_BLOCKED_DO_NOT_RETRY'); process.exitCode = 1; });
}
