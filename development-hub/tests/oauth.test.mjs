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
 const {createLoopback}=await import("../src/loopback.mjs");
 const {exportJWK}=await import("jose");
 const {once}=await import("node:events");
 const jwk=await exportJWK(publicKey);
 const saved={...process.env},request=globalThis.fetch;
 const server=createLoopback();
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
  const base="http://127.0.0.1:"+server.address().port;
  const discovery=await request(base+"/.well-known/oauth-protected-resource/api/mcp");
  assert.deepEqual(await discovery.json(),metadata(c));
  assert.equal((await request(base+"/api/mcp",{headers:{origin:"https://other.example"}})).status,403);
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

test("OAuth SDK flow: S256, resource binding, one-time authorization code",async()=>{
 const {default:express}=await import("express");
 const {mcpAuthRouter}=await import("@modelcontextprotocol/sdk/server/auth/router.js");
 const {InvalidGrantError}=await import("@modelcontextprotocol/sdk/server/auth/errors.js");
 const {randomBytes,createHash}=await import("node:crypto");
 const {once}=await import("node:events");
 const callback="https://client.example/callback";
 const random=()=>randomBytes(32).toString("base64url");
 const codes=new Map();
 // A pre-approved synthetic user only. No login service or real credentials.
 const provider={
  clientsStore:{getClient:id=>id===c.client?{client_id:id,redirect_uris:[callback],token_endpoint_auth_method:"none"}:undefined},
  authorize(client,p,res){
   if(p.resource?.href!==c.resource||p.scopes?.join(" ")!==scope)return res.sendStatus(400);
   const code=random();
   codes.set(code,{...p,client:client.client_id});
   res.redirect(callback+"?"+new URLSearchParams({code,state:p.state}));
  },
  challengeForAuthorizationCode(client,code){
   if(!codes.has(code))throw new InvalidGrantError();
   return codes.get(code).codeChallenge;
  },
  async exchangeAuthorizationCode(client,code,unused,redirect,resource){
   const p=codes.get(code);
   codes.delete(code);
   if(!p||client.client_id!==p.client||redirect!==p.redirectUri||resource?.href!==p.resource.href)
    throw new InvalidGrantError();
   return {access_token:(await token()).slice(7),token_type:"Bearer",expires_in:600,scope};
  }
 };
 const app=express();
 app.use(mcpAuthRouter({provider,issuerUrl:new URL(c.issuer),scopesSupported:[scope]}));
 const server=app.listen(0,"127.0.0.1");
 try{
  await once(server,"listening");
  const base="http://127.0.0.1:"+server.address().port;
  const verifier=random(),state=random();
  const params={client_id:c.client,redirect_uri:callback,resource:c.resource};
  const authorize=async()=>{
   const query=new URLSearchParams({...params,scope,state,response_type:"code",code_challenge_method:"S256",
    code_challenge:createHash("sha256").update(verifier).digest("base64url")});
   const response=await fetch(base+"/authorize?"+query,{redirect:"manual"});
   assert.equal(response.status,302);
   const returned=new URL(response.headers.get("location"));
   assert.equal(returned.searchParams.get("state"),state);
   assert.ok(returned.searchParams.get("code"));
   return returned.searchParams.get("code");
  };
  const exchange=(code,extra={})=>fetch(base+"/token",{method:"POST",
   body:new URLSearchParams({...params,code,grant_type:"authorization_code",code_verifier:verifier,...extra})});
  assert.equal((await exchange(await authorize(),{code_verifier:random()})).status,400);
  assert.equal((await exchange(await authorize(),{resource:"https://other.example/api/mcp"})).status,400);
  const code=await authorize();
  const result=await exchange(code);
  assert.equal(result.status,200);
  assert.equal(await verify("Bearer "+(await result.json()).access_token,c,publicKey),true);
  assert.equal((await exchange(code)).status,400);
 }finally{server.close();server.closeAllConnections()}
});

test("unconfigured local host only serves health",async()=>{
 const {createLoopback}=await import("../src/loopback.mjs");
 const {once}=await import("node:events");
 const server=createLoopback(),issuer=process.env.HUB_OAUTH_ISSUER;
 delete process.env.HUB_OAUTH_ISSUER;
 try{
  server.listen(0,"127.0.0.1");
  await once(server,"listening");
  const base="http://127.0.0.1:"+server.address().port;
  for(const [path,status] of [["/healthz",200],["/api/mcp",503],["/.well-known/oauth-protected-resource/api/mcp",503],["/other",404]])
   assert.equal((await fetch(base+path)).status,status);
 }finally{
  server.close();server.closeAllConnections();
  if(issuer!==undefined)process.env.HUB_OAUTH_ISSUER=issuer;
 }
});

test("tunnel verifies only the configured external audience while preserving local discovery",async()=>{
 const local={...env,HUB_TUNNEL_ID:"tunnel_example",HUB_OAUTH_TUNNEL_RESOURCE:"https://relay.example/v1/mcp/tunnel_example"};
 const cfg=config(local);
 assert.equal(metadata(cfg).resource,c.resource);
 assert.equal(challenge(cfg),challenge(c));
 assert.equal(await verify(await token({aud:cfg.audience}),cfg,publicKey),true);
 for(const aud of [c.resource,"https://relay.example/v1/mcp/tunnel_other","https://other.example/v1/mcp/tunnel_example"]){
  assert.equal(await verify(await token({aud}),cfg,publicKey),false);
 }
 for(const invalid of [{HUB_TUNNEL_ID:"tunnel_other"},{HUB_TUNNEL_ID:undefined},{HUB_OAUTH_TUNNEL_RESOURCE:""},{HUB_OAUTH_TUNNEL_RESOURCE:"http://relay.example/v1/mcp/tunnel_example"}])
  assert.throws(()=>config({...local,...invalid}));
});

test("operator cutoff rejects older signed tokens without disabling signature verification",async()=>{
 assert.throws(()=>config({...env,HUB_OAUTH_REVOKED_THROUGH:"invalid"}));
 const cfg=config({...env,HUB_OAUTH_REVOKED_THROUGH:String(now-1)});
 assert.equal(await verify(await token({iat:now-1}),cfg,publicKey),false);
 assert.equal(await verify(await token({iat:now}),cfg,publicKey),true);
});
