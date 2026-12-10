# M08 — simulador
Sem homologação formal; consultar histórico.

- 09.1 — Motor de combate: pending
- 09.2 — Ataque e retaliação: pending
- 09.3 — Sobrevivência: pending
- 09.4 — Características ofensivas: pending
- 09.5 — Defensivas: pending
- 09.6 — Coletivas: pending
- 09.7 — Contínuas: pending
- 09.8 — Sequências de gatilhos: pending
- 09.9 — Recursos: pending
- 09.10 — Comparação: pending
- 09.11 — Gráficos: pending
- 09.12 — Registros: pending

Consultar ../../CONTINUITY.md, ../../CONTRACTS.md e ../../../balance/HANDOFF.md. Registrar intenção, commits, testes e próxima ação.

## Revisão de escopo e progresso — 2026-12-10
Preservar as 132 subetapas, dez módulos, IDs, código, testes e decisões. Progresso formal 17/132; nenhuma homologação nova. A revisão é operacional, não altera regras ou coeficientes.
M03/04.4: limitar o simulador ao necessário para comparar PS01–06, quatro subconjuntos por par e oito por trio, contexto fixo, métricas com unidades, logs reproduzíveis, null para dados indisponíveis, sem dupla contagem. Não exigir motor universal de partida. Entrega experimental pode ser aceita com PS numérico bloqueado; conclusão formal e liberação numérica dependem dos critérios de calibração já registrados e aprovação. M05/06.11 e M10/11.6 concentram quantificação e validação, sem duplicar trabalho.
Critérios de saída técnica 04.4 (seis verificações de peso igual, indicador operacional não percentual de esforço): A matriz e fixtures de seis famílias existentes; B executor com comparações de subconjuntos existente; C métricas/logs com indisponíveis explícitos existente; D auditoria de cobertura e dupla contagem pendente; E contrato de saída PS nulo sem coeficientes aprovados e testes de integração pendentes de verificação; F regressão final e documentação de limites pendentes. Baseline documental 3/6, não homologação. Não inventar pesos de métricas. Se uma lacuna impedir um dos seis casos, corrigir apenas o mínimo necessário.
Transferir expansão de strictInventory (alvos genéricos, identidade definição/instância, duração/Vida de vínculos, CONVOCAR/INVESTIDA estritos, integridade por evento e integração estrita universal) ao M08, especialmente 09.1/09.8/09.9; preservar implementação opt-in e testes. IA adversária autônoma, regras universais de partida, respostas e UI de Arena não são requisitos de 04.4. M08 deve reutilizar o motor existente e avaliar cada critério original antes de marcar conclusão.
M01 mantém homologações; M02 entrega construtor estruturado e validação de biblioteca; M03 entrega seis componentes com incerteza e testes; M04 custo somente com parâmetros autorizados, incluindo zero e teto; M05 catálogo e quantificação rastreável; M06 alertas e testes de risco; M07 perfil estratégico e sugestões rastreáveis; M08 simulação delimitada, comparação, gráficos e registros; M09 integração e regressão visual/funcional; M10 calibração, playtests, aprovação e expansão por tipo. Para cada subetapa original exigir artefato verificável, teste ou revisão adequada, limitações registradas e homologação quando exigida. Não marcar concluída por número de commits ou testes. Indicadores: formal global e por módulo (concluídas/total); técnico por checklist explícito; regressão por SHA/run e estado; homologação separada. Não somar progresso parcial ao formal sem metodologia aprovada.
Protocolo de retomada: recuperar STATUS e checkpoint ativo, fontes vigentes e HEAD; agrupar leituras, transformação, publicação e releitura em ciclos sequenciais dependentes; registrar erros reais e último SHA; não encerrar após descoberta de ferramentas. Diagnóstico a49ecaf/baac90f validou leitura/escrita/exclusão. Não repetir etapas concluídas. Próximo: auditoria de cobertura e dupla contagem dos seis casos, sem expansão genérica do motor.
