# M02 — construtor
03.1–03.15 parciais; 03.16 pendente: biblioteca doméstica e Lady Jocastha. Baseline 138 asserções DOM simulado.

## Escopo
- 03.1 — Interface: pending
- 03.2 — Gatilhos: pending
- 03.3 — Categorias de efeito: pending
- 03.4 — Intensidade: pending
- 03.5 — Alvos e cobertura: pending
- 03.6 — Condições: pending
- 03.7 — Duração e frequência: pending
- 03.8 — Custos de ativação: pending
- 03.9 — Limites: pending
- 03.10 — Múltiplos efeitos: pending
- 03.11 — Condicionais e alternativas: pending
- 03.12 — Texto mecânico proposto: pending
- 03.13 — Modelos reutilizáveis: pending
- 03.14 — Editar e duplicar: pending
- 03.15 — Prévia: pending
- 03.16 — Validar biblioteca e Lady Jocastha: pending

## Recuperação
Consultar ../../CONTINUITY.md, ../../CONTRACTS.md e ../../../balance/HANDOFF.md. Registrar intenção, commits, testes e próxima ação. Homologação exige evidência funcional e integração.

## M02 — Validação estrutural orientativa do Construtor (2026-12-12)

Revisão orientada a funcionalidade, sem recriar as 03.1–03.15 já parciais (138 asserções históricas de DOM simulado). Verificada a lacuna concreta em `index.html`: botão **Validar habilidade** tratava campos opcionais vazios como erro e não identificava categorias obrigatórias, alternativas sem condição e limite explicitamente incompleto. Corrigido para efetuar `refresh()` e distinguir: gatilho técnico reconhecido, categoria principal reconhecida, categorias dos efeitos adicionais ativos, condições para alternativas e limites explicitamente limitados completos. Mensagem de sucesso é apenas **estrutura básica preenchida; validação mecânica e homologação pendentes**, nunca aprovação da regra.

**Implementação:** `fecea10fd3d4656992070cce3a67b8fb6f0959c6`; fixture corrigida em `01c4b4f00e226dd3608c7634fbcd997b9ab130d0`. Primeira CI [49017954278](https://github.com/lordsaruman/tharis-doom-manager/actions/runs/49017954278) falhou em asserção incorreta da própria fixture: existia um efeito adicional sem categoria, e o teste exigia sucesso. Não houve remoção da validação correta. Correção pontual mudou expectativa para exigir categoria de efeito adicional; CI de correção [49018070520](https://github.com/lordsaruman/tharis-doom-manager/actions/runs/49018070520) disparada automaticamente (registrar aprovação somente após consulta conclusiva).

**Limites e concorrência:** `abilityBuilderDraftV1` permanece no rascunho; não alterados coeficientes, custo, motor de regras, cartas existentes, Biblioteca GitHub (tarefa externa `LIBRARY-GITHUB-001`), main, ERR-003, reservas ou UX. A validação é estrutural/descritiva e não substitui homologação de habilidades reais nem integração Lady Jocastha (03.16). `STATUS.json`: 17/132; M02 continua 03.1–03.16 formalmente pendente. HEAD consultado: `01c4b4f00e226dd3608c7634fbcd997b9ab130d0`.
