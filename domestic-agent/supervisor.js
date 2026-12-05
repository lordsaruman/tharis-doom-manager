'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const server=path.join(root,'Servidor','server.js');
const log=path.join(__dirname,'supervisor.log');
let child,stopping=false;
function record(s){const line=new Date().toISOString()+' '+s;console.log(line);fs.appendFileSync(log,line+'\n');}
async function occupied(){try{await fetch('http://127.0.0.1:8080/health',{signal:AbortSignal.timeout(2000)});return true}catch{return false}}
async function start(){
 if(stopping)return;
 if(await occupied()){record('Porta 8080 ocupada; encerre apenas o servidor anterior.');return;}
 if(!fs.existsSync(server))throw Error('server.js ausente');
 child=spawn(process.execPath,[server],{cwd:path.dirname(server),stdio:['ignore','pipe','pipe'],windowsHide:true});
 child.stdout.on('data',b=>record('stdout '+b.toString().trim()));
 child.stderr.on('data',b=>record('stderr '+b.toString().trim()));
 child.on('error',e=>record('Falha: '+e.message));
 child.on('exit',(code)=>{record('Servidor encerrado: '+code);if(!stopping)setTimeout(()=>start().catch(e=>record(e.message)),10000);});
}
process.on('SIGINT',()=>{stopping=true;if(child)child.kill();});
process.on('SIGTERM',()=>{stopping=true;if(child)child.kill();});
start().catch(e=>{record(e.message);process.exitCode=1});
