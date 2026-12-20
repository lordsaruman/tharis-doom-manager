import {test} from "node:test";
import assert from "node:assert/strict";
import {Readable} from "node:stream";
import {readdir,readFile,rm} from "node:fs/promises";
import {join} from "node:path";
import {stage} from "../stage.mjs";
import handler from "../api/mcp.mjs";
import discovery from "../api/oauth-metadata.mjs";
import {checkRequest,readMessage,maxBytes} from "../src/http-policy.mjs";
const json={"content-type":"application/json; charset=utf-8"};
function response(){return {
 setHeader(k,v){this[k]=v},status(n){this.code=n;return this},end(){},
 json(v){this.data=v}
}}
test("both HTTP endpoints reject browser origins, oversized declarations and encoding",async()=>{
 for(const fn of [handler,discovery]){
  for(const [headers,status] of [[{origin:"https://other.example"},403],[{origin:"null"},403],[{"content-length":"65537"},413],[{"content-length":"invalid"},400],[{"content-encoding":"gzip"},415]]){
   const res=response();
   await fn({headers,method:fn===handler?"POST":"GET"},res);
   assert.equal(res.code,status);
   assert.equal(res["Cache-Control"],"no-store");
  }
 }
});
test("body limit counts raw bytes and rejects pre-parsed bodies",async()=>{
 const stream=chunks=>Object.assign(Readable.from(chunks),{headers:json});
 const exact=JSON.stringify({x:"a".repeat(maxBytes-8)});
 assert.equal((await readMessage(stream([exact]))).message.x.length,maxBytes-8);
 assert.equal((await readMessage(stream([exact," "]))).error,413);
 assert.equal((await readMessage({headers:json,body:JSON.stringify({x:"é".repeat(maxBytes/2)})})).error,413);
 for(const body of ["{", "[]", "null"])assert.equal((await readMessage({headers:json,body})).error,400);
 assert.equal((await readMessage({headers:{},body:{}})).error,415);
 assert.equal((await readMessage({headers:json,body:{id:1}})).error,400);
 assert.deepEqual(await readMessage({headers:json,body:Buffer.from('{"id":1}')}),{message:{id:1}});
});
test("clean preview package contains only runtime inputs and public landing page",async()=>{
 const dir=await stage();
 try{
  const names=(await readdir(dir,{recursive:true})).map(p=>p.replaceAll("\\","/")).sort();
  assert.deepEqual(names,["api","api/mcp.mjs","api/oauth-metadata.mjs","package-lock.json","package.json","public","public/index.html","src","src/http-policy.mjs","src/oauth.mjs","vercel.json"].sort());
  const cfg=JSON.parse(await readFile(join(dir,"vercel.json")));
  assert.equal(cfg.outputDirectory,"public");
  assert.deepEqual(cfg.rewrites,[{source:"/.well-known/oauth-protected-resource/api/mcp",destination:"/api/oauth-metadata"}]);
 }finally{await rm(dir,{recursive:true,force:true})}
});
test("optional HTTPS Origin is exact, never wildcard, never a substitute for auth",async()=>{
 const url="https://client.example";
 for(const bad of ["*","null","http://client.example",url+"/",url+"/path","https://*.example"]){
  assert.equal(checkRequest({headers:{origin:bad}},response(),bad),403);
 }
 assert.equal(checkRequest({headers:{origin:url}},response(),url),undefined);
 assert.equal(checkRequest({headers:{origin:url+".other"}},response(),url),403);
 assert.equal(checkRequest({headers:{}},response(),url),undefined);
 const old=process.env.HUB_ALLOWED_ORIGIN;
 try{
  process.env.HUB_ALLOWED_ORIGIN=url;
  const res=response();await handler({headers:{origin:url},method:"POST"},res);
  assert.ok([401,503].includes(res.code));
 }finally{if(old===undefined)delete process.env.HUB_ALLOWED_ORIGIN;else process.env.HUB_ALLOWED_ORIGIN=old}
});
