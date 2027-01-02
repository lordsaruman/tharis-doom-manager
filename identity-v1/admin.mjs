import {registration,roleControl} from './account-controls.mjs'
let current, generation=0
const panels=()=>document.querySelectorAll('[data-forge-admin]')
const roles={admin:'Administrador',collaborator:'Colaborador',player:'Jogador'}
export function bindAdmin(session){
 generation++
 current=session
 panels().forEach(p=>p.remove())
 if(session?.admin)refresh(session)
}
async function refresh(session){
 const version=++generation
 const valid=()=>version===generation&&current===session&&session.valid()
 const outputs={}
 for(const page of ['overview','team','players','access','activity','tools']){
  const target=document.querySelector('#adminStaffView>[data-td-admin-page="'+page+'"]')
  if(!target)continue
  target.querySelector('[data-forge-admin]')?.remove()
  const panel=document.createElement('section')
  panel.className='td-adm-sub'
  panel.dataset.forgeAdmin=page
  const title=document.createElement('h3')
  title.textContent=page==='activity'?'Última publicação por carta':page==='access'?'Última sincronização de perfil':'Diretório Firebase'
  const list=document.createElement('div')
  outputs[page]=list
  list.textContent='Carregando…'
  const action=(text,fn)=>{
   const button=document.createElement('button')
   button.type='button';button.textContent=text
   button.onclick=()=>{if(valid())fn()}
   panel.append(button)
  }
  panel.append(title,list)
  action('Atualizar',()=>refresh(session))
  if(['overview','tools','team'].includes(page))action('Revisar cartas',()=>document.getElementById('tdFirebaseReviews').click())
  if(page==='players'&&matchMedia('(min-width: 1024px)').matches)registration(session,panel,valid)
  target.prepend(panel)
 }
 const [members,authors]=await Promise.allSettled([
  session.synced.then(()=>session.members()),session.authors()
 ])
 if(!valid())return
 const rows=members.value||[],links=authors.value||[]
 const names=new Map(rows.map(r=>[r.id,r.name]))
 const label=id=>id?names.get(id)||'Perfil sem nome':'Autoria não registrada'
 window.tdShowAuthors(session,links,names)
 for(const [page,out] of Object.entries(outputs)){
  const activity=page==='activity'
  if((activity?authors:members).status==='rejected'){
   out.textContent='Consulta indisponível. Confira as permissões do Firebase.'
   continue
  }
  if(['overview','tools'].includes(page)){
   out.textContent=rows.length+' perfis sincronizados desde a ativação do diretório.'
   continue
  }
  const items=activity?links.slice().sort((a,b)=>b.updatedAt.seconds-a.updatedAt.seconds)
    :rows.filter(r=>page==='access'||(page==='players')===(r.role==='player'))
  if(page==='access')items.sort((a,b)=>b.lastSeen.seconds-a.lastSeen.seconds)
  const search=document.createElement('input'),list=document.createElement('div')
  search.placeholder=activity?'Buscar carta ou autor':'Buscar nome ou função'
  search.setAttribute('aria-label',search.placeholder)
  list.style.cssText='max-height:32vh;overflow:auto'
  out.replaceChildren(search,list)
  search.oninput=()=>{
   list.replaceChildren()
   for(const row of items){
    const text=activity?row.id+' · Autor: '+label(row.author)+' · Publicado por '+label(row.editor)+' · '+row.sha.slice(0,7)
     :row.name+' · '+roles[row.role]+' · '+row.id.slice(0,6)+(page==='access'?' · '+new Date(row.lastSeen.seconds*1000).toLocaleString('pt-BR'):'')
    if(!text.toLowerCase().includes(search.value.trim().toLowerCase()))continue
    const p=document.createElement('p');p.textContent=text;list.append(p)
    if(['team','players'].includes(page)&&matchMedia('(min-width: 1024px)').matches)
     roleControl(session,row,p,valid,()=>refresh(session))
   }
   if(!list.childElementCount)list.textContent='Nenhum registro encontrado.'
  }
  search.oninput()
 }
}
