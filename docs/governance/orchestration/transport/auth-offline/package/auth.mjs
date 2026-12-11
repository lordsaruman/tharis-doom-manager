import {createGitHubReader} from './github.mjs';
import {validateSnapshot} from './core.mjs';
import {syncOnce} from './transport.mjs';
import {writeFile,readFile,mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
export const path='/repos/lordsaruman/tharis-doom-manager/contents/docs/governance/orchestration/TASK_QUEUE.json?ref=governance%2Fmultiagent-v1';
export function limiter({authorized=false,send,report}) {
 let used=0;
 return (o,cb)=>{
 if(o.protocol!=='https:'||o.hostname!=='api.github.com'||o.port!==443||o.method!=='GET'||o.path!==path||!/^Bearer [A-Za-z0-9_.-]+$/.test(o.headers?.Authorization||'')) throw Error('forbidden');
 if(!authorized||used)throw Error('budget');
 used++;report.attempts=used;
 return send({...o,agent:false},res=>{report.httpStatus=res.statusCode;cb(res);});
 };
}
// This package deliberately has no live sender or live CLI entry point.
export async function simulate({directory,send,authorized=false}) {
 const report={mode:'simulation',liveNetworkAuthorized:false,attempts:0,httpStatus:null,stage:'request',success:false,simulatedEvidenceReads:0};
 try {
 const reader=createGitHubReader({token:'fixture-only',send:limiter({authorized,send,report})});
 const envelope=await reader.read('GET','https://api.github.com'+path);
 report.stage='envelope';
 if(envelope.encoding!=='base64'||typeof envelope.content!=='string'||! /^[a-f0-9]{40}$/.test(envelope.sha))throw Error();
 const bytes=Buffer.from(envelope.content,'base64');
 if(bytes.toString('base64')!==envelope.content.replace(/\s/g,''))throw Error();
 if(createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex')!==envelope.sha)throw Error();
 report.stage='decode';const snapshot=JSON.parse(bytes.toString('utf8'));
 report.stage='validate';validateSnapshot(snapshot);if(snapshot.automationEnabled!==false)throw Error();
 report.stage='persist';await mkdir(directory,{mode:0o700});await writeFile(join(directory,'snapshot.json'),bytes,{flag:'wx',mode:0o600});
 report.snapshotSha256=createHash('sha256').update(bytes).digest('hex');
 const cached=JSON.parse(await readFile(join(directory,'snapshot.json'),'utf8'));
 const local={readQueue:async()=>cached,readEvidence:async(repo,sha)=>{report.simulatedEvidenceReads++;return {repo,sha};}};
 report.stage='process';report.notifications=(await syncOnce({directory:join(directory,'state'),reader:local})).notifications;
 report.stage='restart';report.duplicates=(await syncOnce({directory:join(directory,'state'),reader:local})).notifications;
 if(report.duplicates!==0)throw Error();report.stage='complete';report.success=true;
 }catch{if(report.stage==='request'&&report.httpStatus!==null)report.stage=report.httpStatus===200?'response':'http';}
 return report;
}
