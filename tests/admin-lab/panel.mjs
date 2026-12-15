// Adapter installed only in the intercepted Manager page of the emulator suite.
export async function mount(){
 const byId=id=>document.getElementById(id);
 const nav=byId('tdAdminNav'),notice=byId('tdFirebaseAdminNotice');
 const pages={
  overview:{directory:'tdAdmRecent'},team:{missions:'tdTeamList',medals:'tdTeamList'},
  players:{directory:'playersList',wallets:'playersList'},access:{access:'tdAccessRows'},
  activity:{audit:'activityList'},inbox:{inbox:'adminInbox'},settings:{visuals:'tdAdmDesktopStatus'},
  tools:{imports:'tdImportPreview',posts:'dvEditorList'}
 };
 const call=(op,data)=>window.labCommand(op,data);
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
  clear();
  notice.textContent='Acesso suspenso no emulador. '+error.message;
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
  const inputs=Object.entries(fields).map(([key,placeholder])=>{
   const input=add(form,'input','');
   input.required=true;input.name=key;input.placeholder=placeholder;
   input.setAttribute('aria-label',placeholder);
   if(key==='amount'){input.type='number';input.min='1';input.max='10000'}
   return input;
  });
  const button=add(form,'button',title);
  button.type='submit';
  const id=unique();
  form.onsubmit=e=>{
   e.preventDefault();
   const data=Object.fromEntries(inputs.map(i=>[i.name,i.type==='number'?i.valueAsNumber:i.value]));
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
   if(table==='wallets'&&['alice','bob'].includes(r.target))
    action(row,'grant','Creditar a '+r.target,{amount:'Ouro fictício'}).payload={target:r.target};
  }
  if(table==='visuals')action(parent,'visual','Usar verso de exemplo',{}).payload={slot:'back',asset:'sample-a'};
 }
 async function show(page){
  const ticket=++generation;
  current=page;
  const editing=page==='tools'&&byId('dvEditor').open;
  clear();
  if(!window.tdFirebaseAdminVerified||!pages[page])return;
  notice.textContent='Consultando o emulador…';
  try{
   const results=await Promise.all(Object.entries(pages[page]).map(async([table,id])=>[table,await call('list',{table}),id]));
   if(ticket!==generation)return;
   for(const [table,rows,id] of results)render(table,rows,byId(id));
   const container=document.querySelector('#adminStaffView>[data-td-admin-page="'+page+'"]');
   container.style.removeProperty('display');
   controls(true);
   notice.textContent='Firebase local · registros fictícios · sem alterações na Beta';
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
   form.payload={target:mission?'writer':'alice'};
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
   if(ticket===generation)await save('stage',{cards},unique(),byId('importBtn'));
  }catch{if(ticket===generation)notice.textContent='Escolha um JSON válido de até 1 MB.'}
  finally{e.target.value=''}
 };
 for(const name of ['cover_url','featured','summary','category','status'])byId('dvField_'+name).disabled=true;
 byId('dvEditorStatus').textContent='Somente título e conteúdo. Publicação restrita ao emulador.';
 byId('dvEditorNew').onclick=()=>byId('dvEditorForm').reset();
 byId('dvField_body').required=true;
 byId('dvField_title').maxLength=120;
 byId('dvEditorForm').onsubmit=e=>{
  e.preventDefault();
  save('draft',{title:byId('dvField_title').value,body:byId('dvField_body').value},unique(),e.target.querySelector('[type=submit]'));
 };
 window.addEventListener('td-firebase-profile-change',()=>{
  generation++;clear();
  if(window.tdFirebaseAdminVerified)show(current);
 });
 await show('tools');
}
