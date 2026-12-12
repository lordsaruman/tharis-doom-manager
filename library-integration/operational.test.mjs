import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import { githubAdapter } from './github.mjs';
import { publishVerified } from './session.mjs';
import { publicForgeEnvelope } from './public-card.mjs';

const id='fixture-card', sha='1'.repeat(40);
const art='data:image/png;base64,AA==', field='data:image/webp;base64,AA==';
const draft={id:'private-draft',data:{libraryCardId:id,fieldAppearance:{x:30},fieldSource:art,
 traitLayout:{font:'georgia',size:125},imageWidth:115,staffNote:'private'}};
const card={id,name:'Fixture',image:art,fieldImage:field,internalActivity:'private'};

test('editor access checks the authenticated GitHub account and repository push permission',async()=>{
 let push=false;
 const fetcher=async(url,options)=>{
  assert.equal(options.headers.Authorization,'Bearer fixture-only');
  return {ok:true,json:async()=>url.endsWith('/user')?{login:'fixture'}:{full_name:'lordsaruman/tharis-doom-library',permissions:{push}}};
 };
 const adapter=githubAdapter('fixture-only',fetcher);
 await assert.rejects(adapter.verifyWriteAccess(),/escrita/);
 push=true;
 assert.equal(await adapter.verifyWriteAccess(),'fixture');
});

test('publication excludes private draft data, requires approval and confirms reopened modes',async()=>{
 let written, assets;
 const adapter={
  snapshot:async()=>({head:sha,catalog:{format:'tharis-library-catalog',version:1,cards:[]}}),
  commit:async({files})=>{written=JSON.parse(files[0].content);assets=new Map(files.filter(x=>x.base64).map(x=>[x.path,x.base64]));return sha},
  readPublished:async(cardId,revision)=>{assert.equal(cardId,id);assert.equal(revision,sha);return written},
  readAsset:async(path)=>Buffer.from(assets.get(path),'base64')
 };
 await assert.rejects(publishVerified(adapter,draft,card),/aprovação/);
 assert.equal(written,undefined);
 const result=await publishVerified(adapter,draft,card,{approved:true});
 assert.equal(result.card.id,id);
 assert.equal(result.card.image,art);
 assert.equal(result.card.fieldImage,field);
 assert.equal(result.card.forgeData.fieldAppearance.x,30);
 assert.deepEqual(result.card.forgeData.traitLayout,{font:'georgia',size:125});
 assert.equal(result.card.forgeData.imageWidth,115);
 assert.doesNotMatch(JSON.stringify(written),/private|staffNote|internalActivity/);
 adapter.readPublished=async()=>({...written,libraryCard:{...written.libraryCard,image:''}});
 await assert.rejects(publishVerified(adapter,draft,card,{approved:true}),/divergiu/);
 assert.throws(()=>publicForgeEnvelope(draft,{...card,image:'https://example.invalid/signed'}),/incorporada/);
});

test('Manager inline scripts parse and GitHub reopen has its own access path',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
  if(/\bsrc=|type=["'](?:module|application\/)/i.test(m[1]))continue;
  new vm.Script(m[2]);
 }
 assert.match(html,/editMaster\.hidden=\(!githubMode&&\(!isStaff\|\|staffPlayerPreviewMode\)\)\|\|!c\.forgeData/);
 assert.match(html,/await persistDraft\(v\);status\('Rascunho preservado/);
 assert.match(html,/window\.tdRefreshPublishedLibraryCard\(result\.card\)/);
});
