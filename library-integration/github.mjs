export function githubAdapter(token,fetcher=fetch){
 if(typeof token!=='string'||!token.trim())throw Error('Authentication required');
 const root='https://api.github.com/repos/lordsaruman/tharis-doom-library';
 const branch='preview/library-v1';
 async function api(path,method='GET',body){
 const r=await fetcher(root+path,{method,redirect:'error',cache:'no-store',headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});
 if(!r.ok)throw Error('GitHub HTTP '+r.status);
 return r.json();
 }
 async function head(){return (await api('/git/ref/heads/'+branch)).object.sha}
 return {async snapshot(){const sha=await head();const c=await api('/contents/catalogo.json?ref='+sha);const bytes=Uint8Array.from(atob(c.content.replace(/\s/g,'')),x=>x.charCodeAt(0));return {head:sha,catalog:JSON.parse(new TextDecoder().decode(bytes))}},
 async commit({expectedHead,files}){
 if(await head()!==expectedHead)throw Error('Concurrent update');
 const parent=await api('/git/commits/'+expectedHead);
 const tree=await api('/git/trees','POST',{base_tree:parent.tree.sha,tree:files.map(f=>({path:f.path,mode:'100644',type:'blob',content:f.content}))});
 const c=await api('/git/commits','POST',{message:'Publish approved library card',tree:tree.sha,parents:[expectedHead]});
 if(await head()!==expectedHead)throw Error('Concurrent update');
 await api('/git/refs/heads/'+branch,'PATCH',{sha:c.sha,force:false});
 if(await head()!==c.sha)throw Error('Publication not confirmed');
 return c.sha;
 }};
}
