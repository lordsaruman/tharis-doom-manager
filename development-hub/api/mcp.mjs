import {checkRequest,readMessage} from "../src/http-policy.mjs";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";
import { config, verify, challenge, scope } from "../src/oauth.mjs";
const manager="lordsaruman/tharis-doom-manager";
const governance="governance/multiagent-v1";
const root="docs/governance/orchestration/";
const modules={
 forge:[manager,"preview/ajustes-gerenciador","docs/forja-mestre/CONTINUITY.md"],
 arena:["lordsaruman/tharis-doom-investor-experience","preview/arena-pve","docs/player-experience/arena/CONTINUITY.md"],
 library:["lordsaruman/tharis-doom-library","preview/library-v1","docs/CHECKPOINT.md"],
 cinema:["lordsaruman/tharis-doom-cinema-beta","preview/cin-02","evidence/manifest.json"],
 governance:[manager,governance,root+"GLOBAL_POLICY.md"]
};
const moduleSchema=z.enum(Object.keys(modules));
export async function github(path){
 const token=process.env.HUB_GITHUB_TOKEN;
 if(!token)throw Error("GitHub credential missing");
 const res=await fetch("https://api.github.com/"+path,{headers:{Authorization:"Bearer "+token,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"},redirect:"error",signal:AbortSignal.timeout(15000)});
 if(!res.ok)throw Error("GitHub HTTP "+res.status);
 return res.json();
}
const head=async(repo,ref)=>(await github("repos/"+repo+"/commits/"+encodeURIComponent(ref))).sha;
async function file(repo,ref,path){
 const f=await github("repos/"+repo+"/contents/"+path+"?ref="+encodeURIComponent(ref));
 if(f.encoding!=="base64"||typeof f.content!=="string")throw Error("Unsupported file");
 return {sha:f.sha,source:f.html_url,content:Buffer.from(f.content,"base64").toString("utf8")};
}
export function createServer(source={head,file,github},protectedHttp=false){
 const {head:readHead,file:readFile,github:readGithub}=source;
async function queue(){
 const commit=await readHead(manager,governance);
 const f=await readFile(manager,commit,root+"TASK_QUEUE.json");
 const q=JSON.parse(f.content);
 if(!Array.isArray(q.tasks)||!Array.isArray(q.locks))throw Error("Invalid queue");
 return {commit,blob:f.sha,q};
}
const taskView=t=>({id:t.id,state:t.state,repo:t.repo,branch:t.branch,agent:t.agent,dependencies:t.dependencies});

 const s=new McpServer({name:"tharis-doom-development-hub",version:"0.1.0"});
 const add=(name,description,schema,fn)=>s.registerTool(name,{description,...(protectedHttp?{_meta:{securitySchemes:[{type:'oauth2',scopes:[scope]}]}}:{}),inputSchema:schema,annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:true}},async args=>{
 try{return {content:[{type:"text",text:JSON.stringify(await fn(args))}]};}
 catch(e){return {isError:true,content:[{type:"text",text:e.message}]};}
 });
 add("project_status","Current canonical queue summary",{},async()=>{const {commit,blob,q}=await queue();return {commit,blob,total:q.tasks.length,states:q.tasks.reduce((a,t)=>(a[t.state]=(a[t.state]||0)+1,a),{}),reservations:q.locks.length,automationVerified:q.automationService?.globalRunningVerified===true};});
 add("get_governance","Canonical policies at one immutable commit",{},async()=>{const commit=await readHead(manager,governance);return {commit,files:await Promise.all([...["GLOBAL_POLICY.md","ORCHESTRATION.md","FOCUS_PROTOCOL.md","CODEX_INSTRUCTIONS.md","PPC-001.md"].map(p=>root+p),"docs/governance/ERROR_PROTOCOL.md","docs/governance/knowledge/INDEX.json"].map(p=>readFile(manager,commit,p)))};});
 add("get_head","Current module branch head",{module:moduleSchema},async({module})=>{const [repo,branch]=modules[module];return {repo,branch,commit:await readHead(repo,branch)};});
 add("get_checkpoint","Read module checkpoint; missing files are errors",{module:moduleSchema},async({module})=>{const [repo,branch,path]=modules[module];const commit=await readHead(repo,branch);return {repo,branch,commit,sourceKind:module==="cinema"?"evidence_manifest":"checkpoint",...await readFile(repo,commit,path)};});
 add("list_tasks","Filter canonical task queue",{state:z.enum(["draft","ready","claimed","review","review_pending","accepted","blocked"]).optional(),module:moduleSchema.optional()},async({state,module})=>{const {commit,q}=await queue();return {commit,tasks:q.tasks.filter(t=>(!state||t.state===state)&&(!module||t.repo===modules[module][0]&&t.branch===modules[module][1])).map(taskView)};});
 add("get_reservations","Registered reservations, not proof of active execution",{},async()=>{const {commit,q}=await queue();return {commit,activeExecutionVerified:false,reservations:q.locks.map(({id,repo,branch,agent,head})=>({id,repo,branch,agent,head}))};});
 add("get_next_action","Conservative candidates only; never authorizes execution",{},async()=>{const {commit,q}=await queue();return {commit,candidates:q.tasks.filter(t=>t.state==="ready"&&Array.isArray(t.dependencies)&&t.dependencies.every(id=>q.tasks.some(d=>d.id===id&&d.state==="accepted"))&&!q.locks.some(l=>l.repo===t.repo&&l.branch===t.branch)).map(taskView),requiresCheckpointAndHumanScopeReview:true};});
 add("get_ci_status","Push workflows for current module HEAD",{module:moduleSchema},async({module})=>{const [repo,branch]=modules[module];const commit=await readHead(repo,branch);const x=await readGithub("repos/"+repo+"/actions/runs?head_sha="+commit+"&event=push&per_page=100");return {commit,total:x.total_count,runs:x.workflow_runs.map(({id,name,status,conclusion,html_url})=>({id,name,status,conclusion,html_url}))};});
 return s;
}
export default async function handler(req,res){
 const status=checkRequest(req,res);if(status)return res.status(status).end();
 let c;try{c=config();}catch{res.status(503).end();return;}
 if(!await verify(req.headers.authorization,c)){res.setHeader("WWW-Authenticate",challenge(c));res.status(401).end();return;}
 if(req.method!=="POST"){res.status(405).end();return;}
 const {message,error}=await readMessage(req);if(error)return res.status(error).end();
 const server=createServer(undefined,true);
 const transport=new StreamableHTTPServerTransport({sessionIdGenerator:undefined,enableJsonResponse:true});
 try{await server.connect(transport);await transport.handleRequest(req,res,message);}
 finally{await transport.close();await server.close();}
}
