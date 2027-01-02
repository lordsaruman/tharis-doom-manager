import test from 'node:test'
import assert from 'node:assert/strict'
import {generateKeyPairSync} from 'node:crypto'
import {handler} from '../api/library-app.mjs'
import {access} from '../library-integration/app-access.mjs'

test('admin, escopo, renovação, confirmação e releitura',async()=>{
 let now=Date.now(),role='admin',count=0,total=1,stored,head='a'.repeat(40)
 const config={uid:'test',appId:1,installationId:2,key:generateKeyPairSync('rsa',{modulusLength:2048}).privateKey}
 const json=value=>Response.json(value)
 const content=s=>json({content:Buffer.from(s).toString('base64')})
 const run=access(config,async(url,options)=>{
  const body=JSON.parse(options.body||'{}')
  if(url.includes('accounts:lookup'))return json({users:[{localId:body.idToken,emailVerified:true}]})
  if(url.includes('identityProfiles'))return json({fields:{role:{stringValue:role},legacyId:{stringValue:'test'}}})
  if(url.endsWith('/access_tokens')){
   assert.deepEqual(body,{repositories:['tharis-doom-library'],permissions:{contents:'write'}})
   count++
   return json({token:'temporary',expires_at:new Date(now+3600000),permissions:body.permissions})
  }
  assert.equal(options.headers.Authorization,'Bearer temporary')
  if(url.includes('/installation/repositories'))return json({total_count:total,repositories:[{full_name:'lordsaruman/tharis-doom-library'}]})
  if(url.includes('/git/ref/heads/preview/library-v1'))return json({object:{sha:head}})
  if(url.includes('/contents/catalogo'))return content(JSON.stringify({format:'tharis-library-catalog',version:1,cards:[]}))
  if(url.includes('/git/commits/'))return json({tree:{sha:head}})
  if(url.endsWith('/git/trees')){stored=body.tree[0].content;return json({sha:head})}
  if(url.endsWith('/git/commits'))return json({sha:'b'.repeat(40)})
  if(url.endsWith('/git/refs/heads/preview/library-v1')){assert.equal(body.force,false);head=body.sha;return json({})}
  if(url.includes('/contents/cartas/'))return content(stored)
  assert.fail()
 },()=>now)
 const auth={action:'authorize'}
 await assert.rejects(run('other',auth))
 assert.deepEqual(await run('test',auth),{login:'lordsaruman'})
 role='player'
 await assert.rejects(run('test',auth))
 role='admin'
 const input={action:'publish',envelope:{data:{libraryCardId:'x'},libraryCard:{id:'x',name:'Sol'}}}
 await assert.rejects(run('test',input))
 assert.equal((await run('test',{...input,approved:true})).card.name,'Sol')
 assert.equal(count,1)
 now+=3590000
 total=2
 await assert.rejects(run('test',auth))
 total=1
 await run('test',auth)
 assert.equal(count,3)
})

test('Preview restrito, sem escrita por padrão',async()=>{
 const env={VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'preview/forja-github-app-002',VERCEL_URL:'teste.vercel.app',
  LIBRARY_PRIVATE_KEY:generateKeyPairSync('rsa',{modulusLength:2048}).privateKey.export({type:'pkcs8',format:'pem'})}
 let calls=0
 const handle=handler(env,()=>async()=>{calls++;return {login:'lordsaruman'}})
 const req={method:'POST',headers:{host:env.VERCEL_URL,origin:'https://'+env.VERCEL_URL,authorization:'Bearer test','content-type':'application/json'},body:{action:'authorize'}}
 const res={setHeader(){},status(n){this.code=n;return this},end(){return this.code},json(){return this.code}}
 assert.equal(await handle(req,res),200)
 assert.equal(await handle({...req,headers:{...req.headers,origin:'https://outra.vercel.app'}},res),403)
 req.body={action:'publish',approved:true}
 assert.equal(await handle(req,res),409)
 env.LIBRARY_WRITE_ENABLED='true'
 req.body.approved=false
 assert.equal(await handle(req,res),409)
 req.body.approved=true
 assert.equal(await handle(req,res),200)
 env.VERCEL_ENV='production'
 assert.equal(await handle(req,res),404)
 env.VERCEL_ENV='preview'
 env.VERCEL_GIT_COMMIT_REF='main'
 assert.equal(await handle(req,res),404)
 assert.equal(calls,2)
})
