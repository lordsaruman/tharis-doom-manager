import {test} from "node:test";
import assert from "node:assert/strict";
import {generateKeyPair,SignJWT} from "jose";
import {config,metadata,verify,challenge,scope} from "../src/oauth.mjs";
import handler,{createServer} from "../api/mcp.mjs";
import {Client} from "@modelcontextprotocol/sdk/client/index.js";
import {InMemoryTransport} from "@modelcontextprotocol/sdk/inMemory.js";

const env={HUB_OAUTH_ISSUER:"https://id.example/realm",HUB_OAUTH_RESOURCE:"https://hub.example/api/mcp",
 HUB_OAUTH_JWKS_URL:"https://id.example/keys",HUB_OWNER_SUB:"owner",HUB_OAUTH_CLIENT_ID:"client"};
const c=config(env);
const {publicKey,privateKey}=await generateKeyPair("ES256");
const now=Math.floor(Date.now()/1000);
async function token(over={},key=privateKey,typ="at+jwt"){
 const claims={iss:c.issuer,sub:c.owner,aud:c.resource,client_id:c.client,iat:now,exp:now+600,scope,...over};
 return "Bearer "+await new SignJWT(claims).setProtectedHeader({alg:"ES256",typ}).sign(key);
}
test("discovery and fail closed configuration",()=>{
 for(const bad of [{HUB_OAUTH_JWKS_URL:"https://other.example/"},{HUB_OAUTH_RESOURCE:"http://hub.example/api/mcp"},{HUB_OWNER_SUB:""}])
  assert.throws(()=>config({...env,...bad}));
 assert.deepEqual(metadata(c).scopes_supported,["tharis.read"]);
 assert.equal(challenge(c),'Bearer resource_metadata="https://hub.example/.well-known/oauth-protected-resource/api/mcp", scope="tharis.read"');
});
test("signed access token bound to owner, resource, issuer, client, time and scope",async()=>{
 assert.equal(await verify(await token(),c,publicKey),true);
 for(const bad of [{iss:"other"},{aud:"authenticated"},{client_id:"other"},{sub:"other"},{scope:"tharis.readextra"},{scope:undefined},{exp:0},{exp:undefined},{nbf:now+600},{iat:now-4000}])
  assert.equal(await verify(await token(bad),c,publicKey),false);
 assert.equal(await verify(await token({},(await generateKeyPair("ES256")).privateKey),c,publicKey),false);
 assert.equal(await verify(await token({},privateKey,"JWT"),c,publicKey),false);
 assert.equal(await verify(await token(),c,async()=>{throw Error("offline")}),false);
});
test("Supabase also checks active owner after signature",async()=>{
 const issuer="https://id.example/auth/v1";
 const s=config({...env,HUB_OAUTH_ISSUER:issuer,HUB_SUPABASE_PUBLISHABLE_KEY:"fixture"});
 for(const id of ["owner","other"]){
  const auth=await token({iss:issuer});
  assert.equal(await verify(auth,s,publicKey,async()=>({ok:true,json:async()=>({id})})),id==="owner");
 }
});
test("HTTP discovery challenge without credentials",async()=>{
 const saved={...process.env};
 try{
  Object.assign(process.env,env);
  const res={setHeader(k,v){this[k]=v},status(code){this.code=code;return this},end(){}};
  await handler({method:"POST",headers:{}},res);
  assert.equal(res.code,401);
  assert.equal(res["WWW-Authenticate"],challenge(c));
 }finally{for(const k of Object.keys(env)) if(saved[k]===undefined) delete process.env[k];else process.env[k]=saved[k];}
});
test("OAuth annotations limited to HTTP tools",async()=>{
 for(const http of [true,false]){
  const server=createServer(undefined,http),client=new Client({name:"fixture",version:"1"});
  const [a,b]=InMemoryTransport.createLinkedPair();
  try{
   await server.connect(a);await client.connect(b);
   const {tools}=await client.listTools();
   assert.equal(tools.length,8);
   for(const tool of tools)assert.deepEqual(tool._meta?.securitySchemes,http?[{type:"oauth2",scopes:[scope]}]:undefined);
  }finally{await client.close();await server.close();}
 }
});

test("loopback MCP HTTP call with simulated issuer JWKS and signed access token",async()=>{
 const {createServer:listen}=await import("node:http");
 const {exportJWK}=await import("jose");
 const {once}=await import("node:events");
 const jwk=await exportJWK(publicKey);
 const saved={...process.env},request=globalThis.fetch;
 const server=listen((req,res)=>{
  res.status=code=>{res.statusCode=code;return res};
  handler(req,res).catch(()=>{res.statusCode=500;res.end()});
 });
 let requests=0;
 try{
  Object.assign(process.env,env);
  globalThis.fetch=async url=>{
   assert.equal(String(url),c.jwks);
   requests++;
   return Response.json({keys:[jwk]});
  };
  server.listen(0,"127.0.0.1");
  await once(server,"listening");
  const call=async auth=>request("http://127.0.0.1:"+server.address().port+"/api/mcp",{
   method:"POST",headers:{authorization:auth,"content-type":"application/json",accept:"application/json, text/event-stream"},
   body:JSON.stringify({jsonrpc:"2.0",id:1,method:"tools/list",params:{}})
  });
  assert.equal((await call(await token({aud:"authenticated"}))).status,401);
  const response=await call(await token());
  assert.equal(response.status,200);
  assert.equal((await response.json()).result.tools.length,8);
  assert.equal(requests,1);
 }finally{
  server.close();server.closeAllConnections();globalThis.fetch=request;
  for(const k of Object.keys(env)) if(saved[k]===undefined) delete process.env[k];else process.env[k]=saved[k];
 }
});
