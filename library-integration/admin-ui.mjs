import {connectAdminSession,clearSession,isAdminSession,sessionLogin} from './session.mjs';

// GitHub Pages: independent, card-only administration. Never grant Supabase roles.
if(location.protocol==='https:'&&location.hostname==='lordsaruman.github.io'){
 document.body.classList.add('td-github-library-host');
 const style=document.createElement('style');
 style.textContent=`body.td-github-library-host:not(.td-github-library-admin) #newBtn,
 body.td-github-library-host:not(.td-github-library-admin) #editSelectedBtn,
 body.td-github-library-host:not(.td-github-library-admin) #tdEditMasterCard,
 body.td-github-library-host:not(.td-github-library-admin) #tdForge [data-library-save]{display:none!important}
 #tdGithubAdminToolbar{display:flex;flex-direction:column;align-items:stretch;gap:8px;margin-bottom:12px}
 #tdGithubAdminStatus{font-size:12px;color:#d6c096}
 #tdGithubAdminToolbar button{font-size:12px}`;
 document.head.append(style);
 const toolbar=document.createElement('span');toolbar.id='tdGithubAdminToolbar';
 const status=document.createElement('span');status.id='tdGithubAdminStatus';status.setAttribute('role','status');
 const connect=document.createElement('button');connect.id='tdGithubAdminConnect';connect.type='button';connect.textContent='Entrar como administrador GitHub';
 const logout=document.createElement('button');logout.id='tdGithubAdminLogout';logout.type='button';logout.textContent='Sair do GitHub';
 toolbar.append(connect,logout,status);
 document.getElementById('cardInspector')?.prepend(toolbar);
 function sync(){
  const allowed=isAdminSession();
  document.body.classList.toggle('td-github-library-admin',allowed);
  connect.hidden=allowed;
  logout.hidden=!allowed;
  status.textContent=allowed?'Administrador de cartas · '+sessionLogin():'Biblioteca em modo consulta';
 }
 connect.addEventListener('click',async()=>{
  connect.disabled=true;status.textContent='Validando identidade e permissões GitHub…';
  try{await connectAdminSession();sync()}
  catch(error){sync();status.textContent='Acesso negado: '+error.message}
  finally{connect.disabled=false}
 });
 logout.addEventListener('click',()=>{clearSession();sync()});
 window.addEventListener('td-github-admin-change',sync);
 sync();
}
