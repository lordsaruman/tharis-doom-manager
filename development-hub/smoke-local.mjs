import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {Client} from "@modelcontextprotocol/sdk/client/index.js";
import {StdioClientTransport} from "@modelcontextprotocol/sdk/client/stdio.js";
const config=JSON.parse(readFileSync(process.argv[2],"utf8")).mcpServers["tharis-local"];
const c=new Client({name:"local-check",version:"1"});
try{
 await c.connect(new StdioClientTransport(config));
 const call=async(name,args={})=>{
  const r=await c.callTool({name,arguments:args});
  assert.ok(!r.isError,r.content[0].text);
  return JSON.parse(r.content[0].text);
 };
 const status=await call("project_status");
 const policies=await call("get_governance");
 assert.equal(status.commit,policies.commit);
 assert.equal(policies.files.length,7);
 assert.ok(JSON.parse(policies.files.at(-1).content).modules.length);
 const pending=await call("list_tasks",{state:"review_pending"});
 assert.equal(pending.tasks.length,status.states.review_pending||0);
 assert.equal((await call("get_reservations")).reservations.length,status.reservations);
 for(const name of ["get_ci_status","get_checkpoint"]){
  const r=await c.callTool({name,arguments:{module:name==="get_ci_status"?"governance":"arena"}});
  assert.ok(r.isError);
 }
 console.log({commit:status.commit,total:status.total,pending:pending.tasks.length,documents:policies.files.length});
}finally{await c.close();}
