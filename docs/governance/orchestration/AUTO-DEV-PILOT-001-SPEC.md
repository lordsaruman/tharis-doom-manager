# AUTO-DEV-PILOT-001 — especificação de tarefa documental mínima

Estado: **prepared_not_authorized_for_execution**. Data: 2026-12-12.
Fonte: `docs/governance/orchestration/AUTO-PROBE-002-REVIEW-CHECKPOINT.md`.
A criação desta especificação não autoriza chamadas ao Codex, execução, serviços pagos, aprovação automática, merge ou publicação funcional.

## Objetivo da próxima experiência
Comprovar, somente após nova aprovação expressa, que um executor consegue receber uma tarefa controlada, produzir uma alteração real de documentação, publicar um commit limitado à branch isolada e devolver evidências verificáveis para revisão humana.

## Escopo autorizado para preparação (sem execução)
- Repositório: `lordsaruman/tharis-doom-manager`.
- Branch exclusiva: `governance/auto-dev-pilot-001-docs`.
- Artefato de saída **ainda não criado**: `docs/governance/orchestration/automation/AUTO-DEV-PILOT-001-RESULT.md`.
- Conteúdo solicitado futuramente ao Codex: um documento breve em Markdown contendo o identificador da tarefa, uma seção `## Objetivo` e a frase literal `AUTO_DEV_PILOT_001_OK` em uma seção `## Evidência`. Não alterar qualquer outro arquivo.
- Não atualizar o próprio `AUTO-DEV-PILOT-001-SPEC.md`, o manual de regras, a fila, branches funcionais ou assets.

## Pré-condições para qualquer execução futura
1. Aprovação específica do usuário para **uma** invocação de Codex usando login ChatGPT e franquia disponível, sem API paga, créditos extras, fallback, recarga ou mudança de cobrança; abortar em caso de incerteza de custos.
2. Branch e SHA-base confirmados, checkout isolado limpo, nenhuma reserva conflitante para repo+branch; conferir atividades concorrentes sem tocar suas reservas.
3. O executor precisa de implementação própria e revisão do fluxo de patch: o `tick()` validado no AUTO-PROBE-002 executa somente prova read-only e **não implementa ainda** geração de documentos, commits e publicação de evidências de tarefas reais.
4. Reserva exclusiva inserida via transição CAS juntamente com `state=claimed` antes de qualquer edição. A fila global e a experimental permanecem desativadas durante esta preparação; nunca usar `--watch` ou agendador.
5. Lista de caminhos permitidos composta exclusivamente pelo documento de resultado; rejeitar alterações fora dela e qualquer HEAD divergente. Execução em sandbox com acesso mínimo, sem ler segredos, sem credenciais injetadas no prompt e sem acesso a produção.
6. Resultado com commit e diff revisáveis, código de saída, validação de texto literal, estado `review` ou `blocked`, erro sanitizado e liberação controlada de reserva. Conflitos ou falhas ambíguas não geram retry automático.
7. ChatGPT faz revisão independente; usuário decide homologação e eventual merge em etapa separada. Nenhuma publicação automática e nenhum efeito em main, Arena, Forja, Cinema ou Effekseer.

## Critérios de aceite técnico futuros
- Apenas um novo arquivo na branch exclusiva e nenhuma modificação nas demais branches.
- Registro verificável do SHA-base, SHA final, diff e conteúdo esperado, sem transcrição sensível.
- Reserva adquirida e liberada de maneira rastreável, fila novamente desativada e resultado em `review`.
- Falhas preservadas como `blocked`, sem novo modelo ou retomada automática.

## Checkpoint
Esta especificação é um preparativo. Enquanto `AUTO-DEV-PILOT-001` estiver `draft` com `automationApproved=false` e `modelInvocationAuthorized=false`, **nenhuma execução deverá ocorrer**. A reserva operacional é `pending_claim`: não criar lock ativo até a tarefa ser efetivamente autorizada e iniciada. Preservar o histórico AUTO-PROBE-001/002, as reservas de outros módulos e o protocolo ERR-003.

## Implementação preparada do executor — revisão estática de 2026-12-12
- Código isolado: `docs/governance/orchestration/automation/dev-pilot-runner.mjs`. A execução está bloqueada enquanto esta tarefa for `draft` e `modelInvocationAuthorized=false`.
- Recebimento: leitura da fila canônica e do HEAD remoto via GitHub; pré-condições de tarefa, autorização, filial e allowlist; reserva exclusiva adquirida por CAS junto com `state=claimed`.
- Geração: Codex somente quando autorizado, uma vez, em diretório temporário vazio e separado da árvore Git; o script aceita exclusivamente o arquivo de resultado com seções e marcador exigidos.
- Publicação futura: a cópia validada é adicionada a um worktree destacado, commitada e enviada por push normal (sem force) exclusivamente à branch documental; fila recebe SHA, estado `review` e liberação da reserva via CAS; falhas são marcadas `blocked` e mantêm reserva para reconciliação.
- Evidência: código de saída, marcador de validade, SHA do commit ou categoria de erro permitida, sem armazenar resposta bruta do modelo.
- Revisão estática: estrutura de JavaScript verificada por análise sintática sem execução; observados gates de autorização, saída allowlisted, isolamento do diretório, CAS, ausência de auto-retry e ausência de force push.
- Não foram realizados testes de integração com Windows, Git push, sandbox workspace-write ou execução do Codex. A revisão estática não prova seu funcionamento. Não repetir testes homologados anteriores; validar somente o novo fluxo quando houver autorização específica.
- O executor ainda não está instalado no checkout local do Windows. Não existe comando de execução aprovado nesta etapa.
