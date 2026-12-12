import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { githubAdapter } from './github.mjs';
import { publishVerified } from './session.mjs';
import { loadLibraryCards } from './read.mjs';

const before='a'.repeat(40), after='b'.repeat(40);
const blank={format:'tharis-library-catalog',version:1,cards:[]};
const image='data:image/png;base64,'+Buffer.alloc(1_200_000,128).toString('base64');
const fixture={data:{libraryCardId:'synthetic',creationMode:'ready'}};
const sample={id:'synthetic',name:'Fixture',image,creationMode:'ready'};

test('large binary blob is committed atomically, read by exact revision and checked for integrity', async()=>{
 let stored, asset, head=before, tree, corrupt=false;
 const response=json=>({ok:true,json:async()=>json});
 const fetcher=async(url,opt)=>{
  const request=new URL(url), path=request.pathname.split('/repos/lordsaruman/tharis-doom-library')[1];
  if(path.startsWith('/git/ref/'))return response({object:{sha:head}});
  if(path==='/contents/catalogo.json')return response({content:btoa(JSON.stringify(blank))});
  if(path.startsWith('/git/commits/')&&opt.method==='GET')return response({tree:{sha:before}});
  if(path==='/git/blobs'){
   const body=JSON.parse(opt.body);assert.equal(body.encoding,'base64');
   asset=Buffer.from(body.content,'base64');assert.equal(asset.length,1_200_000);
   return response({sha:'c'.repeat(40)});
  }
  if(path==='/git/trees'){
   tree=JSON.parse(opt.body).tree;
   assert.equal(tree.find(x=>x.path.startsWith('artes/')).sha,'c'.repeat(40));
   const card=tree.find(x=>x.path.startsWith('cartas/'));
   assert.ok(card.content.length<1_000);stored=JSON.parse(card.content);
   return response({sha:'d'.repeat(40)});
  }
  if(path==='/git/commits')return response({sha:after});
  if(opt.method==='PATCH'){assert.equal(JSON.parse(opt.body).force,false);head=after;return response({});}
  assert.equal(request.searchParams.get('ref'),after);
  if(path.startsWith('/contents/cartas/'))return response({content:btoa(JSON.stringify(stored))});
  assert.equal(path,'/contents/'+stored.libraryCard.imageAsset);
  assert.equal(opt.headers.Accept,'application/vnd.github.raw+json');
  return {ok:true,arrayBuffer:async()=>corrupt?Buffer.alloc(asset.length,129):asset};
 };
 const adapter=githubAdapter('fixture-token',fetcher);
 const saved=await publishVerified(adapter,fixture,sample,{approved:true});
 assert.equal(saved.card.image,image);
 assert.equal(saved.card.creationMode,'ready');
 const catalog=JSON.parse(tree.find(x=>x.path==='catalogo.json').content);
 const publicRead=async url=>{
  if(url.includes('/git/ref/'))return response({object:{sha:after}});
  assert.ok(url.includes('/'+after+'/'));
  if(url.endsWith('/catalogo.json'))return response(catalog);
  if(url.endsWith('.json'))return response(stored);
  return {ok:true,arrayBuffer:async()=>corrupt?Buffer.from([1]):asset};
 };
 assert.equal((await loadLibraryCards(publicRead))[0].image,image);
 corrupt=true;
 await assert.rejects(loadLibraryCards(publicRead),/Integridade/);
});

const batch=process.env.THARIS_PRIVATE_BATCH;
test('private batch preserves all original image bytes and reopens and saves ready cards', {skip:!batch}, async()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8').replace(/\r\n/g,'\n');
 const span=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i+a.length);assert.ok(i>=0&&j>i);return html.slice(i,j)};
 let ready=0,large=0,count=0;
 for(const filename of readdirSync(batch).filter(n=>n.endsWith('.tharis.json'))){
  const v=JSON.parse(readFileSync(join(batch,filename),'utf8'));
  if(readFileSync(join(batch,filename)).length>900000)large++;
  let stored,assets,card=v.libraryCard;
  const fixtureAdapter={
   snapshot:async()=>({head:before,catalog:blank}),
   commit:async ({files})=>{stored=JSON.parse(files[0].content);assets=new Map(files.filter(f=>f.base64).map(f=>[f.path,Buffer.from(f.base64,'base64')]));return after},
   readPublished:async()=>stored,
   readAsset:async path=>assets.get(path)
  };
  if(card.creationMode==='ready'){
   ready++;
   const context=vm.createContext({
    original:{...card,forgeData:v.data},data:{},draftId:null,location:{protocol:'file:'},confirm:()=>true,
    uid:()=>filename,save:{},publish:{},persistDraft:async draft=>assert.equal(draft.data.creationMode,'ready'),
    forgeGitSave:async()=>{},status:message=>{if(message.startsWith('Não foi'))throw Error(message)},
    window:{tdMasterTraitLayout:{normalize:x=>x},tdPersistLibraryCard:async result=>{card=result}}
   });
   vm.runInContext(`
    const envelope=()=>({format:'tharis-forge-card',version:1,id:draftId,data:JSON.parse(JSON.stringify(data))});
    const val=k=>data[k]??'',artControls=[];
    const restore=v=>{data=v.data;draftId=v.id};
   `+span('function masterLibraryCard(){','function field(')+
    span('window.tdOpenMasterCard=card=>',"const publish=document.createElement('button');")+
    span('publish.onclick=async()=>','const modes=q('),context);
   context.window.tdOpenMasterCard(context.original);
   context.data['Nome da Carta']+=' (edição de teste)';
   await context.publish.onclick();
   assert.equal(card.creationMode,'ready');
   assert.equal(card.id,v.libraryCard.id);
   assert.equal(card.image,v.libraryCard.image);
   assert.equal(card.fieldImage,v.libraryCard.fieldImage);
   assert.ok(card.name.endsWith('(edição de teste)'));
  }
  const result=await publishVerified(fixtureAdapter,v,card,{approved:true});
  assert.equal(result.card.image,v.libraryCard.image);
  assert.equal(result.card.creationMode,v.libraryCard.creationMode);
  count++;
 }
 assert.deepEqual({count,ready,large},{count:43,ready:5,large:27});
 console.log('Private fixtures: 43 images exact, 27 packages previously above limit, five ready edits preserved.');
});
