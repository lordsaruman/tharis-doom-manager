# AUTO-BRIDGE-CLAIM-RECOVERY-PLAN-001 — análise de tick_error_no_retry e plano de reconciliação

Data: 2026-12-12. Classificação: **investigação estática com evidências GitHub/Windows, sem execução e sem autorização de desbloqueio ou reinício**.
Escopo: `AUTO-BRIDGE-CLASSIFIED-SMOKE-001`, owner `af7918e6-da90-4db9-a405-1d005f2ec1f5`; preservar todos os outros módulos, tarefas e reservas.

## Evidência confirmada

- Commit `b95b26a71b1a7d5ad520814f9f696d89a7b43f96` autorizou uma invocação local para a branch isolada `codex/auto-bridge-classified-smoke-001`, base `6b9c6fe9e4242141a923f685d4c98e34ceb44703`.
- Commit canônico `d3ec5d0ecade14f85bf1e2bb181e6171c7438022` às `2026-12-12T12:12:42Z` registrou `ready → claimed` e um lock exclusivo do owner acima.
- A captura Windows de `09:52:45 -03:00` mostrou exatamente um watcher identificado, PID `21728`, sem descendentes visíveis na leitura pontual; registrou `2026-12-12T12:14:31.357Z tick_error_no_retry` (cerca de 109 segundos após o claim). Isso prova uma exceção inesperada em uma iteração do watcher, **não** que a causa tenha sido o Codex, o GitHub ou uma fase específica.
- Commit canônico `10a61beafc751199d96aa498cd5feef084d21c4a` às `2026-12-12T12:13:31Z`, 49 segundos após o claim, escreveu metadados de outra tarefa na mesma `TASK_QUEUE.json`; este é um **evento concorrente real**, mas não comprova colisão CAS na finalização.
- A revisão da fila posterior mantém `state=claimed`, `reservation.lockActive=true`, owner inalterado, sem `evidence`, `errorCode` ou `patchReason`. O HEAD remoto da branch estava no base; documento de resultado ausente no GitHub.
- O diagnóstico classificado instalado usa os mesmos blobs do Codex revisado; os testes Windows previamente registrados foram 13 pass, 0 fail, 1 skip, mas não incluem recuperação de falhas de transporte ou CAS pós-claim.

## Análise direta do código `auto-service.mjs` (`governance/automation-service-v1`, blob e40a8d16dbd44541506def0767e3212da71b1c19)

### Caminhos em que a reserva fica claimed sem fechamento

1. **Primeiro CAS completa a reivindicação** em `runApproved(t, initial)`; após isso a tarefa tem lock exclusivo. Não existe diário durável da fase local nem ID de execução local além do owner na fila.
2. Após `runModel`, os comandos `getSnapshot()` e `remoteHead(t)` são executados **fora** do `try/catch` que monta o `evidence`. Falha transitória de `gh api`, credencial/permissão, limite de tempo ou JSON inválido provoca exceção, sobe até `loop()`, grava apenas `tick_error_no_retry` e não finaliza a fila. Isto é comportamento **demonstrável no fluxo do código**, mas não sua ocorrência específica.
3. `exclusiveOwner(last.queue,t,owner)` ou a comparação de HEAD pode falhar após o modelo; `runApproved` lança `AMBIGUOUS_OUTCOME_KEEP_LOCK`. O watcher registra apenas `tick_error_no_retry`. É intencional preservar o lock se houve alteração inesperada ou publicação cujo resultado ficou ambíguo.
4. No CAS final, se outro processo alterou `TASK_QUEUE.json`, `cas(last.sha,finished)` retorna `false` (409/422) e `runApproved` lança `FINAL_CAS_FAILED_KEEP_LOCK`. **Não existe reler/rebase/repetir apenas a escrita** após verificar o mesmo owner e HEAD. Uma atualização de outra tarefa na mesma fila pode assim deixar a tarefa permanentemente `claimed`, embora o modelo tenha terminado. A escrita concorrente às 12:13:31 é candidata temporal, não atribuição causal comprovada.
5. Erros de `getSnapshot()` ou `remoteHead()` dentro do pré-check são convertidos em `model_failed` pelo `catch` genérico, mesmo sem o modelo ter sido executado; se a leitura final também falhar, a fila não registra nem isso. As evidências atuais não distinguem execução ausente, falha do modelo ou falha de confirmação.
6. A função `runModel` limpa o workspace temporário no `finally`; não persiste inventário sanitizado, fase final nem commit local antes da publicação. Ao retornar apenas `claimed`, não se pode reconstruir do GitHub quantas ações foram realizadas ou o motivo da exceção, e **é proibido reutilizar a autorização**.

### Restrições do observável

O log grava uma categoria fixa `tick_error_no_retry` e não expõe a origem de `Error` do watcher; `patchReason` só existe se a rotina conseguiu finalizar `runApproved` com `invalid_patch` e salvou `evidence`. Não obter `patchReason` aqui não invalida a instrumentação de patch: a exceção pode ter ocorrido fora desse caminho.

## Plano seguro — **sem execução por este documento**

**Fase A — preservar e coletar, read-only.**
1. Manter `claimed`, owner e lock intactos. Não invocar Codex, não reiniciar, não instalar, não repetir task.
2. Conferir por GitHub HEAD, árvore/diff da branch, fila SHA/owner e commits desde o claim. Coletar localmente apenas por observação se o watcher PID ainda vive, se há subprocessos (incluindo Codex), se o marcador PID corresponde e se há estados temporários ou commits locais residuais; não apagar nem mover esses arquivos. Sanitizar saída para não expor dados de usuário, segredos, prompt nem stdout/stderr do modelo.
3. Classificar a situação em: `unresolved_process` (processo/fase incertos), `no_remote_commit` (branch ainda no base), `remote_commit_matching` (branch avançou em único arquivo e marcador), `remote_head_mismatch` (mutação inesperada) e `transport_or_cas_failure` (erro com evidência direta). **Ausência de filhos em uma única captura não prova que nenhuma invocação ocorreu.**

**Fase B — preparar correção do finalizador, em branch separada, após aprovação do escopo.**
1. Antes de invocar o modelo, persistir somente `owner`, `taskId`, `branch`, `baseSha` e fase categórica local; após execução, guardar `exitCode`, categoria de erro, marcador verificado, `commit` e estado do push, sem prompt, patch, caminhos inesperados ou credenciais. Gravação segura com permissão local restrita.
2. Encapsular `getSnapshot`, `remoteHead` e CAS de fechamento com categorias sanitizadas (`final_read_failed`, `final_head_ambiguous`, `final_owner_mismatch`, `final_cas_conflict` etc.). Nunca tratar retry de escrita como autorização para repetir o modelo.
3. Para conflito **apenas da escrita final**, permitir tentativas curtas, limitadas e condicionadas a nova leitura do SHA da fila e à igualdade exata de `taskId`, owner, lock, HEAD e evidência já produzida. Reconstruir o patch de finalização em cima da fila fresca, preservando atualizações concorrentes de outras tarefas. Se qualquer condição falhar, **parar** e manter lock.
4. Na ausência de confirmação do push, verificar HEAD remoto e o commit/arquivo permitido antes de decidir `review`; se ambíguo, manter lock. Nunca fazer push ou commit duplicado durante reconciliação.
5. Testes offline com adaptadores GitHub simulados: atualização concorrente de outra tarefa entre snapshot e CAS final; falha de leitura após modelo; mudança de owner; HEAD remoto inesperado; CAS 409/422; push remoto bem-sucedido com perda de confirmação; modelo falha com lock preservado. Verificar **zero novas chamadas ao modelo** em todos os caminhos de recuperação.

**Fase C — reconciliação humana com gates explícitos, não automática.**
1. Somente após evidência de que a execução específica terminou e não há subprocessos/jobs ou push pendentes, solicitar decisão humana para reconciliar **apenas** o lock dessa tarefa, em transição CAS documentada; não há expiração por tempo.
2. Se houver commit remoto válido e fase comprovada, registrar evidência e revisão independente. Se não houver commit e o executor estiver comprovadamente encerrado, registrar falha/ambiguidade sanitizada como `blocked`; eventual desbloqueio requer autorização separada e conferência do owner, sem mudar a autorização consumida.
3. Não tocar locks `AUTO-SERVICE-VALIDATION-002`, `AUTO-BRIDGE-PATCH-ENUM-001`, `AUTO-BRIDGE-E2E-FINAL-001` ou `CIN-02-BETA`.
4. Implantações futuras exigem revisão independente e janela de manutenção sem `claimed` do Codex. Nenhuma nova validação E2E deve anteceder o fechamento do incidente.

## Decisão desta investigação

**Causa raiz exata da execução de 12/12: não estabelecida**. Os caminhos de leitura/HEAD/CAS pós-claim que abandonam o fechamento com lock ativo são defeitos de resiliência verificáveis no código. A alteração concorrente na fila é real; sua participação na falha permanece hipótese.

Nenhum Codex, reinício, atualização do serviço, liberação de lock, merge ou novo piloto foi autorizado ou executado nesta análise. Preservar `main`, Arena, Forja, Cinema, Effekseer, ERR-003 e todas as reservas.
