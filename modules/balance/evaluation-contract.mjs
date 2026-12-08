import { evaluateBase } from './power-engine.mjs';
export function createEvaluation(card, rulesVersion, scenario=null) {
  if (!card || typeof card !== 'object' || Array.isArray(card)) throw new TypeError('Carta inválida');
  if (typeof rulesVersion !== 'string' || !rulesVersion.trim()) throw new TypeError('Versão de regras ausente');
  if (scenario !== null && (typeof scenario !== 'object' || Array.isArray(scenario))) throw new TypeError('Cenário inválido');
  for (const k of ['attack','defense','life']) if (card[k] !== undefined && card[k] !== null && (!Number.isInteger(card[k]) || card[k]<0 || card[k]>10)) throw new RangeError('Atributo inválido: '+k);
  if (card.type !== undefined && typeof card.type !== 'string') throw new TypeError('Tipo inválido');
  const balanceReport=evaluateBase(card);
  return {contractVersion:'0.1',rulesVersion,matrixVersion:balanceReport.matrixVersion,card:{...card},scenario,balanceReport};
}
