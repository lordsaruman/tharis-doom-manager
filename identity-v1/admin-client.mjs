// Configured by the build, never by query parameters or browser storage.
export function adminClient({endpoint,currentUser,getToken}){
 const url=new URL(endpoint);
 if(url.protocol!=='https:'||url.username||url.password||url.pathname!=='/v1/admin'||url.search||url.hash)
  throw Error('Destino administrativo inválido.');
 return async function command(op,data){
  const user=currentUser();
  if(!user?.emailVerified)throw Error('Sessão encerrada.');
  const token=await getToken(user);
  if(!token||currentUser()!==user)throw Error('Sessão alterada.');
  const response=await fetch(url.href,{
   method:'POST',credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer',
   headers:{authorization:'Bearer '+token,'content-type':'application/json'},
   body:JSON.stringify({op,data}),signal:AbortSignal.timeout(15000)
  });
  if(!response.ok){
   const error=Error(({401:'Entre novamente.',403:'Acesso negado.',409:'Registro já alterado.',413:'Arquivo muito grande.',422:'Confira os dados.'})[response.status]||'Serviço indisponível.');
   error.status=response.status;
   throw error;
  }
  const {result}=await response.json();
  if(currentUser()!==user)throw Error('Sessão alterada.');
  return result;
 };
}
