import {validateEnvelope} from './library.mjs';
import {hydrateAssets} from './assets.mjs';
const root='https://api.github.com/repos/lordsaruman/tharis-doom-library';
export async function loadLibraryCards(fetcher=fetch){
 async function get(url){const r=await fetcher(url,{cache:'no-store'});if(!r.ok)throw Error('Library HTTP '+r.status);return r.json()}
 const ref=await get(root+'/git/ref/heads/preview/library-v1');
 const sha=ref.object.sha;if(!/^[a-f0-9]{40}$/.test(sha))throw Error('Invalid revision');
 const base='https://raw.githubusercontent.com/lordsaruman/tharis-doom-library/'+sha+'/';
 const catalog=await get(base+'catalogo.json');
 if(catalog.format!=='tharis-library-catalog'||catalog.version!==1||!Array.isArray(catalog.cards))throw Error('Invalid catalog');
 const ids=new Set();
 return Promise.all(catalog.cards.map(async e=>{
 if(typeof e.id!=='string'||!/^[a-zA-Z0-9_-]{1,128}$/.test(e.id)||ids.has(e.id)||e.status!=='approved'||e.path!=='cartas/'+e.id+'.tharis.json')throw Error('Invalid entry');
 ids.add(e.id);const stored=validateEnvelope(await get(base+e.path),e.id);
 const v=await hydrateAssets(stored,async path=>{
  const r=await fetcher(base+path,{cache:'no-store',redirect:'error'});
  if(!r.ok)throw Error('Library HTTP '+r.status);
  return r.arrayBuffer();
 });
 if(!v.libraryCard||v.libraryCard.id!==e.id||typeof v.libraryCard.name!=='string')throw Error('Invalid library card');
 return {...v.libraryCard,forgeData:v.data,approvalStatus:'approved'};
 }));
}
