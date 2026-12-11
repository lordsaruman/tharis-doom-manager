import {open,lstat} from 'node:fs/promises';
import {join} from 'node:path';
import {request} from 'node:https';
import {path} from './auth.mjs';
// Release gate deliberately immutable in this candidate. No live CLI.
const LIVE_RELEASED=false;
export async function consume(directory){
 const s=await lstat(directory);if(!s.isDirectory()||s.isSymbolicLink())throw Error('storage');
 const f=await open(join(directory,'attempt.consumed'),'wx',0o600);
 try{await f.writeFile('consumed\n');await f.sync();}finally{await f.close();}
}
export function preflight({acl=false,credential=false,cost=false,authorized=false}={}){
 return {acl:acl===true,credential:credential===true,cost:cost===true,authorized:authorized===true,release:LIVE_RELEASED,allowed:false};
}
export async function liveRead(){
 // A future reviewed release must bind verified ACL, fixed directory and explicit authorization.
 if(!LIVE_RELEASED) return {stage:'release-blocked',attempts:0,success:false};
 throw Error('release-not-implemented');
}
export function senderOptions(token){
 if(typeof token!=='string'||!/^github_pat_[A-Za-z0-9_]+$/.test(token))throw Error('credential');
 return {protocol:'https:',hostname:'api.github.com',port:443,path,method:'GET',agent:false,rejectUnauthorized:true,headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','User-Agent':'Tharis-Transport','X-GitHub-Api-Version':'2022-11-28'}};
}
// Candidate sender, inaccessible without a separately reviewed release.
export function httpsSender(token,cb){if(!LIVE_RELEASED)throw Error('release-blocked');return request(senderOptions(token),cb);}
