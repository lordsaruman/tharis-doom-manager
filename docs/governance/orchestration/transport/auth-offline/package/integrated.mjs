import {join,resolve} from 'node:path';
import {lstat} from 'node:fs/promises';
import {consume,senderOptions} from './preflight.mjs';
import {request} from 'node:https';
const RELEASE=false;
export function operationalDirectory(){if(process.platform!=='win32'||!process.env.LOCALAPPDATA)throw Error('platform');return resolve(process.env.LOCALAPPDATA,'TharisDoom','transport-operational-v1');}
export async function live(){return {success:false,stage:'release-blocked',attempts:0};}
// Shared sequence exercised only with fixture dependencies. No live release path.
export async function simulateIntegrated({directory,verify,send,authorized=false,timeout=50}){
 const report={success:false,stage:'authorization',attempts:0,httpStatus:null};
 try{
 if(authorized!==true)return report;
 report.stage='storage';const s=await lstat(directory);if(!s.isDirectory()||s.isSymbolicLink())return report;
 report.stage='acl';if(await verify(directory)!==true)return report;
 report.stage='consume';await consume(directory);
 report.stage='request';report.attempts=1;
 const result=await new Promise(resolve=>{
 let done=false,req;const finish=(stage,status=null)=>{if(done)return;done=true;clearTimeout(timer);resolve({stage,status});};
 const timer=setTimeout(()=>{finish('timeout');req?.destroy();},timeout);
 try{req=send(senderOptions('github_pat_fixture'),res=>{
 const status=res.statusCode; if(!Number.isInteger(status)||status<100||status>599){finish('response');res.destroy();return;}
 report.httpStatus=status;
 res.on('error',()=>finish('interrupted',status));res.on('aborted',()=>finish('interrupted',status));res.on('close',()=>finish('interrupted',status));
 if(status!==200){finish('http',status);res.destroy();return;}
 let size=0;res.on('data',b=>{size+=b.length;if(size>1048576){finish('size',status);res.destroy();}});res.on('end',()=>finish('response-complete',status));
 });req.on('error',()=>finish('interrupted'));req.on('close',()=>finish('interrupted'));req.end();}catch{finish('request');}
 });report.stage=result.stage;report.success=result.stage==='response-complete';
 }catch{}return report;
}
// Immutable release gate: no actual HTTPS request can be emitted by this package.
export function blockedSender(token,cb){if(!RELEASE)throw Error('release-blocked');return request(senderOptions(token),cb);}
