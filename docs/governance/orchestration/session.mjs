import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {Script} from 'node:vm'
import assert from 'node:assert/strict'

const [cmd,id,phase] = process.argv.slice(2)
const git = (...args) => execFileSync('git',args,{maxBuffer:32e6})
const index='index.html', mirror='tharis-doom-manager-novo (1).html'
function check(name){
  const data=fs.readFileSync(name), html=data.toString()
  const scripts=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)]
  assert(scripts.length && scripts.length===html.match(/<script\b/gi)?.length && /<\/html>/i.test(html),'HTML incompleto')
  let count=0
  for(const [,attrs,code] of scripts){
    if(/\bsrc\s*=/.test(attrs)||/application\/(?:ld\+)?json/.test(attrs)) continue
    if(/type=["']module/.test(attrs)) execFileSync(process.execPath,['--input-type=module','--check'],{input:code})
    else new Script(code,{filename:name+'#'+count})
    count++
  }
  console.log(name,count,'scripts inline OK')
  return data
}
function validate(){
  const data=check(index)
  if(cmd==='sync'){
    const branch=git('branch','--show-current').toString().trim()
    assert(branch==='preview/ajustes-gerenciador'||branch.startsWith('codex/'),'Branch protegida')
    const base=git('show','HEAD:'+index)
    assert(base.equals(git('show','HEAD:'+mirror)) && !git('status','--porcelain','--',mirror).length,'Divergência anterior ou edição do espelho')
    assert(fs.lstatSync(mirror).isFile() && fs.lstatSync(index).isFile())
    const temp=mirror+'.session.tmp'
    fs.writeFileSync(temp,data,{flag:'wx'})
    fs.renameSync(temp,mirror)
  }
  assert(data.equals(check(mirror)),'HTMLs divergentes. Preservar ambos e reconciliar em tarefa própria.')
}
function serve(){
  const files=new Set(git('ls-files','-z').toString().split('\0'))
  const mime={html:'text/html',css:'text/css',js:'text/javascript',mjs:'text/javascript',json:'application/json',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',svg:'image/svg+xml',gif:'image/gif',woff2:'font/woff2',mp3:'audio/mpeg',ogg:'audio/ogg',webm:'video/webm',mp4:'video/mp4'}
  const root=fs.realpathSync('.')+path.sep
  http.createServer((req,res)=>{
    try{
      assert(req.headers.host==='127.0.0.1:4173' && req.method==='GET')
      const url=decodeURIComponent(req.url.split('?')[0])
      const file=url==='/'?index:url.slice(1)
      const type=mime[path.extname(file).slice(1).toLowerCase()]
      assert(type && files.has(file) && !/(^|\/)\./.test(file) && fs.realpathSync(file).startsWith(root))
      res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store','Cross-Origin-Resource-Policy':'same-origin'})
      fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res)
    }catch{res.writeHead(404).end()}
  }).listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173/'))
}
function measure(){
  const dir=path.resolve(fileURLToPath(new URL('../../../',import.meta.url)))
  const folder=execFileSync('git',['-C',dir,'rev-parse','--absolute-git-dir']).toString().trim()
  const file=path.join(folder,'session-five.json')
  const lock=file+'.lock'
  fs.closeSync(fs.openSync(lock,'wx'))
  try{
    const rows=fs.existsSync(file)?JSON.parse(fs.readFileSync(file)):[]
    if(cmd==='mark'){
      assert(/^[A-Za-z0-9_-]{1,100}$/.test(id||'') && ['analise','codigo','testes','github','deploy','avaliacao','pausa','fim'].includes(phase))
      let row=rows.find(r=>r.id===id)
      if(!row){
        assert(rows.length<5 && phase==='analise','Comece em analise ou consulte report após cinco tarefas')
        rows.push(row={id,ms:{}})
      }
      assert(row.phase!=='fim')
      const now=Date.now()
      if(row.phase){
        assert(now>=row.at)
        row.ms[row.phase]=(row.ms[row.phase]||0)+now-row.at
      }
      Object.assign(row,{phase,at:now})
      fs.writeFileSync(file+'.tmp',JSON.stringify(rows))
      fs.renameSync(file+'.tmp',file)
    }
    const done=rows.filter(r=>r.phase==='fim')
    const totals={}
    for(const r of done) for(const [k,v] of Object.entries(r.ms)) totals[k]=(totals[k]||0)+v
    console.log(JSON.stringify({rows,completed:done.length,totalsMs:totals}))
  }finally{fs.unlinkSync(lock)}
}
if(['check','sync'].includes(cmd)) validate()
else if(cmd==='serve') serve()
else if(['mark','report'].includes(cmd)) measure()
else throw Error('check | sync | serve | mark ID fase | report')
