# AUTO-BRIDGE-PATCH-ENUM-001 — checkpoint da autorização de execução local

Data: 2026-12-12. Autorização do usuário: **uma única invocação do Codex no Windows, utilizando somente a franquia ChatGPT já existente**. Sem API paga, créditos extras, fallback, recarga, merge ou reexecução.

## Governança e preflight
- Documentos canônicos consultados: `GLOBAL_POLICY.md`, `ORCHESTRATION.md`, `TASK_QUEUE.json`, `ERROR_PROTOCOL.md`, especificação AUTO-BRIDGE-PATCH-ENUM-001 e estado da tarefa bloqueada AUTO-SERVICE-VALIDATION-002.
- Branch isolada `codex/auto-bridge-patch-enum-001`, derivada do serviço `governance/automation-service-v1`, **não da main**.
- O verificador instalado apresentava um erro conhecido em arquivos novos: `git status --porcelain -z` pode reportar `?? docs/` no lugar de um caminho completo. Para impedir repetir esse bloqueio na própria correção, foi criado apenas o placeholder de teste `docs/governance/orchestration/automation/auto-service-paths.test.mjs` no commit `353ad1410bf943066dd791e969f1958f849b515d`. Ele é um *marcador rastreado*, não testes implementados.
- Novo SHA-base imutável da tarefa: `353ad1410bf943066dd791e969f1958f849b515d`, conferido via referência GitHub antes do despacho. Arquivo `auto-service.mjs` não foi editado na preparação.
- A tarefa foi colocada de `draft` em `ready` pela fila central no commit `8fceb861cc9249631c6a1281cd4cf2e1008dcce7`, `automationApproved=true`, `modelInvocationAuthorized=true`, `executionGuards.singleInvocationAuthorized=true`, `authorization.maxInvocations=1`, `automationJob.enabled=true`.
- Autorização exclusiva de alterar `docs/governance/orchestration/automation/auto-service.mjs` e substituir placeholder `docs/governance/orchestration/automation/auto-service-paths.test.mjs` por testes determinísticos.
- Mantido `AUTO-SERVICE-VALIDATION-002` em `blocked` com `needs_reconciliation` e lock ativo. CIN-02 igualmente reservado; demais módulos intocados. Não reconciliar nem liberar locks de terceiros.
- O ChatGPT **não invocou Codex nem iniciou serviço**. O watcher local pode detectar a tarefa pela fila GitHub, mas a execução só será comprovada por `claimed` e evidência posterior. Sem repetição automática, sem novas despesas e sem mexer na instalação Windows.

## Aceite
Verificar transição `ready → claimed → review`, resultado `exitCode=0` e `verifiedOutput=true`, diff somente nos dois arquivos permitidos, testes locais comprovados e lock próprio liberado. Se `blocked`, manter lock, investigar sem nova invocação. Não integrar à versão instalada nem em `main` sem revisão posterior.
