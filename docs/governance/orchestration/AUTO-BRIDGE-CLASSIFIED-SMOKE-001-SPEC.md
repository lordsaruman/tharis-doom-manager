# AUTO-BRIDGE-CLASSIFIED-SMOKE-001 — validação controlada após diagnóstico classificado

Estado: **draft — execução não autorizada**. Data: 2026-12-12.

## Base comprovada
- Ponte Windows confirmada em execução pelo usuário após atualização pontual da versão `6b9c6fe9e4242141a923f685d4c98e34ceb44703`; 13 testes locais aprovados, 1 ignorado, nenhum erro, PID observado 21728.
- A instrumentação instalada classifica `invalid_patch` em `patchReason` sanitizado: `empty_change`, `unexpected_path`, `invalid_file_type`, `untracked_directory` ou `unsupported_status`. Não registra conteúdo, paths, prompts ou credenciais na evidência.
- Os três pilotos anteriores permanecem bloqueados, com seus locks de reconciliação inalterados. **Não repetir ou liberar** esses trabalhos.
- A versão instalada foi atualizada; porém uma tarefa genérica pós-diagnóstico ainda não concluiu com commit e release de lock. Esta lacuna não é resolvida por testes offline.

## Único trabalho futuro após nova autorização específica
- ID `AUTO-BRIDGE-CLASSIFIED-SMOKE-001`, branch isolada `codex/auto-bridge-classified-smoke-001`, SHA-base `6b9c6fe9e4242141a923f685d4c98e34ceb44703`.
- Apenas `docs/governance/orchestration/automation/AUTO-BRIDGE-CLASSIFIED-SMOKE-001-RESULT.md` poderá ser criado. O documento precisa conter `# AUTO-BRIDGE-CLASSIFIED-SMOKE-001`, `## Objetivo`, `## Evidência` e `AUTO_BRIDGE_CLASSIFIED_SMOKE_001_OK`.
- Somente **uma** execução do Codex local via franquia ChatGPT já existente; não usar API paga, créditos adicionais, fallback pago, recarga ou repetição automática. Não alterar outro arquivo, branch, reserva, CI, main ou serviço.
- Se a execução funcionar: verificar commit, diff limitado a um arquivo, marcador, `exitCode=0`, `verifiedOutput=true`, SHA do GitHub coincidente e lock específico liberado; registrar revisão técnica. Caso falhe: preservar a nova reserva, não repetir, analisar `patchReason` novo sem reexecutar modelo. Se a fila permanecer pronta por falta de watcher, não simular execução manual.
- A tarefa deve ficar `draft`, `automationApproved=false`, `modelInvocationAuthorized=false`, `authorization.maxInvocations=0`, `automationJob.enabled=false` até aprovação humana específica.
- Não criar novos pilotos ou atualizadores antes do resultado desta única atividade. Preservar CIN-02-BETA, Arena, Forja, Effekseer, ERR-003, trabalhos em andamento, regras e homologações.

## Fluxo
ChatGPT confere HEAD e reservas novamente antes da autorização; GitHub publica `ready`; serviço instalado assume autonomamente; Codex executa uma vez; GitHub recebe evidência; ChatGPT revisa. **Este documento não autoriza execução**.
