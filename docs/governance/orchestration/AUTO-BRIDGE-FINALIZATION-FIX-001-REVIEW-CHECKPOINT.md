# AUTO-BRIDGE-FINALIZATION-FIX-001 — implementação excepcional e revisão técnica

Data: 2026-12-12. **Estado: código publicado em branch isolada; revisão offline realizada; instalação Windows e homologação E2E pendentes.**

## Autorização e governança
- Usuário autorizou explicitamente o **ChatGPT implementar diretamente** a correção, excepcionalmente, sem acionar o Codex, exclusivamente nos dois caminhos listados na especificação e sem tocar em main, Arena, Forja, Cinema, Effekseer, ERR-003 ou reservas.
- Consultados `GLOBAL_POLICY.md`, `ORCHESTRATION.md`, `TASK_QUEUE.json`, `ERROR_PROTOCOL.md`, `AUTO-BRIDGE-FINALIZATION-FIX-001-SPEC.md` e `AUTO-BRIDGE-CLAIM-RECOVERY-PLAN-001.md`.
- Branch exclusiva `codex/auto-bridge-finalization-fix-001`, base `6b9c6fe9e4242141a923f685d4c98e34ceb44703`, HEAD de implementação `da288cbcc916eb630ad39ddf060ec3a02028e4f4`.
- GitHub compare da base até HEAD: `ahead=8`, `behind=0`, **exatamente dois arquivos**:
  1. `docs/governance/orchestration/automation/auto-service.mjs` (blob `8e191cff942bad6b2ccc124a145cce343838ed0a`).
  2. `docs/governance/orchestration/automation/auto-service-finalization.test.mjs` (blob `0af5521c246e6873015a1f88f56c4d404446a7a1`).
- Não houve invocação Codex, merge, publicação em main, reinício do Windows, alteração do serviço instalado ou mudança em reserva/claim pré-existente. Branch do serviço `governance/automation-service-v1` não foi modificada.

## Alterações verificadas
- `finalizeApproved` isola o fechamento da tarefa, relê o SHA da fila antes de cada CAS, confere identidade completa da reserva e owner, repo, branch, SHA-base, autorização e HEAD remoto; tenta novamente **somente o CAS final**, no máximo três vezes, sem repetir `runModel`.
- Atualizações concorrentes de outras tarefas permanecem no snapshot novo, sem sobrescrita.
- Falhas de leitura, mismatch de owner, HEAD remoto ambíguo e escrita final sem confirmação retornam categorias sanitizadas com lock preservado.
- Push com resposta perdida mantém resultado ambíguo e commit SHA para reconciliação, sem segundo push.
- Classificação pós-claim distingue falha de pré-invocação de falha do modelo; erros de journal conservam o lock e são classificados `journal_unavailable`.
- Diário local append-only `%LOCALAPPDATA%/TharisDoom/bridge-job-phases.jsonl`: somente `time`, `taskId`, `owner`, `repo`, `branch`, `baseSha`, `phase` e commit SHA validado. Sem prompt, patch, credencial, stdout ou stderr de Codex. O arquivo só será criado por uma versão instalada e em execução no Windows; **não existe evidência de implantação nesta etapa**.
- Não há recuperação retroativa ou liberação automática dos locks antigos; continua proibido reusar autorizações já consumidas.

## Testes e revisão
- **14 testes de funções auxiliares executados offline** em Linux/Node.js `v22.16.0` com adaptadores in-memory, 14 aprovados, 0 falhas. Cenários: sucesso e lock único, conflito CAS com atualização concorrente, falhas de leitura de fila/HEAD, owner duplicado/trocado, HEAD inesperado, CAS com limite, push com resposta incerta, falha do modelo, `invalid_patch` com `patchReason`, exceção de escrita, schema de fila inválido e sanitização do journal.
- `node --check` na cópia local da rotina de finalização e dos testes offline: aprovado.
- Código **efetivamente publicado** no GitHub teve sintaxe JavaScript conferida por compilação V8 depois da remoção apenas das declarações `import`/`export` (sem execução do watcher). Uma execução isolada da função `finalizeApproved` extraída diretamente do blob publicado verificou um conflito CAS com atualização de outra tarefa: fechou em `review`, preservou atualização concorrente e removeu somente seu lock.
- **Limite de evidência:** a suíte `auto-service-finalization.test.mjs` publicada não foi executada em Node com o módulo completo diretamente obtido do GitHub, pois este ambiente não acessa esse checkout por rede. Os 14 testes foram executados com a mesma lógica de funções isoladas. Não foram executados testes de integração Windows, GH/CAS real ou Codex. A revisão foi feita pelo próprio agente implementador e **não equivale a uma segunda revisão humana independente**.
- Parecer técnico: **correção plausível e testada offline, pronta para revisão de integração e planejamento de implantação isolada, não homologada em produção**.

## Proteções e implantação futura
1. Antes de promover o patch, obter validação da suíte publicada no checkout completo e revisão independente de regressão (incluindo as verificações de Git path já existentes), sem chamar Codex.
2. Conferir fila, HEAD e reservas. Não reiniciar Windows quando houver tarefa `claimed` ou processo local não conciliado; `blocked` com lock de reconciliação também permanece intacto.
3. Sob autorização de implantação separada, publicar os **mesmos dois blobs** na branch-fonte do serviço `governance/automation-service-v1`, em fast-forward, nunca em `main`, preparar um único atualizador seguro com verificações de integridade e guarda de processo, sem reinstalar Codex.
4. Aplicar somente após decisão humana e verificação de janela segura, validar PID, versão e testes offline no Windows. Nenhum piloto automático novo nem gasto adicional é autorizado por este checkpoint.

## Reservas
Permanecem preservados `CIN-02-BETA`, `AUTO-SERVICE-VALIDATION-002`, `AUTO-BRIDGE-PATCH-ENUM-001`, `AUTO-BRIDGE-E2E-FINAL-001`, `AUTO-BRIDGE-CLASSIFIED-SMOKE-001` (este último `blocked`, `needs_reconciliation`, owner `af7918e6-da90-4db9-a405-1d005f2ec1f5`). Novas reservas de outros módulos surgidas concorrente permanecem intocadas.
