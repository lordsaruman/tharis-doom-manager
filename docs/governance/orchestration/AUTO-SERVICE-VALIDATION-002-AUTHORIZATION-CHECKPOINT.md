# AUTO-SERVICE-VALIDATION-002 — autorização específica e checkpoint

Data: 2026-12-12. Status da preparação: **autorizado para uma única execução local**, sem invocação remota pelo ChatGPT.

## Evidência e escopo
- Origem: autorização explícita do usuário no ChatGPT, limitada a uma única invocação do Codex local com autenticação pela franquia da assinatura ChatGPT.
- Commit da transição canônica `draft → ready`: `cc27c7425c9165342baa5649be798d49f0d308b3`, documento `docs/governance/orchestration/TASK_QUEUE.json` em `governance/multiagent-v1`.
- Branch isolada existente: `codex/auto-service-validation-002`. HEAD previamente conferido: `0bdc9d14b486627405c58926ccbb647ab27d4ebc`.
- Resultado permitido exclusivamente: `docs/governance/orchestration/automation/AUTO-SERVICE-VALIDATION-002-RESULT.md`; comprovadamente ausente antes da autorização.
- Conteúdo obrigatório: `## Objetivo`, `## Evidência` e `AUTO_SERVICE_VALIDATION_002_OK`.
- `automationJob.type=isolated_patch`, `automationJob.enabled=true`, `automationApproved=true`, `modelInvocationAuthorized=true`, `maxInvocations=1`, `executionGuards.singleInvocationAuthorized=true`.
- API paga, créditos adicionais, fallback pago, recarga automática, novas tentativas, merge automático, alterações de main e serviço Windows remoto permanecem proibidos.
- Na verificação anterior ao despacho não existia lock para a nova branch. Reservas da Arena, Forja e Cinema foram preservadas; nenhuma nova reserva foi reivindicada manualmente pelo ChatGPT.
- A fila central estava `automationEnabled=true`; último heartbeat de inicialização do serviço foi `2026-12-12T10:50:22.580Z`. Como não há heartbeat periódico, não foi comprovado uptime contínuo.

## Critério de homologação
O serviço local precisa descobrir autonomamente a tarefa `ready` no GitHub, adquirir a reserva via CAS, invocar o Codex uma única vez, criar exclusivamente o documento permitido, publicar um commit somente na branch isolada e devolver `review` com `exitCode=0`, `verifiedOutput=true`, SHA de commit e lock liberado. Verificar o diff exato e os registros do GitHub. Nenhuma execução manual de substituição comprova este teste.

## Conduta se não houver processamento
Não assumir que o Windows está ligado, não iniciar serviço a partir deste chat, não executar Codex remotamente, não repetir tarefa, não liberar lock ambíguo. O próximo passo é diagnóstico somente das evidências efetivas; a ausência de `claimed` ou `review` não autoriza contornar a reserva ou repetir invocação.

## Integridade
Preservar `main`, Arena, Forja, Cinema, Effekseer, ERR-003, progresso e homologações. Produção e demais tarefas exigem autorizações separadas.
