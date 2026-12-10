// Forja do Mestre · Fase D · ponte opcional para o motor experimental existente.
// API pública somente leitura; nenhum custo oficial é modificado.
import { evaluate, basePower, thresholds } from './experimental-power.mjs';
if (typeof window !== 'undefined') {
  window.TharisExperimentalPower = Object.freeze({ evaluate, basePower, thresholds });
}
