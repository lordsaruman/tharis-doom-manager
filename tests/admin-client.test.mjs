import {test} from 'node:test';
import assert from 'node:assert/strict';
import {adminClient} from '../identity-v1/admin-client.mjs';
const endpoint='https://admin.test.invalid/v1/admin';

test('Admin client refuses an unverified or changed session before sending',async t=>{
 let user={emailVerified:false};
 const request=t.mock.method(globalThis,'fetch',async()=>{throw Error('Unexpected request')});
 const call=adminClient({endpoint,currentUser:()=>user,getToken:async()=>{user=null;return 'fixture'}});
 await assert.rejects(call('list',{}),/Sessão encerrada/);
 user={emailVerified:true};
 await assert.rejects(call('list',{}),/Sessão alterada/);
 assert.equal(request.mock.callCount(),0);
});

test('Admin client discards data returned after sign-out and rejects redirects',async t=>{
 let user={emailVerified:true};
 const call=adminClient({endpoint,currentUser:()=>user,getToken:async()=>'fixture'});
 t.mock.method(globalThis,'fetch',async(url,init)=>{
  assert.equal(init.redirect,'error');
  assert.equal(init.credentials,'omit');
  user=null;
  return Response.json({result:['private']});
 });
 await assert.rejects(call('list',{}),/Sessão alterada/);
});

test('Admin client requires the exact HTTPS API path',()=>{
 for(const bad of ['http://example.com/v1/admin',endpoint+'?test',endpoint+'-other',endpoint+'#fragment'])
  assert.throws(()=>adminClient({endpoint:bad}),/Destino/);
});
