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
