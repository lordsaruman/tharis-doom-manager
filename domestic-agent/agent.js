 'use strict';
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const target=path.join(root,'Gerenciador','index.html');
const backups=path.join(root,'Backups','Agente');
const base='https://raw.githubusercontent.com/lordsaruman/tharis-doom-manager/preview/ajustes-gerenciador/index.html';
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
let busy=false;
async function sync(){
 if(busy)return;busy=true;
 try{
 const r=await fetch(base,{signal:AbortSignal.timeout(30000),redirect:'error',cache:'no-store'});
 if(!r.ok)throw Error('HTTP '+r.status);
 const b=Buffer.from(await r.arrayBuffer());
 if(b.length<100000||b.length>5000000||!b.toString('utf8').includes('tdHomeHost')||!b.toString('utf8').includes('/api/cards'))throw Error('Versao incompativel');
 const old=fs.readFileSync(target);
 if(hash(old)===hash(b)){console.log(new Date().toISOString(),'Sem alteracoes');return;}
 for(const p of [root,path.dirname(target),path.join(root,'Backups')])if(fs.lstatSync(p).isSymbolicLink())throw Error('Caminho redirecionado');
 fs.mkdirSync(backups,{recursive:true});
 if(fs.lstatSync(backups).isSymbolicLink()||fs.lstatSync(target).isSymbolicLink())throw Error('Caminho redirecionado');
 fs.writeFileSync(path.join(backups,Date.now()+'-'+hash(old).slice(0,12)+'.html'),old,{flag:'wx'});
 const temp=target+'.'+crypto.randomUUID()+'.tmp';
 fs.writeFileSync(temp,b,{flag:'wx'});
 fs.renameSync(temp,target);
 console.log(new Date().toISOString(),'Atualizado',hash(b));
 }catch(e){console.error(new Date().toISOString(),e.message)}finally{busy=false}
}
console.log('Agente Tharis Doom V1 - sincronizacao index.html');
sync();setInterval(sync,60000);
