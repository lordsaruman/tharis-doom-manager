import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {verifySnapshot,TABLE_KEYS} from '../scripts/verify-legacy-snapshot.mjs';
const all=()=>Object.fromEntries(Object.keys(TABLE_KEYS).map(t=>[t,[]]));
const table=(name,rows,base=all())=>({...base,[name]:rows});
test('snapshot: stable hashes and no private values in report',()=>{
 const source={tables:table('player_profiles',[{user_id:'legacy-1',display_name:'Private Name'}])};
 const target={tables:table('player_profiles',[{display_name:'Private Name',user_id:'legacy-1'}])};
 const report=verifySnapshot({source,target,identityMap:{'legacy-1':'firebase-1'}});
 assert.equal(report.safeToStage,true);
 assert.equal(report.tables.player_profiles.identical,1);
 assert.equal(report.importAuthorized,false);
 assert.doesNotMatch(JSON.stringify(report),/Private Name|legacy-1|firebase-1/);
});
test('snapshot: collisions and unmapped ownership block import',()=>{
 const source={tables:table('player_wallets',[{user_id:'old',balance:100}])};
 const target={tables:table('player_wallets',[{user_id:'old',balance:0}])};
 assert.equal(verifySnapshot({source,target,identityMap:{}}).summary.unmapped,1);
 const conflict=verifySnapshot({source,target,identityMap:{old:'new'}});
 assert.equal(conflict.safeToStage,false);assert.equal(conflict.summary.conflicts,1);
 assert.throws(()=>verifySnapshot({source,target,identityMap:{a:'same',b:'same'}}),/collision/);
});
test('snapshot: absent and duplicate IDs are rejected',()=>{
 assert.throws(()=>verifySnapshot({source:{tables:{}},target:{tables:all()},identityMap:{}}),/table absent/);
 assert.throws(()=>verifySnapshot({source:{tables:table('cards',[{id:'x'},{id:'x'}])},
  target:{tables:all()},identityMap:{}}),/duplicate source key/);
});
test('profile and Storage remain protected with scoped workspace access',async()=>{
 const firestore=await readFile(new URL('../firebase/firestore.rules',import.meta.url),'utf8');
 const storage=await readFile(new URL('../firebase/storage.rules',import.meta.url),'utf8');
 assert.match(firestore,/request\.auth\.uid == uid/);
 assert.match(firestore,/request\.auth\.token\.email_verified == true/);
 const profile=firestore.split('match /identityProfiles/{uid} {')[1].split('match /notifications')[0];
 assert.match(profile,/allow list, delete: if false/);
 assert.ok(profile.includes('allow create: if owner(uid)'));
 for(const guard of ["request.auth.token.firebase.sign_in_provider != 'anonymous'","request.resource.data.keys().hasOnly(['legacyId','role'])","request.resource.data.legacyId == uid","request.resource.data.role == 'player'"]){
  assert.ok(profile.includes('&& '+guard),guard);
 }
 assert.ok(profile.includes("affectedKeys().hasOnly(['role'])"));
 assert.ok(profile.includes('changed(uid,resource.data.role,request.resource.data.role)'));
 assert.equal(profile.split('allow ').length,5);
 assert.match(firestore,/match \/\{document=\*\*\}/);
 assert.match(storage,/allow read, write: if false/);
 assert.doesNotMatch(firestore,/allow write: if true|request\.auth\.token\.admin/);
});
