// Repairs/starts user-session bridge. Does NOT invoke Codex itself.
import {execFileSync,spawn} from 'node:child_process';
import {readFileSync,existsSync,unlinkSync} from 'node:fs';
import {join} from 'node:path';
const repo='lordsaruman/tharis-doom-manager';
const home=process.env.LOCALAPPDATA;
if(!home)throw new Error('LOCALAPPDATA_REQUIRED');
const root=join(home,'TharisDoom','automation-service');
const entry=join(root,'docs','governance','orchestration','automation','auto-service.mjs');
const lock=join(home,'TharisDoom','codex-bridge.pid');
const queueApi='repos/'+repo+'/contents/docs/governance/orchestration/TASK_QUEUE.json?ref=governance/multiagent-v1';
function gh(args){
  return execFileSync('gh',['api',...args],{encoding:'utf8',timeout:30000,windowsHide:true,
    stdio:['ignore','pipe','pipe']});
}
function getQueue(){
  const v=JSON.parse(gh([queueApi]));
  return JSON.parse(Buffer.from(v.content,'base64').toString('utf8'));
}
function hasActivePilot(q){
  // Never restart if ANY Codex task is claimed by a bridge or an uncertain task is locked.
  return q.tasks.some(t=>t.agent==='codex' && t.state==='claimed') ||
    q.locks.some(x=>x.id==='AUTO-DEV-PILOT-001' ||
      (x.repo===repo && x.branch==='governance/auto-dev-pilot-001-docs') ||
      x.owner==='local-bridge');
}
function verifyPid(pid){
  if(!Number.isSafeInteger(pid)||pid<1) return false;
  const filter="$p=Get-CimInstance Win32_Process -Filter 'ProcessId="+pid+"'; if($p -and $p.Name -ieq 'node.exe' -and $p.CommandLine -like '*TharisDoom*automation-service*auto-service.mjs*--watch*'){exit 0}else{exit 1}";
  try{
    execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',filter],
      {timeout:15000,windowsHide:true,stdio:['ignore','pipe','pipe']});
    return true;
  }catch{return false;}
}
function pidExists(pid){
  try{process.kill(pid,0);return true;}catch{return false;}
}
async function start(){
  if(!existsSync(entry))throw new Error('SERVICE_FILES_MISSING');
  const queue=getQueue();
  if(hasActivePilot(queue)) throw new Error('PILOT_ALREADY_CLAIMED_DO_NOT_RESTART');
  if(existsSync(lock)){
    const pid=Number(readFileSync(lock,'utf8'));
    if(pidExists(pid)){
      if(process.argv.includes('--repair')) {
        if(!verifyPid(pid))throw new Error('PROCESS_IDENTITY_UNVERIFIED_NO_KILL');
        if(hasActivePilot(getQueue()))throw new Error('PILOT_CLAIMED_DO_NOT_RESTART');
        process.kill(pid);
        // Wait for the verified bridge to exit and remove its own pid marker.
        // Never start a second watcher while the old one is still alive.
        let stopped=false;
        for(let n=0;n<50;n++){
          await new Promise(resolve=>setTimeout(resolve,100));
          if(!pidExists(pid)){stopped=true;break;}
        }
        if(!stopped)throw new Error('OLD_PROCESS_STILL_RUNNING');
        if(existsSync(lock)){
          const currentPid=Number(readFileSync(lock,'utf8'));
          if(currentPid!==pid)throw new Error('PID_LOCK_CHANGED');
          unlinkSync(lock);
        }
      }else{
        console.log('THARIS_BRIDGE_ALREADY_RUNNING');
        return;
      }
    }else unlinkSync(lock);
  }
  const child=spawn(process.execPath,[entry,'--watch'],{
    cwd:root,detached:true,windowsHide:true,stdio:'ignore',env:{...process.env}
  });
  child.unref();
  console.log('THARIS_BRIDGE_START_REQUESTED');
  console.log('STATUS_FILE='+join(home,'TharisDoom','bridge-status.log'));
}
start().catch(error=>{
  const allowed=new Set(['SERVICE_FILES_MISSING','PILOT_ALREADY_CLAIMED_DO_NOT_RESTART',
    'PROCESS_IDENTITY_UNVERIFIED_NO_KILL','PILOT_CLAIMED_DO_NOT_RESTART',
    'OLD_PROCESS_STILL_RUNNING','PID_LOCK_CHANGED']);
  const category=allowed.has(error?.message)?error.message:
    error?.code==='ENOENT'?'TOOL_NOT_FOUND':'QUEUE_OR_LOCAL_CONFIGURATION_ERROR';
  console.error('THARIS_BRIDGE_REPAIR_BLOCKED_'+category);
  console.error('NO_CODEX_RETRY');
  process.exitCode=1;
});
