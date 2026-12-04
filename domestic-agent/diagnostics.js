'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),readline=require('node:readline');
const root=path.resolve(__dirname,'..'),api='https://api.github.com/repos/lordsaruman/tharis-doom-agent';
async function main(){
 const rl=readline.createInterface({input:process.stdin,output:process.stdout});
 const token=await new Promise(resolve=>rl.question('Token GitHub (cole somente nesta janela local): ',resolve));rl.close();
 if(!/^github_pat_[A-Za-z0-9_]+$/.test(token))throw Error('Token invalido');
 const headers={Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'TharisDoomAgent'};
 async function request(p,opts={}){return fetch(api+p,{...opts,headers:{...headers,...opts.headers},redirect:'error',signal:AbortSignal.timeout(15000)});}
 const repo=await request('');if(!repo.ok||!(await repo.json()).private)throw Error('Repositorio privado indisponivel');
 let busy=false;
 async function report(){if(busy)return;busy=true;try{
 const h=await fetch('http://127.0.0.1:8080/health',{signal:AbortSignal.timeout(5000),redirect:'error'}).then(r=>r.json()).catch(()=>({}));
 const data={agentVersion:'diagnostics-1',timestamp:new Date().toISOString(),healthStatus:h.status==='ok'?'ok':'unavailable',indexSha256:crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'Gerenciador','index.html'))).digest('hex'),sqliteVersion:/^\d+\.\d+\.\d+$/.test(h.sqlite||'')?h.sqlite:null};
 const p='/contents/status.json';const old=await request(p);let sha;if(old.ok)sha=(await old.json()).sha;else if(old.status!==404)throw Error('Leitura HTTP '+old.status);
 const r=await request(p,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:'Domestic diagnostic heartbeat',content:Buffer.from(JSON.stringify(data,null,2)).toString('base64'),...(sha?{sha}:{})})});if(!r.ok)throw Error('Envio HTTP '+r.status);console.log('Diagnostico enviado');
 }catch(e){console.error('Diagnostico:',e.message)}finally{busy=false}}
 await report();setInterval(report,120000);
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
