// ID-06: Firebase-only reads with owner document paths. Access is enforced by deployed Firestore rules.
export function createFirebaseIdentityBridge({auth,db,sdk}){
 const ready=uid=>{if(!auth.currentUser||!auth.currentUser.emailVerified||auth.currentUser.uid!==uid)throw Error('Firebase owner session required')};
 return {
  async listNotifications({uid,limit=40}){
   ready(uid);
   const collection=sdk.collection(db,'identityProfiles',uid,'notifications');
   const query=sdk.query(collection,sdk.orderBy('createdAt','desc'),sdk.limit(Math.min(60,Math.max(1,limit))));
   const snapshot=await sdk.getDocs(query);
   ready(uid);
   return snapshot.docs.map(d=>({id:d.id,...d.data()}));
  }
 };
}
