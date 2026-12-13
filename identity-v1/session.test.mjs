import test from 'node:test';import assert from 'node:assert/strict';import {createIdentitySession} from './session.mjs';
const make=(verified=true,profile={legacyId:'u',role:'admin'})=>{let reads=0;const user={uid:'u',emailVerified:verified};const session=createIdentitySession({auth:{currentUser:user},db:{},sdk:{reload:async()=>{},getIdToken:async()=>{},doc:()=>{},getDoc:async()=>{reads++;return {exists:()=>!!profile,data:()=>profile}}}});return {session,user,reads:()=>reads}};
test('unverified account cannot read profile',async()=>{const x=make(false);assert.equal((await x.session.readProfile(x.user)).status,'verification-required');assert.equal(x.reads(),0)});
test('verified owner gets profile',async()=>{const x=make();assert.equal((await x.session.readProfile(x.user)).status,'ready')});
test('mismatched identity rejected',async()=>{const x=make(true,{legacyId:'other',role:'admin'});await assert.rejects(x.session.readProfile(x.user))});
test('missing profile does not grant role',async()=>{const x=make(true,null);assert.equal((await x.session.readProfile(x.user)).status,'profile-pending')});
