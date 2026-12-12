export const peWeights={imediato:.6,inicial:1,sinergia:.8,flexibilidade:.4,exploracao:1.2};
export const plRanges={condicao_moderada:[1,1],condicao_dificil:[2,2],posicionamento:[1,3],nao_ataca:[2,5],descarte:[2,2],sacrificio:[2,5],autodestruicao:[3,5],dependencia:[2,4]};
const valid=(n,a,b)=>typeof n==='number'&&Number.isFinite(n)&&n>=a&&n<=b;
export function residualNumeric(config){
 const c=config??{},peRows=Object.entries(peWeights).map(([name,weight])=>({name,weight,score:c.pe?.[name],value:valid(c.pe?.[name],0,5)?c.pe[name]*weight:null}));
 const pe=c.confirmPE===true&&c.pe?.sinergia===0&&peRows.every(r=>r.value!==null)?peRows.reduce((s,r)=>s+r.value,0):null;
 const plRows=Object.entries(plRanges).map(([name,range])=>({name,range,value:c.pl?.[name]}));
 const pl=c.confirmPL===true&&plRows.every(r=>r.value===0||valid(r.value,...r.range))&&!(c.pl.condicao_moderada>0&&c.pl.condicao_dificil>0)?plRows.reduce((s,r)=>s+r.value,0):null;
 return {PE:{total:pe,rows:peRows},PL:{total:pl,rows:plRows}};
}
export function mountResidualNumeric(box,values,persist){
 const c=values.residualNumericV1??{pe:{},pl:{}};const section=document.createElement('fieldset');box.append(section);const title=document.createElement('legend');title.textContent='PE / PL — matriz experimental (PS manual)';section.append(title);
 const save=()=>{values.residualNumericV1=c;persist()};
 for(const [key,label] of [['confirmPE','PE matriz experimental: confirmo exclusão de PB, PC, PH, PS e PL; sinergia fica em PS'],['confirmPL','PL: confirmo limitações distintas, onerosas, não compensadas nem contabilizadas em outros componentes']]){
 const l=document.createElement('label');l.textContent=label;const i=document.createElement('input');i.type='checkbox';i.checked=c[key]===true;i.onchange=()=>{c[key]=i.checked;save()};l.prepend(i);section.append(l);}
 for(const [kind,defs] of [['pe',peWeights],['pl',plRanges]])for(const [name,def] of Object.entries(defs)){
 const l=document.createElement('label');l.textContent=kind.toUpperCase()+' — '+name+(kind==='pe'?' (0–5)':' (0 ou '+def.join('–')+')');const i=document.createElement('input');i.type='number';i.min='0';i.max=String(kind==='pe'?5:def[1]);i.step='any';i.value=c[kind]?.[name]??'';i.oninput=()=>{c[kind]??={};c[kind][name]=i.value===''?null:Number(i.value);save()};l.append(i);section.append(l);}
}
