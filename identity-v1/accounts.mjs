const roles=['player','collaborator']
export function accounts(client,identity,assert){
 const {db,firestore:s,auth,a}=client
 const admin=()=>{
  assert()
  if(identity.profile.role!=='admin')throw Error('Acesso administrativo necessário.')
 }
 const ref=(path,id)=>s.doc(db,path,id)
 async function send(id,email){
  admin()
  const url=new URL('convite.html',location.href)
  url.searchParams.set('invite',id)
  await auth.sendSignInLinkToEmail(a,email,{url:url.href,handleCodeInApp:true})
  admin()
 }
 return {
  async pending(){
   admin()
   const result=await s.getDocsFromServer(s.query(s.collection(db,'forgeInvites'),s.where('state','==','pending')))
   admin()
   return result.docs.map(d=>({...d.data(),id:d.id}))
  },
  async invite(name,email){
   admin()
   name=name.trim();email=email.trim().toLowerCase()
   if(!name||name.length>80||email.length>254||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))throw Error('Confira nome e e-mail.')
   const id=crypto.randomUUID()
   await s.setDoc(ref('forgeInvites',id),{name,email,state:'pending',by:identity.uid,created:s.serverTimestamp()})
   try{await send(id,email)}
   catch{throw Error('Cadastro pendente. Falha no envio. Confira o login por link no Firebase e reenvie.')}
  },
  async manage(id,cancel){
   admin()
   const target=ref('forgeInvites',id)
   const row=(await s.getDocFromServer(target)).data()
   admin()
   if(row?.state!=='pending')throw Error('Convite indisponível. Atualize a lista.')
   if(cancel)return s.updateDoc(target,{state:'cancelled'})
   if(Date.now()-row.created.toMillis()>=7*86400000)throw Error('Prazo encerrado. Cancele e cadastre novamente.')
   await send(id,row.email)
  },
  async changeRole(row,next){
   admin()
   if(row.id===identity.uid||!roles.includes(row.role)||!roles.includes(next)||next===row.role)throw Error('Alteração não permitida.')
   const batch=s.writeBatch(db),id=crypto.randomUUID()
   batch.update(ref('identityProfiles',row.id),{role:next})
   batch.update(ref('forgeDirectory',row.id),{role:next,change:id})
   batch.set(ref('forgeRoleChanges',id),{by:identity.uid,target:row.id,from:row.role,to:next,at:s.serverTimestamp()})
   await batch.commit()
   admin()
  }
 }
}

// The e-mail link authenticates only the recipient. No administrative session here.
export async function redeem({db,firestore:s},user,id){
 if(!user.emailVerified||!user.email||!/^[-a-f0-9]{36}$/.test(id))throw Error('Identidade inválida.')
 const profile=s.doc(db,'identityProfiles',user.uid),invite=s.doc(db,'forgeInvites',id)
 return s.runTransaction(db,async tx=>{
  const row=(await tx.get(invite)).data()
  if(row?.state!=='pending'||row.email!==user.email.toLowerCase())throw Error('Convite inválido.')
  const current=await tx.get(profile)
  if(!current.exists())tx.set(profile,{role:'player',legacyId:user.uid})
  tx.update(invite,{state:'accepted',uid:user.uid,accepted:s.serverTimestamp()})
  return {name:row.name,fresh:!current.exists()}
 })
}
