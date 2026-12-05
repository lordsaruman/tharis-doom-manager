'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),base='https://raw.githubusercontent.com/lordsaruman/tharis-doom-manager/';
const branch='preview/ajustes-gerenciador';
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function safe(rel){
 if(!/^Gerenciador\/[a-zA-Z0-9_./ -]+$/.test(rel)||rel.split('/').some(x=>!x||x.startsWith('.')||x.endsWith('.')||x.endsWith(' ')||/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i.test(x)))throw Error('Destino proibido');
 if(!/\.(html|css|js|mjs|json|png|jpg|jpeg|webp|gif|svg|woff2?|avif|mp4|webm)$/i.test(rel))throw Error('Tipo proibido');
 return path.join(root,...rel.split('/'));
}
function check(p){if(fs.existsSync(p)&&fs.lstatSync(p).isSymbolicLink())throw Error('Caminho redirecionado');}
function dirs(p){check(root);let cur=root;for(const part of path.relative(root,p).split(path.sep)){if(!part||part==='..')throw Error('Diretorio invalido');cur=path.join(cur,part);check(cur);if(!fs.existsSync(cur))fs.mkdirSync(cur);}}
async function get(url,max){const r=await fetch(url,{signal:AbortSignal.timeout(60000),redirect:'error',cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);let n=0,parts=[];for await(const chunk of r.body){n+=chunk.length;if(n>max)throw Error('Limite excedido');parts.push(Buffer.from(chunk));}return Buffer.concat(parts);}
function install(rel,b){const dest=safe(rel);dirs(path.dirname(dest));check(dest);const old=fs.existsSync(dest)?fs.readFileSync(dest):null;if(old&&hash(old)===hash(b))return;const backup=path.join(root,'Backups','Agente');dirs(backup);if(old)fs.writeFileSync(path.join(backup,Date.now()+'-'+crypto.randomUUID()+'-'+path.basename(dest)),old,{flag:'wx'});const tmp=dest+'.'+crypto.randomUUID()+'.tmp';fs.writeFileSync(tmp,b,{flag:'wx'});fs.renameSync(tmp,dest);console.log('Atualizado',rel,hash(b));}
let busy=false;
async function sync(){if(busy)return;busy=true;try{
 const index=await get(base+branch+'/index.html',5000000);
 if(index.length<100000||!index.includes('tdHomeHost')||!index.includes('/api/cards'))throw Error('Index incompativel');
 install('Gerenciador/index.html',index);
 const m=JSON.parse(await get(base+branch+'/domestic-agent/manifest.json',100000));
 if(m.version!==1||!Array.isArray(m.files)||m.files.length>30)throw Error('Manifesto invalido');
 for(const f of m.files){safe(f.destination);if(f.destination.toLowerCase()==='gerenciador/index.html'||! /^[a-f0-9]{40}$/.test(f.commit)||! /^[a-f0-9]{64}$/.test(f.sha256)||!/^[-a-zA-Z0-9_./]+$/.test(f.source)||f.source.split('/').some(x=>!x||x.startsWith('.')))throw Error('Entrada invalida');
 const dest=safe(f.destination);dirs(path.dirname(dest));check(dest);if(fs.existsSync(dest)&&hash(fs.readFileSync(dest))===f.sha256)continue;
 const b=await get(base+f.commit+'/'+f.source,32000000);if(hash(b)!==f.sha256)throw Error('Hash incorreto');install(f.destination,b);}
 console.log(new Date().toISOString(),'Sincronizacao concluida');
 }catch(e){console.error(new Date().toISOString(),e.message)}finally{busy=false}}
const guard=require('node:net').createServer(socket=>socket.destroy());
guard.on('error',e=>{console.error(e.code==='EADDRINUSE'?'Sincronizador ja iniciado ou porta de controle ocupada':'Falha na protecao de instancia');process.exitCode=1;});
guard.listen({host:'127.0.0.1',port:18081,exclusive:true},()=>{
 console.log('Agente Tharis Doom V2 - instancia unica');sync();setInterval(sync,60000);
});
