# AUTO-SERVICE-VALIDATION-002 — validação de continuidade e despacho (preparação)

Estado: **draft / aguardando autorização específica de uma invocação**. Esta especificação **não autoriza** executar Codex, assumir reserva, ativar serviços, efetuar despesas nem alterar branches de desenvolvimento.

## Diagnóstico read-only do serviço instalado
- Evidência já verificada: `automation_service_windows_startup` em `2026-12-12T10:50:22.580Z`; o piloto documental `AUTO-DEV-PILOT-001` foi concluído no commit `59bcfff24ffb905a0a195e76a0fc50f8c8049450` e a fila foi ativada em `2026-12-12T10:53:40.561Z`.
- Evidência ausente: heartbeat posterior ou resposta explícita do processo residente, independentemente de execução do modelo; `automationService.globalRunningVerified=false`.
- O `auto-service.mjs` instalado só informa startup e resultados não ociosos; o loop silencioso não permite distinguir serviço ocioso de serviço parado a partir do GitHub.
- Conclusão: **continuidade não comprovada**. Não chamar Codex, não reiniciar, não reinstalar, não liberar locks de terceiros. Para comprovar uptime em versão futura, introduzir heartbeat periódico read-only com CAS e reconciliação de alterações concorrentes, sem nova chamada ao modelo; isto não é autorizado por este diagnóstico.

## Única tarefa diagnóstica futura, isolada e não funcional
- ID `AUTO-SERVICE-VALIDATION-002`.
- Repositório `lordsaruman/tharis-doom-manager`.
- Branch `codex/auto-service-validation-002` criada exclusivamente, base imutável `0bdc9d14b486627405c58926ccbb647ab27d4ebc`.
- Único arquivo permitido: `docs/governance/orchestration/automation/AUTO-SERVICE-VALIDATION-002-RESULT.md`; arquivo não pode preexistir no início da execução.
- Objetivo: Codex escrever um documento simples com `## Objetivo`, `## Evidência` e literal `AUTO_SERVICE_VALIDATION_002_OK`. Nenhum outro arquivo, teste de aplicação, recurso ou código pode ser alterado.
- Após autorização específica: fila deve passar para `ready` com `automationApproved=true`, `modelInvocationAuthorized=true`, `executionGuards.singleInvocationAuthorized=true`, `authorization.maxInvocations=1`, guards pagos e de retry/merge desativados, `automationJob.type=isolated_patch`, `automationJob.enabled=true` e prompt/marker fechados. Esses campos **permanecem falsos/desativados nesta preparação**.
- O executor Windows ativo deve reivindicar a tarefa via GitHub (sem comando do usuário), executar Codex local somente uma vez na franquia ChatGPT existente, publicar um único commit na branch isolada, informar evidência sanitizada e retornar a `review`, liberando a reserva. Se falhar, bloquear, manter lock e não repetir automaticamente.
- Verificação independente: diff base...commit contém somente arquivo autorizado, marcador confirmado, fila com `exitCode=0`, `verifiedOutput=true`, resultado `review`, lock liberado e nenhum merge.
- Se o watcher não estiver ativo, a tarefa **não será assumida**: não executar alternativa manual como se provasse automação. A ausência de claim não é prova definitiva de desligamento, mas evidencia que não ocorreu despacho observado.

## Restrições
Preservar `main`, Arena, Forja, Cinema, Effekseer, ERR-003 e reservas próprias de outros agentes. Não usar API paga, créditos adicionais, fallback ou recarga; interromper por risco concreto de cobrança. Esta preparação não concede aprovação para produção, merges nem mudanças de configuração Windows.

## Continuidade
Próxima decisão humana: aprovar ou rejeitar especificamente **uma** nova invocação do Codex para `AUTO-SERVICE-VALIDATION-002` após verificação fresca de branch HEAD, reservas e política financeira. Não pedir transporte manual de comandos entre programas.
