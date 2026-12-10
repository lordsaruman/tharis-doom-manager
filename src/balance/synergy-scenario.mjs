import {synergyInteraction} from './synergy-interaction.mjs';
export function evaluateScenario(record={}){
 const context=record.context||{};
 const missing=['round','position','cost','opponent','availableLife','effectX','effectY'].filter(k=>typeof context[k]!=='string'||!context[k].trim());
 const result=synergyInteraction(record);
 return {...result,interaction:missing.length?null:result.interaction,classification:missing.length?'pending':result.classification,missingContext:missing};
}
export function mountSynergyScenario(parent,getData){
 const section=document.createElement('section');section.className='wide td-ability-builder';section.setAttribute('data-synergy-scenario','');
 const heading=document.createElement('h3');heading.textContent='PS — Cenários experimentais';section.append(heading);
 const info=document.createElement('p');info.textContent='Mesmas condições nos quatro cenários. Resultado bruto não altera PS manual nem custo.';section.append(info);
 const old=getData().synergyScenarioV1;const record=old&&typeof old==='object'&&!Array.isArray(old)?JSON.parse(JSON.stringify(old)):{context:{}};
 if(!record.context||typeof record.context!=='object'||Array.isArray(record.context))record.context={};
 const out=document.createElement('pre');
 const refresh=()=>{out.textContent=JSON.stringify(evaluateScenario(record),null,2)};
 const field=(label,key,target,numeric=false)=>{const l=document.createElement('label');l.textContent=label;const e=document.createElement('input');e.type=numeric?'number':'text';if(numeric)e.step='any';e.value=target[key]??'';e.oninput=()=>{target[key]=numeric?(e.value.trim()===''?null:Number(e.value)):e.value;getData().synergyScenarioV1=record;refresh()};l.append(e);section.append(l)};
 for(const [k,l] of Object.entries({round:'Rodada',position:'Posição',cost:'Custo',opponent:'Adversário',availableLife:'Vida disponível',effectX:'Efeito X',effectY:'Efeito Y'}))field(l,k,record.context);
 field('Métrica comum','metric',record);
 for(const [k,l] of Object.entries({base:'Base',x:'X isolado',y:'Y isolado',combined:'X + Y'}))field(l,k,record,true);
 section.append(out);refresh();parent.append(section);
}
