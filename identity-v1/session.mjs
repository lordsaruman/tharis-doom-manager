// Isolated adapter; no implicit administrator grants or card publication.
export function createIdentitySession({auth, db, sdk}) {
 const readProfile = async user => {
  if (!user) return null;
  await sdk.reload(user);
  if (!user.emailVerified) return {status:'verification-required'};
  await sdk.getIdToken(user,true);
  const snap=await sdk.getDoc(sdk.doc(db,'identityProfiles',user.uid));
  if (!snap.exists()) return {status:'profile-pending'};
  const profile=snap.data();
  if (profile.legacyId!==user.uid || !['player','collaborator','admin'].includes(profile.role)) throw new Error('Invalid identity binding');
  return {status:'ready',uid:user.uid,profile};
 };
 return {
  signIn: async (email,password)=>readProfile((await sdk.signInWithEmailAndPassword(auth,email,password)).user),
  readProfile,
  signOut: ()=>sdk.signOut(auth),
  resetPassword: email=>sdk.sendPasswordResetEmail(auth,email),
  linkGitHub: async ()=> {
   const user=auth.currentUser;
   if (!user || !user.emailVerified) throw new Error('Verified session required');
   return sdk.linkWithPopup(user,new sdk.GithubAuthProvider());
  }
 };
}
