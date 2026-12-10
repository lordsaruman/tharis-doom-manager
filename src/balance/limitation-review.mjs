// Experimental qualitative review, no automatic discount.
export function reviewLimitation(entry={}){
 const valid=['onerosa','compensada','irrelevante','indeterminada'];
 const complete=['restriction','context','comparison','source'].every(k=>typeof entry[k]==='string'&&entry[k].trim());
 const classification=complete&&valid.includes(entry.classification)?entry.classification:'indeterminada';
 const eligibleForReview=classification==='onerosa'&&typeof entry.burden==='string'&&!!entry.burden.trim()&&entry.excludesPH===true&&entry.excludesPE===true&&entry.benefitReviewed===true;
 return {classification,eligibleForReview,power:null,requiresCalibration:true};
}
export function mountLimitationReview(box,values,persist){
 const section=document.createElement('fieldset');section.setAttribute('data-pl-review','');box.append(section);
 const legend=document.createElement('legend');legend.textContent='PL qualitativo — sem desconto automático';section.append(legend);
 const entry={...(values.plReviewV1||{})};const out=document.createElement('p');out.setAttribute('data-pl-review-status','');
 const refresh=()=>{const r=reviewLimitation(entry);out.textContent=r.classification+' — '+(r.eligibleForReview?'Elegível para revisão':'Sem elegibilidade para desconto')+' — sem poder numérico'};
 const save=()=>{values.plReviewV1={...entry};persist();refresh()};
 for(const [key,label] of [['restriction','Restrição PL'],['context','Contexto PL'],['comparison','Comparação sem restrição'],['burden','Ônus observado'],['benefit','Benefício compensatório'],['source','Referência PL'],['classification','Classificação PL (onerosa, compensada, irrelevante, indeterminada)']]){
 const l=document.createElement('label');l.textContent=label;const input=document.createElement('input');input.type='text';input.value=entry[key]??'';input.oninput=()=>{entry[key]=input.value;save()};l.append(input);section.append(l)}
 for(const [key,label] of [['excludesPH','PL: exclui PH'],['excludesPE','PL: exclui PE'],['benefitReviewed','PL: benefício compensatório revisado']]){const l=document.createElement('label');l.textContent=label;const input=document.createElement('input');input.type='checkbox';input.checked=entry[key]===true;input.onchange=()=>{entry[key]=input.checked;save()};l.prepend(input);section.append(l)}
 section.append(out);refresh();
}
