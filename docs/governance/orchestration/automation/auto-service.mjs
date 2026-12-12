// Tharis Doom Codex bridge. Run once per scheduled tick; never auto-retry a claimed task.
// The bootstrap only routes the already authorized AUTO-DEV-PILOT-001.
// Generic tasks must be individually approved and the canonical queue globally enabled.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, readFileSync, lstatSync, readdirSync, mkdirSync, openSync, closeSync, writeFileSync, unlinkSync, existsSync, appendFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { executeOnce, makeAdapter } from './dev-pilot-runner.mjs';

const OWNER = 'lordsaruman';
const MANAGER = OWNER + '/tharis-doom-manager';
const QBRANCH = 'governance/multiagent-v1';
const QPATH = 'docs/governance/orchestration/TASK_QUEUE.json';
const API = 'repos/' + MANAGER + '/contents/' + QPATH;
const ALLOWED_REPOS = new Set([
  MANAGER, OWNER + '/tharis-doom-investor-experience',
  OWNER + '/tharis-doom-cinema-beta', OWNER + '/tharis-doom-agent'
]);
const ALLOWED_ERRORS = new Set(['model_failed','invalid_patch','invalid_output','push_failed','head_changed','credentials_blocked']);
const ENV_BLOCK = ['OPENAI_API_KEY','CODEX_API_KEY','CODEX_ACCESS_TOKEN','OPENAI_BASE_URL'];
const safe = text => typeof text === 'string' && text.length > 0 && text.length <= 4096;
const LOG_PATH=process.env.LOCALAPPDATA
  ? join(process.env.LOCALAPPDATA,'TharisDoom','bridge-status.log'):null;
function logEvent(status) {
  // Persist only fixed status categories, never stdout, secrets or prompts.
  const allowed=/^[a-zA-Z0-9_:.-]{1,90}$/;
  const item=allowed.test(String(status))?String(status):'internal_error';
  if(!LOG_PATH)return;
  try {
    mkdirSync(join(process.env.LOCALAPPDATA,'TharisDoom'),{recursive:true});
    appendFileSync(LOG_PATH,new Date().toISOString()+' '+item+'\n','utf8');
  }catch{/* Logging must not alter queue or restart Codex. */}
}
function reportStartup() {
  // One GitHub heartbeat proves that Windows actually started the runner.
  // This is NOT proof of a successful Codex invocation.
  const initial=getSnapshot();
  if(!initial.queue.automationService || initial.queue.automationEnabled!==false)
    return 'startup_queue_unexpected';
  const next=structuredClone(initial.queue);
  next.automationService.startupSeenAt=new Date().toISOString();
  next.automationService.installationVerified=true;
  next.automationService.status='windows_started_pending_pilot';
  next.audit.push({event:'automation_service_windows_startup',agent:'local-bridge',
    date:next.automationService.startupSeenAt,
    verification:'GitHub CAS startup heartbeat, no Codex invocation'});
  return cas(initial.sha,next)?'startup_heartbeat_recorded':'startup_heartbeat_conflict';
}

function call(bin, args, options={}) {
  return execFileSync(bin,args,{encoding:'utf8',windowsHide:true,timeout:180000,
    maxBuffer:1048576,stdio:['pipe','pipe','pipe'],...options});
}
const api = (args,input) => call('gh',['api',...args],input===undefined?{}:{input});
const git = (root,...args) => call('git',['-C',root,...args]);
function getSnapshot() {
  const file=JSON.parse(api([API+'?ref='+QBRANCH]));
  const queue=JSON.parse(Buffer.from(file.content,'base64').toString('utf8'));
  return {sha:file.sha,queue};
}
function cas(sha,queue) {
  const body=JSON.stringify({branch:QBRANCH,sha,
    message:'Codex bridge CAS transition',
    content:Buffer.from(JSON.stringify(queue,null,2)+'\n').toString('base64')});
  try { api(['--method','PUT',API,'--input','-'],body); return true; }
  catch(e) {
    if (/HTTP (409|422)/.test(String(e?.stderr??''))) return false;
    throw new Error('QUEUE_WRITE_FAILED');
  }
}
function remoteHead(t) {
  const ref='repos/'+t.repo+'/git/ref/heads/'+t.branch;
  return JSON.parse(api([ref])).object.sha;
}
function allowed(t,q) {
  const job=t.automationJob;
  return q.automationEnabled===true && t.state==='ready' && t.agent==='codex' &&
    t.automationApproved===true && t.modelInvocationAuthorized===true &&
    t.executionGuards?.singleInvocationAuthorized===true &&
    t.authorization?.maxInvocations===1 && t.authorization?.paidApi===false &&
    t.authorization?.paidCredits===false && t.authorization?.paidFallback===false &&
    t.executionGuards?.autoRetry===false && t.executionGuards?.autoMerge===false &&
    ALLOWED_REPOS.has(t.repo) && /^[0-9a-f]{40}$/.test(t.base??'') &&
    /^((codex|governance\/auto)-[a-z0-9][\w/-]*|codex\/[\w/-]+)$/.test(t.branch??'') &&
    !q.protectedBranches?.includes(t.branch) &&
    !q.locks.some(l=>l.repo===t.repo && l.branch===t.branch) &&
    job?.type==='isolated_patch' && job?.enabled===true && safe(job.prompt) &&
    Array.isArray(t.allowedPaths) && t.allowedPaths.length>=1 &&
    t.allowedPaths.length<=5 && new Set(t.allowedPaths).size===t.allowedPaths.length &&
    t.allowedPaths.every(p=>/^(docs|src|tests)\/[\w./-]+$/.test(p) &&
      !p.includes('..') && !p.includes('/.git/') && !p.endsWith('/')) &&
    (t.dependencies??[]).every(id=>q.tasks.some(d=>d.id===id&&d.state==='accepted'));
}
const PATCH_REASONS = new Set([
  'empty_change', 'untracked_directory', 'unexpected_path',
  'invalid_file_type', 'unsupported_status'
]);

class InvalidPatch extends Error {
  constructor(reason) {
    super('INVALID_PATCH');
    this.reason=reason;
  }
}

function parseChangedFiles(status, allowedPaths) {
  if(status==='') throw new InvalidPatch('empty_change');
  if(!status.endsWith('\0')) throw new InvalidPatch('unsupported_status');
  const changed=[];
  const allowed=new Set(allowedPaths);
  for(const item of status.slice(0,-1).split('\0')) {
    const xy=item.slice(0,2), path=item.slice(3);
    // Renames and copies have a second NUL record. Refuse them before reading it.
    if(!/^(?:\?\?| A| M|A |AM|M |MM)$/.test(xy) || item[2]!==' ' || !path)
      throw new InvalidPatch('unsupported_status');
    if(xy==='??' && path.endsWith('/'))
      throw new InvalidPatch('untracked_directory');
    if(!allowed.has(path)) throw new InvalidPatch('unexpected_path');
    if(changed.includes(path)) throw new InvalidPatch('unsupported_status');
    changed.push(path);
  }
  return changed;
}

function getChangedFiles(root, allowedPaths) {
  let status;
  try {
    status=git(root,'status','--porcelain=v1','-z','--untracked-files=all');
  } catch {
    throw new InvalidPatch('unsupported_status');
  }
  const changed=parseChangedFiles(status,allowedPaths);
  for(const path of changed) assertRegularPatchFile(root,path);
  return changed;
}

function assertRegularPatchFile(root,path) {
  const segments=path.split('/');
  let current=root;
  let stat;
  for(const [index,segment] of segments.entries()) {
    current=join(current,segment);
    try { stat=lstatSync(current); }
    catch { throw new InvalidPatch('invalid_file_type'); }
    if(!(index===segments.length-1 ? stat.isFile() : stat.isDirectory()))
      throw new InvalidPatch('invalid_file_type');
  }
  return stat;
}

function patchEvidence(result) {
  if(!ALLOWED_ERRORS.has(result.errorCode)) return {};
  return {errorCode:result.errorCode,
    ...(result.errorCode==='invalid_patch' && PATCH_REASONS.has(result.patchReason)
      ? {patchReason:result.patchReason}: {})};
}

function runModel(t) {
  const dir=mkdtempSync(join(tmpdir(),'tharis-auto-'));
  try {
    if(ENV_BLOCK.some(k=>process.env[k]))
      return {exitCode:1,errorCode:'credentials_blocked'};
    call('git',['clone','--depth','1','--single-branch','--branch',t.branch,
      'https://github.com/'+t.repo+'.git',dir]);
    if(git(dir,'rev-parse','HEAD').trim()!==t.base)
      return {exitCode:1,errorCode:'head_changed'};
    if(git(dir,'status','--porcelain').trim())
      return {exitCode:1,errorCode:'invalid_patch',patchReason:'unsupported_status'};
    const env={...process.env};
    for(const key of [...ENV_BLOCK,'GH_TOKEN','GITHUB_TOKEN','GIT_ASKPASS','SSH_ASKPASS']) delete env[key];
    const prompt='Perform exactly this approved task:\n'+t.automationJob.prompt+
      '\nAllowed file paths (no others):\n'+t.allowedPaths.join('\n')+
      '\nDo not use network, secrets or modify any other files. No commits or git push.';
    try {
      const args=['exec','--sandbox','workspace-write','--skip-git-repo-check',prompt];
      if(process.platform==='win32')
        call('cmd.exe',['/d','/c','codex.cmd',...args],{cwd:dir,env});
      else call('codex',args,{cwd:dir,env});
    }catch {return {exitCode:1,errorCode:'model_failed'};}
    if(git(dir,'rev-parse','HEAD').trim()!==t.base)
      return {exitCode:1,errorCode:'head_changed'};
    let changed;
    try {
      changed=getChangedFiles(dir,t.allowedPaths);
      for(const path of changed) {
        if(assertRegularPatchFile(dir,path).size>131072)
          return {exitCode:1,errorCode:'invalid_output'};
      }
    } catch(error) {
      if(!(error instanceof InvalidPatch)) throw error;
      return {exitCode:1,errorCode:'invalid_patch',patchReason:error.reason};
    }
    if(safe(t.automationJob.expectedMarker)) {
      if(!changed.some(p=>readFileSync(join(dir,p),'utf8').includes(t.automationJob.expectedMarker)))
        return {exitCode:1,errorCode:'invalid_output'};
    }
    git(dir,'add','--',...changed);
    git(dir,'-c','user.name=Tharis Automation Bridge',
      '-c','user.email=tharis-bridge@users.noreply.github.com',
      'commit','-m','Codex isolated task '+t.id);
    const commit=git(dir,'rev-parse','HEAD').trim();
    try {git(dir,'push','origin','HEAD:refs/heads/'+t.branch);}
    catch {return {exitCode:1,errorCode:'push_failed'};}
    return {exitCode:0,verifiedOutput:true,commit,paths:changed};
  } finally {rmSync(dir,{recursive:true,force:true});}
}
function exclusiveOwner(q,t,owner) {
  const lock=q.locks.filter(l=>l.repo===t.repo&&l.branch===t.branch);
  return lock.length===1 && lock[0].id===t.id && lock[0].owner===owner &&
    q.tasks.find(x=>x.id===t.id)?.state==='claimed';
}
function runApproved(t,initial) {
  const owner=randomUUID(),next=structuredClone(initial.queue);
  const claimed=next.tasks.find(x=>x.id===t.id);
  claimed.state='claimed';
  claimed.reservation={status:'claimed',owner,lockActive:true};
  next.locks.push({id:t.id,repo:t.repo,branch:t.branch,owner,agent:'codex'});
  if(!cas(initial.sha,next)) return 'conflict';
  let evidence={kind:'codex_isolated_patch',exitCode:1,verifiedOutput:false};
  try {
    const latest=getSnapshot();
    if(!exclusiveOwner(latest.queue,t,owner) ||
      latest.queue.automationEnabled!==true || remoteHead(t)!==t.base)
      throw new Error('PRE_INVOCATION_CONFLICT');
    const result=runModel(t);
    evidence={kind:'codex_isolated_patch',exitCode:result.exitCode,
      verifiedOutput:result.verifiedOutput===true,
      ...(result.commit?{commit:result.commit}:{}),
      ...(result.paths?{paths:result.paths}:{}),
      ...patchEvidence(result)};
  }catch {evidence.errorCode='model_failed';}
  const last=getSnapshot(),head=remoteHead(t);
  if(!exclusiveOwner(last.queue,t,owner) || head!==(evidence.commit??t.base))
    throw new Error('AMBIGUOUS_OUTCOME_KEEP_LOCK');
  const success=evidence.exitCode===0&&evidence.verifiedOutput&&!!evidence.commit;
  const finished=structuredClone(last.queue),item=finished.tasks.find(x=>x.id===t.id);
  item.state=success?'review':'blocked';
  item.evidence=evidence;
  if(success) {
    finished.locks=finished.locks.filter(x=>x.owner!==owner);
    item.reservation={status:'released',lockActive:false};
  } else item.reservation={status:'needs_reconciliation',owner,lockActive:true};
  if(!cas(last.sha,finished))throw new Error('FINAL_CAS_FAILED_KEEP_LOCK');
  return item.state;
}
function userAuthenticated(){
  if(ENV_BLOCK.some(k=>process.env[k])) return false;
  try {call(process.platform==='win32'?'cmd.exe':'codex',
    process.platform==='win32'?['/d','/c','codex.cmd','login','status']:['login','status']);
    return true;
  } catch {return false;}
}
async function main(){
  const root=process.env.LOCALAPPDATA
    ? join(process.env.LOCALAPPDATA,'TharisDoom','automation-pilot'):'';
  // Bootstrap the already approved one-shot documentary pilot using its existing executor.
  const snapshot=getSnapshot();
  const bootstrap=snapshot.queue.tasks.find(t=>t.id==='AUTO-DEV-PILOT-001');
  if(snapshot.queue.automationEnabled===false && bootstrap?.state==='ready' &&
     bootstrap.automationApproved===true && bootstrap.modelInvocationAuthorized===true &&
     bootstrap.authorization?.maxInvocations===1) {
    if(!root || !userAuthenticated()) return 'blocked_login';
    return 'bootstrap_'+await executeOnce(makeAdapter(root));
  }
  if(snapshot.queue.automationEnabled===false &&
     bootstrap?.state==='review' && bootstrap.evidence?.exitCode===0 &&
     bootstrap.evidence?.verifiedOutput===true && bootstrap.evidence?.commit &&
     !snapshot.queue.locks.some(l=>l.repo===bootstrap.repo && l.branch===bootstrap.branch) &&
     snapshot.queue.automationService?.autoActivateAfterPilot===true) {
    if(remoteHead(bootstrap)!==bootstrap.evidence.commit) return 'activation_head_mismatch';
    const updated=structuredClone(snapshot.queue);
    updated.automationEnabled=true;
    updated.automationService.activatedByPilot=bootstrap.evidence.commit;
    updated.audit.push({event:'automation_service_activated_after_pilot',
      id:bootstrap.id,agent:'local-bridge',date:new Date().toISOString(),
      commit:bootstrap.evidence.commit,scope:'individually_approved_jobs_only'});
    if(!cas(snapshot.sha,updated)) return 'activation_conflict';
    return 'service_activated';
  }
  if(snapshot.queue.automationEnabled!==true) return 'idle_disabled';
  for(const t of snapshot.queue.tasks){
    if(!allowed(t,snapshot.queue))continue;
    if(remoteHead(t)!==t.base)continue;
    if(!userAuthenticated())return 'blocked_login';
    return runApproved(t,snapshot);
  }
  return 'idle';
}
async function loop() {
  const home=process.env.LOCALAPPDATA;
  if(!home) throw new Error('LOCALAPPDATA_REQUIRED');
  const folder=join(home,'TharisDoom');
  mkdirSync(folder,{recursive:true});
  const lock=join(folder,'codex-bridge.pid');
  if(existsSync(lock)) {
    const pid=Number(readFileSync(lock,'utf8'));
    try {
      if(Number.isSafeInteger(pid) && pid>0) {
        process.kill(pid,0);
        console.log('THARIS_BRIDGE_ALREADY_RUNNING');
        return;
      }
    } catch { /* stale pid */ }
    unlinkSync(lock);
  }
  const fd=openSync(lock,'wx');
  writeFileSync(fd,String(process.pid));
  closeSync(fd);
  process.on('exit',()=>{try{unlinkSync(lock);}catch{}});
  logEvent('service_started');
  try { logEvent(reportStartup()); }
  catch { logEvent('startup_github_unreachable'); }
  // Only a user-approved ready task is eligible; idle ticks never call the model.
  for(;;) {
    try {
      const result=await main();
      if(result!=='idle'&&result!=='idle_disabled') { logEvent(result); console.log('THARIS_BRIDGE:',result); }
    } catch {
      logEvent('tick_error_no_retry');
      console.error('THARIS_BRIDGE_CHECK_GITHUB_NO_RETRY');
    }
    await new Promise(resolve=>setTimeout(resolve,60000));
  }
}
if(process.argv.includes('--watch')){
  loop().catch(()=>{logEvent('fatal_start_error');console.error('THARIS_BRIDGE_START_FAILED');process.exitCode=1;});
}else if(process.argv.includes('--once')){
  main().then(result=>console.log('THARIS_BRIDGE:',result))
    .catch(()=>{console.error('THARIS_BRIDGE_BLOCKED_CHECK_GITHUB');process.exitCode=1;});
}

export { getChangedFiles, parseChangedFiles, patchEvidence, assertRegularPatchFile };
