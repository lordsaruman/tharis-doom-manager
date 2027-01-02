import {createPrivateKey} from 'node:crypto'
import {access} from '../library-integration/app-access.mjs'

export function handler(env,makeAccess=access){
 let run
 return async function library(req,res){
  res.setHeader('Cache-Control','private, no-store')
  const deny=status=>res.status(status).end()
  if(env.VERCEL_ENV!=='preview'||env.VERCEL_GIT_COMMIT_REF!=='preview/forja-github-app-002')return deny(404)
  const {host,origin,authorization}=req.headers
  if(req.method!=='POST'||!host||![env.VERCEL_URL,env.VERCEL_BRANCH_URL].includes(host)||
     origin!=='https://'+host||req.headers['content-type']!=='application/json')return deny(403)
  const bearer=/^Bearer ([\w.-]+)$/.exec(authorization||'')
  if(!bearer)return deny(401)
  try{
   const input=req.body
   if(!['authorize','publish'].includes(input?.action))return deny(400)
   if(input.action==='publish'&&(env.LIBRARY_WRITE_ENABLED!=='true'||input.approved!==true))return deny(409)
   if(Buffer.byteLength(JSON.stringify(input))>4000000)return deny(413)
   if(!run){
    const key=createPrivateKey(env.LIBRARY_PRIVATE_KEY.replace(/\\n/g,'\n'))
    if(key.asymmetricKeyType!=='rsa')return deny(503)
    run=makeAccess({key,uid:env.LIBRARY_ADMIN_UID,appId:env.LIBRARY_APP_ID,installationId:env.LIBRARY_INSTALLATION_ID})
   }
   const result=await run(bearer[1],input)
   return res.status(200).json(result)
  }catch{return deny(403)}
 }
}
export default handler(process.env)
