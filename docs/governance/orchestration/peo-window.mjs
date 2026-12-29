// Consulta local sob demanda. Só extrai horário e limites. Nenhuma chamada externa.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {pathToFileURL} from 'node:url'

export function evaluate(readings,now,seen=[]){
 const latest=readings.filter(x=>x.minutes===300&&Number.isFinite(x.used)&&x.used>=0&&x.used<=100&&
  Number.isSafeInteger(x.reset)&&x.time<=now&&x.reset*1000>now&&x.reset*1000-x.time<=18060000)
  .sort((a,b)=>b.time-a.time)[0]
 if(!latest)return {status:'indisponível'}
 const {time,used,reset}=latest
 const level=[95,85,75,60,40].find(n=>used>=n)??0
 const fresh=now-time<=600000
 const notified=seen.some(x=>Math.abs(x.reset-reset)<=60&&x.level>=level)
 const br=ms=>new Date(ms).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo'})
 return {status:fresh?'ok':'leitura anterior',horaBRT:br(time),usado:used,renovaBRT:br(reset*1000),reset,level,avisar:fresh&&level>0&&!notified}
}

export function extract(line){
 if(!line.includes('"rate_limits"')||!line.includes('"token_count"'))return []
 const time=Date.parse(line.match(/^\s*\{"timestamp":"([^"]+)"/)?.[1])
 const tail=line.slice(line.lastIndexOf('"rate_limits":'))
 return [...tail.matchAll(/"(?:primary|secondary)":(\{[^{}]*\})/g)].flatMap(m=>{
  try{
   const {window_minutes:minutes,used_percent:used,resets_at:reset}=JSON.parse(m[1])
   return minutes===300?[{time,minutes,used,reset}]:[]
  }catch{return []}
 })
}

function latestFiles(root,now){
 const files=[]
 function visit(dir,depth){
  for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
   const p=path.join(dir,entry.name)
   if(entry.isDirectory()&&depth&&/^\d+$/.test(entry.name))visit(p,depth-1)
   if(!entry.isFile()||!entry.name.endsWith('.jsonl'))continue
   const {mtimeMs,size}=fs.statSync(p)
   if(now-mtimeMs<=18060000)files.push({p,size,mtimeMs})
  }
 }
 visit(root,3)
 return files.sort((a,b)=>b.mtimeMs-a.mtimeMs)
}
function run(){
 const now=Date.now(),readings=[]
 const dir=process.env.CODEX_HOME||path.join(os.homedir(),'.codex')
 for(const {p,size,mtimeMs} of latestFiles(path.join(dir,'sessions'),now)){
  if(readings.some(x=>x.time>mtimeMs+1000&&x.time<=now&&x.reset*1000>now))break
  const fd=fs.openSync(p,'r')
  try{
   const buf=Buffer.alloc(Math.min(size,524288))
   fs.readSync(fd,buf,0,buf.length,size-buf.length)
   for(const line of buf.toString().split('\n').reverse()){
    const values=extract(line)
    if(values.length){readings.push(...values);break}
   }
  }finally{fs.closeSync(fd)}
 }
 // A sandbox do Windows pode trocar TEMP entre comandos.
 const shared=process.platform==='win32'?path.join(os.homedir(),'AppData','Local','Temp'):os.tmpdir()
 const file=path.join(shared,'tharis-peo-v3-avisos.json')
 let seen=[]
 try{seen=JSON.parse(fs.readFileSync(file,'utf8')).filter(x=>x.reset*1000>now)}catch{seen=[]}
 const result=evaluate(readings,now,seen)
 // Somente após aviso enviado. Nunca marcar uma faixa nova por engano.
 const [flag,r,n]=process.argv.slice(2)
 if(flag==='--avisado'&&result.reset&&Math.abs(result.reset-Number(r))<=60&&
    [40,60,75,85,95].includes(Number(n))&&Number(n)<=result.level){
  if(!seen.some(x=>x.reset===result.reset&&x.level===Number(n)))
   fs.writeFileSync(file,JSON.stringify([...seen,{reset:result.reset,level:Number(n)}]),{mode:0o600})
  return evaluate(readings,now,[...seen,{reset:result.reset,level:Number(n)}])
 }
 return result
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{console.log(JSON.stringify(run()))}catch{console.log('{"status":"indisponível"}')}
}
