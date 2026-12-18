import {execFileSync} from "node:child_process";
import {StdioServerTransport} from "@modelcontextprotocol/sdk/server/stdio.js";
import {createServer} from "./api/mcp.mjs";

// Only fixed server-side paths and refs. Never fetch or open a network listener.
const cwd=process.argv[2];
if(!cwd) throw Error("Manager checkout required");
function git(repo,...args){
 if(repo!=="lordsaruman/tharis-doom-manager") throw Error("External module unavailable offline");
 try{return execFileSync("git",args,{cwd,encoding:"utf8",timeout:10000,stdio:["ignore","pipe","ignore"]});}
 catch{throw Error("Missing local Git snapshot or file");}
}
const local={
 head:(repo,ref)=>git(repo,"rev-parse","--verify","refs/remotes/origin/"+ref+"^{commit}").trim(),
 file(repo,ref,path){
  const key=ref+":"+path;
  return {source:"git-local:"+key,sha:git(repo,"rev-parse","--verify",key).trim(),content:git(repo,"cat-file","blob",key)};
 },
 github(){throw Error("CI unavailable offline");}
};
await createServer(local).connect(new StdioServerTransport());
