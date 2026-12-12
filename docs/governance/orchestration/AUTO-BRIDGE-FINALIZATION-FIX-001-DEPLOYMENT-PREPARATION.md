# AUTO-BRIDGE-FINALIZATION-FIX-001 — revisão final e pacote Windows preparado

Data: 2026-12-12. Resultado: **preparação concluída; atualização NÃO executada, NÃO autorizada para execução nesta etapa**.

## Fontes, revisão e equivalência

- Consultados `GLOBAL_POLICY.md`, `ORCHESTRATION.md`, `TASK_QUEUE.json`, `ERROR_PROTOCOL.md`, especificação e checkpoints de integração.
- Branch de correção `codex/auto-bridge-finalization-fix-001`: HEAD **`da288cbcc916eb630ad39ddf060ec3a02028e4f4`**. Branch instalada/fonte `governance/automation-service-v1`: HEAD **`6b9c6fe9e4242141a923f685d4c98e34ceb44703`**.
- Comparação GitHub `6b9c6fe...da288cbc`: `ahead=8`, `behind=0`, somente dois arquivos no diff:
  1. `docs/governance/orchestration/automation/auto-service.mjs` alterado; blob revisado `8e191cff942bad6b2ccc124a145cce343838ed0a`.
  2. `docs/governance/orchestration/automation/auto-service-finalization.test.mjs` adicionado; blob `0af5521c246e6873015a1f88f56c4d404446a7a1`.
- O código legado do serviço e os demais arquivos da branch estão preservados. **Não houve merge, cherry-pick ou publicação na branch de serviço nesta revisão**.
- Evidência Windows fornecida pelo usuário: `EXPECTED_HEAD=ACTUAL_HEAD=da288cbcc916eb630ad39ddf060ec3a02028e4f4`; testes Node nativos, 28 total, **27 aprovados, 0 falhas, 1 skip** por restrição Windows de symlink; `RESULTADO=PASS_NATIVE_TESTS`. Isso valida testes offline, não funcionamento do watcher em produção.
- Nenhuma invocação Codex, API paga, fallback, recarga ou execução do modelo; nenhum gasto adicional criado pelo procedimento.

## Reserva, riscos e manutenção

- `AUTO-BRIDGE-FINALIZATION-FIX-001` permanece `review`, `modelInvocationAuthorized=false`, `automationJob.enabled=false`, `serviceInstalled=false`.
- `AUTO-BRIDGE-CLASSIFIED-SMOKE-001` permanece `blocked`, `needs_reconciliation`, com owner `af7918e6-da90-4db9-a405-1d005f2ec1f5` e lock ativo. Todos os demais locks de Arena, Forja, Cinema e pilotos anteriores preservados; **não são liberados por uma atualização do executor**.
- A identidade e a duração dos subprocessos devem ser conferidas na própria manutenção; a captura anterior observou watcher PID 21728. Ausência de filhos em um instante não prova ausência de tarefas remotas pendentes. Para evitar sobrepor o código sob um processo vivo, qualquer atualizador deve recusar funcionamento se detectar watcher ativo ou marcador de PID residual.
- Riscos residuais após implantação: rotatividade/permissão do journal `bridge-job-phases.jsonl` no Windows, erro de rede/409 do GitHub, falha de snapshot/HEAD, outro agente alterando fila entre preflight e atualização, commit remoto com resposta perdida. Patch é conservador: preserva lock, nunca reexecuta modelo para conciliar CAS; isso não equivale a E2E validado.
- Outro risco: a versão atual do serviço continua em execução em instalações existentes. **A preparação não autoriza encerrar ou reiniciar qualquer PID**.

## Um único arquivo CMD de atualização em espera

Arquivo entregue nesta conversa, preparado no ambiente de artefatos e verificado quanto ao escopo: `THARIS-ATUALIZAR-FINALIZADOR-SOMENTE-JANELA-SEGURA.cmd`.

Ações do arquivo **somente se futuramente autorizado e executado em janela segura**:
1. Confere Git, GitHub CLI, Node, checkout em `%LOCALAPPDATA%\TharisDoom\automation-service`, branch `governance/automation-service-v1`, HEAD de origem exato `6b9c6fe...` e árvore limpa.
2. Faz leitura da fila GitHub sem escrever nela. Interrompe se qualquer tarefa `agent=codex` estiver `claimed`, se a correção não estiver `review` e desabilitada ou se não puder ler/verificar a fila.
3. Verifica processos `node.exe` do watcher por linha de comando em Win32_Process, e marcador de PID; se encontrar watcher vivo **ou marcador residual**, aborta antes de alterar checkout. Não mata, não reinicia nem inicia processos.
4. Faz clone temporário da branch de revisão, confere HEAD imutável `da288cb...`, executa `node --check` no serviço e teste e `node --test` das duas suítes existentes; qualquer erro aborta.
5. Relê fila/PID imediatamente antes da atualização, exige novamente checkout sem alterações, busca a branch isolada, confere SHA recebido, ancestralidade e diff exclusivamente dos dois arquivos técnicos.
6. Só então aplica fast-forward **local** ao checkout da branch de serviço, confere HEAD e retorna `SOURCE_UPDATED_WATCHER_NOT_RESTARTED`. Não envia nada ao GitHub e **não ativa o watcher**. Uma futura ativação exigirá autorização separada e conferência da instalação.
7. O staging é apagado ao sair; sem alteração de diretórios funcionalmente protegidos, sem Codex, sem merge em `main`, sem desativação de locks.

**Condicional importante:** com o watcher PID 21728 vivo na última observação, a execução futura do CMD deverá retornar `BLOCKED_NO_CHANGE`. Não executar agora. Um estado seguro de serviço parado não pode ser inferido do GitHub nem criado por esta revisão. Se o checkout já tiver sido atualizado por outro agente, o arquivo interrompe por SHA divergente e **não deve ser reutilizado às cegas**.

## Revisão estática do arquivo preparado

- Arquivo local confirmado no ambiente da conversa, CRLF Windows, um único `.cmd`, entrada de testes nativos e checks de origem fixos.
- Inspeção estática: não contém `codex.cmd`, `git push`, `taskkill`, `Stop-Process`, `--repair`, `service-manager.mjs` ou inicializador do watcher.
- Não foi executado sob `cmd.exe` ou no Windows nesta etapa. Falhas em alguma garantia devem bloquear a aplicação, não disparar recuperação automática.
- **Status: pacote preparado, não homologado para execução.** Nenhum processo foi reiniciado, nenhuma reserva modificada, nenhum módulo de jogo alterado.

## Próximo gate

Autorizar separadamente uma janela segura de manutenção do serviço após evidência efetiva de watcher encerrado e ausência de tasks Codex `claimed`. Não revogar locks incertos, repetir Codex, reabrir pilotos antigos ou ativar automação global para passar por este gate. Confirmar antes o estado do GitHub e do Windows.
