# Compatibilidade 01.7 — auditoria estática e fixtures
08/12/2026. HTML ativo ccc326a8fc16327e1be3c62e40aa3f3bfd743b0c; legado 751a9b3267dfed680208d8401538c551faac0fe2. Ativo contém Forja inline e PB, legado não. Não sincronizar cegamente; dependência residual do legado não determinada. Servidor local anteriormente auditado distribui apenas index.html; evidência histórica em TEST_REPORT.md, não reexecutado nesta etapa.
## Verificações executadas
- activeUnchanged: aprovado
- legacyUnchanged: aprovado
- regenerate: aprovado
- roundtrip: aprovado
- inlineSyntax: aprovado
- legacyRejected: aprovado
- draftPreserved: aprovado
- cardPreserved: aprovado
- pb: aprovado
- missing: aprovado
- noCost: aprovado
Gerador executado em memória a partir do código remoto, não CLI Node. Fixture sintética preserva ID e campos desconhecidos; cópia superficial, não snapshot profundo. Nenhuma gravação real ou regressão de navegador executada. Biblioteca e navegação têm homologação histórica da etapa 00, não nova homologação. Não alterar HTML legado até identificar consumidores; integração futura exige regressão e testes de leitura/gravação. Nenhuma mudança funcional nesta auditoria.

## Dependências de distribuição
Árvore Git recursiva recuperada por SHA, não truncada. Varredura integral excedeu limite de chamadas; inspeção focal de 10 arquivos concluída. agent.js, agent-v2.js e agent-v2-single.js distribuem index.html; AGENTS.md exige igualdade enquanto ambos necessários. Nos outros sete arquivos inspecionados (README, operations, maintenance, manifest, install-all, install-final-update e AGENTS incluído na contagem total de dez) não foi identificado consumidor executável do legado. Não prova ausência de dependências externas. Preservar ambos sem alteração; antes de qualquer mudança funcional resolver política de paridade ou obter autorização explícita para descontinuar legado. Compatibilidade de fundação concluída no escopo documental e isolado; regressão real permanece requisito de implantação.
