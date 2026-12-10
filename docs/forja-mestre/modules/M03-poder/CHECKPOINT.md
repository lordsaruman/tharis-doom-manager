# M03 — poder
PB, PC, PH experimentais parciais; commit 889b9afbf6863aba9658c360e8b65078d6ff80a2. Próximo 04.4 PS; 138 regressões e 6 verificações anteriores.

- 04.1 — PB: pending
- 04.2 — PC: pending
- 04.3 — PH: pending
- 04.4 — PS: pending
- 04.5 — PE: pending
- 04.6 — PL: pending
- 04.7 — Editor de coeficientes: pending
- 04.8 — Memória de cálculo: pending
- 04.9 — Incerteza: pending
- 04.10 — Testes matemáticos: pending

Consultar ../../CONTINUITY.md, ../../CONTRACTS.md e ../../../balance/HANDOFF.md. Registrar intenção, commits, testes e próxima ação.

## Fase D — extração técnica incremental (2026-12-10)
- Ponte ES module `src/balance/experimental-power-loader.mjs` para `evaluate`, `basePower` e `thresholds` existentes.
- `index.html` usa o módulo se carregado e preserva a implementação inline idêntica como fallback.
- Conferência estática: implementações inline e módulo coincidem antes da alteração.
- Contratos `experimentalPowerV1` e `abilityBuilderDraftV1` preservados; custo oficial intocado.
- HTML secundário já era divergente e não foi sobrescrito.
- Browser e DOM reais pendentes. Nenhuma nova subetapa formal homologada.
- Próximo: separar PC/PH e validar navegador antes de remover fallback.
