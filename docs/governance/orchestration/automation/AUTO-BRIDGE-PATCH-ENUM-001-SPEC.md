# AUTO-BRIDGE-PATCH-ENUM-001 — correção isolada do verificador Git

Estado: **especificação preparada / execução do Codex não autorizada**. A tarefa AUTO-SERVICE-VALIDATION-002 continua `blocked`, com a reserva `needs_reconciliation`; não reutilizar autorização nem liberar o lock.

## Diagnóstico reproduzido sem Codex

Foi executada uma prova local isolada em um repositório Git temporário, com um arquivo novo em `docs/governance/orchestration/automation/X.md`:

- `git status --porcelain -z` retornou `?? docs/`.
- `git status --porcelain -z --untracked-files=all` retornou `?? docs/governance/orchestration/automation/X.md`.

No código vigente da ponte, a função `getChangedFiles` utiliza a primeira variante e compara as entradas com os caminhos completos de `allowedPaths`. Isso é **um defeito reproduzido da identificação de novos arquivos**, capaz de explicar `invalid_patch`. O histórico da execução AUTO-SERVICE-VALIDATION-002 não retém o workspace local; portanto ainda não é possível afirmar que essa foi a única causa específica do erro.

## Correção proposta ao Codex, sob aprovação específica

- ID `AUTO-BRIDGE-PATCH-ENUM-001`, repositório `lordsaruman/tharis-doom-manager`.
- Branch exclusiva `codex/auto-bridge-patch-enum-001`, SHA original `59adcc4f4c064fbc41ba5ec51acdfcd196908b72`; SHA-base de despacho `353ad1410bf943066dd791e969f1958f849b515d` após commit exclusivo de placeholder. Derivada do serviço, não da main.
- Arquivos autorizados: `docs/governance/orchestration/automation/auto-service.mjs` e **um único** arquivo de testes rastreado previamente (marcador a ser substituído) `docs/governance/orchestration/automation/auto-service-paths.test.mjs`.
- Preparação segura: criou-se na branch isolada somente o arquivo de teste rastreado com texto de marcador no commit `353ad1410bf943066dd791e969f1958f849b515d`. O Codex deve **substituir o marcador por testes reais**. Isso evita que o verificador instalado, ainda defeituoso, reporte `?? docs/` e rejeite o próprio job de correção. Não representa implementação dos testes.
- Corrigir `getChangedFiles` para enumerar caminhos completos usando `git status --porcelain -z --untracked-files=all`, preservando parsing NUL, proibição de mudanças fora de `allowedPaths`, proteção contra renames/copies, symlinks e diretórios, e a validação de arquivos regulares.
- Não afrouxar a allowlist, não passar `--force`, não alterar claims/CAS, autenticação, custos, fila ou políticas.
- Testes determinísticos `node --test` sem Codex/API/segredos: arquivo novo em diretório profundo; dois arquivos em mesmo diretório com whitelist parcial; caminhos não permitidos; renomeação; arquivo modificado e não rastreado; estado vazio; caminho com espaços; execução em Linux e Windows quando disponível. Os testes não devem iniciar o watcher nem importar módulos com efeitos de execução.
- Preferir extrair função auxiliar pura para permitir testes sem tocar serviço, mantendo apenas os dois arquivos autorizados.
- Somente commit na branch `codex/auto-bridge-patch-enum-001`, com revisão independente antes de integrar. Não publicar em `governance/automation-service-v1` nem atualizar instalações Windows até um plano de distribuição seguro.
- Conclusão: testes verdes, diff exatamente nos caminhos autorizados, nenhum merge, evidências sanitizadas, retorno a `review`, lock da nova branch liberado.

## Autorizações e limites

**Autorização específica recebida do usuário em 2026-12-12 para uma única invocação local Codex.** A fila canônica controla `ready`, `automationApproved=true`, `modelInvocationAuthorized=true`, `authorization.maxInvocations=1` e `automationJob.enabled=true` somente após preflight de HEAD, reserva e política. Não iniciar Codex remotamente ou pelo chat.

Quando autorizado, apenas uma invocação local na franquia ChatGPT, sem API paga, créditos extras, fallback, recarga automática ou tentativas adicionais. O serviço instalado não se atualiza sozinho pelo GitHub; uma publicação da correção e qualquer atualização no Windows exigirão validação posterior, sem reinstalar Codex.

Preservar `main`, Arena, Forja, Cinema, Effekseer, ERR-003, reservas ativas e progresso existente. Não criar outra tarefa de validação funcional até a correção ser implementada, revisada e disponibilizada ao serviço.
