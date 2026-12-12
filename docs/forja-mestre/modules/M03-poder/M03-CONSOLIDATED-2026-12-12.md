# M03 — Checkpoint consolidado de evidências (2026-12-12)

**Finalidade:** ponto único de recuperação e revisão de M03, substituindo a sequência de revisões repetitivas por subetapa. Histórico detalhado permanece em `CHECKPOINT.md` e `CONTINUITY.md`; este arquivo não apaga nem reclassifica resultados, não certifica coeficientes, e não representa novo teste.

**Estado canônico preservado:** `STATUS.json` mantém `activeModule:M03`, `next:04.4`, **17/132 subetapas formalmente concluídas**. As etapas 04.1–04.3 permanecem `pending` no registro formal; evidência isolada não é homologação. Todas as 04.4–04.10 abaixo continuam sem crédito formal adicional.

| Etapa | Evidência técnica já existente | Limite / decisão pendente |
|---|---|---|
| 04.4 — PS | Critérios A–F (6/6), CI [48600911510](https://github.com/lordsaruman/tharis-doom-manager/actions/runs/48600911510) `success`; executor PS01–06 | `power:null`, sem coeficientes aprovados; evidência de independência PS/PE e calibração dependem de partidas/homologação. |
| 04.5 — PE | Critérios A–F (6/6), CI [48605499827](https://github.com/lordsaruman/tharis-doom-manager/actions/runs/48605499827) `success`; evidência residual, fontes declaradas, migração V1/V2 | Qualitativo, `power:null`; fontes não autenticadas, pesos não homologados. |
| 04.6 — PL | Critérios A–F (6/6), CI [48606779328](https://github.com/lordsaruman/tharis-doom-manager/actions/runs/48606779328) `success`; ônus, compensação, múltiplos registros | Desconto automático bloqueado; teto histórico 30% não aprovado. |
| 04.7 — Editor de coeficientes | Critérios A–F (6/6), CI [48607912645](https://github.com/lordsaruman/tharis-doom-manager/actions/runs/48607912645) `success`; perfis isolados, histórico, comparação PB/PH, restauração, exportação | Apenas experimental; sem alterar parâmetros oficiais ou custo. |
| 04.8 — Memória de cálculo | Critérios A–F (6/6) conforme `STATUS.json`, CI [48610308378](https://github.com/lordsaruman/tharis-doom-manager/actions/runs/48610308378) `success`; histórico e reprodução documentados | Reprodução experimental baseada em valores registrados; não presume reconstrução de toda a origem ou aprovação oficial. |
| 04.9 — Incerteza | Critérios A–F (6/6), CI [48682978732](https://github.com/lordsaruman/tharis-doom-manager/actions/runs/48682978732) `success`; cenários, proveniência e rejeições | Incerteza descritiva, não probabilidade validada ou autorização para calibrar. |
| 04.10 — Testes matemáticos | Critérios A–F (6/6), mesma CI final [48682978732](https://github.com/lordsaruman/tharis-doom-manager/actions/runs/48682978732) `success`; fronteiras, invariância, sensibilidade | Testes não substituem playtests ou homologação; manter 17/132. |

## Separação obrigatória de decisões

1. **Implementação técnica:** preservar código, fixtures e CIs com SHA já aprovados; testar apenas diffs que alterem comportamento/dependências. Não reexecutar o mesmo conjunto para recontar a mesma evidência.
2. **Calibração/homologação:** PS/PE/PL, coeficientes, limites, custo oficial e novas regras exigem provas e decisão explícita do usuário; encaminhar quantificação cruzada a M05/06.11 e M10/11.6. Nenhuma etapa formal foi fechada neste checkpoint.
3. **Integrações funcionais:** não usar M03 como bloqueio administrativo para implementar recursos não dependentes de coeficientes. M04/05.1 já possui núcleo `src/balance/cost-integration.mjs` read-only e testes históricos; sua **ligação visível à UI com dados experimentais reais** é candidata a próxima entrega, sem substituir o custo manual nem tocar em valores oficiais.

## Próxima entrega funcional escolhida

**FORJA-COST-PREVIEW-05-1-001 — Prévia experimental de custo na Forja.** Objetivo: conectar o núcleo 05.1 existente a um painel identificável de visualização/consulta, mostrando componentes efetivamente disponíveis, campos ausentes e estado `requiresReview`; não fabricar PS/PE/PL nem mudar custo oficial, biblioteca ou Arena. Recuperar status e reservar apenas essa tarefa antes do código. N2 concentrado nos componentes DOM/integração afetados, reutilizando testes de núcleo e regressão não impactada. Publicar somente na Beta após testes pertinentes, conferir a versão servida e solicitar homologação da interface. **Não implementada por esta consolidação.**

## Interdependências e limites de concorrência

- A tarefa existente `FORJA-CARD-LIBRARY-SAVE-001` está em revisão, com integração básica já implementada; não refazer salvamento nem duplicar galeria sem uma falha demonstrada.
- `FORJA-CARD-FIELD-MODE-001` e `FORJA-CREATURE-FRAMES-001` têm entregas na Beta/estado review. A tarefa distinta `PE-ARENA-CREATURE-FIELD-FRAME-001` no repositório `tharis-doom-investor-experience` já trata `fieldImage`; **não reivindicar nem modificar a branch reservada**. Verificar a publicação/integração real e cards oficiais nesse fluxo, não criar uma implementação concorrente.
- `main`, ERR-003, reservas de outros agentes, automação e serviços de execução continuam intactos. Nenhuma nova automação ou despesa é autorizada.

**Checkpoint preparado a partir do HEAD** `a71402f1511cc5c0e17f8d73bd88167c56f6e03e`. Evidências consultadas: `STATUS.json`, `CHECKPOINT.md`, `CONTINUITY.md`, código experimental e CIs listados. Nenhum teste executado nesta consolidação.
