// Experimental calculation snapshot, independent of official cost.
export function buildCalculationMemory(result,inputs,justification=''){
 const keys=['PB','PC','PH','PS','PE','PL'];
 const components=keys.map(key=>({key,value:result.components[key],sign:key==='PL'?-1:1,source:key==='PB'?'A+D+V':'avaliação experimental manual ou agregada'}));
 return JSON.parse(JSON.stringify({schemaVersion:1,status:'experimental',source:'05_Manual_Balanceamento.md v0.2',formula:'PB+PC+PH+PS+PE-PL',inputs,components,missing:result.missing,alerts:[...(result.overlapReview?['PS/PE: dupla contagem não revisada']:[]),...(result.requiresReview?['Revisão necessária']:[])],PT:result.PT,suggestedCost:result.suggestedCost,justification,profileApplied:false}));
}
export function mountCalculationMemory(box,values,persist,read,inputs){
 const section=document.createElement('fieldset');section.setAttribute('data-calculation-memory','');box.append(section);const legend=document.createElement('legend');legend.textContent='Memória de cálculo experimental';section.append(legend);
 const label=document.createElement('label');label.textContent='Justificativa da memória';const reason=document.createElement('textarea');reason.value=values.calculationMemoryV1?.justification??'';label.append(reason);section.append(label);
 const out=document.createElement('pre');section.append(out);const refresh=()=>{const memory=buildCalculationMemory(read(),inputs(),reason.value);out.textContent=JSON.stringify(memory,null,2);return memory};
 const button=(name,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=fn;section.append(b)};
 button('Atualizar memória',refresh);button('Salvar memória',()=>{values.calculationMemoryV1=refresh();persist()});button('Exportar memória JSON',()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(refresh(),null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='memoria-calculo.json';a.click();URL.revokeObjectURL(url)});refresh();
}
