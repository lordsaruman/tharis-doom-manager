import {compareExperimentalPH,createCoefficientProfile} from './coefficient-profile.mjs';
// Conservative experimental subset: explicit single-target instantaneous damage/heal on entry.
export function structuredPH(state,profile=createCoefficientProfile('baseline')){
 const v=state?.values??{};
 const effect={damage:'dano',heal:'cura',draw:'compra'}[state?.effectId];
 const frequency={'Na entrada':'invocacao','Início do turno próprio':'turno','Na destruição':'destruicao'}[v['Frequência']];
 const trigger={'Na entrada':'field.enter','Início do turno próprio':'turn.start','Na destruição':'field.destroy'}[v['Frequência']];
 const range=v['Método de seleção'];const count=Number(v['Quantidade de alvos']);
 if(!effect||!frequency||state.triggerId!==trigger||v['Duração']!=='Instantâneo'||!['determinado','aleatorio','escolhido'].includes(range)||!/^\d+$/.test(v['Quantidade de alvos']??'')||!Number.isSafeInteger(count)||count<1||!(count===1?v['Cobertura']==='Individual':v['Cobertura']==='Múltiplos')||(effect==='compra'&&count!==1))return null;
 if((state.additionalEffects??[]).some(e=>!e.removed)||Object.entries(v).some(([k,x])=>/^(Condição|Referência da condição|Operador da condição|Valor de comparação|Custo de ativação|Suprimentos de ativação|Consome ação natural|Outros custos de ativação|Limite de ativações|Tipo de limite|Máximo de ativações|Período do limite|Restrições do alvo|Detalhe da frequência)/.test(k)&&String(x??'').trim()))return null;
 const raw=String(v.Intensidade??'').trim();if(!/^\d+(?:\.\d+)?$/.test(raw))return null;
 const amount=Number(raw);const comparison=compareExperimentalPH(profile,{effect,frequency,range,probability:1});
 const value=amount*count*comparison?.experimental;return Number.isFinite(value)?{value,amount,count,effect,frequency,range,probability:1,profile:{id:profile.id,revision:profile.revision}}:null;
}

 // Explicit experimental group model; no inference from free-text alternatives.
export function compoundPH(groups,profile=createCoefficientProfile('baseline')){
 if(!Array.isArray(groups)||!groups.length)return null;
 const seen=new Set(),details=[];
 for(const group of groups){
  if(!['cumulative','choice','random'].includes(group?.mode)||!Array.isArray(group.effects)||!group.effects.length)return null;
  const rows=[];
  for(const e of group.effects){
   if(typeof e?.id!=='string'||!e.id.trim()||seen.has(e.id))return null;
   seen.add(e.id);
   if(typeof e.probability!=='number'||!Number.isFinite(e.probability)||e.probability<0||e.probability>1)return null;
   const result=structuredPH(e.state,profile);if(!result)return null;
   rows.push({...result,id:e.id,probability:e.probability,value:result.value*e.probability});
  }
  if(group.mode==='random'&&Math.abs(rows.reduce((s,r)=>s+r.probability,0)-1)>1e-9)return null;
  const value=group.mode==='choice'?Math.max(...rows.map(r=>r.value)):rows.reduce((s,r)=>s+r.value,0);
  details.push({mode:group.mode,rows,value});
 }
 const value=details.reduce((s,g)=>s+g.value,0);
 return Number.isFinite(value)?{value,groups:details,profile:{id:profile.id,revision:profile.revision}}:null;
}

 // Explicit group configuration tied to the current M02 signature by the caller.
export function configuredCompoundPH(state,config,profile){
 const extras=(state?.additionalEffects??[]).filter(e=>!e.removed);
 if(!extras.length||!config||config.confirmed!==true)return null;
 const v=state.values??{};
 // Conditions and activation costs cannot be silently discarded.
 if(Object.entries(v).some(([k,x])=>/^(Custo de ativação|Suprimentos de ativação|Consome ação natural|Outros custos de ativação|Limite de ativações|Tipo de limite|Máximo de ativações|Período do limite|Restrições do alvo|Detalhe da frequência)/.test(k)&&String(x??'').trim()))return null;
 const clean=Object.fromEntries(Object.entries(v).filter(([k])=>!/^(Condição|Referência da condição|Operador da condição|Valor de comparação)/.test(k)));
 const primary={...state,values:clean,additionalEffects:[]};
 const effects=[{id:'primary',state:primary},...extras.map(e=>({id:String(e.slot),state:{...primary,effectId:e.effectId,values:{...clean,Intensidade:e.intensity,'Frequência':e.frequency,'Duração':e.duration}}}))];
 if(!Array.isArray(config.rows)||config.rows.length!==effects.length)return null;
 const groups=new Map();
 for(const e of effects){
  const row=config.rows.find(x=>x.id===e.id);
  if(!row||typeof row.group!=='string'||!row.group.trim()||!['cumulative','choice','random'].includes(row.mode)||typeof row.probability!=='number')return null;
  const g=groups.get(row.group)??{mode:row.mode,effects:[]};if(g.mode!==row.mode)return null;
  g.effects.push({...e,probability:row.probability});groups.set(row.group,g);
 }
 return compoundPH([...groups.values()],profile);
}
