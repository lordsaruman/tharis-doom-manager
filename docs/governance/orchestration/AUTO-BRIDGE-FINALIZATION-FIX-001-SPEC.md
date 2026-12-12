# AUTO-BRIDGE-FINALIZATION-FIX-001 — correção do fechamento pós-claim

Status: **draft técnico, não autorizado para execução**. Data: 2026-12-12.

## Origem e contexto
- Plano canônico: `AUTO-BRIDGE-CLAIM-RECOVERY-PLAN-001.md`.
- Incidente que **não deve ser retomado automaticamente**: `AUTO-BRIDGE-CLASSIFIED-SMOKE-001`, `claimed` com owner `af7918e6-da90-4db9-a405-1d005f2ec1f5`, sem resultado. Não modificar sua fila, lock, branch ou autorização.
- `tick_error_no_retry` após o claim pode advir de leitura de fila/HEAD fora do try-catch, resultado remoto ambíguo ou CAS final concorrente; a exceção efetiva não foi observada. O commit concorrente `10a61beafc751199d96aa498cd5feef084d21c4a` não prova colisão.
- Branch de implementação separada: `codex/auto-bridge-finalization-fix-001`, SHA-base `6b9c6fe9e4242141a923f685d4c98e34ceb44703`, derivada exclusivamente de `governance/automation-service-v1`, sem tocar `main`.
- Esta é uma **correção de resiliência**, não um novo piloto nem licença para chamar o modelo. Nenhuma atualização da instalação Windows nesta fase.

## Implementação proposta ao Codex sob autorização futura
Arquivos permitidos:
1. `docs/governance/orchestration/automation/auto-service.mjs` — reparar caminho de finalização.
2. `docs/governance/orchestration/automation/auto-service-finalization.test.mjs` — testes offline determinísticos.

### Regras obrigatórias
- Separar fases: `preflight`, `claimed`, `model_started`, `model_finished`, `commit_created`, `push_attempted`, `final_verification`, `final_cas`, `review`/`blocked`; registrar só categorias e metadados mínimos do job (sem stdout, prompts, segredos, tokens, conteúdo de arquivos).
- Após `claimed`, tratar as leituras `getSnapshot()`, `remoteHead()` e as transições de CAS sem perder a evidência disponível. Exceções devem ser registradas como categoria sanitizada e manter lock em resultados ambíguos; nenhum timeout pode remover lock.
- Reconciliar **somente escrita final** após conflito CAS, com limite pequeno e estrito: sempre reler fila, garantir mesmo ID, mesmo owner, único lock, mesma branch/base, autorização consumida e HEAD compatível; reconstruir alteração sobre fila nova sem sobrescrever mudanças de outras tarefas. **Nunca reexecutar `runModel`** na recuperação da escrita.
- Considerar um push cujo resultado se perdeu: sem confirmação de SHA/HEAD/documento, manter resultado ambíguo e lock ativo; não criar commit/push duplicado.
- Se falha pré-invocação for demonstrada, não declarar `model_failed` sem que o modelo tenha sido iniciado. Preservar diagnóstico de `invalid_patch` e `patchReason`.
- A tarefa `AUTO-BRIDGE-CLASSIFIED-SMOKE-001` já reservada não será recuperada automaticamente pelo código novo sem autorização de reconciliação individual.
- Evitar alteração das proteções financeiras, escopo de repositórios, allowlists, proteção de `main`, sem merge e sem reinício Windows.

### Testes offline obrigatórios (sem modelo nem rede)
1. Atualização de outra tarefa entre `getSnapshot` e CAS final: fechar corretamente, sem perder atualização concorrente.
2. Erros de leitura da fila e do HEAD após modelo; registrar categoria sem perder lock e sem nova chamada ao modelo.
3. Owner/lock alterado ou duplicado: impedir finalização.
4. HEAD remoto inesperado: recusar retorno como sucesso.
5. CAS 409/422 repetido: parar após limite sem novo modelo.
6. Push executado mas resposta perdida: não repetir commit/push.
7. `model_failed` e `invalid_patch` classificados preservam lock e evidência.
8. Validar que a rotina de recuperação provoca **zero novas invocações de `runModel`**.

## Critérios de conclusão
- Diff exatamente nos dois arquivos permitidos, testes offline comprovados, commit em branch isolada e revisão independente. Sem implantação, merge, repetição de piloto ou liberação de reserva.
- Uma nova autorização humana específica será necessária antes de habilitar esta tarefa no GitHub; `draft`, `automationApproved=false`, `modelInvocationAuthorized=false`, `authorization.maxInvocations=0` e `automationJob.enabled=false`.
- **Gate adicional:** enquanto qualquer tarefa Codex de ponte estiver `claimed` sem reconciliação, não despachar a tarefa via executor atual: isso poderia concorrer com trabalho indefinido. Preparar apenas.

Preservar Arena, Forja, Cinema, Effekseer, ERR-003, todas as reservas e `main`.

## Atualização de estado durante a preparação
A tarefa `AUTO-BRIDGE-CLASSIFIED-SMOKE-001` passou de `claimed` a `blocked` em transição concorrente do GitHub. Evidência: `errorCode=tick_error_no_retry`, `status=unknown_outcome_after_claim`, `codexInvocationConsumed=unknown`, sem resultado remoto, com `reservation.status=needs_reconciliation` e **lock ativo**. Este estado é um registro conservador da incerteza, não prova de que a invocação foi ou não consumida. A tarefa de correção permanece apenas rascunho e não pode ser despachada sem avaliação de segurança específica.
