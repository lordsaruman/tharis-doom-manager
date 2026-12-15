import assert from 'node:assert/strict';
import {once} from 'node:events';
import {getApp} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
import {getFirestore} from 'firebase-admin/firestore';
import {createCommands} from '../../admin-service/commands.mjs';
import {createAdminServer} from '../../admin-service/http.mjs';
import {seed,revoke,close} from './service.mjs';
import {prepare,disable} from './auth.mjs';

const app=getApp('admin-lab'),db=getFirestore(app);
const origin='https://manager.test.invalid';
const server=createAdminServer({origin,auth:getAuth(app),session:createCommands(db,db.collection('adminWorkspace').doc())});
try{
 await seed();
 const login=async uid=>(await (await prepare(uid))()).getToken();
 const admin=await login('fixture'),player=await login('alice'),other=await login('bob');
 server.listen(0,'127.0.0.1');
 await once(server,'listening');
 const url='http://127.0.0.1:'+server.address().port+'/v1/admin';
 async function post(token,op,data,status=200,source=origin){
  const response=await fetch(url,{method:'POST',headers:{origin:source,'content-type':'application/json',
   ...(token?{authorization:'Bearer '+token}:{})},body:JSON.stringify({op,data})});
  assert.equal(response.status,status,op+' status');
  assert.equal(response.headers.get('cache-control'),'no-store');
  if(status===200)return (await response.json()).result;
  assert.equal(await response.text(),'');
 }
 const preflight=await fetch(url,{method:'OPTIONS',headers:{origin}});
 assert.equal(preflight.status,204);
 assert.equal(preflight.headers.get('access-control-allow-origin'),origin);
 const directory={table:'directory'};
 await post(null,'list',directory,401);
 await post(admin,'list',directory,403,'https://other.test.invalid');
 await post(player,'list',{...directory,role:'admin',uid:'fixture'},403);
 assert.ok((await post(admin,'list',directory)).every(p=>Object.keys(p).sort().join(',')==='id,name,role'));
 for(const op of ['grant','purchase','visual'])await post(admin,op,{id:'blocked'},403);
 await post(admin,'list',{table:'wallets'},403);
 await post(player,'message',{id:'hello',body:'teste'});
 assert.deepEqual(await post(other,'list',{table:'inbox'}),[]);
 const reply={id:'reply',message:'hello',body:'respondido'};
 assert.equal(await post(admin,'reply',reply),'saved');
 assert.equal(await post(admin,'reply',reply),'duplicate');
 await post(admin,'reply',{...reply,body:'outro'},409);
 assert.equal((await post(player,'list',{table:'inbox'}))[0].reply,'respondido');
 await post(admin,'mission',{id:'task',target:'writer',label:'Revisar'});
 await post(admin,'draft',{id:'draft',title:'Título',body:'teste'});
 assert.deepEqual(await post(player,'list',{table:'posts'}),[]);
 await post(admin,'publish',{id:'pub',post:'draft'});
 assert.equal((await post(player,'list',{table:'posts'})).length,1);
 await disable('alice');
 await post(player,'list',{table:'inbox'},401);
 await revoke();
 await post(admin,'list',directory,403);
 console.log('PASS staging HTTP, CORS, profile projection, role revocation, private inbox, idempotency and economic restrictions');
}finally{server.close();await close()}
