import {readFileSync,writeFileSync} from 'node:fs';
function transform(html, sources, reverse=false){
 const marker='/* Generated balance bundle; source modules/balance/*.mjs */';
 const bridge="function refreshPB(){const out=q('[data-balance-pb]');if(out){const type=val('Tipo de Carta');const result=pbPresenter(out,{...data,'Tipo de Carta':type||'Criatura'});out.title=!type?'Tipo Criatura presumido, conforme prévia; confirme na Identificação.':result.PB===null?'PB não avaliado: tipo ou atributos incompatíveis.':'PB experimental';out.textContent=result.PB===null?'—':String(result.PB)+(!type?' (provisório)':'')}};";
 const bundle=marker+'\nconst pbPresenter=(()=>{\n'+sources.map(s=>s.replace(/^import .*;\n/gm,'').replace(/^export /gm,'')).join('\n')+'\nreturn refreshBasePower;})();'+bridge;
 const pairs=[['<p>PB · Base —</p>','<p>PB · Base <output data-balance-pb>—</output></p>'],['Matriz experimental · integração pendente','Matriz experimental v0.2 · PB integrado; demais componentes pendentes']];
 const replace=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Âncora ausente ou ambígua: '+a);return s.replace(a,b)};
 const start=html.indexOf('<script id="td-forge-inline">'),end=html.indexOf('</script>',start);
 if(start<0||end<0)throw Error('Forja incompatível');
 let script=html.slice(start,end);
 if(script.includes(marker)){const a=script.indexOf(marker),b=script.indexOf('function preview(){refreshPB();',a);if(b<0||script.split(marker).length!==2)throw Error('Bundle incompatível');script=script.slice(0,a)+(reverse?'function preview(){':bundle+'function preview(){refreshPB();')+script.slice(b+'function preview(){refreshPB();'.length);if(!reverse)return html.slice(0,start)+script+html.slice(end);}
 else {if(reverse)throw Error('Bundle ausente');script=replace(script,'function preview(){',bundle+'function preview(){refreshPB();');}
 html=html.slice(0,start)+script+html.slice(end);
 for(const [a,b] of pairs)html=replace(html,reverse?b:a,reverse?a:b);
 return html;
}
const path=process.argv[2];if(!path)throw Error('Informe o HTML');
const sources=['power-engine','forge-adapter','forge-presenter'].map(n=>readFileSync(new URL('../../modules/balance/'+n+'.mjs',import.meta.url),'utf8'));
const html=readFileSync(path,'utf8');const result=transform(html,sources,process.argv.includes('--reverse'));writeFileSync(path,result);
