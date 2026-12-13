import {readFile} from 'node:fs/promises';
import {initializeApp,applicationDefault} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
import {isDeepStrictEqual} from 'node:util';
import {getFirestore} from 'firebase-admin/firestore';
const projectId='tharis-doom-identity';
const raw=JSON.parse(await readFile(process.argv[2],'utf8'));
let data=Array.isArray(raw)?raw[0].backup_json:raw.backup_json??raw;
if(typeof data==='string')data=JSON.parse(data);
if(data.format!=='tharis-identity-v1')throw Error('Invalid backup');
const admins=data.profiles.filter(p=>p.role==='admin');
if(admins.length!==1)throw Error('Expected exactly one administrator');
const p=admins[0], a=data.accounts.find(x=>x.id===p.id);
if(!a||a.email!==p.email||!a.email_confirmed_at)throw Error('Unverified source identity');
const uid=p.id;
const own=(k,field)=>{if(!Array.isArray(data[k]))throw Error('Missing backup collection: '+k);return data[k].filter(x=>x[field]===uid)};
const profile={legacyId:uid,role:'admin',displayName:own('player_profiles','user_id')[0]?.display_name??'Lordsaruman',personalization:a.personalization??{},wallet:own('wallets','user_id')[0]??null,decks:own('decks','owner_id'),medals:own('medals','user_id'),directory:own('collaborator_directory','id')[0]??null};
if(!/^[0-9a-f-]{36}$/i.test(uid)||!profile.wallet||profile.decks.length!==2||profile.medals.length!==3||!profile.directory)throw Error('Unexpected administrator backup links; stop before writes');
if(Buffer.byteLength(JSON.stringify(profile))>800000)throw Error('Profile exceeds safe document size');
if(process.argv[3]!=='--apply'){console.log('Validated administrator backup; no writes.');process.exit(0)}
initializeApp({credential:applicationDefault(),projectId});
const auth=getAuth(),db=getFirestore();
let user;try{user=await auth.getUser(uid)}catch(e){if(e.code!=='auth/user-not-found')throw e}
if(user&&user.email!==a.email)throw Error('UID conflict');
if(user&&!user.disabled)throw Error('Existing enabled account; stop for manual reconciliation');
try{const byEmail=await auth.getUserByEmail(a.email);if(byEmail.uid!==uid)throw Error('Email conflict')}catch(e){if(e.code!=='auth/user-not-found')throw e}
const existing=await db.collection('identityProfiles').doc(uid).get();
if(existing.exists&&!isDeepStrictEqual(existing.data(),profile))throw Error('Existing profile: manual reconciliation required');
if(!user)await auth.createUser({uid,email:a.email,emailVerified:false,disabled:true});
if(!existing.exists)await db.collection('identityProfiles').doc(uid).create(profile);
const saved=await db.collection('identityProfiles').doc(uid).get();
if(!saved.exists||!isDeepStrictEqual(saved.data(),profile))throw Error('Profile readback failed; account remains disabled');
await auth.updateUser(uid,{disabled:false});
if((await auth.getUser(uid)).disabled)throw Error('Account activation failed');
console.log('Provisioned original UID; use password reset and email verification. No credentials printed.');
