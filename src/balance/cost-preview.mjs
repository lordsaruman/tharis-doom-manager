import {analyzeCost} from './cost-analysis.mjs';
import {integrateCost} from './cost-integration.mjs';

// Read-only preview. It must not write draft, official cost, or coefficient profiles.
export function costPreviewModel({card,components,manualCost,evaluation:sharedEvaluation}={}){
 const result=integrateCost(card,components,manualCost);
 const evaluation=sharedEvaluation??result.evaluation;
 const componentsStatus=Object.fromEntries(['PB','PC','PH','PS','PE','PL'].map(k=>[k,evaluation.components[k]]));
 const missing=evaluation.missing;
 const reasons=[...(missing.length?['Componentes sem avaliação: '+missing.join(', ')]:[]),...(evaluation.overlapReview?['Sobreposição PS/PE exige revisão.']:[]),...(result.intendedCost===null?['Custo manual não informado ou inválido.']:[])];
 if(!reasons.length&&evaluation.requiresReview)reasons.push('Resultado fora dos critérios experimentais; requer revisão.');
 // Positive delta means experimental suggestion is higher than the intended cost.
 const costDelta=evaluation.suggestedCost!==null&&result.intendedCost!==null?evaluation.suggestedCost-result.intendedCost:null;
 const analysis=analyzeCost(evaluation,result.intendedCost);
 return {analysis,status:'experimental',components:componentsStatus,missing,reasons,PT:evaluation.PT,suggestedCost:evaluation.suggestedCost,intendedCost:result.intendedCost,costDelta,requiresReview:evaluation.requiresReview||analysis.requiresReview,officialCostAdjustment:result.officialCostAdjustment};
}

export function mountCostPreview(parent){
 const section=document.createElement('section');section.className='wide td-cost-preview';section.setAttribute('data-cost-preview','');
 const title=document.createElement('h3');title.textContent='Prévia experimental de custo — somente leitura';
 const note=document.createElement('p');note.textContent='Não altera custo previsto, custo oficial nem coeficientes. Valores manuais são apenas hipóteses.';
 const report=document.createElement('pre');report.setAttribute('data-cost-preview-result','');
 const metrics=document.createElement('div');metrics.className='td-cost-metrics';section.append(title,note,metrics,report);parent.append(section);
 return {element:section,refresh(input){const result=costPreviewModel(input);metrics.textContent='';for(const [label,value] of [['Poder total',result.PT],['Custo recomendado',result.suggestedCost],['Custo previsto',result.intendedCost]]){const tile=document.createElement('div');const caption=document.createElement('span');caption.textContent=label;const strong=document.createElement('strong');strong.textContent=value??'—';tile.append(caption,strong);metrics.append(tile)}const items=Object.entries(result.components).map(([k,v])=>k+': '+(v===null?'pendente':v));report.textContent=[...items,'PT experimental: '+(result.PT===null?'pendente':result.PT),'Custo sugerido experimental: '+(result.suggestedCost===null?'indisponível':result.suggestedCost),'Custo previsto (sem alteração): '+(result.intendedCost===null?'não informado':result.intendedCost),'Diferença experimental (sugerido - previsto): '+(result.costDelta===null?'indisponível':(result.costDelta>0?'+':'')+result.costDelta),'Revisão necessária: '+(result.requiresReview?'sim':'não'),...result.reasons,'Eficiência PT/custo: '+(result.analysis.efficiency??'indisponível'),'Margem de PT no custo previsto: '+(result.analysis.headroom??'indisponível'),'Sensibilidade ±1 PT: '+JSON.stringify(result.analysis.sensitivity),...result.analysis.suggestions].join('\n');return result}};
}
