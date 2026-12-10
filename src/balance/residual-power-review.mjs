// Experimental evidence review; never derives a numeric PE or PL.
export function reviewResidualPower(entries){
 if(!Array.isArray(entries))throw new TypeError('entries must be an array');
 const allowed=new Set(['tempo','flexibilidade','territorio']);
 const seen=new Set();
 const fingerprints=new Set();
 const norm=v=>String(v??'').normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
 const rows=entries.map(e=>{
  if(!e||typeof e.id!=='string'||!e.id.trim()||seen.has(e.id))throw new TypeError('unique evidence id required');
  seen.add(e.id);
  const reason=typeof e.evidence==='string'?e.evidence.trim():'';
  const context=typeof e.context==='string'?e.context.trim():'';
  const counterplay=typeof e.counterplay==='string'?e.counterplay.trim():'';
  const source=typeof e.source==='string'?e.source.trim():'';
  const referenceValid=source.length>0&&source.length<=500;
  const fingerprint=JSON.stringify([e.dimension,norm(reason),norm(context)]);
  const redundant=!!reason&&fingerprints.has(fingerprint);if(reason)fingerprints.add(fingerprint);
  const residual=referenceValid&&!redundant&&!!context&&!!counterplay&&e.excludesPL===true&&allowed.has(e.dimension)&&reason!==''&&e.excludesPC===true&&e.excludesPH===true&&e.excludesPS===true;
  return {id:e.id,dimension:e.dimension??null,evidence:reason,context,counterplay,source,referenceValid,redundant,eligibleForReview:residual};
 });
 return {rows,power:null,requiresCalibration:true};
}

export function loadResidualEntries(values){
 const old=values.peReviewV1;
 const raw=Array.isArray(values.peReviewsV2)?values.peReviewsV2:old&&typeof old==='object'&&!Array.isArray(old)?[{...old,id:'draft-pe'}]:[{id:'draft-pe'}];
 const used=new Set();let seq=0;
 return raw.filter(e=>e&&typeof e==='object'&&!Array.isArray(e)).map(e=>{let id=e.id;if(typeof id!=='string'||!id.trim()||used.has(id)){do{id='migrated-'+(++seq)}while(used.has(id)||raw.some(x=>x?.id===id));}used.add(id);return {...e,id};});
}

export function mountResidualReview(box,values,persist){
 const section=document.createElement('fieldset');section.setAttribute('data-pe-review','');box.append(section);
 const legend=document.createElement('legend');legend.textContent='PE qualitativo — sem pontuação automática';section.append(legend);
 let entries=loadResidualEntries(values);
 let seq=Number.isSafeInteger(values.peReviewSequence)?values.peReviewSequence:0;
 const list=document.createElement('div');section.append(list);
 const save=()=>{values.peReviewsV2=entries.map(e=>({...e}));values.peReviewSequence=seq;persist()};
 const add=document.createElement('button');add.type='button';add.textContent='Adicionar evidência PE';section.append(add);
 add.onclick=()=>{let id;do{id='pe-'+(++seq)}while(entries.some(e=>e.id===id));entries.push({id});save();render()};
 let refreshers=[];const refreshAll=()=>refreshers.forEach(fn=>fn());
 function render(){refreshers=[];list.replaceChildren();for(const entry of entries){
 const row=document.createElement('fieldset');row.setAttribute('data-pe-entry',entry.id);list.append(row);
 const title=document.createElement('legend');title.textContent=entry.id;row.append(title);
 const output=document.createElement('p');output.setAttribute('data-pe-review-status','');
 const refresh=()=>{const result=reviewResidualPower(entries).rows.find(r=>r.id===entry.id);output.textContent=result.redundant?'Evidência redundante — sem poder numérico':!result.referenceValid?'Evidência incompleta: referência obrigatória — sem poder numérico':result.eligibleForReview?'Elegível para revisão — sem poder numérico':'Evidência incompleta — sem poder numérico'};
 for(const [key,label] of [['dimension','Dimensão (tempo, flexibilidade, territorio)'],['evidence','Evidência estratégica'],['context','Contexto e comparação'],['counterplay','Contrajogo ou limitação'],['source','Fonte ou referência']]){
 const l=document.createElement('label');l.textContent=label;const input=document.createElement('input');input.type='text';input.value=typeof entry[key]==='string'?entry[key]:'';input.oninput=()=>{entry[key]=input.value;save();refreshAll()};l.append(input);row.append(l);}
 for(const key of ['PC','PH','PS','PL']){const l=document.createElement('label');l.textContent='PE qualitativo: exclui '+key;const input=document.createElement('input');input.type='checkbox';input.checked=entry['excludes'+key]===true;input.onchange=()=>{entry['excludes'+key]=input.checked;save();refresh()};l.prepend(input);row.append(l);}
 const del=document.createElement('button');del.type='button';del.textContent='Excluir evidência';del.onclick=()=>{entries=entries.filter(e=>e.id!==entry.id);save();render()};row.append(del,output);refreshers.push(refresh);refresh();
 }}render();
}
