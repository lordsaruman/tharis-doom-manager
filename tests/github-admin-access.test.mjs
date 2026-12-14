import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {githubAdapter} from '../library-integration/github.mjs';

function fixture({login='lordsaruman',id=7,ownerId=7,admin=true,push=true,accountOk=true}={}){
 let writes=0;
 const fetcher=async(url,options)=>{
  assert.equal(options.headers.Authorization,'Bearer test-only');
  if(options.method&&options.method!=='GET')writes++;
  if(url==='https://api.github.com/user')return {ok:accountOk,json:async()=>({login,id})};
  if(url==='https://api.github.com/repos/lordsaruman/tharis-doom-library')
   return {ok:true,json:async()=>({full_name:'lordsaruman/tharis-doom-library',owner:{login:'lordsaruman',id:ownerId},permissions:{admin,push}})};
  throw Error('Unexpected request: '+url);
 };
 return {adapter:githubAdapter('test-only',fetcher),writes:()=>writes};
}
test('only repository owner with authenticated admin+push permissions can authorize card publication',async()=>{
 const good=fixture();
 assert.equal(await good.adapter.verifyAdminAccess(),'lordsaruman');
 assert.equal(good.writes(),0);
 for(const variants of [{login:'collaborator'},{id:8},{admin:false},{push:false},{accountOk:false}]){
  const denied=fixture(variants);
  await assert.rejects(denied.adapter.verifyAdminAccess());
  assert.equal(denied.writes(),0);
 }
});
test('hosted library has isolated administrative controls and preserves private drafts',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const session=readFileSync(new URL('../library-integration/session.mjs',import.meta.url),'utf8');
 const ui=readFileSync(new URL('../library-integration/admin-ui.mjs',import.meta.url),'utf8');
 assert.match(html,/src="\.\/library-integration\/admin-ui\.mjs"/);
 assert.match(html,/access\.canEditForge\(\)/);
 assert.doesNotMatch(html,/await access\.connectAdminSession\(\)/);
 assert.match(html,/Salvar e enviar à biblioteca/);
 assert.doesNotMatch(html,/publishForgeCard|Conectar ao GitHub/);
 assert.match(session,/await connectAdminSession\(\);[\s\S]*?publishVerified/);
 assert.match(html,/Rascunho privado salvo apenas neste dispositivo/);
 assert.match(ui,/canEditForge\(\)/);
 assert.doesNotMatch(ui,/connectAdminSession/);
 assert.doesNotMatch(ui,/\bisAdmin\s*=|\bprofileRole\s*=/);
});

test('403 diferencia limite de requisições de acesso negado',async()=>{
 for(const [remaining,expected] of [['0',/Limite/],['20',/Contents/]]){
  const adapter=githubAdapter('fixture',async()=>new Response('',{status:403,headers:{'x-ratelimit-remaining':remaining}}))
  await assert.rejects(adapter.snapshot(),expected)
 }
})
