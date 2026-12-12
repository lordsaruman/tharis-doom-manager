import assert from 'node:assert/strict';
import {githubAdapter} from './github.mjs';
import {publishAtomic} from './atomic.mjs';
const old='a'.repeat(40),next='b'.repeat(40);
const catalog={format:'tharis-library-catalog',version:1,cards:[]};
const v={format:'tharis-forge-card',version:1,data:{libraryCardId:'fixture'},libraryCard:{id:'fixture',name:'Fixture'}};
let head=old, writes=0, tree;
const fetcher=async(url,o)=>{
 assert.equal(o.headers.Authorization,'Bearer fixture-token');
 assert.ok(url.startsWith('https://api.github.com/repos/lordsaruman/tharis-doom-library/'));
 let data;
 if(url.includes('/git/ref/heads/'))data={object:{sha:head}};
 else if(url.includes('/contents/'))data={content:btoa(JSON.stringify(catalog))};
 else if(url.includes('/git/commits/')&&o.method==='GET')data={tree:{sha:'tree'}};
 else if(url.endsWith('/git/trees')){tree=JSON.parse(o.body);data={sha:'newtree'}}
 else if(url.endsWith('/git/commits'))data={sha:next};
 else if(o.method==='PATCH'){assert.equal(JSON.parse(o.body).force,false);head=next;writes++;data={}}
 else throw Error(url);
 return {ok:true,json:async()=>data};
};
assert.throws(()=>githubAdapter(''));
const a=githubAdapter('fixture-token',fetcher);
await assert.rejects(publishAtomic(a,v),/approval/);
assert.equal(writes,0);
assert.equal(await publishAtomic(a,v,{approved:true}),next);
assert.equal(writes,1);assert.equal(tree.tree.length,2);
await assert.rejects(a.commit({expectedHead:old,files:[]}),/Concurrent/);
assert.equal(writes,1);
