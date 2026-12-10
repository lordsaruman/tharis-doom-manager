// Forja do Mestre · Fase D · ponte opcional para o motor experimental existente.
// API pública somente leitura; nenhum custo oficial é modificado.
import { evaluate, basePower, thresholds } from './experimental-power.mjs';
import { traitPower, abilityPowerRows, structuredPowerRows, abilityPower } from './power-aggregators.mjs';
import { evaluateDraftPower } from './draft-power-adapter.mjs';
import { formatPowerSummary, formatPowerResult } from './power-panel-presenter.mjs';
import { mountExperimentalPanel } from './experimental-panel.mjs';
import { mountSynergyScenario } from './synergy-scenario.mjs';
if (typeof window !== 'undefined') {
  window.TharisExperimentalPower = Object.freeze({ evaluate, basePower, thresholds, traitPower, abilityPowerRows, structuredPowerRows, abilityPower, evaluateDraftPower, formatPowerSummary, formatPowerResult, mountExperimentalPanel, mountSynergyScenario });
}
