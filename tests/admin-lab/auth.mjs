// Emulator-only sessions. The browser cannot choose the UID or role of a command.
import {getAuth} from 'firebase-admin/auth';
import {getApp} from 'firebase-admin/app';
import {session} from './service.mjs';
import {randomUUID} from 'node:crypto';

const host='127.0.0.1:19099';
if(process.env.FIREBASE_AUTH_EMULATOR_HOST!==host)throw Error('Local Auth Emulator required');
const auth=getAuth(getApp('admin-lab'));

export async function prepare(uid,verified=true){
 if(!['fixture','alice','writer','bob'].includes(uid))throw Error('Unknown fixture');
 const email=uid+'@example.com';
 const password=uid==='fixture'?'fixture':randomUUID();
 const user={email,emailVerified:verified,password,disabled:false};
 try{await auth.createUser({uid,...user})}
 catch(err){
  if(!['auth/uid-already-exists','auth/email-already-exists'].includes(err.code))throw err;
  await auth.updateUser(uid,user);
 }
 return async (submitted=password)=>{
  const response=await fetch('http://'+host+'/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo-tharis',{
   method:'POST',headers:{'content-type':'application/json'},
   body:JSON.stringify({email,password:submitted,returnSecureToken:true}),redirect:'error'
  });
  if(!response.ok)throw Error('Emulator sign-in failed');
  const {idToken}=await response.json();
  const command=async(op,data)=>{
   const claims=await auth.verifyIdToken(idToken,true);
   if(claims.uid!==uid||claims.email_verified!==true)throw Error('Unverified session');
   return session(claims.uid,true)(op,data);
  };
  command.getToken=()=>idToken;
  return command;
 };
}

export async function connectLogin(page){
 const login=await prepare('fixture');
 let call;
 await page.exposeBinding('fixtureSignIn',async({frame},email,submitted)=>{
  call=null;
  if(frame!==page.mainFrame()||typeof submitted!=='string'||!submitted||email!=='fixture@example.com')throw Error('Invalid fixture');
  call=await login(submitted);
 });
 await page.exposeBinding('fixtureToken',({frame})=>frame===page.mainFrame()?call?.getToken():null);
 await page.exposeBinding('fixtureSignOut',()=>{call=null});
 return async(op,data)=>{
  if(!call)throw Error('Session closed');
  return call(op,data);
 };
}
export const disable=uid=>auth.updateUser(uid,{disabled:true});
