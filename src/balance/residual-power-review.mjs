// Experimental evidence review; never derives a numeric PE or PL.
export function reviewResidualPower(entries){
 if(!Array.isArray(entries))throw new TypeError('entries must be an array');
 const allowed=new Set(['tempo','flexibilidade','territorio']);
 const seen=new Set();
 const rows=entries.map(e=>{
  if(!e||typeof e.id!=='string'||!e.id.trim()||seen.has(e.id))throw new TypeError('unique evidence id required');
  seen.add(e.id);
  const reason=typeof e.evidence==='string'?e.evidence.trim():'';
  const context=typeof e.context==='string'?e.context.trim():'';
  const counterplay=typeof e.counterplay==='string'?e.counterplay.trim():'';
  const residual=!!context&&!!counterplay&&e.excludesPL===true&&allowed.has(e.dimension)&&reason!==''&&e.excludesPC===true&&e.excludesPH===true&&e.excludesPS===true;
  return {id:e.id,dimension:e.dimension??null,evidence:reason,context,counterplay,eligibleForReview:residual};
 });
 return {rows,power:null,requiresCalibration:true};
}

export function mountResidualReview(box,values,persist){
 const section=document.createElement('fieldset');section.setAttribute('data-pe-review','');box.append(section);
 const legend=document.createElement('legend');legend.textContent='PE qualitativo — sem pontuação automática';section.append(legend);
 const stored=values.peReviewV1;const entry=stored&&typeof stored==='object'&&!Array.isArray(stored)?{...stored,id:'draft-pe'}:{id:'draft-pe'};
 const fields=[['dimension','Dimensão (tempo, flexibilidade, territorio)'],['evidence','Evidência estratégica'],['context','Contexto e comparação'],['counterplay','Contrajogo ou limitação']];
 const output=document.createElement('p');output.setAttribute('data-pe-review-status','');
 const refresh=()=>{const r=reviewResidualPower([entry]);output.textContent=r.rows[0].eligibleForReview?'Elegível para revisão — sem poder numérico':'Evidência incompleta — sem poder numérico';};
 for(const [key,label] of fields){const l=document.createElement('label');l.textContent=label;const input=document.createElement('input');input.type='text';input.value=typeof entry[key]==='string'?entry[key]:'';input.oninput=()=>{entry[key]=input.value;values.peReviewV1={...entry};persist();refresh()};l.append(input);section.append(l);}
 for(const key of ['PC','PH','PS','PL']){const l=document.createElement('label');l.textContent='PE qualitativo: exclui '+key;const input=document.createElement('input');input.type='checkbox';input.checked=entry['excludes'+key]===true;input.onchange=()=>{entry['excludes'+key]=input.checked;values.peReviewV1={...entry};persist();refresh()};l.prepend(input);section.append(l);}
 section.append(output);refresh();
}
