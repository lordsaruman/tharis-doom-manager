// Experimental qualitative review, no automatic discount.
export function reviewLimitation(entry={}){
 const valid=['onerosa','compensada','irrelevante','indeterminada'];
 const complete=['restriction','context','comparison','source'].every(k=>typeof entry[k]==='string'&&entry[k].trim());
 const classification=complete&&valid.includes(entry.classification)?entry.classification:'indeterminada';
 const eligibleForReview=classification==='onerosa'&&typeof entry.burden==='string'&&!!entry.burden.trim()&&entry.excludesPH===true&&entry.excludesPE===true&&entry.benefitReviewed===true;
 return {classification,eligibleForReview,power:null,requiresCalibration:true};
}
export function reviewLimitations(entries){
 const seen=new Set();return entries.map(e=>{const fingerprint=JSON.stringify(['restriction','context','comparison'].map(k=>String(e[k]??'').normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase()));const redundant=!!e.restriction&&seen.has(fingerprint);if(e.restriction)seen.add(fingerprint);const r=reviewLimitation(e);return {...r,id:e.id,redundant,eligibleForReview:r.eligibleForReview&&!redundant&&e.benefitAssessment==='none'}});
}
export function loadLimitations(values){
 const raw=Array.isArray(values.plReviewsV2)?values.plReviewsV2:values.plReviewV1&&typeof values.plReviewV1==='object'?[{...values.plReviewV1,id:'draft-pl'}]:[{id:'draft-pl'}];const used=new Set();let n=0;return raw.filter(e=>e&&typeof e==='object'&&!Array.isArray(e)).map(e=>{let id=e.id;if(typeof id!=='string'||!id.trim()||used.has(id)){do{id='migrated-pl-'+(++n)}while(used.has(id)||raw.some(x=>x?.id===id))}used.add(id);return {...e,id}});
}
export function mountLimitationReview(box,values,persist){
 const section=document.createElement('fieldset');section.setAttribute('data-pl-review','');box.append(section);
 const legend=document.createElement('legend');legend.textContent='PL qualitativo — sem desconto automático';section.append(legend);
 let entries=loadLimitations(values);let seq=Number.isSafeInteger(values.plReviewSequence)?values.plReviewSequence:0;
 const list=document.createElement('div');section.append(list);
 const save=()=>{values.plReviewsV2=entries.map(e=>({...e}));values.plReviewSequence=seq;persist()};
 const add=document.createElement('button');add.type='button';add.textContent='Adicionar limitação PL';section.append(add);add.onclick=()=>{let id;do{id='pl-'+(++seq)}while(entries.some(e=>e.id===id));entries.push({id});save();render()};
 let outputs=[];function refresh(){const results=reviewLimitations(entries);outputs.forEach((out,i)=>{const r=results[i];out.textContent=r.classification+' — '+(r.redundant?'Limitação redundante':r.eligibleForReview?'Elegível para revisão':'Sem elegibilidade para desconto')+' — sem poder numérico'})}
 function render(){list.replaceChildren();outputs=[];for(const entry of entries){const row=document.createElement('fieldset');row.setAttribute('data-pl-entry',entry.id);list.append(row);const title=document.createElement('legend');title.textContent=entry.id;row.append(title);
 for(const [key,label] of [['restriction','Restrição PL'],['context','Contexto PL'],['comparison','Comparação sem restrição'],['burden','Ônus observado'],['benefit','Benefício compensatório'],['source','Referência PL'],['classification','Classificação PL (onerosa, compensada, irrelevante, indeterminada)'],['benefitAssessment','Avaliação compensatória (none, partial, full, unknown)']]){const l=document.createElement('label');l.textContent=label;const input=document.createElement('input');input.type='text';input.value=entry[key]??'';input.oninput=()=>{entry[key]=input.value;save();refresh()};l.append(input);row.append(l)}
 for(const [key,label] of [['excludesPH','PL: exclui PH'],['excludesPE','PL: exclui PE'],['benefitReviewed','PL: benefício compensatório revisado']]){const l=document.createElement('label');l.textContent=label;const input=document.createElement('input');input.type='checkbox';input.checked=entry[key]===true;input.onchange=()=>{entry[key]=input.checked;save();refresh()};l.prepend(input);row.append(l)}
 const del=document.createElement('button');del.type='button';del.textContent='Excluir limitação';del.onclick=()=>{entries=entries.filter(e=>e.id!==entry.id);save();render()};row.append(del);const out=document.createElement('p');out.setAttribute('data-pl-review-status','');row.append(out);outputs.push(out);
 }refresh()}render();
}
