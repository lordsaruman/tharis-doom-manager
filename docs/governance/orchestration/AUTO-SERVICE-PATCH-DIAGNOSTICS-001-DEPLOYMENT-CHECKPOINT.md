# AUTO-SERVICE-PATCH-DIAGNOSTICS-001 — implantação pontual preparada

Data: 2026-12-12. Status: **código preparado na branch-fonte; aplicação no Windows ainda não comprovada**.

## Fontes e verificação independente
- Consultados `GLOBAL_POLICY.md`, `ORCHESTRATION.md`, `TASK_QUEUE.json`, `ERROR_PROTOCOL.md`, revisão de AUTO-BRIDGE-E2E-FINAL-001 e evidência de AUTO-SERVICE-PATCH-DIAGNOSTICS-001.
- Branch revisada `codex/auto-service-patch-diagnostics` em `c2b01ad246ac09fd5765cfa32c5dc02a150d9b7e`, descendente direta de `2ca7d9410d3d6ae51730c0bfe6e4d15952ee364a`; comparação histórica: `ahead_by=2`, `behind_by=0`. Além dos dois arquivos técnicos, a branch de revisão contém somente dois documentos de evidência.
- Evidência de testes Windows previamente registrada pelo Codex: 13 aprovados, zero falhas, um skip por permissão para symlink; exitCode 0, testes offline no Node v26.14.0. **Não é prova de funcionamento E2E nem de execução dos testes nesta sessão.**
- Sem tarefas Codex em `claimed` nem tarefas automáticas autorizadas em `ready` na leitura de pré-manutenção. Locks preservados: `CIN-02-BETA`, `AUTO-SERVICE-VALIDATION-002`, `AUTO-BRIDGE-PATCH-ENUM-001`, `AUTO-BRIDGE-E2E-FINAL-001`.
- Branch de serviço `governance/automation-service-v1`: base `2ca7d9410d3d6ae51730c0bfe6e4d15952ee364a`. Foram copiados **somente** os dois arquivos técnicos revisados, via SHA de blob:
  - `docs/governance/orchestration/automation/auto-service.mjs` → blob `e40a8d16dbd44541506def0767e3212da71b1c19`, commit `68d8046575217627ec44e91dc1bcbbe25587ef66`.
  - `docs/governance/orchestration/automation/auto-service-paths.test.mjs` → blob `3a297b413974e5d6ad81f6e08e1067b3522a7b89`, commit `6b9c6fe9e4242141a923f685d4c98e34ceb44703`.
- GitHub `compare` base...fonte preparada: ahead 2, behind 0, **exatamente os dois arquivos autorizados**, nenhum outro módulo alterado. Nenhum merge na `main`.

## Procedimento Windows único
- Arquivo entregue: `THARIS-ATUALIZAR-DIAGNOSTICO-CLASSIFICADO-UMA-VEZ.cmd` (artefato desta conversa, não incorporado ao repositório).
- O procedimento verifica ferramentas, branch e HEAD local `2ca7d94...`, worktree limpa, ausência de trabalho Codex em `claimed` e de novas tarefas automáticas em `ready`, locks bloqueados preservados, HEAD remoto exato `6b9c6fe...`, fast-forward e diff limitado a dois arquivos.
- Em seguida atualiza a cópia local por fast-forward, executa `node --check` e `node --test` **sem chamar Codex**. Só após testes aprovados e segunda leitura da fila invoca `service-manager.mjs --repair`, que possui verificações de PID e proteção contra restart inseguro. O script tenta confirmar identidade do PID final pelo Windows. Na primeira divergência, interrompe com classe de erro sanitizada e **não repete automaticamente**.
- O script foi preparado e inspecionado estaticamente; **não executado no Windows nesta sessão**. Uma solicitação de reinício ou status de teste não substitui evidência real. Não reinstala Codex, não aciona modelos, não libera locks e não mexe no GitHub além de leituras/fetch.
- Essa atualização apenas adiciona categorias de falha sanitizadas (`patchReason`) e verificações associadas; não resolve necessariamente a causa material de `invalid_patch` nos três trabalhos anteriores.
- Nenhuma nova execução E2E autorizada. Não reutilizar tarefas bloqueadas nem suas reservas, não alterar main, Arena, Forja, Cinema, Effekseer, ERR-003 ou configurações de cobrança.

## Continuidade
O único passo local necessário é executar o arquivo uma vez no Windows, quando não houver trabalho Codex concorrente. Conferir saída completa, identidade do serviço e versão `6b9c6fe...`; se bloquear, conservar o estado e diagnosticar o bloqueio sem rerun. Para capturar a causa de `invalid_patch` será necessária **uma nova tarefa individualmente autorizada no futuro**, nunca um reenvio de tarefas antigas.

## Evidência Windows fornecida após a execução
- O usuário enviou captura da execução pontual em 2026-12-12. A janela mostrou `QUEUE_PREFLIGHT_OK`, `git fetch` da branch `governance/automation-service-v1`, e atualização fast-forward de `2ca7d94` para `6b9c6fe`, modificando exatamente os dois arquivos técnicos.
- Saída local de testes: 14 testes, 13 aprovados, 0 falhas, 1 ignorado (permissão Windows para criar link simbólico), `duration_ms=2587.4044`.
- Saída de versão `SOURCE_VERSION_OK=6b9c6fe9e4242141a923f685d4c98e34ceb44703`.
- O atualizador exibiu `THARIS_BRIDGE_START_REQUESTED`, `PROCESS_VERIFIED_PID=21728`, `THARIS_DIAGNOSTICS_SERVICE_UPDATED_AND_RUNNING` e `THARIS_DIAGNOSTICS_UPDATE_COMPLETED`. Isso evidencia processo residente identificado e checkout atualizado no momento da captura, **não continuidade permanente**.
- A captura informou que nenhum job Codex foi executado pelo atualizador e nenhum lock alterado. Leitura posterior da fila GitHub manteve `AUTO-SERVICE-VALIDATION-002`, `AUTO-BRIDGE-PATCH-ENUM-001` e `AUTO-BRIDGE-E2E-FINAL-001` bloqueados com locks próprios, e `CIN-02-BETA` preservado.
- **Limite:** a atualização não soluciona retroativamente o motivo de `invalid_patch` nem produz commit E2E. A origem exata das falhas anteriores continua desconhecida. A nova versão possibilita registrar `patchReason` sanitizado em futura execução autorizada, sem reexecutar pilotos antigos.
