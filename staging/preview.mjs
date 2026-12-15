import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname} from 'node:path';
import {fileURLToPath} from 'node:url';

const address='127.0.0.1',port=41873;
const root=new URL('../',import.meta.url);
const file=path=>readFile(fileURLToPath(new URL(path,root)));
const types={'.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.woff':'font/woff'};
const setup=`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Tharis Doom · Homologação</title>
<style>body{background:#141519;color:#efe4c9;max-width:560px;margin:15vh auto;font:18px system-ui}input,button{padding:12px;margin:8px}button{background:#deb96f}</style>
<h1>Gerenciador · Homologação</h1><p>Use a configuração Web do projeto tharis-doom-staging. Ela ficará somente nesta aba. Não insira senhas ou dados de conta.</p>
<form><input type="text" style="-webkit-text-security:disc" autocomplete="off" spellcheck="false" aria-label="Configuração Web do Staging" required><button>Abrir homologação</button></form><output></output>
<script type="module">
import {parseWebConfig} from '/staging/web-config.mjs';
document.querySelector('form').onsubmit=e=>{
 e.preventDefault();
 const field=document.querySelector('input');
 try{
  const cfg=parseWebConfig(field.value);
  sessionStorage.setItem('tdStagingWeb',JSON.stringify(cfg));
  location.replace('/');
 }catch{document.querySelector('output').textContent='Configuração de homologação inválida.'}
 finally{field.value=''}
};
</script></html>`;
const config=`import {validateWebConfig} from '/staging/web-config.mjs';
export default validateWebConfig(JSON.parse(sessionStorage.getItem('tdStagingWeb')||'null'));`;
const policy="default-src 'self'; script-src 'self' 'unsafe-inline' https://www.gstatic.com/firebasejs/; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob:; connect-src 'self' https://www.gstatic.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://firestore.googleapis.com; frame-src https://tharis-doom-staging.firebaseapp.com; frame-ancestors 'none'; form-action 'none'; object-src 'none'; base-uri 'none'";
const server=createServer(async(req,res)=>{
 res.setHeader('Content-Security-Policy',policy);
 res.setHeader('Cache-Control','no-store');
 res.setHeader('Referrer-Policy','no-referrer');
 res.setHeader('X-Content-Type-Options','nosniff');
 const send=(code,type,body)=>{res.writeHead(code,{'content-type':type+'; charset=utf-8'});res.end(body)};
 const deny=()=>send(404,'text/plain','Indisponível');
 if(req.headers.host!==address+':'+port||req.method!=='GET')return deny();
 try{
  const path=decodeURIComponent(req.url.split('?')[0]);
  if(path==='/setup')return send(200,'text/html',setup);
  if(path.toLowerCase()==='/identity-v1/firebase-config.mjs')return send(200,types['.mjs'],config);
  if(path==='/'||path==='/index.html'){
   const html=(await file('index.html')).toString()
    .replace(/<script src="https:\/\/cdn\.jsdelivr\.net[^"]+"><\/script>/g,'')
    .replace(/^const SUPABASE_(URL|KEY)=.*$/gm,"const SUPABASE_$1='';")
    .replace('<head>',`<head><script>if(!sessionStorage.getItem('tdStagingWeb'))location.replace('/setup')</script>`)
    .replace('</body>',`<div id="tdStage" style="position:fixed;bottom:0;left:0;z-index:999999;background:#1b2030;color:#f3ce89;padding:6px 12px">Homologação · tharis-doom-staging · conectando</div><script type="module" src="/staging/check.mjs"></script></body>`);
   if(/tharis-doom-identity|sb_publishable_|supabase\.co\//.test(html))throw Error('Configuração externa');
   return send(200,'text/html',html);
  }
  if(!/^\/(assets|src|library-integration|identity-v1|staging)\//.test(path)||/[\\:%?#\x00]/.test(path)||path.split('/').slice(1).some(s=>!s||s.startsWith('.')||s.endsWith(' ')||s.endsWith('.')))return deny();
  const mime=types[extname(path)];
  if(!mime||path.startsWith('/staging/')&&!['/staging/web-config.mjs','/staging/check.mjs'].includes(path))return deny();
  return send(200,mime,await file(path.slice(1)));
 }catch{return deny()}
});
server.listen(port,address,()=>console.log('http://127.0.0.1:41873/setup'));
