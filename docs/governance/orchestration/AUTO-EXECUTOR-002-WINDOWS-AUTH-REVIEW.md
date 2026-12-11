# AUTO-EXECUTOR-002 — revisão da validação Windows e bloqueio de autenticação

Data: 2026-12-10. Revisor: ChatGPT. **Decisão: partial_windows_validation_auth_required**. NÃO aprovado para ativação ou cobrança.

## Evidência verificada no GitHub
- Cópia isolada no Windows em %LOCALAPPDATA%\\TharisDoom\\automation-pilot, commit 20defaeaf8c6c1e0ecccb9807339709adfb5d3a0, limpa (conforme relatório do Codex, não inspecionada diretamente pelo ChatGPT).
- Relatório Windows ef6c115b7a8dea0aaa7e9c6a4c86289d041338bc: Node 19/19, PowerShell simulando preflight e Agendador passou, Codex login status retornou 0. Nenhuma tarefa agendada real, chamada ao modelo ou despesa.
- Nova tentativa registrada no commit 9ac4847d1062f5cc574b24939d6839c6c8a2a7dd: 2.31 GiB livres; executável portátil gh v2.107.0 baixado, hash conferido; Node conseguiu executá-lo. `gh auth status` indicou ausência de login e o instalador retornou `GitHub authentication required`.
- Fila central governance/multiagent-v1: AUTO-EXECUTOR-002-WINDOWS-VALIDATION segue em review; nenhuma reserva; automationEnabled=false. Fila isolada governance/automation-queue: automationEnabled=false, nenhuma reserva ou tarefa.

## Interpretação
O bloqueio agora é autenticação do GitHub CLI no perfil e ambiente corretos, não resolução do binário. O espaço em disco não explica a falha atual, embora 2.31 GiB seja uma margem pequena. O conector GitHub autenticado do ChatGPT NÃO compartilha credenciais com gh local.

## Etapa mínima, dependente de ação do titular
Executar no Windows, em sessão interativa do proprietário, somente a autenticação do GitHub CLI portátil oficial: `gh auth login --hostname github.com --web --git-protocol https` (usando o caminho absoluto conhecido da cópia portátil, se fora do PATH). Aprovar no navegador apenas a conta e permissões que o proprietário deseja conceder. Não copiar tokens nem mostrar URLs/códigos de autenticação no chat. Verificar `gh auth status` localmente e executar `gh api repos/lordsaruman/tharis-doom-manager/contents/docs/governance/orchestration/automation/PILOT_QUEUE.json?ref=governance/automation-queue` como GET. Não iniciar o executor, não usar -Start, não criar tarefa agendada, não modificar filas, main ou módulos.

A etapa de autenticação NÃO foi executada pelo ChatGPT nem comprovada. O preflight autenticado deve ser reexecutado e documentado após login, antes de qualquer autorização separada para um diagnóstico Codex real. Nenhuma despesa aprovada.
