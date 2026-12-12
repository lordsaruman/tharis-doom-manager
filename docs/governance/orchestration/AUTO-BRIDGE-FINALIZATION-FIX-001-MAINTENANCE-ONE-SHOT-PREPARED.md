# AUTO-BRIDGE-FINALIZATION-FIX-001 — manutenção única protegida preparada

Data: 2026-12-12. **Status: arquivo Windows preparado; NÃO executado; nenhuma autorização de aplicação implícita.**

## Fonte e continuidade
- Governança consultada: `GLOBAL_POLICY.md` V4, `ORCHESTRATION.md` V4 e `TASK_QUEUE.json`. Checkpoint anterior `AUTO-BRIDGE-FINALIZATION-FIX-001-DEPLOYMENT-PREPARATION.md` reutilizado; testes nativos não repetidos.
- Branch de correção `codex/auto-bridge-finalization-fix-001`: HEAD `da288cbcc916eb630ad39ddf060ec3a02028e4f4`. Branch-fonte `governance/automation-service-v1`: HEAD `6b9c6fe9e4242141a923f685d4c98e34ceb44703`. Correção limitada aos dois blobs revisados `8e191cff942bad6b2ccc124a145cce343838ed0a` e `0af5521c246e6873015a1f88f56c4d404446a7a1`.
- Resultado comprovado por capturas do usuário: 28 testes Node, 27 aprovados, 0 falhas, 1 ignorado por privilégio de symlink. São testes offline, não homologação E2E.
- Fila na preparação: `AUTO-BRIDGE-FINALIZATION-FIX-001` em `review`, job desabilitado, sem autorização de modelo, sem implantação. Tarefas `CIN-02-BETA` e `PE-ARENA-DYNAMIC-STATS-001` em `claimed` com agente ChatGPT. Nenhuma tarefa Codex em `claimed` na leitura remota, mas isto não comprova disponibilidade do watcher Windows. Locks de resultados incertos e outros agentes preservados.
- Registro original `AUTO-BRIDGE-CLASSIFIED-SMOKE-001` permanece `blocked/needs_reconciliation`; nenhuma repetição do Codex ou liberação da reserva é autorizada.

## Pacote único entregue ao usuário
`THARIS-MANUTENCAO-UNICA-PONTE-PROTEGIDA.cmd` criado e verificado no ambiente de arquivos desta conversa, sem executá-lo no Windows.

Comportamento em execução **somente mediante nova autorização específica**:
1. Consulta fila real GitHub, confere HEADs de origem e correção, SHA dos dois arquivos, checkout limpo e branch local correta. Rejeita tarefa Codex `claimed` e qualquer tarefa Codex elegível `ready`.
2. Para resultados antigos `unknown_outcome_after_claim`, verifica que o HEAD remoto continua igual à evidência registrada e que a reserva correspondente permanece intacta; qualquer divergência bloqueia.
3. Inspeciona processos Windows por CIM, exige **exatamente um** watcher com comando esperado e marcador de PID correspondente; rejeita subprocessos do watcher ou qualquer processo Codex detectável.
4. Executa clone temporário, `node --check` e as duas suítes Node offline, e verifica diff/ancestralidade dos commits. Reconsulta fila e identidade do watcher antes de encerrar exclusivamente esse PID verificado.
5. Após parada confirmada, exige marcador PID ausente, nenhum watcher ativo, fila inalterada e checkout limpo; aplica fast-forward **somente ao checkout local de `governance/automation-service-v1`**, sem GitHub push/merge, sem main.
6. Confere HEAD e blobs instalados, verifica a fila novamente e inicia uma única instância local do watcher Node; exige marcador PID e identificação da nova instância. Não chama Codex, não altera reservas ou tarefas e não instala novas dependências.
7. Falha de preflight impede toda intervenção no processo ou checkout. Se ocorrer falha **após parar o watcher**, o script registra necessidade de reconciliação manual e não faz reinício cego nem libera lock. Se a fila mudar durante o procedimento, bloqueia: existe risco de indisponibilidade local, mas não de invocação duplicada intencional.

## Revisão de riscos e limitações
- O arquivo foi **inspecionado estaticamente**, não submetido a execução real no Windows. Um controle prévio de processo e fila não cria exclusão atômica entre GitHub e Windows: mesmo a última verificação possui uma janela de corrida residual. Evitar novas aprovações de tarefas Codex durante a manutenção; caso haja dúvida, bloquear.
- Para tarefas com resultado remoto incerto ainda em progresso, o script bloqueia se houver `claimed`, Codex ou subprocesso ativo, mudança no HEAD remoto do incidente ou alteração na fila. Registros antigos `blocked` com lock preservado **não são tratados como autorização para apagar o lock**.
- `Stop-Process` e `Start-Process` afetam exclusivamente o watcher cujo PID e comando forem confirmados. Não reinicia Windows, não encerra Codex, não executa modelo, não faz push GitHub, não altera `main`, Arena, Forja, Cinema ou Effekseer.
- A implantação só será considerada efetiva após captura Windows de `RESULTADO=SOURCE_UPDATED_WATCHER_RESTARTED_VERIFIED`, `NEW_HEAD` exato e `NEW_PID`. Mesmo sucesso não prova tarefa end-to-end ou homologação global.
- **Este registro não autoriza executar agora.** A tarefa segue `review`, serviço Windows não declarado atualizado, todos os locks preservados.

## Próximo passo
Após aprovação específica de uma janela de manutenção, entregar o comando único de execução do arquivo preparado e conferir a captura. Não repetir testes de desenvolvimento já aprovados nem iniciar novo piloto.

## Verificação final do artefato local
- Arquivo final: `THARIS-MANUTENCAO-UNICA-PONTE-PROTEGIDA.cmd`, **10.869 bytes**, SHA-256 `3b04e3f5cbf02c5c88565748e10e68ecf87dd7649fcb6d289e029a9933ba28d6`.
- Verificação estática final: marcador de PowerShell embutido localizado pela **última** ocorrência (evita correspondência com a própria linha de lançamento), CRLF Windows, preflight de fila/PID/HEAD/testes antes do encerramento do watcher; restart somente após fast-forward e nova leitura; bloqueio de Codex ativo ou elegível em `ready`, HEAD remoto incerto alterado ou fila divergente. Comandos de Codex, `git push`, `taskkill`, `git reset` e `--repair` ausentes.
- **Limite:** não houve execução do CMD no Windows nem validação sintática nativa do PowerShell; confirmação operacional exige a execução futura mediante autorização, com captura de resultado. Em falha pós-encerramento, poderá ser necessária recuperação manual; não afirmar garantia atômica absoluta.
