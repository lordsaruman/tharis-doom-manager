// Public projection reader; no credentials, no implicit fallback.
export async function readCatalog(fetcher=fetch){
 const base='https://raw.githubusercontent.com/lordsaruman/tharis-doom-library/preview/library-v1/';
 const response=await fetcher(base+'catalogo.json',{cache:'no-store'});
 if(!response.ok)throw Error('Catalog HTTP '+response.status);
 const c=await response.json();
 if(c.format!=='tharis-library-catalog'||c.version!==1||!Array.isArray(c.cards))throw Error('Invalid catalog');
 const ids=new Set();
 for(const entry of c.cards){
 if(typeof entry.id!=='string'||!/^[a-zA-Z0-9_-]{1,128}$/.test(entry.id)||ids.has(entry.id)||entry.status!=='approved'||entry.path!=='cartas/'+entry.id+'.tharis.json')throw Error('Invalid catalog entry');
 ids.add(entry.id);
 }
 return c;
}
export function validateEnvelope(v,id){
 if(!v||v.format!=='tharis-forge-card'||v.version!==1||!v.data||typeof v.data!=='object'||Array.isArray(v.data)||v.data.libraryCardId!==id)throw Error('Invalid card identity or envelope');
 return v;
}
