// Qualitative experimental uncertainty; no probability or cost adjustment.
export function reviewUncertainty(memory,scenarios=[]){
 const missing=Array.isArray(memory?.missing)?[...memory.missing]:[];
 let count=0,min=Infinity,max=-Infinity;for(const s of Array.isArray(scenarios)?scenarios:[]){const n=s?.PT;if(typeof n==='number'&&Number.isFinite(n)){count++;min=Math.min(min,n);max=Math.max(max,n)}}
 return {status:'experimental',missing,uncalibrated:true,overlapReview:memory?.overlapReview===true,scenarioCount:count,observedRange:count>=2?{min,max}:null,requiresReview:true,confidenceInterval:null,costAdjustment:null};
}

export function calculateScenario(components,residual=false){
 components=components??{};
 const keys=['PB','PC','PH','PS','PE','PL'];const missing=keys.filter(k=>typeof components[k]!=='number'||!Number.isFinite(components[k])||components[k]<0);
 const overlapReview=components.PS>0&&components.PE>0&&residual!==true;
 const sum=missing.length||overlapReview?null:keys.reduce((s,k)=>s+components[k]*(k==='PL'?-1:1),0);
 return {PT:Number.isFinite(sum)?sum:null,missing,overlapReview};
}

export function normalizeScenario(s){
 if(!s||!Number.isFinite(s.PT)||typeof s.assumption!=='string'||!s.assumption.trim()||typeof s.source!=='string'||!s.source.trim())return null;
 const base={PT:s.PT,assumption:s.assumption.trim(),source:s.source.trim()};
 if(s.components!==undefined||s.kind==='calculated'){const r=calculateScenario(s.components,s.residual===true);if(r.PT===null||r.PT!==s.PT)return null;return {...base,...r,components:{...s.components},residual:s.residual===true,kind:'calculated'}}
 return {...base,kind:'declared'};
}

export function mountUncertaintyReview(box,values,persist,read){
 const section=document.createElement('fieldset');section.setAttribute('data-uncertainty-review','');box.append(section);
 const legend=document.createElement('legend');legend.textContent='Incerteza experimental';section.append(legend);
 let editing=-1;const stored=Array.isArray(values.uncertaintyScenariosV1)?values.uncertaintyScenariosV1:[];let scenarios=stored.map(normalizeScenario).filter(Boolean);const priorRejected=Number.isSafeInteger(values.uncertaintyRejectedV1)&&values.uncertaintyRejectedV1>=0?values.uncertaintyRejectedV1:0;const rejectedStoredScenarios=Math.min(Number.MAX_SAFE_INTEGER,priorRejected+stored.length-scenarios.length);
 const field=name=>{const l=document.createElement('label');l.textContent=name;const i=document.createElement('input');l.append(i);section.append(l);return i};
 const total=field('PT do cenário');total.type='number';total.step='any';const assumption=field('Premissa do cenário');const source=field('Referência do cenário');const keys=['PB','PC','PH','PS','PE','PL'];const fields=Object.fromEntries(keys.map(k=>[k,field('Cenário '+k)]));const residual=field('Cenário PE residual');residual.type='checkbox';const index=field('Índice do cenário (1 em diante)');index.type='number';const out=document.createElement('pre');section.append(out);
 const refresh=()=>{const base=read();const report={...reviewUncertainty(base,scenarios),baseline:base.PT,rejectedStoredScenarios,scenarios:scenarios.map(s=>({...s,delta:Number.isFinite(base.PT)&&Number.isFinite(s.PT-base.PT)?s.PT-base.PT:null}))};out.textContent=JSON.stringify(report,null,2);return report};
 const save=()=>{values.uncertaintyScenariosV1=scenarios;values.uncertaintyRejectedV1=rejectedStoredScenarios;persist();refresh()};const button=(name,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=fn;section.append(b)};
 button('Adicionar cenário',()=>{if(!total.value.trim()||!Number.isFinite(Number(total.value))||!assumption.value.trim()||!source.value.trim()){out.textContent='PT, premissa e referência obrigatórios';return}const entry={kind:'declared',PT:Number(total.value),assumption:assumption.value.trim(),source:source.value.trim()};if(editing>=0)scenarios=scenarios.map((s,i)=>i===editing?entry:s);else scenarios=[...scenarios,entry];editing=-1;save()});
 button('Salvar cenário parametrizado',()=>{const components=Object.fromEntries(keys.map(k=>[k,fields[k].value.trim()?Number(fields[k].value):null]));const result=calculateScenario(components,residual.checked);if(result.PT===null||!assumption.value.trim()||!source.value.trim()){out.textContent='Componentes válidos, premissa, referência e revisão PS/PE obrigatórios';return}const entry={kind:'calculated',...result,components,residual:residual.checked,assumption:assumption.value.trim(),source:source.value.trim()};if(editing>=0)scenarios=scenarios.map((s,i)=>i===editing?entry:s);else scenarios=[...scenarios,entry];editing=-1;save()});
 button('Editar cenário',()=>{const i=Number(index.value)-1;const s=scenarios[i];if(!s)return;editing=i;assumption.value=s.assumption;source.value=s.source;total.value=s.PT;for(const k of keys)fields[k].value=s.components?.[k]??'';residual.checked=s.residual===true});
 button('Cancelar edição',()=>{editing=-1;index.value='';total.value='';assumption.value='';source.value='';for(const k of keys)fields[k].value='';residual.checked=false;refresh()});
 button('Excluir cenário',()=>{const i=Number(index.value)-1;if(!Number.isInteger(i)||i<0||i>=scenarios.length)return;scenarios=scenarios.filter((_,j)=>j!==i);editing=-1;save()});
 button('Atualizar análise de incerteza',refresh);
 button('Exportar incerteza JSON',()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(refresh(),null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='incerteza-experimental.json';a.click();URL.revokeObjectURL(url)});refresh();
}
