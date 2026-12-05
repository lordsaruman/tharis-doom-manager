'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {DatabaseSync}=require('node:sqlite');
const root=path.resolve(__dirname,'..'),dbPath=path.join(root,'Dados','tharis-doom.db');
async function execute(request,{restartServer}={}){
 if(!request||Object.keys(request).sort().join(',')!=='id,operation,version'||request.version!==2||!(/^[a-f0-9]{32}$/.test(request.id))||!['inspect','restartServer','backupDatabase','databaseStats'].includes(request.operation))throw Error('Invalid request');
 const journal=path.join(__dirname,'operations');fs.mkdirSync(journal,{recursive:true});
 const marker=path.join(journal,request.id+'.json');
 const result={id:request.id,operation:request.operation,status:'started',timestamp:new Date().toISOString(),summary:{}};
 try{fs.writeFileSync(marker,JSON.stringify(result),{flag:'wx'});}catch(e){if(e.code==='EEXIST')return JSON.parse(fs.readFileSync(marker,'utf8'));throw e;}
 try{
 switch(request.operation){
 case 'inspect':{const r=await fetch('http://127.0.0.1:8080/health',{signal:AbortSignal.timeout(5000)});result.summary={health:r.ok?'ok':'unavailable'};break;}
 case 'restartServer':if(typeof restartServer!=='function')throw Error('Unavailable');await restartServer();result.summary={restartRequested:true};break;
 case 'databaseStats':{const db=new DatabaseSync(dbPath,{readOnly:true});try{result.summary={cardCount:db.prepare('SELECT count(*) AS n FROM cards').get().n,databaseBytes:fs.statSync(dbPath).size};}finally{db.close();}break;}
 case 'backupDatabase':{const dir=path.join(root,'Backups');fs.mkdirSync(dir,{recursive:true});const name='remote-'+request.id+'.db';const target=path.join(dir,name);if(fs.existsSync(target))throw Error('Exists');const db=new DatabaseSync(dbPath,{readOnly:true});try{db.prepare('VACUUM INTO ?').run(target);}finally{db.close();}result.summary={backupCreated:true,bytes:fs.statSync(target).size};break;}
 }
 result.status='completed';
 }catch{result.status='failed';result.summary={reason:'operation_failed'};}
 const temp=marker+'.'+crypto.randomUUID()+'.tmp';fs.writeFileSync(temp,JSON.stringify(result),{flag:'wx'});fs.renameSync(temp,marker);return result;
}
module.exports={execute};
