import { evaluateBase } from './power-engine.mjs';
const number = value => typeof value === 'number' ? value : typeof value === 'string' && /^\d+$/.test(value.trim()) ? Number(value) : null;
export function evaluateForgeDraft(draft = {}) {
  return evaluateBase({type:draft['Tipo de Carta'], attack:number(draft['Ataque']), defense:number(draft['Defesa']), life:number(draft['Vida'])});
}
