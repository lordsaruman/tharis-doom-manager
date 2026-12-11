import {select} from './select.mjs';
export async function tick(io){
 const {queue,sha,heads}=await io.read();
 const allowed=[{repo:'lordsaruman/tharis-doom-manager',branch:'governance/automation-pilot'}];
 const t=select(queue,allowed,heads).find(t=>t.id==='AUTO-PROBE-001');
 if(!t)return 'idle';
 const claimed=structuredClone(queue);claimed.tasks.find(x=>x.id===t.id).state='claimed';claimed.locks.push({repo:t.repo,branch:t.branch,id:t.id});
 if(!await io.cas(sha,claimed))return 'conflict';
 const current=await io.read();
 if(current.heads[t.repo+'@'+t.branch]!==t.base||!current.queue.locks.some(l=>l.id===t.id))return 'blocked';
 const result=await io.runProbe();
 const latest=await io.read();const next=structuredClone(latest.queue);const task=next.tasks.find(x=>x.id===t.id);
 if(task?.state!=='claimed'||!next.locks.some(l=>l.id===t.id))return 'blocked';
 task.state=result.exitCode===0?'review':'blocked';task.evidence=result;
 if(result.exitCode===0)next.locks=next.locks.filter(l=>l.id!==t.id);
 return await io.cas(latest.sha,next)?task.state:'conflict-after-run';
}
