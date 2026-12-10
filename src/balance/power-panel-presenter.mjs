export function formatPowerSummary(label,aggregate){return label+' individual: '+(aggregate.total??'pendente')+' · '+aggregate.rows.filter(r=>r.value!==null).length+'/'+aggregate.rows.length+' avaliadas'}
export function formatPowerResult(result,manualCost){return JSON.stringify(result,null,2)+'\nCusto previsto: '+(manualCost||'—')}
