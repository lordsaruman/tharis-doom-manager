import {publicForgeEnvelope} from '../library-integration/public-card.mjs'
const $=id=>document.getElementById(id)
const dialog=document.createElement('dialog')
dialog.style.cssText='width:min(620px,92vw);max-height:80vh;overflow:auto;background:#201a1b;color:#efd9a5;border:1px solid #a48147;padding:24px'
const trigger=document.createElement('button')
trigger.type='button'
trigger.hidden=true
trigger.id='tdFirebaseReviews';trigger.textContent='Revisar cartas'
$('newBtn').after(trigger)
document.body.append(dialog)
let session,selected
function button(text,click){
 const b=document.createElement('button')
 b.textContent=text;b.type='button';b.onclick=click;return b
}
const heading=document.createElement('h2')
heading.textContent='Revisão de cartas'
const message=document.createElement('p'),list=document.createElement('div')
message.setAttribute('role','status')
const file=document.createElement('input')
file.type='file';file.accept='.json';file.hidden=true
dialog.append(heading,button('Enviar arquivo da Forja para revisão',()=>file.click()),file,
 button('Atualizar',()=>refresh()),button('Fechar',()=>dialog.close()),message,list)
function sanitize(raw,id){
 if(raw?.format!=='tharis-forge-card'||raw.version!==1||typeof raw.data?.['Nome da Carta']!=='string')throw Error('Arquivo da Forja inválido.')
 const data={...raw.data,libraryCardId:id}
 const clean=publicForgeEnvelope({data},{id,name:data['Nome da Carta'],image:data.image,fieldImage:data.readyFieldImage})
 return {...clean.data,image:clean.libraryCard.image||'',readyFieldImage:clean.libraryCard.fieldImage||''}
}
file.onchange=async()=>{
 const f=file.files[0],current=session
 file.value=''
 if(!current?.staff||!f)return
 try{
  if(f.size>5000000)throw Error('Arquivo muito grande.')
  const data=sanitize(JSON.parse(await f.text()),crypto.randomUUID())
  if(!current.valid()||!confirm('Enviar “'+data['Nome da Carta']+'” para revisão privada da equipe?'))return
  await current.submit(data)
  if(current.valid()){message.textContent='Enviada para revisão.';await refresh()}
 }catch(e){if(current.valid())message.textContent=e.message}
}
async function refresh(){
 const current=session
 if(!current?.staff)return
 try{
  const rows=await current.reviews()
  if(!current.valid())return
  list.replaceChildren()
  $('tdReviewCount').textContent=rows.length===50?'50+':String(rows.length)
  $('tdReviewHint').textContent='Abrir revisão de cartas'
  trigger.textContent='Revisar cartas ('+$('tdReviewCount').textContent+')'
  if(!rows.length)list.textContent='Nenhuma carta pendente.'
  for(const row of rows){
   const item=document.createElement('p')
   list.append(item)
   let data
   try{data=sanitize({format:'tharis-forge-card',version:1,data:JSON.parse(row.payload)},row.id)}
   catch{item.textContent='Arquivo inválido'}
   if(data)item.textContent=data['Nome da Carta']+' '
   if(!current.admin)continue
   if(data)item.append(button('Revisar e aprovar na Forja',()=>{
    if(!current.valid())return
    const opened=window.tdOpenMasterCard({id:row.id,forgeData:data,image:data.image,fieldImage:data.readyFieldImage})
    if(opened){selected=row.id;dialog.close()}
   }))
   item.append(button('Rejeitar carta',async()=>{
    if(!current.valid()||!confirm('Rejeitar esta carta sem publicar?'))return
    try{await current.decide(row.id);await refresh()}catch(e){message.textContent=e.message}
   }))
  }
 }catch{if(current.valid()){message.textContent='Revisões indisponíveis. Confira a conexão e atualize.';$('tdReviewCount').textContent='—'}}
}
trigger.onclick=()=>{if(session?.staff){dialog.showModal();refresh()}}
$('tdReviewHint').onclick=trigger.onclick
export function bindReviews(next){
 session=next;selected=null;list.replaceChildren();message.textContent='';dialog.close()
 trigger.hidden=!next?.staff
 trigger.style.display=next?.staff?'inline-flex':'none'
 $('tdReviewCount').textContent='—';$('tdReviewHint').textContent='Revisão da equipe'
 if(next?.staff)refresh()
}
export async function beforeReview(id){
 if(!selected||id!==selected)return null
 const current=session
 if(!current?.admin||!(await current.reviews()).some(r=>r.id===id))throw Error('Esta carta não está mais pendente. Atualize a fila.')
 return async sha=>{
  await current.decide(id,sha)
  selected=null
  await refresh()
 }
}
