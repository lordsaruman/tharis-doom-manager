import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {tick} from './executor.mjs';
const repo='lordsaruman/tharis-doom-manager', branch='governance/automation-pilot', queueBranch='governance/automation-queue';
const path='docs/governance/orchestration/automation/PILOT_QUEUE.json';
const api='repos/'+repo+'/contents/'+path;
function reviewUrl(pr) {
 if (typeof pr?.html_url !== 'string' || !pr.html_url) throw new Error('Missing review URL');
 return pr.html_url;
}
export function adapter(exec=execFileSync){
 const call=(cmd,args,opts={})=>exec(cmd,args,{encoding:'utf8',timeout:120000,maxBuffer:1048576,windowsHide:true,...opts});
 const gh=(args,opts)=>call('gh',['api',...args],opts);
 return {
 async read(){const f=JSON.parse(gh([api+'?ref='+queueBranch]));const head=JSON.parse(gh(['repos/'+repo+'/git/ref/heads/'+branch]));return {sha:f.sha,queue:JSON.parse(Buffer.from(f.content,'base64').toString('utf8')),heads:{[repo+'@'+branch]:head.object.sha}}},
 async cas(sha,queue){try{gh(['--method','PUT',api,'--input','-'],{input:JSON.stringify({sha,branch:queueBranch,message:'Pilot queue transition',content:Buffer.from(JSON.stringify(queue,null,2)+'\n').toString('base64')})});return true}catch(e){if(/HTTP 409/.test(String(e.stderr)))return false;throw e}},
 async publishReview(){const body={title:'Tharis automation pilot: review queue evidence',head:queueBranch,base:branch,body:'Read-only pilot. Inspect PILOT_QUEUE.json for evidence. Do not merge.',draft:true};const existing=JSON.parse(gh(['repos/'+repo+'/pulls?state=open&head=lordsaruman:'+queueBranch+'&base='+branch]));if(existing.length)return reviewUrl(existing[0]);const pr=JSON.parse(gh(['--method','POST','repos/'+repo+'/pulls','--input','-'],{input:JSON.stringify(body)}));return reviewUrl(pr)},
 async runProbe(){
  const cwd=mkdtempSync(join(tmpdir(),'tharis-probe-'));
  try {
   const output=join(cwd,'answer.txt');
   const args=['exec','--output-last-message',output,'--sandbox','read-only','--skip-git-repo-check','Respond only with THARIS_PROBE_OK. Do not read files, use tools or modify anything.'];
   // Windows npm installs codex.cmd; invoke via cmd.exe rather than npm.ps1 or a shell policy change.
   const windows=process.platform==='win32';
   try {
    if(windows) call('cmd.exe',['/d','/c','codex.cmd',...args],{cwd,stdio:['ignore','pipe','pipe']});
    else call('codex',args,{cwd,stdio:['ignore','pipe','pipe']});
   } catch(error) {
    const errorCode=error?.code==='ENOENT'?'command_not_found':error?.code==='ETIMEDOUT'?'timeout':'codex_execution_failed';
    return {exitCode:1,kind:'codex-read-only-probe',verifiedResponse:false,errorCode};
   }
   let response;
   try {response=readFileSync(output,'utf8');}
   catch {return {exitCode:1,kind:'codex-read-only-probe',verifiedResponse:false,errorCode:'response_missing'};}
   const valid=response.trimEnd()==='THARIS_PROBE_OK';
   return {exitCode:valid?0:1,kind:'codex-read-only-probe',verifiedResponse:valid,...(!valid?{errorCode:'response_mismatch'}:{})};
  } finally {rmSync(cwd,{recursive:true,force:true});}
 }
 };
}

export async function poll(io, { once = true, interval = 60000 } = {}) {
 while (true) {
  const status = await tick(io);
  if (status === 'blocked') return status;
  let publicationPending = false;
  if (io.publishReview && (status === 'review' || status === 'idle')) {
   const { queue } = await io.read();
   if (queue.automationEnabled === true && queue.tasks.some(task =>
    task.id === 'AUTO-PROBE-001' && task.state === 'review' &&
    task.evidence?.exitCode === 0 && task.evidence.verifiedResponse === true)) {
    try {
     await io.publishReview();
    } catch {
     publicationPending = true;
    }
   }
  }
  if (once) return publicationPending ? 'publication-pending' : status;
  await new Promise(resolve => setTimeout(resolve, interval));
 }
}

if (process.argv.includes('--run-pilot')) {
 poll(adapter(), { once: !process.argv.includes('--watch') }).then(status => {
  console.log(status);
  if (status === 'blocked' || status === 'publication-pending') process.exitCode = 1;
 }).catch(error => {
  console.error('Pilot stopped; inspect queue before restarting.');
  if (error.evidence) console.error(JSON.stringify({
   taskId: error.taskId, owner: error.owner, evidence: error.evidence
  }));
  process.exitCode = 1;
 });
}
