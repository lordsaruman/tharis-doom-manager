# AUTO-BRIDGE-FINALIZATION-FIX-001 — última revisão do procedimento Windows

Data: 2026-12-12. **Arquivo preparado e inspecionado; não executado.** Escopo: corrigir o mecanismo de manutenção do watcher, sem novos pilotos ou testes Codex.

## Evidência e motivo da revisão
- Captura do usuário do procedimento anterior: `RESULTADO=BLOCKED_CODEX_PROCESS_ACTIVE`, `ATTENTION=WATCHER_UNTOUCHED_NO_CHECKOUT_UPDATE`, `ExitCode=1`. O procedimento anterior bloqueou sem modificar o checkout.
- Inspeção direta de `THARIS-MANUTENCAO-UNICA-PONTE-PROTEGIDA.cmd` revelou que o filtro buscava a palavra `codex` em *qualquer* `cmd.exe`, inclusive a linha de comando da própria janela que executa arquivo com `CODEX` no nome. **É uma causa estrutural comprovada de possível falso positivo; não há captura do PID que prove se foi a causa exclusiva da ocorrência.**
- O mesmo script exigia que o arquivo `codex-bridge.pid` desaparecesse após `Stop-Process`. No Windows, parada forçada pode não disparar o handler Node de limpeza. Isso é risco de interrupção injustificada, não comprovação de ocorrência no sistema do usuário.
- A governança canônica V4, fila, HEADs e checkpoint foram relidos. Na leitura, nenhum agente Codex em `claimed`; tarefas ChatGPT de Cinema e Arena em `claimed` e reservas antigas preservadas. O estado local real do watcher ou de processos Codex **não pode ser confirmado remotamente**.
- O patch do finalizador permanece no commit imutável `da288cbcc916eb630ad39ddf060ec3a02028e4f4`, com dois blobs autorizados `8e191cff942bad6b2ccc124a145cce343838ed0a` e `0af5521c246e6873015a1f88f56c4d404446a7a1`; service branch no commit `6b9c6fe9e4242141a923f685d4c98e34ceb44703`. Os 27/28 testes Node aprovados foram reutilizados e **não repetidos**.

## Arquivo único corrigido
- `THARIS-IMPLANTAR-PONTE-CORRECAO-FINAL.cmd`, entregue nesta conversa, **10.136 bytes**, SHA-256 `6c566b10d5c0a7a7ee7d8f780568f021c148092068305a9cdb200b3f7488fd9d`.
- Revisão estática realizada no arquivo realmente criado: CRLF, primeiro byte `@` sem BOM, duas ocorrências do delimitador (usa `LastIndexOf`), HEAD/base/blobs fixos, operações GitHub `gh api` apenas leitura, `git fetch` e `git merge --ff-only` somente locais, nenhuma chamada a `codex`, `git push`, `git reset` ou repetição de testes Node.
- Filtro de processos deixa de procurar `codex` em `cmd.exe` genérico; detecta executável real Codex, Node rodando `codex.js/mjs` e qualquer processo filho do watcher. Em caso de processo real/incerto: recusa a manutenção sem encerrar nada. Outras sessões CMD independentes não causam bloqueio só por ter `codex` no título/comando.
- Antes de parar: confirma única instância, PID e `CreationDate` do watcher, marcador PID consistente, checkout limpo/base, HEAD remoto da correção e da origem, paths/blobs revisados, ausência de tarefa Codex `claimed` ou elegível `ready`, HEAD dos incidentes remotos incertos e locks preservados. Revalida após o staging.
- Após confirmar parada do único PID autorizado, verifica watcher ausente; se marcador residual ainda contém **exatamente** o PID encerrado e esse PID não existe, remove **somente o marcador residual**. Nunca remove locks da fila; nunca encerra Codex.
- Revalida fila e checkout, avança apenas o branch local `governance/automation-service-v1` via `--ff-only`, verifica os dois blobs e inicia um único watcher. Sucesso exige marcador e PID novo. Falhas pós-parada requerem conciliação humana; **nunca repetir a execução automaticamente**.
- Alterações concorrentes em tarefas administrativas não causam bloqueio por SHA global da fila; entretanto a fila é relida várias vezes e os invariantes de tarefas Codex, fix e resultado incerto são conferidos. Existe janela residual de corrida porque GitHub e Windows não compartilham trava atômica.

## Segurança, limites e decisão
- **Não executado no Windows e não submetido a parser nativo de PowerShell/CMD**: validação até aqui é estática, não há garantia operacional. Não alterar `main`, códigos de jogo, Efekseer, ERR-003, filas, reservas e configurações financeiras.
- O arquivo é oferecido como **única tentativa final**, somente sob decisão do usuário, com saída clara `RESULTADO=...`. Se bloquear ou falhar, **não solicitar ciclos adicionais, não recomendar reexecutar ou encerrar processos indiscriminadamente**. Registrar o resultado, interromper manutenção e priorizar desenvolvimento funcional sem depender da ponte automática.
- Se sucesso: confirmar captura `SOURCE_UPDATED_WATCHER_RESTARTED_VERIFIED`, HEAD e PID no Windows e somente então registrar implantação verificada (ainda não comprova E2E Codex). Não considerar automação homologada sem execução real concluída e revisada, que permanece restrita a autorizações específicas.

Nenhum serviço/projeto foi modificado, nenhuma tarefa Codex acionada e nenhum lock alterado nesta revisão.

## Resultado observado na última tentativa Windows
- Data: 2026-12-12. **Evidência:** captura fornecida pelo usuário após executar `THARIS-IMPLANTAR-PONTE-CORRECAO-FINAL.cmd` uma única vez.
- Texto observado: `BASE=6b9c6fe9e4242141a923f685d4c98e34ceb44703`, `TARGET=da288cbcc916eb630ad39ddf060ec3a02028e4f4`, `RESULTADO=BLOCKED_REAL_CODEX_PROCESS_ACTIVE`, `ATTENTION=WATCHER_UNTOUCHED_NO_CHECKOUT_UPDATE`, `ExitCode=1`.
- **Conclusão comprovada:** procedimento recusou aplicar patch; o próprio script reporta watcher intocado e checkout não atualizado. Não há evidência de publicação da correção ou mudança de PID. A classificação de processo real não prova que uma tarefa do Codex esteja em execução nem indica seu PID; não inferir causa além da detecção do script.
- Por decisão comunicada pelo usuário, **não realizar novas rodadas de diagnóstico nem pedir repetição do arquivo**. Não interromper qualquer processo, não liberar locks e não reciclar autorização incerta.
- **Decisão de continuidade:** suspender implantação desta ponte automática por tempo indeterminado, mantendo fix em `review` e instalação não verificada; priorizar Arena, Forja e demais módulos mediante governança V4 e tarefas autorizadas, sem dependência da ponte. Os testes offline 27/28 permanecem válidos para o código, mas não significam implantação.
