// Qualitative experimental uncertainty; no probability or cost adjustment.
export function reviewUncertainty(memory,scenarios=[]){
 const missing=Array.isArray(memory?.missing)?[...memory.missing]:[];
 const totals=scenarios.map(s=>s?.PT).filter(n=>typeof n==='number'&&Number.isFinite(n));
 return {status:'experimental',missing,uncalibrated:true,overlapReview:memory?.overlapReview===true,scenarioCount:totals.length,observedRange:totals.length>=2?{min:Math.min(...totals),max:Math.max(...totals)}:null,requiresReview:true,confidenceInterval:null,costAdjustment:null};
}

export function mountUncertaintyReview(box,values,persist,read){
 const section=document.createElement('fieldset');section.setAttribute('data-uncertainty-review','');box.append(section);
 const legend=document.createElement('legend');legend.textContent='Incerteza experimental';section.append(legend);
 let scenarios=Array.isArray(values.uncertaintyScenariosV1)?values.uncertaintyScenariosV1.filter(s=>s&&typeof s.PT==='number'&&Number.isFinite(s.PT)&&typeof s.assumption==='string'&&typeof s.source==='string'):[];
 const field=name=>{const l=document.createElement('label');l.textContent=name;const i=document.createElement('input');l.append(i);section.append(l);return i};
 const total=field('PT do cenário');total.type='number';total.step='any';const assumption=field('Premissa do cenário');const source=field('Referência do cenário');const out=document.createElement('pre');section.append(out);
 const refresh=()=>{const base=read();const report={...reviewUncertainty(base,scenarios),baseline:base.PT,scenarios:scenarios.map(s=>({...s,delta:typeof base.PT==='number'?s.PT-base.PT:null}))};out.textContent=JSON.stringify(report,null,2);return report};
 const button=(name,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=fn;section.append(b)};
 button('Adicionar cenário',()=>{if(!total.value.trim()||!Number.isFinite(Number(total.value))||!assumption.value.trim()||!source.value.trim()){out.textContent='PT, premissa e referência obrigatórios';return}scenarios=[...scenarios,{PT:Number(total.value),assumption:assumption.value.trim(),source:source.value.trim()}];values.uncertaintyScenariosV1=scenarios;persist();refresh()});
 button('Atualizar análise de incerteza',refresh);
 button('Exportar incerteza JSON',()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(refresh(),null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='incerteza-experimental.json';a.click();URL.revokeObjectURL(url)});refresh();
}
