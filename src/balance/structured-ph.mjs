import {compareExperimentalPH,createCoefficientProfile} from './coefficient-profile.mjs';
// Conservative experimental subset: explicit single-target instantaneous damage/heal on entry.
export function structuredPH(state,profile=createCoefficientProfile('baseline')){
 const v=state?.values??{};
 const effect={damage:'dano',heal:'cura'}[state?.effectId];
 if(!effect||v['Frequência']!=='Na entrada'||v['Duração']!=='Instantâneo'||v['Cobertura']!=='Individual'||v['Quantidade de alvos']!=='1'||v['Método de seleção']!=='determinado'||state.triggerId!=='field.enter')return null;
 if((state.additionalEffects??[]).some(e=>!e.removed)||Object.entries(v).some(([k,x])=>/^(Condição|Referência da condição|Operador da condição|Valor de comparação|Custo de ativação|Suprimentos de ativação|Consome ação natural|Outros custos de ativação|Limite de ativações|Tipo de limite|Máximo de ativações|Período do limite|Restrições do alvo|Detalhe da frequência)/.test(k)&&String(x??'').trim()))return null;
 const raw=String(v.Intensidade??'').trim();if(!/^\d+(?:\.\d+)?$/.test(raw))return null;
 const amount=Number(raw);const comparison=compareExperimentalPH(profile,{effect,frequency:'invocacao',range:'determinado',probability:1});
 const value=amount*comparison?.experimental;return Number.isFinite(value)?{value,amount,effect,frequency:'invocacao',range:'determinado',probability:1,profile:{id:profile.id,revision:profile.revision}}:null;
}
