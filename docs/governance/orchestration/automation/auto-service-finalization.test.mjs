import { test } from 'node:test';
import assert from 'node:assert/strict';
import { finalizeApproved, jobJournalEntry } from './auto-service.mjs';

// Offline-only adapters: no git, GitHub, network or model process is launched.
const id='job-1',owner='lock-abc',base='a'.repeat(40),commit='b'.repeat(40);
const task={id,repo:'example/project',branch:'codex/fix',base,modelInvocationAuthorized:true,
  authorization:{maxInvocations:1},state:'claimed',reservation:{owner,lockActive:true,status:'claimed'}};
const evidence={kind:'codex_isolated_patch',exitCode:0,verifiedOutput:true,commit};
function queue(){return {tasks:[structuredClone(task),{id:'unrelated',state:'ready'}],
  locks:[{id,owner,repo:task.repo,branch:task.branch}]};}
function harness(initial=queue()){
  let q=initial,head=commit,writes=0;
  const ops={getSnapshot:()=>({queue:structuredClone(q),sha:String(writes)}),
    remoteHead:()=>head,cas:(sha,next)=>{
      if(sha!==String(writes))return false;
      q=structuredClone(next);writes++;return true;
    }};
  return {ops,get queue(){return q},setHead:h=>head=h,get writes(){return writes}};
}
test('success releases only the task lock and preserves unrelated tasks',()=>{
  const h=harness();assert.equal(finalizeApproved(task,owner,evidence,h.ops),'review');
  assert.equal(h.queue.tasks[0].state,'review');
  assert.equal(h.queue.tasks[0].reservation.lockActive,false);
  assert.equal(h.queue.locks.length,0);
  assert.deepEqual(h.queue.tasks[1],{id:'unrelated',state:'ready'});
});
test('concurrent queue change between read and final CAS is preserved',()=>{
  let q=queue(),rev=0,first=true,readCount=0;
  const ops={getSnapshot:()=>{readCount++;return {queue:structuredClone(q),sha:String(rev)};},
    remoteHead:()=>commit,cas:(sha,next)=>{
      if(first){first=false;q.tasks[1].state='accepted';rev++;return false;}
      assert.equal(sha,String(rev));q=next;rev++;return true;
    }};
  assert.equal(finalizeApproved(task,owner,evidence,ops),'review');
  assert.equal(q.tasks[1].state,'accepted');
  assert.equal(q.locks.length,0);
  assert.equal(readCount,2);
});
test('post-model queue read error keeps the lock without retrying model',()=>{
  const h=harness();h.ops.getSnapshot=()=>{throw Error('offline')};
  assert.equal(finalizeApproved(task,owner,evidence,h.ops),'final_read_failed_keep_lock');
  assert.equal(h.writes,0);
});
test('post-model HEAD read error stays locked',()=>{
  const h=harness();h.ops.remoteHead=()=>{throw Error('offline')};
  assert.equal(finalizeApproved(task,owner,evidence,h.ops),'final_head_read_failed_keep_lock');
  assert.equal(h.queue.locks.length,1);
});
test('changed owner or duplicate lock prevents finalization',()=>{
  for(const mutate of [q=>q.tasks[0].reservation.owner='other',
    q=>q.locks.push({...q.locks[0]})]){
    const q=queue();mutate(q);const h=harness(q);
    assert.equal(finalizeApproved(task,owner,evidence,h.ops),'final_owner_mismatch_keep_lock');
    assert.equal(h.writes,0);
  }
});
test('unexpected remote HEAD rejects false success',()=>{
  const h=harness();h.setHead('c'.repeat(40));
  assert.equal(finalizeApproved(task,owner,evidence,h.ops),'final_head_ambiguous_keep_lock');
  assert.equal(h.writes,0);
});
test('repeated CAS conflicts stop after bounded number of writes',()=>{
  const h=harness();let attempted=0;h.ops.cas=()=>{attempted++;return false;};
  assert.equal(finalizeApproved(task,owner,evidence,h.ops,2),'final_cas_conflict_keep_lock');
  assert.equal(attempted,2);assert.equal(h.queue.locks.length,1);
});
test('lost push response is ambiguous even if HEAD matches commit',()=>{
  const h=harness();const uncertain={...evidence,exitCode:1,verifiedOutput:false,
    errorCode:'push_failed',pushUncertain:true};
  assert.equal(finalizeApproved(task,owner,uncertain,h.ops),'push_outcome_ambiguous_keep_lock');
  assert.equal(h.writes,0);
});
test('model failure retains lock and records blocked status',()=>{
  const h=harness();h.setHead(base);
  assert.equal(finalizeApproved(task,owner,
    {kind:'codex_isolated_patch',exitCode:1,verifiedOutput:false,errorCode:'model_failed'},
    h.ops),'blocked');
  assert.equal(h.queue.locks.length,1);assert.equal(h.queue.tasks[0].evidence.errorCode,'model_failed');
});
test('invalid_patch patchReason stays intact and preserves lock',()=>{
  const h=harness();h.setHead(base);
  const bad={kind:'codex_isolated_patch',exitCode:1,verifiedOutput:false,
    errorCode:'invalid_patch',patchReason:'unexpected_path'};
  assert.equal(finalizeApproved(task,owner,bad,h.ops),'blocked');
  assert.equal(h.queue.tasks[0].evidence.patchReason,'unexpected_path');
  assert.equal(h.queue.locks.length,1);
});
test('final GitHub write failure keeps lock',()=>{
  const h=harness();h.ops.cas=()=>{throw Error('transport')};
  assert.equal(finalizeApproved(task,owner,evidence,h.ops),'final_write_failed_keep_lock');
  assert.equal(h.queue.locks.length,1);
});

test('invalid queue snapshot fails closed without changing ownership',()=>{
  const h=harness();h.ops.getSnapshot=()=>({sha:'0',queue:{tasks:null,locks:[]}});
  assert.equal(finalizeApproved(task,owner,evidence,h.ops),'final_read_failed_keep_lock');
  assert.equal(h.writes,0);
});

test('sanitized journal record contains only fixed metadata and commit',()=>{
  const entry=jobJournalEntry({id:'AUTO-BRIDGE-FIX-001',repo:task.repo,
    branch:task.branch,base},'12345678-1234-1234-1234-123456789abc',
    'push_attempted',commit);
  assert.equal(entry.phase,'push_attempted');
  assert.equal(entry.commit,commit);
  assert.deepEqual(Object.keys(entry).sort(),
    ['time','taskId','owner','repo','branch','baseSha','phase','commit'].sort());
  assert.equal(JSON.stringify(entry).includes('prompt'),false);
});
test('journal refuses unexpected task IDs, owners and phases',()=>{
  const owner='12345678-1234-1234-1234-123456789abc';
  assert.equal(jobJournalEntry({...task,id:'secret / path'},owner,'claimed'),null);
  assert.equal(jobJournalEntry(task,'invalid-owner','claimed'),null);
  assert.equal(jobJournalEntry(task,owner,'arbitrary-secret-phase'),null);
});
