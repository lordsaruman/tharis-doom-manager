'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),readline=require('node:readline');
const root=path.resolve(__dirname,'..'),api='https://api.github.com/repos/lordsaruman/tharis-doom-agent';
async function main(){
 const token=await new Promise((resolve,reject)=>{
 if(!process.stdin.isTTY)return reject(Error('Terminal interativo necessario'));
 let value='';process.stdout.write('Novo token GitHub (entrada oculta): ');
 process.stdin.setRawMode(true);process.stdin.resume();process.stdin.setEncoding('utf8');
 const done=()=>{process.stdin.removeListener('data',read);process.stdin.setRawMode(false);process.stdin.pause();process.stdout.write('\n');};
 function read(chunk){for(const c of chunk){if(c==='\u0003'){done();reject(Error('Cancelado'));return;}if(c==='\r'||c==='\n'){done();resolve(value);return;}if(c==='\u007f'||c==='\b')value=value.slice(0,-1);else if(/[A-Za-z0-9_]/.test(c))value+=c;}}
 process.stdin.on('data',read);
 });
 if(!/^github_pat_[A-Za-z0-9_]+$/.test(token))throw Error('Token invalido');
 const headers={Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'TharisDoomAgent'};
 async function request(p,opts={}){return fetch(api+p,{...opts,headers:{...headers,...opts.headers},redirect:'error',signal:AbortSignal.timeout(15000)});}
 const repo=await request('');if(!repo.ok||!(await repo.json()).private)throw Error('Repositorio privado indisponivel');
 let busy=false;
 async function report(){if(busy)return;busy=true;try{
 const h=await fetch('http://127.0.0.1:8080/health',{signal:AbortSignal.timeout(5000),redirect:'error'}).then(r=>r.json()).catch(()=>({}));
 const data={agentVersion:'diagnostics-2',timestamp:new Date().toISOString(),healthStatus:h.status==='ok'?'ok':'unavailable',indexSha256:crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'Gerenciador','index.html'))).digest('hex'),sqliteVersion:/^\d+\.\d+\.\d+$/.test(h.sqlite||'')?h.sqlite:null};
 const log=path.join(__dirname,'supervisor.log');
 data.supervisor={logPresent:false};
 if(fs.existsSync(log)){const fd=fs.openSync(log,'r');try{const st=fs.fstatSync(fd),n=Math.min(st.size,65536),b=Buffer.alloc(n);fs.readSync(fd,b,0,n,st.size-n);const lines=b.toString('utf8').split(/\r?\n/);data.supervisor={logPresent:true,lastWrite:st.mtime.toISOString(),sampleBytes:n,stderrLines:lines.filter(x=>/^\S+ stderr /.test(x)).length,exitEvents:lines.filter(x=>/^\S+ Servidor encerrado:/.test(x)).length,startEvents:lines.filter(x=>/^\S+ stdout Tharis Doom:/.test(x)).length};}finally{fs.closeSync(fd);}}
 const p='/contents/status.json';const old=await request(p);let sha;if(old.ok)sha=(await old.json()).sha;else if(old.status!==404)throw Error('Leitura HTTP '+old.status);
 const r=await request(p,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:'Domestic diagnostic heartbeat',content:Buffer.from(JSON.stringify(data,null,2)).toString('base64'),...(sha?{sha}:{})})});if(!r.ok)throw Error('Envio HTTP '+r.status);console.log('Diagnostico enviado');
 }catch(e){console.error('Diagnostico:',e.message)}finally{busy=false}}
 await report();setInterval(report,120000);
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
