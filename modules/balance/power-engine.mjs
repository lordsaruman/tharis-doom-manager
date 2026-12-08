// Experimental proof of concept; source: Manual de Balanceamento v0.2.
export const matrixVersion = '0.2-experimental';
export function evaluateBase(card) {
  const keys = ['attack','defense','life'];
  const valid = card && card.type === 'Criatura' && keys.every(k => typeof card[k] === 'number' && Number.isFinite(card[k]) && card[k] >= 0 && card[k] <= 10 && Number.isInteger(card[k]));
  return {matrixVersion, status: valid ? 'experimental' : 'not_evaluated', PB: valid ? keys.reduce((s,k)=>s+card[k],0) : null, PC:null, PH:null, PS:null, PE:null, PL:null, PT:null, suggestedCost:null, efficiency:null};
}
