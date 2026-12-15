import assert from 'node:assert/strict';
import {prepare,disable} from './auth.mjs';
import {seed,close,revoke} from './service.mjs';
try{
 await seed();
 const unverified=await (await prepare('bob',false))();
 const alice=await (await prepare('alice'))();
 const login=await prepare('fixture');
 await assert.rejects(login('incorrect-test-password'),/sign-in failed/);
 const admin=await login('fixture');
 const list=call=>call('list',{table:'directory'});
 await assert.rejects(list(unverified),/Unverified/);
 await assert.rejects(list(alice),/forbidden/);
 assert.equal((await list(admin)).length,4);
 await disable('alice');
 await assert.rejects(alice('message',{id:'late',body:'late'}),e=>e.code==='auth/user-disabled');
 await revoke();
 await assert.rejects(list(admin),/forbidden/);
 console.log('PASS emulator sign-in, verified email, player isolation, disabled account and role revocation');
}finally{await close()}
