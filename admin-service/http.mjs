import {createServer} from 'node:http';

const operations=new Set(['list','message','reply','mission','medal','stage','draft','publish','access']);
const demoOnly=new Set(['grant','purchase','visual']);
const limit=1024*1024;

export function createAdminServer({auth,session,origin,demo=false}){
 if(!origin||new URL(origin).origin!==origin||!origin.startsWith('https://'))throw Error('HTTPS origin required');
 return createServer({requestTimeout:15000,headersTimeout:10000},async(req,res)=>{
  const send=(status,body)=>{
   res.writeHead(status,{'content-type':'application/json; charset=utf-8','cache-control':'no-store',
    'x-content-type-options':'nosniff','vary':'Origin'});
   res.end(body===undefined?'':JSON.stringify(body));
  };
  if(req.url!=='/v1/admin')return send(404);
  if(req.headers.origin!==origin)return send(403);
  res.setHeader('access-control-allow-origin',origin);
  if(req.method==='OPTIONS'){
   res.setHeader('access-control-allow-methods','POST');
   res.setHeader('access-control-allow-headers','authorization, content-type');
   return send(204);
  }
  if(req.method!=='POST')return send(405);
  if(req.headers['content-type']?.split(';')[0]!=='application/json')return send(415);
  const token=/^Bearer ([^\s]+)$/.exec(req.headers.authorization||'')?.[1];
  if(!token)return send(401);
  let uid;
  try{
   const claims=await auth.verifyIdToken(token,true);
   if(claims.email_verified!==true||!claims.uid)return send(403);
   uid=claims.uid;
  }catch{return send(401)}
  if(Number(req.headers['content-length'])>limit)return send(413);
  let request;
  try{
   const chunks=[];
   let bytes=0;
   for await(const chunk of req){
    bytes+=chunk.length;
    if(bytes>limit)return send(413);
    chunks.push(chunk);
   }
   request=JSON.parse(Buffer.concat(chunks).toString('utf8'));
  }catch{return send(400)}
  const {op,data}=request||{};
  if(!data||typeof data!=='object'||Array.isArray(data)||Object.keys(request).some(k=>!['op','data'].includes(k)))return send(400);
  if(!operations.has(op)&&!(demo&&demoOnly.has(op)))return send(403);
  if(!demo&&op==='list'&&['wallets','visuals'].includes(data.table))return send(403);
  try{
   const result=await session(uid)(op,data);
   return send(200,{result});
  }catch(err){
   if(err.message==='forbidden')return send(403);
   if(['operation conflict','message unavailable','invalid state','duplicate card'].includes(err.message))return send(409);
   if(/^(invalid |unknown target|insufficient funds)/.test(err.message))return send(422);
   return send(500);
  }
 });
}
