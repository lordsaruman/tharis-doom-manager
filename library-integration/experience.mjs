export async function readCreation(id){
 const card=await new Promise((resolve,reject)=>{
  const req=indexedDB.open('tharis-experience-library')
  req.onupgradeneeded=()=>req.transaction.abort()
  req.onerror=()=>reject(Error('Abra a criação no navegador de origem.'))
  req.onsuccess=()=>{
   const db=req.result
   try{
    const row=db.transaction('cards').objectStore('cards').get(id)
    row.onerror=()=>reject(row.error)
    row.onsuccess=()=>resolve(row.result)
   }catch(e){reject(e)}finally{db.close()}
  }
 })
 if(card?.id!==id||!(card.preview instanceof Blob))throw Error('Prévia ausente.')
 const image=await new Promise((resolve,reject)=>{
  const r=new FileReader()
  r.onload=()=>resolve(r.result)
  r.onerror=()=>reject(r.error)
  r.readAsDataURL(card.preview)
 })
 return {format:'tharis-forge-card',version:1,id:crypto.randomUUID(),step:0,data:{
  libraryCardId:id,creationMode:'ready',image,'Nome da Carta':card.name,'Tipo de Carta':'Criatura',
  'Facção':card.faction,'Alinhamento':card.alignment,Raridade:card.rarity,Ataque:card.attack,
  Defesa:card.defense,Vida:card.life,'Custo previsto':card.cost
 }}
}
