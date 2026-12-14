import { isLibraryAssetPath } from './assets.mjs';

export function githubAdapter(token,fetcher=fetch){
 if(typeof token!=='string'||!token.trim())throw Error('Authentication required');
 const root='https://api.github.com/repos/lordsaruman/tharis-doom-library';
 const branch='preview/library-v1';
 async function api(path,method='GET',body){
 const r=await fetcher(root+path,{method,redirect:'error',cache:'no-store',headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});
 if(!r.ok){
  if(r.status===403){
   if(r.headers?.get('x-ratelimit-remaining')==='0')throw Error('Limite de requisições GitHub atingido. Aguarde a renovação antes de tentar novamente.')
   const stage=method==='GET'?'ler a Biblioteca':method==='PATCH'?'atualizar a branch preview/library-v1':'gravar os arquivos da carta'
   throw Error('GitHub recusou '+stage+' (403). Verifique o acesso a tharis-doom-library e a permissão Contents de leitura e escrita.')
  }
  if(r.status===401)throw Error('Autorização da Biblioteca expirada ou inválida.')
  throw Error('GitHub HTTP '+r.status)
 }
 return r.json();
 }
 async function head(){return (await api('/git/ref/heads/'+branch)).object.sha}
 function contents(c){return new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(c.content.replace(/\s/g,'')),x=>x.charCodeAt(0)))}
 return {async snapshot(){const sha=await head();const c=await api('/contents/catalogo.json?ref='+sha);return {head:sha,catalog:JSON.parse(contents(c))}},
 async verifyWriteAccess(){
 const account=await fetcher('https://api.github.com/user',{redirect:'error',cache:'no-store',headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json'}});
 if(!account.ok)throw Error('Sessão GitHub não confirmada.');
 const user=await account.json(),repository=await api('');
 if(typeof user.login!=='string'||!user.login||repository.full_name!=='lordsaruman/tharis-doom-library'||repository.permissions?.push!==true)throw Error('A conta GitHub não tem acesso de escrita à biblioteca.');
 return user.login;
 },
 async verifyAdminAccess(){
 const account=await fetcher('https://api.github.com/user',{redirect:'error',cache:'no-store',headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json'}});
 if(!account.ok)throw Error('Não foi possível confirmar a identidade GitHub.');
 const user=await account.json(),repository=await api('');
 const owner=repository.owner;
 if(typeof user.login!=='string'||user.login.toLowerCase()!=='lordsaruman'
  ||repository.full_name!=='lordsaruman/tharis-doom-library'
  ||owner?.login?.toLowerCase()!=='lordsaruman'
  ||typeof user.id!=='number'||user.id!==owner.id
  ||repository.permissions?.admin!==true||repository.permissions?.push!==true){
  throw Error('A conta GitHub não possui permissão administrativa para publicar cartas.');
 }
 return user.login;
 },
 async readPublished(id,sha){
 if(!/^[a-zA-Z0-9_-]{1,128}$/.test(id)||!/^[a-f0-9]{40}$/.test(sha))throw Error('Identidade ou revisão inválida.');
 const entry=await api('/contents/cartas/'+id+'.tharis.json?ref='+sha);
 return JSON.parse(contents(entry));
 },
 async readAsset(path,sha){
 if(!isLibraryAssetPath(path)||!/^[a-f0-9]{40}$/.test(sha))throw Error('Referência de imagem inválida.');
 const response=await fetcher(root+'/contents/'+path+'?ref='+sha,{redirect:'error',cache:'no-store',
  headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github.raw+json'}});
 if(!response.ok)throw Error('GitHub HTTP '+response.status);
 return response.arrayBuffer();
 },
 async commit({expectedHead,files}){
 if(await head()!==expectedHead)throw Error('Concurrent update');
 const parent=await api('/git/commits/'+expectedHead);
 const entries=[];
 for(const f of files){
  const entry={path:f.path,mode:'100644',type:'blob'};
  if(f.base64!==undefined){
   if(!isLibraryAssetPath(f.path))throw Error('Referência de imagem inválida.');
   const blob=await api('/git/blobs','POST',{encoding:'base64',content:f.base64});
   if(!/^[a-f0-9]{40}$/.test(blob.sha))throw Error('Blob inválido.');
   entry.sha=blob.sha;
  }else entry.content=f.content;
  entries.push(entry);
 }
 const tree=await api('/git/trees','POST',{base_tree:parent.tree.sha,tree:entries});
 const c=await api('/git/commits','POST',{message:'Publish approved library card',tree:tree.sha,parents:[expectedHead]});
 if(await head()!==expectedHead)throw Error('Concurrent update');
 await api('/git/refs/heads/'+branch,'PATCH',{sha:c.sha,force:false});
 if(await head()!==c.sha)throw Error('Publication not confirmed');
 return c.sha;
 }};
}
