import {readFileSync,writeFileSync} from 'node:fs';
const path=process.argv[2]; if(!path) throw Error('Informe o HTML');
const reverse=process.argv.includes('--reverse');
let html=readFileSync(path,'utf8');
const start=html.indexOf('<script id="td-forge-inline">');const end=html.indexOf('</script>',start);if(start<0||end<0)throw Error('Forja incompatível');
let script=html.slice(start,end);
const pairs=[['function preview(){','let pbPresenter=null;function refreshPB(){const out=q("[data-balance-pb]");if(out&&pbPresenter)pbPresenter(out,data);else if(out&&pbFailed)out.textContent="Indisponível"};let pbFailed=false;import("./modules/balance/forge-presenter.mjs").then(m=>{pbPresenter=m.refreshBasePower;refreshPB()}).catch(()=>{pbFailed=true;refreshPB()});function preview(){refreshPB();'],["field(k,'number')}if(step===2)","field(k,'number');const pb=document.createElement('p');pb.className='wide';pb.textContent='PB experimental: ';const out=document.createElement('output');out.dataset.balancePb='';out.textContent='—';pb.append(out);f.append(pb)}if(step===2)"]];
for(const pair of pairs){const [a,b]=reverse?[pair[1],pair[0]]:pair;if(script.split(a).length!==2)throw Error('Âncora ausente ou ambígua');script=script.replace(a,b)}
writeFileSync(path,html.slice(0,start)+script+html.slice(end));
