export async function mount(call,{demo=false}={}){
 const byId=id=>document.getElementById(id);
 const nav=byId('tdAdminNav'),notice=byId('tdFirebaseAdminNotice');
 const pages={
  overview:{directory:'tdAdmRecent'},team:{missions:'tdTeamList',medals:'tdTeamList'},
  players:{directory:'playersList',wallets:'playersList'},access:{access:'tdAccessRows'},
  activity:{audit:'activityList'},inbox:{inbox:'adminInbox'},settings:{visuals:'tdAdmDesktopStatus'},
  tools:{imports:'tdImportPreview',posts:'dvEditorList'}
 };
 if(!demo){
  delete pages.players.wallets;
  pages.settings={directory:'tdAdmDesktopStatus'};
 }
 pages.team.directory='tdTeamList';
 const buttonIds=['importBtn','importFile','dvEditorOpen','tdAdminOpenMissions','tdAdminOpenMedals','tdTeamRefresh','tdAccessRefresh'];
 const slot=document.createElement('div');
 slot.id='tdImportPreview';
 byId('tdToolsData').append(slot);

 let generation=0,current;
 const unique=()=>crypto.randomUUID();
 function add(parent,tag,label){
  const el=document.createElement(tag);
  el.textContent=label;
  parent.append(el);
  return el;
 }
 let directory=[];
 const controls=enabled=>{
  for(const id of buttonIds)byId(id).disabled=!enabled;
 };
 function clear(){
  controls(false);
  for(const tables of Object.values(pages))for(const id of Object.values(tables))byId(id).replaceChildren();
  byId('importFile').value='';
  byId('dvEditorForm').reset();
  byId('dvEditor').close();
  delete notice.dataset.ready;
 }
 function fail(error){
  generation++;
  directory=[];
  clear();
  notice.textContent='Operação interrompida. '+error.message;
 }
 async function save(op,data,requestId,control){
  if(control.disabled)return;
  control.disabled=true;
  const ticket=generation;
  try{
   await call(op,{id:requestId,...data});
   if(ticket===generation)await show(current);
  }catch(err){if(ticket===generation)fail(err)}
  finally{if(control.isConnected&&notice.dataset.ready)control.disabled=false}
 }
 function action(parent,op,title,fields){
  const form=add(parent,'form','');
  form.dataset.op=op;
  Object.entries(fields).forEach(([key,placeholder])=>{
   const input=add(form,'input','');
   input.required=true;input.name=key;input.placeholder=placeholder;
   input.setAttribute('aria-label',placeholder);
   if(key==='amount'){input.type='number';input.min='1';input.max='10000'}

  });
  const button=add(form,'button',title);
  button.type='submit';
  const id=unique();
  form.onsubmit=e=>{
   e.preventDefault();
   const data=Object.fromEntries(new FormData(form));
   if('amount' in data)data.amount=Number(data.amount);
   save(op,{...form.payload,...data},id,button);
  };
  return form;
 }
 function render(table,rows,parent){
  if(!rows.length)add(parent,'p','Nenhum registro de teste.');
  for(const r of rows){
   const row=add(parent,'div','');
   row.dataset.table=table;
   const labels={
    directory:[r.name,r.role],missions:[r.target,r.label],medals:[r.target,r.label],
    inbox:[r.owner,r.message,r.reply],posts:[r.title,r.body,r.state==='draft'?'Rascunho':'Publicado no teste'],
    wallets:[r.target,r.gold,'ouro'],imports:[r.preview?.map(c=>c.name).join(', ')],
    visuals:[r.id,r.asset],access:[r.uid,r.event],audit:[r.uid,r.op,r.subject]
   };
   add(row,'p',labels[table].filter(x=>x!=null).join(' · '));
   if(table==='posts'&&r.state==='draft')action(row,'publish','Publicar no teste',{}).payload={post:r.id};
   if(table==='inbox'&&r.state==='open')action(row,'reply','Responder',{body:'Resposta'}).payload={message:r.id};
   if(demo&&table==='wallets'&&['alice','bob'].includes(r.target))
    action(row,'grant','Creditar a '+r.target,{amount:'Ouro fictício'}).payload={target:r.target};
  }
  if(demo&&table==='visuals')action(parent,'visual','Usar verso de exemplo',{}).payload={slot:'back',asset:'sample-a'};
 }
 async function show(page){
  const ticket=++generation;
  current=page;
  const editing=page==='tools'&&byId('dvEditor').open;
  clear();
  if(!window.tdFirebaseAdminVerified||!Object.hasOwn(pages,page))return;
  notice.textContent='Consultando o serviço administrativo…';
  try{
   const results=await Promise.all(Object.entries(pages[page]).map(async([table,id])=>[table,await call('list',{table}),id]));
   if(ticket!==generation)return;
   directory=results.find(([table])=>table==='directory')?.[1]||[];
   for(const [table,rows,id] of results)if(page!=='settings'||demo)render(table,rows,byId(id));
   if(page==='settings'&&!demo)byId('tdAdmDesktopStatus').textContent='Imagens compartilhadas ainda não habilitadas.';
   const container=document.querySelector('#adminStaffView>[data-td-admin-page="'+page+'"]');
   container.style.removeProperty('display');
   controls(true);
   notice.textContent=demo?'Firebase local · registros fictícios · sem alterações na Beta':'Homologação · até 50 registros · sem publicação externa';
   notice.dataset.ready=page;
   if(editing)byId('dvEditor').showModal();
  }catch(err){if(ticket===generation)fail(err)}
 }
 nav.addEventListener('click',e=>{
  const tab=e.target.closest('[data-td-admin-tab]');
  if(tab)show(tab.dataset.tdAdminTab);
 });
 byId('tdAdmOverview').addEventListener('click',e=>{
  const target=e.target.closest('[data-td-adm-go]');
  if(target)show(target.dataset.tdAdmGo);
 });
 document.addEventListener('click',e=>{
  const target=e.target.closest('button');
  if(!target||target.disabled||!buttonIds.includes(target.id))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(target.id==='importBtn')byId('importFile').click();
  else if(target.id==='dvEditorOpen')byId('dvEditor').showModal();
  else if(target.id.endsWith('Refresh'))show(current);
  else{
   const mission=target.id==='tdAdminOpenMissions',op=mission?'mission':'medal';
   const list=byId('tdTeamList');
   list.querySelector('form')?.remove();
   const form=action(list,op,mission?'Atribuir missão':'Conceder medalha',{label:mission?'Missão para Equipe Teste':'Medalha para Alice Teste'});
   const recipient=add(form,'select','');
   recipient.setAttribute('aria-label','Destinatário');
   recipient.name='target';
   const eligible=directory.filter(p=>!mission||p.role==='collaborator');
   for(const p of eligible)add(recipient,'option',p.name).value=p.id;
   form.prepend(recipient);
   recipient.required=true;
   if(!eligible.length){form.querySelector('button').disabled=true;add(form,'small','Nenhum destinatário disponível nesta lista.')}
   form.querySelector('input').focus();
  }
 },true);
 byId('importFile').onchange=async e=>{
  const file=e.target.files[0],ticket=generation;
  if(!file)return;
  try{
   if(file.size>1000000)throw Error('Máximo de 1 MB.');
   const data=JSON.parse(await file.text());
   const cards=Array.isArray(data)?data:data?.cards;
   if(!Array.isArray(cards)||!cards.length||cards.length>100)throw Error('Lote inválido');
   const preview=cards.map(card=>({id:card.id,name:card.name}));
   if(ticket===generation)await save('stage',{cards:preview},unique(),byId('importBtn'));
  }catch{if(ticket===generation)notice.textContent='Escolha um JSON válido de até 1 MB.'}
  finally{e.target.value=''}
 };
 for(const name of ['cover_url','featured','summary','category','status'])byId('dvField_'+name).disabled=true;
 byId('dvEditorStatus').textContent='Somente título e conteúdo. Publicação restrita ao ambiente de teste.';
 byId('dvEditorNew').onclick=()=>byId('dvEditorForm').reset();
 byId('dvField_body').required=true;
 byId('dvField_title').maxLength=120;
 byId('dvEditorForm').onsubmit=e=>{
  e.preventDefault();
  save('draft',{title:byId('dvField_title').value,body:byId('dvField_body').value},unique(),e.target.querySelector('[type=submit]'));
 };
 window.addEventListener('td-firebase-profile-change',()=>{
  generation++;directory=[];clear();
  if(window.tdFirebaseAdminVerified)show(current);
 });
 document.querySelector('[data-sector="admin"]').addEventListener('click',()=>{
  const currentTab=nav.querySelector('[aria-pressed="true"]');
  if(currentTab)show(currentTab.dataset.tdAdminTab);
 });
 await show(nav.querySelector('[aria-pressed="true"]')?.dataset.tdAdminTab||'overview');
}
