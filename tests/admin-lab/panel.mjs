// Mounted by Playwright only, after the synthetic Firebase sign-in.
export function mount(){
 const nav=document.querySelector('#tdAdminNav');
 const box=document.createElement('section');
 box.id='adminLab';
 box.className='sector-panel';
 box.style.cssText='padding:16px;display:grid;gap:12px;border:1px solid #a58751';
 nav.after(box);
 const pages={
  overview:['directory','missions','inbox'],tools:['imports','posts','visuals'],
  team:['missions','medals'],players:['directory','wallets'],access:['access'],
  activity:['audit'],inbox:['inbox'],settings:['visuals']
 };
 const names={directory:'Jogadores e equipe',missions:'Missões',medals:'Medalhas',wallets:'Saldos fictícios',
  posts:'Central editorial',imports:'Prévia de importação',visuals:'Referências visuais',inbox:'Mensagens',
  access:'Acessos simulados',audit:'Atividades'};
 let version=0;
 function el(tag,value,parent){
  const node=document.createElement(tag);
  node.textContent=value;
  parent.append(node);
  return node;
 }
 async function show(page){
  const ticket=++version;
  delete box.dataset.ready;
  box.replaceChildren();
  el('strong','Firebase local · dados fictícios · sem publicação real',box);
  const status=el('p','Carregando…',box);
  status.setAttribute('role','status');
  try{
   for(const table of pages[page]){
    const rows=await window.labCommand('list',{table});
    if(ticket!==version)return;
    const group=el('div','',box);
    group.dataset.table=table;
    el('h3',names[table],group);
    function form(op,title,fields,make){
     const form=el('form','',group);
     form.dataset.op=op;
     form.style.cssText='display:flex;flex-wrap:wrap;gap:8px;margin:8px 0';
     const inputs=fields.map(([hint,type='text'])=>{
      const input=el('input','',form);
      input.type=type;
      input.required=true;
      input.placeholder=hint;
      input.setAttribute('aria-label',hint);
      if(type==='file')input.accept='.json';
      return input;
     });
     const button=el('button',title,form);
     const requestId=crypto.randomUUID();
     form.onsubmit=async e=>{
      e.preventDefault();
      if(button.disabled)return;
      button.disabled=true;
      try{
       const data=await make(...inputs.map(i=>i.type==='file'?i.files[0]:i.value));
       await window.labCommand(op,{id:requestId,...data});
       if(ticket===version)await show(page);
      }catch(err){status.textContent='Não foi possível concluir. '+err.message;button.disabled=false}
     };
    }
    if(table==='posts')form('draft','Criar rascunho',[['Título'],['Conteúdo']],(title,body)=>({title,body}));
    if(table==='imports')form('stage','Conferir JSON',[['Backup de teste','file']],async file=>{
     if(file.size>1000000)throw Error('Use um arquivo de até 1 MB.');
     const data=JSON.parse(await file.text());
     return {cards:Array.isArray(data)?data:data.cards};
    });
    if(table==='missions')form('mission','Atribuir missão',[['Missão para Equipe Teste']],label=>({target:'writer',label}));
    if(table==='medals')form('medal','Conceder medalha',[['Medalha para Alice Teste']],label=>({target:'alice',label}));
    if(table==='wallets')form('grant','Creditar a Alice Teste',[['Ouro fictício','number']],amount=>({target:'alice',amount:Number(amount)}));
    if(table==='visuals')form('visual','Usar verso de exemplo',[],()=>({slot:'back',asset:'sample-a'}));
    if(!rows.length)el('small','Nenhum registro.',group);
    for(const r of rows){
     const body={
      directory:[r.name,r.role],missions:[r.target,r.label],medals:[r.target,r.label],
      inbox:[r.owner,r.message,r.reply],posts:[r.title,r.body,r.state==='draft'?'Rascunho':'Publicado no teste'],
      wallets:[r.target,r.gold,'ouro'],imports:[r.preview?.map(c=>c.name).join(', ')],
      visuals:[r.id,r.asset],access:[r.uid,r.event],audit:[r.uid,r.op,r.subject]
     }[table];
     el('p',body.filter(x=>x!=null).join(' · '),group);
     if(table==='posts'&&r.state==='draft')form('publish','Publicar no teste',[],()=>({post:r.id}));
     if(table==='inbox'&&r.state==='open')form('reply','Responder',[['Resposta']],body=>({message:r.id,body}));
    }
   }
   if(ticket===version){status.textContent='Dados do emulador';box.dataset.ready=page}
  }catch(err){status.textContent=err.message}
 }
 nav.addEventListener('click',e=>{
  const button=e.target.closest('[data-td-admin-tab]');
  if(button)show(button.dataset.tdAdminTab);
 });
 return show('tools');
}
