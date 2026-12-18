import {test} from "node:test";
import assert from "node:assert/strict";
import {Client} from "@modelcontextprotocol/sdk/client/index.js";
import {InMemoryTransport} from "@modelcontextprotocol/sdk/inMemory.js";
import {createServer} from "../api/mcp.mjs";
test("all eight MCP tools via linked transport",async()=>{
 const original=globalThis.fetch, token=process.env.HUB_GITHUB_TOKEN;
 const sha="a".repeat(40), tasks=[{id:"waiting",state:"review_pending"},{id:"done",state:"accepted"},{id:"next",state:"ready",dependencies:["done"],repo:"r",branch:"b"},{id:"locked",state:"ready",dependencies:[],repo:"r",branch:"locked"}];
 const locks=[{id:"locked",repo:"r",branch:"locked"}];
 const paths=[];
 process.env.HUB_GITHUB_TOKEN="fixture";
 globalThis.fetch=async(url,opts)=>{
  assert.equal(opts.method,undefined);assert.equal(opts.redirect,"error");
  const u=new URL(url);assert.equal(u.hostname,"api.github.com");paths.push(u.pathname);
  let data;
  if(u.pathname.includes("/commits/"))data={sha};
  else if(u.pathname.includes("/actions/runs"))data={total_count:1,workflow_runs:[{id:1,status:"completed",conclusion:"success"}]};
  else if(u.pathname.includes("/contents/")){
   assert.equal(u.searchParams.get("ref"),sha);
   const content=u.pathname.endsWith("TASK_QUEUE.json")?JSON.stringify({tasks,locks}):"fixture";
   data={encoding:"base64",content:Buffer.from(content).toString("base64"),sha:"blob",html_url:"https://github.com/example"};
  }else throw Error("unexpected URL");
  return {ok:true,json:async()=>data};
 };
 const server=createServer(),client=new Client({name:"fixture",version:"1"});
 const [a,b]=InMemoryTransport.createLinkedPair();
 try{
  await server.connect(a);await client.connect(b);
  const listed=await client.listTools();assert.equal(listed.tools.length,8);assert.ok(listed.tools.every(t=>t.annotations.readOnlyHint));
  const call=async(name,args={})=>{const x=await client.callTool({name,arguments:args});assert.ok(!x.isError,JSON.stringify(x));return JSON.parse(x.content[0].text);};
  assert.equal((await call("project_status")).total,4);
  assert.equal((await call("get_governance")).files.length,7);
  for(const path of ["ERROR_PROTOCOL.md","knowledge/INDEX.json","orchestration/PPC-001.md"]) assert.ok(paths.some(p=>p.endsWith("/docs/governance/"+path)));
  assert.equal((await call("list_tasks",{state:"review_pending"})).tasks[0].id,"waiting");
  assert.equal((await call("get_head",{module:"forge"})).commit,sha);
  assert.equal((await call("get_checkpoint",{module:"library"})).sourceKind,"checkpoint");
  assert.equal((await call("get_checkpoint",{module:"cinema"})).sourceKind,"evidence_manifest");
  assert.ok(paths.some(p=>p.endsWith("/docs/CHECKPOINT.md")));assert.ok(paths.some(p=>p.endsWith("/evidence/manifest.json")));
  assert.equal((await call("list_tasks",{state:"ready"})).tasks.length,2);
  assert.equal((await call("get_reservations")).reservations.length,1);
  assert.deepEqual((await call("get_next_action")).candidates.map(t=>t.id),["next"]);
  assert.equal((await call("get_ci_status",{module:"arena"})).runs[0].conclusion,"success");
 }finally{await client.close();await server.close();globalThis.fetch=original;if(token===undefined)delete process.env.HUB_GITHUB_TOKEN;else process.env.HUB_GITHUB_TOKEN=token;}
});
