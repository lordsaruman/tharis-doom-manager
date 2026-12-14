import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {execFileSync,spawn} from 'node:child_process'
import {once} from 'node:events'
test('sessão local isolada',async t=>{
  const cwd=fs.mkdtempSync(path.join(os.tmpdir(),'td-flow-'))
  t.after(()=>fs.rmSync(cwd,{recursive:true,force:true}))
  const run=(exe,...args)=>execFileSync(exe,args,{cwd,stdio:'pipe'}).toString()
  const git=(...args)=>run('git',...args)
  const tool='docs/governance/orchestration/session.mjs'
  const cli=(...args)=>run(process.execPath,tool,...args)
  git('init','-b','codex/demo')
  fs.mkdirSync(path.dirname(path.join(cwd,tool)),{recursive:true})
  fs.copyFileSync(new URL('session.mjs',import.meta.url),path.join(cwd,tool))
  const html='<html><script>let x=1</script></html>'
  const mirror='tharis-doom-manager-novo (1).html'
  const write=(f,s)=>fs.writeFileSync(path.join(cwd,f),s)
  for(const f of ['index.html',mirror]) write(f,html)
  git('add','.')
  git('-c','user.name=test','-c','user.email=test@example.invalid','commit','-m','fixture')
  cli('check')
  write('index.html',html.replace('1',';'))
  assert.throws(()=>cli('sync'))
  write('index.html',html.replace('1','2'))
  cli('sync')
  cli('check')
  write(mirror,'manual')
  assert.throws(()=>cli('sync'))
  assert.equal(fs.readFileSync(path.join(cwd,mirror),'utf8'),'manual')
  for(let i=1;i<=5;i++) for(const step of ['analise','codigo','github','fim']) cli('mark',String(i),step)
  assert.equal(JSON.parse(cli('report')).completed,5)
  assert.throws(()=>cli('mark','6','analise'))
  const child=spawn(process.execPath,[tool,'serve'],{cwd,stdio:'pipe'})
  try{
    const [line]=await Promise.race([once(child.stdout,'data'),once(child,'exit').then(()=>{throw Error('Prévia indisponível')})])
    const url=line.toString().trim()
    assert.equal(await (await fetch(url)).text(),html.replace('1','2'))
    for(const f of ['.git/config','unknown.js']) assert.equal((await fetch(url+f)).status,404)
  }finally{if(child.exitCode===null){const stop=once(child,'exit');child.kill();await stop}}
})
