function element(tag,text){
 const el=document.createElement(tag)
 if(text)el.textContent=text
 return el
}
function action(label,handler){
 const button=element('button',label)
 button.type='button'
 button.onclick=async()=>{
  if(button.disabled)return
  button.disabled=true
  try{await handler()}finally{button.disabled=false}
 }
 return button
}
export function roleControl(session,row,container,valid,reload){
 if(!['collaborator','player'].includes(row.role)||row.id===session.uid)return
 const next=row.role==='player'?'collaborator':'player'
 const label=next==='player'?'Tornar jogador':'Tornar colaborador'
 const status=element('span')
 status.setAttribute('role','status')
 container.append(' ',action(label,async()=>{
  if(!valid()||!confirm(label+' · '+row.name+' ('+row.id.slice(0,6)+')?'))return
  try{
   await session.changeRole(row,next)
   if(valid())reload()
  }catch{status.textContent=' Cargo não alterado. Atualize a lista e confira a permissão.'}
 }),status)
}
export function registration(session,panel,valid){
 const form=element('form'),name=element('input'),email=element('input')
 const submit=element('button','Cadastrar e enviar convite')
 const status=element('p'),list=element('div')
 form.setAttribute('data-forge-invite','')
 status.setAttribute('role','status')
 form.style.cssText='display:flex;flex-wrap:wrap;gap:8px'
 for(const [input,label,max] of [[name,'Nome do jogador',80],[email,'E-mail de acesso',254]]){
  input.placeholder=label;input.required=true;input.maxLength=max;input.setAttribute('aria-label',label)
 }
 email.type='email'
 form.append(name,email,submit)
 panel.prepend(element('h3','Convidar jogador'),element('p','O jogador confirma o e-mail e define a senha. O cadastro não concede moedas.'),form,status,list)
 let busy=false
 async function run(task,message){
  if(!valid()||busy)return
  busy=true;submit.disabled=true;status.textContent='Processando…'
  try{await task();status.textContent=message}
  catch(e){status.textContent=e.code?'Operação indisponível. Confira a conexão e a permissão.':e.message}
  finally{busy=false;submit.disabled=false;if(valid())await load()}
 }
 async function load(){
  try{
   const rows=await session.pending()
   if(!valid())return
   list.replaceChildren(element('strong','Convites pendentes ('+rows.length+')'))
   for(const row of rows){
    const p=element('p',row.name+' · '+row.email+' ')
    p.append(action('Reenviar',()=>run(()=>session.manage(row.id,false),'Convite reenviado.')),
     action('Cancelar convite',()=>{
      if(confirm('Cancelar o cadastro pendente de '+row.email+'? A conta Firebase não será excluída.'))
       return run(()=>session.manage(row.id,true),'Convite cancelado.')
     }))
    list.append(p)
   }
  }catch{list.textContent='Lista de convites indisponível.'}
 }
 form.onsubmit=e=>{
  e.preventDefault()
  if(!form.reportValidity())return
  run(async()=>{await session.invite(name.value,email.value);form.reset()},'Convite enviado. O link tem validade limitada.')
 }
 load()
}
