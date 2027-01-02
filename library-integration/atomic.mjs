import {preparePublication} from './publish.mjs';
export function stagePublication(catalog,envelope,{approved=false}={}){
 if(!approved)throw Error('Explicit publication approval required');
 const p=preparePublication(envelope),id=envelope.data.libraryCardId;
 if(catalog.format!=='tharis-library-catalog'||catalog.version!==1||!Array.isArray(catalog.cards))throw Error('Invalid catalog');
 const ids=new Set();
 for(const c of catalog.cards){if(ids.has(c.id)||c.status!=='approved'||c.path!=='cartas/'+c.id+'.tharis.json')throw Error('Invalid existing entry');ids.add(c.id)}
 const cards=catalog.cards.filter(c=>c.id!==id);
 cards.push({id,status:'approved',path:p.path});
 return [p,{path:'catalogo.json',content:JSON.stringify({...catalog,cards},null,2)+'\n'}];
}
export async function publishAtomic(adapter,envelope,options){
 const snapshot=await adapter.snapshot();
 const files=stagePublication(snapshot.catalog,envelope,options);
 options?.onStage?.(!snapshot.catalog.cards.some(c=>c.id===envelope.data.libraryCardId));
 return adapter.commit({expectedHead:snapshot.head,files:[...files,...(options?.assets??[])]});
}
