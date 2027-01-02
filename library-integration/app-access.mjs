import {sign} from 'node:crypto'
import firebase from '../identity-v1/firebase-config.mjs'
import {githubAdapter} from './github.mjs'
import {publishVerified} from './session.mjs'

const encode=value=>Buffer.from(JSON.stringify(value)).toString('base64url')
const repo='tharis-doom-library'
export function access({uid,appId,installationId,key},request=fetch,clock=Date.now){
 if(!/^[a-zA-Z0-9_-]{1,128}$/.test(uid||'') || ![appId,installationId].every(n=>/^[1-9]\d*$/.test(n)))throw Error('Configuração inválida')
 async function json(url,token,body){
  const response=await request(url,{redirect:'error',signal:AbortSignal.timeout(15000),
   headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},
   ...(body?{method:'POST',body:JSON.stringify(body)}:{})})
  if(!response.ok)throw Error('Acesso recusado')
  return response.json()
 }
 async function admin(idToken){
  if(!idToken)throw Error()
  const {users}=await json('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key='+firebase.apiKey,null,{idToken})
  const user=users?.[0]
  if(user?.localId!==uid||user.emailVerified!==true||user.disabled)throw Error()
  const {fields}=await json('https://firestore.googleapis.com/v1/projects/'+firebase.projectId+'/databases/(default)/documents/identityProfiles/'+uid,idToken)
  if(fields?.role?.stringValue!=='admin'||fields.legacyId?.stringValue!==uid)throw Error()
 }
 let cached
 async function installation(){
  if(cached?.until>clock()+60000)return cached.token
  const now=Math.floor(clock()/1000)
  const data=encode({alg:'RS256',typ:'JWT'})+'.'+encode({iat:now-60,exp:now+540,iss:String(appId)})
  const jwt=data+'.'+sign('RSA-SHA256',Buffer.from(data),key).toString('base64url')
  const api='https://api.github.com'
  const result=await json(api+'/app/installations/'+installationId+'/access_tokens',jwt,
   {repositories:[repo],permissions:{contents:'write'}})
  const until=Date.parse(result.expires_at)
  if(!result.token||result.permissions?.contents!=='write'||!(until>clock()+60000))throw Error()
  const list=await json(api+'/installation/repositories?per_page=2',result.token)
  if(list.total_count!==1||list.repositories[0].full_name!=='lordsaruman/'+repo)throw Error()
  cached={until,token:result.token}
  return cached.token
 }
 return async (idToken,input)=>{
  await admin(idToken)
  if(input.action==='authorize'){
   await installation()
   return {login:'lordsaruman'}
  }
  if(input.action!=='publish'||input.approved!==true||typeof input.envelope?.libraryCard?.id!=='string')throw Error()
  const adapter=githubAdapter(await installation(),request)
  try{return await publishVerified(adapter,input.envelope,input.envelope.libraryCard,{approved:true})}
  catch(error){cached=undefined;throw error}
 }
}
