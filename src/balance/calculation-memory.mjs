// Experimental calculation snapshot, independent of official cost.
export function buildCalculationMemory(result,inputs,justification=''){
 const keys=['PB','PC','PH','PS','PE','PL'];
 const components=keys.map(key=>({key,value:result.components[key],sign:key==='PL'?-1:1,source:key==='PB'?'A+D+V':key==='PC'||key==='PH'?'avaliação manual ou agregada':'avaliação manual',details:key==='PB'?{A:inputs.A,D:inputs.D,V:inputs.V}:result.calculationMemory?.[key]??{manual:inputs.evaluations?.[key]??null}}));
 return JSON.parse(JSON.stringify({schemaVersion:2,status:'experimental',source:'05_Manual_Balanceamento.md v0.2',formula:'PB+PC+PH+PS+PE-PL',inputs,components,missing:result.missing,alerts:[...(result.overlapReview?['PS/PE: dupla contagem não revisada']:[]),...(result.requiresReview?['Revisão necessária']:[])],PT:result.PT,suggestedCost:result.suggestedCost,justification,profileApplied:false,overlapReview:result.overlapReview===true,curve:[3,7,12,17,23,30,38,47,57,68]}));
}
export function replayCalculationMemory(m){
 const keys=['PB','PC','PH','PS','PE','PL'];const valid=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0;
 if(!m||!Array.isArray(m.components)||m.components.length!==6||!keys.every((k,i)=>m.components[i]?.key===k&&m.components[i].sign===(k==='PL'?-1:1)))return {consistent:false,PT:null};
 const values=m.components.map(x=>x.value);const missing=keys.filter((k,i)=>!valid(values[i]));const pb=[m.inputs?.A,m.inputs?.D,m.inputs?.V];const baseConsistent=values[0]===null||pb.every(valid)&&pb.reduce((a,b)=>a+b,0)===values[0];
 const sum=missing.length||m.overlapReview?null:values.slice(0,5).reduce((a,b)=>a+b,0)-values[5];const PT=Number.isFinite(sum)?sum:null;
 return {PT,missing,consistent:baseConsistent&&PT===m.PT&&JSON.stringify(missing)===JSON.stringify(m.missing)};
}
export function compareCalculationMemories(a,b){return {PT:a.PT===null||b.PT===null?null:b.PT-a.PT,components:a.components.map(x=>{const y=b.components.find(z=>z.key===x.key);return {key:x.key,delta:x.value===null||y?.value==null?null:y.value-x.value}})}}

export function mountCalculationMemory(box,values,persist,read,inputs){
 const section=document.createElement('fieldset');section.setAttribute('data-calculation-memory','');box.append(section);const legend=document.createElement('legend');legend.textContent='Memória de cálculo experimental';section.append(legend);
 const label=document.createElement('label');label.textContent='Justificativa da memória';const reason=document.createElement('textarea');reason.value=values.calculationMemoryV1?.justification??'';label.append(reason);section.append(label);
 let history=Array.isArray(values.calculationHistoryV2)?values.calculationHistoryV2:values.calculationMemoryV1?[values.calculationMemoryV1]:[];const historyOut=document.createElement('p');section.append(historyOut);const showHistory=()=>{historyOut.textContent='Avaliações salvas: '+history.length};showHistory();const out=document.createElement('pre');section.append(out);const refresh=()=>{const memory=buildCalculationMemory(read(),inputs(),reason.value);out.textContent=JSON.stringify(memory,null,2);return memory};
 const button=(name,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=fn;section.append(b)};
 button('Atualizar memória',refresh);button('Salvar memória',()=>{values.calculationMemoryV1=refresh();history=[...history,values.calculationMemoryV1];values.calculationHistoryV2=history;persist();showHistory()});button('Reproduzir memória',()=>{out.textContent=JSON.stringify(replayCalculationMemory(refresh()),null,2)});button('Comparar últimas avaliações',()=>{out.textContent=JSON.stringify(history.length>=2?compareCalculationMemories(history.at(-2),history.at(-1)):null,null,2)});button('Exportar memória JSON',()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(refresh(),null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='memoria-calculo.json';a.click();URL.revokeObjectURL(url)});refresh();
}
