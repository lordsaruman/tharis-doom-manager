# Tharis Doom — ponte automática GitHub ↔ Codex (Windows)

Estado: **instalação local pendente de evidência**. Código preparado na branch isolada `governance/automation-service-v1`. Não declarar serviço operacional até confirmar o processo local e os registros do GitHub.

## Objetivo
O usuário envia pedidos ao ChatGPT, que planeja e registra tarefas autorizadas na fila canônica do GitHub. O serviço local do Windows observa a fila a cada 60 segundos, entrega ao Codex CLI somente trabalhos liberados, registra uma reserva exclusiva por CAS e devolve commits e evidências ao GitHub. O ChatGPT pode revisar o GitHub sem exigir que o usuário copie respostas entre aplicativos.

## Componentes
- `auto-service.mjs --watch`: processo residente por usuário iniciado com Windows, com detecção de processo já em execução.
- `dev-pilot-runner.mjs`: bootstrap de **uma única execução documental já autorizada** AUTO-DEV-PILOT-001.
- `TASK_QUEUE.json` na branch `governance/multiagent-v1`: fila canônica, autorizações e reservas.
- `automationService.autoActivateAfterPilot`: autorização expressa para ativar a fila geral **apenas se** AUTO-DEV-PILOT-001 terminar em `review`, tiver `exitCode=0`, `verifiedOutput=true`, commit verificado no HEAD e reserva liberada.
- A fila global permanece desativada enquanto o bootstrap não comprovar funcionamento. Se houver erro, lock permanece e não há retry automático.

## Contrato de tarefas futuras
Uma tarefa genérica exige simultaneamente `state=ready`, `agent=codex`, `automationApproved=true`, `modelInvocationAuthorized=true`, `authorization.maxInvocations=1`, `executionGuards.singleInvocationAuthorized=true`, proibição de API/créditos/fallback pagos, `executionGuards.autoRetry=false`, `executionGuards.autoMerge=false`, repo permitido, branch isolada (não main), SHA-base exato, `allowedPaths` (1–5 caminhos restritos) e `automationJob={type:"isolated_patch",enabled:true,prompt:"...",expectedMarker:"..."}`. Sem esses requisitos, permanece parada.

Ações: CAS claim, verificação do HEAD, clone temporário, uma invocação Codex via login ChatGPT em sandbox workspace-write, validação de caminhos alterados, commit/push sem force push somente na branch aprovada e CAS final para `review` ou `blocked`. Erros e conflitos param sem retry; falhas conservam lock para reconciliação. Não faz merge.

## Instalação
Uma única instalação na sessão Windows do usuário é necessária, porque o serviço não tem acesso ao computador pela conversa. Clonar esta branch em `%LOCALAPPDATA%\TharisDoom\automation-service`, verificar o HEAD exato, verificar `node.exe`, `git`, `gh` e `codex.cmd login status`, criar atalho de inicialização na pasta Startup do usuário e iniciar `node auto-service.mjs --watch`. Não requer administrador, API OpenAI, alteração da política de PowerShell nem traslado posterior de mensagens. O comando de instalação, com commit fixo, é fornecido nesta conversa.

## Restrições
- Não pedir ao usuário para repetir o piloto ou transferir logs. Revisar a evidência pelo GitHub.
- Não ativar faturamento, API paga, fallback ou recarga; disponibilidade da franquia ChatGPT não pode ser atestada pelo programa. O usuário deve manter essas opções desabilitadas no produto.
- Manter main, Arena, Forja, Effekseer, Cinema e ERR-003 preservados; novas tarefas seguem reserva própria e aprovação da respectiva branch.
- Dependência de Windows ligado e sessão do usuário iniciada: a ponte não roda com o computador desligado.
- Não confundir teste de sintaxe com validação em Windows. O serviço é **preparado, ainda não homologado** até teste real.

## Continuidade
Consultar GLOBAL_POLICY.md, ORCHESTRATION.md, TASK_QUEUE.json, esta documentação e as filas antes de alterar estado. As conversas do ChatGPT podem registrar pedidos futuros diretamente na fila pelo conector GitHub; o usuário homologa resultados sem copiar respostas entre interfaces.

## Correção operacional da inicialização — 2026-12-12
O instalador original exibia `INSTALACAO_CONCLUIDA` após solicitar a abertura de um processo minimizado, mas não comprovava que o processo permanecia ativo. A primeira tentativa não gerou evento de reivindicação do AUTO-DEV-PILOT-001 na fila. **Causa da interrupção do processo no Windows ainda não comprovada**, pois a versão original não registrava logs locais nem heartbeat no GitHub.

Correção isolada: `auto-service.mjs` grava eventos sanitizados em `%LOCALAPPDATA%\\TharisDoom\\bridge-status.log` e registra no GitHub um heartbeat de inicialização antes de tentar qualquer Codex; `service-manager.mjs` gerencia o processo destacado e interrompe reinícios quando a reserva documental estiver ativa; `start-bridge.cmd` chama o gerenciador, registrando falhas locais em `bridge-manager.log`. O heartbeat comprova apenas inicialização, não desenvolvimento concluído. O procedimento de reparo atualiza por fast-forward a cópia existente na branch isolada, sem reinstalar Codex, Node ou GitHub CLI e sem alterar main.

A execução local e o comportamento do Windows **não foram testados remotamente**; o serviço só poderá ser declarado operacional após o heartbeat remoto e validação do piloto documental. A tentativa experimental anterior não reivindicou reserva nem escreveu resultado, conforme fila canônica verificada. Não criar task retries nem consumir autorizações extras.
