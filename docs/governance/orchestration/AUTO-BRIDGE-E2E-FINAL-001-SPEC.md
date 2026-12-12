# AUTO-BRIDGE-E2E-FINAL-001 — verificação final única, aguardando autorização

Data da preparação: 2026-12-12. **Estado: draft. Nenhuma invocação autorizada.**

## Evidência anterior, sem repetição de etapas
- AUTO-DEV-PILOT-001: transporte/documento/commit concluídos, mas bootstrap específico, não verificação do executor genérico.
- AUTO-SERVICE-VALIDATION-002 e AUTO-BRIDGE-PATCH-ENUM-001: ambos encerraram com `invalid_patch`; permanecem `blocked` e reservas ativas para reconciliação. Não repetir, não liberar locks.
- Defeito reproduzido de `git status --porcelain -z` sem `--untracked-files=all`: correção em `governance/automation-service-v1`, commit `2ca7d9410d3d6ae51730c0bfe6e4d15952ee364a`; oito testes de cenário previamente registrados.
- Diagnóstico de leitura Windows V2 fornecido pelo usuário em 2026-12-12 08:55 -03:00: `GIT_HEAD_LOCAL=2ca7d94...` igual ao esperado, exatamente um processo Node de ponte identificado, PID `20992` correspondente ao marcador local, início 08:33:48 após atualização 08:33:45; `service_started` e `startup_queue_unexpected`. Isso confirma presença do processo no momento da captura e código local atualizado, **não prova uptime contínuo nem sucesso de job genérico**.
- AUTO-SERVICE-PATCH-DIAGNOSTICS-001: revisão técnica aceita em `c2b01ad246ac09fd5765cfa32c5dc02a150d9b7e`, 13 testes aprovados, 1 ignorado. Melhorias de diagnóstico **não instaladas no Windows** e **não exigidas** para esta preparação. Não misturar novos patches.
- A fila possui `automationEnabled=true`, mas `globalRunningVerified=false` até conclusão real; nenhum novo job genérico autorizado deve competir.

## Tarefa futura única e isolada
- ID: `AUTO-BRIDGE-E2E-FINAL-001`; repo: `lordsaruman/tharis-doom-manager`.
- Branch nova exclusiva: `codex/auto-bridge-e2e-final-001`, base `2ca7d9410d3d6ae51730c0bfe6e4d15952ee364a`.
- Arquivo único autorizado: `docs/governance/orchestration/automation/AUTO-BRIDGE-E2E-FINAL-001-RESULT.md`. Não deve existir antes da execução.
- Resultado requerido: criar documento Markdown curto com título `# AUTO-BRIDGE-E2E-FINAL-001`, subtítulos `## Objetivo` e `## Evidência` e marcador exato `AUTO_BRIDGE_E2E_FINAL_001_OK`.
- Proibidos outros arquivos, rede pelo Codex, execução de comandos de teste que iniciem processos residentes, alterações no motor, configuração de cobrança, branches funcionais, locks antigos ou políticas.
- **Este estado draft não permite executar modelo.** Habilitar `ready`, `automationApproved=true`, `modelInvocationAuthorized=true`, `authorization.maxInvocations=1` e `automationJob.enabled=true` somente após autorização explícita por tarefa, nova leitura do HEAD e ausência de conflito de reserva; sem invocação pelo ChatGPT.
- Plano e limite financeiro: uma única invocação local da CLI autenticada pela assinatura ChatGPT, dentro da franquia; sem API paga, créditos adicionais, fallback, recarga, merge ou auto-retry. Não há certificação do saldo por GitHub.

## Aceite independente
1. GitHub registra reivindicação atômica `ready → claimed` do serviço e lock exclusivo da branch nova.
2. O modelo gera apenas o arquivo permitido, verificador atualizado confere marcador, caminho e regularidade.
3. GitHub mostra novo HEAD/commit, diff da base com exatamente um arquivo adicionado e conteúdo esperado.
4. Fila muda para `review`, `exitCode=0`, `verifiedOutput=true`, `evidence.commit` corresponde ao HEAD e lock novo liberado.
5. ChatGPT registra revisão técnica, mas não declara homologação global antes de todas essas condições. Não executar piloto de substituição, não reiniciar Windows se houver falha; estado `blocked` requer investigação nova, sem reenvio.

## Preservação
Manter `main`, Arena, Forja, Cinema, Effekseer, ERR-003, políticas financeiras, checkpoints e reservas existentes. Nenhum merge ou alteração do serviço instalado nesta preparação.
