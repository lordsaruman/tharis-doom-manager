# M03 — poder
PB, PC, PH experimentais parciais; commit 889b9afbf6863aba9658c360e8b65078d6ff80a2. Próximo 04.4 PS; 138 regressões e 6 verificações anteriores.

- 04.1 — PB: pending
- 04.2 — PC: pending
- 04.3 — PH: pending
- 04.4 — PS: pending
- 04.5 — PE: pending
- 04.6 — PL: pending
- 04.7 — Editor de coeficientes: pending
- 04.8 — Memória de cálculo: pending
- 04.9 — Incerteza: pending
- 04.10 — Testes matemáticos: pending

Consultar ../../CONTINUITY.md, ../../CONTRACTS.md e ../../../balance/HANDOFF.md. Registrar intenção, commits, testes e próxima ação.

## Fase D — extração técnica incremental (2026-12-10)
- Ponte ES module `src/balance/experimental-power-loader.mjs` para `evaluate`, `basePower` e `thresholds` existentes.
- `index.html` usa o módulo se carregado e preserva a implementação inline idêntica como fallback.
- Conferência estática: implementações inline e módulo coincidem antes da alteração.
- Contratos `experimentalPowerV1` e `abilityBuilderDraftV1` preservados; custo oficial intocado.
- HTML secundário já era divergente e não foi sobrescrito.
- Browser e DOM reais pendentes. Nenhuma nova subetapa formal homologada.
- Próximo: separar PC/PH e validar navegador antes de remover fallback.

## Fase D — incremento 2
PC/PH: quatro funções puras extraídas para src/balance/power-aggregators.mjs; loader ampliado e fallback legado preservado. Testes Node adicionados (execução pendente); equivalência textual verificada. Próximo: executar regressões e validar carregamento real antes de remover fallback. HTML secundário intocado; 17/132.

## Validação intermediária da Fase D
Base comparada: 453a33525f97ee4f5b91e3e06f362a0190fb90bc; versão avaliada: 0b0144f235acab50faab06fc1764fea53d4748d9. Reversão textual apenas das mudanças modulares reproduz integralmente o HTML anterior; motor e agregadores coincidem com fallback. Node 22: 25 asserções do motor e 10 dos agregadores aprovadas em cópias locais dos trechos lidos pelo conector. Não equivale à execução da suíte integral do repositório: clone direto falhou por DNS (Could not resolve host: github.com), não há workflows no tree inspecionado. 138 regressões históricas e navegador doméstico ainda precisam ser reexecutados. Não remover fallback nem avançar extrações até validar integração. Nenhuma mudança funcional neste registro; 17/132.

## Validação automatizada — infraestrutura
Workflow de regressão criado exclusivamente para pushes na branch preview/ajustes-gerenciador, com permissões somente leitura, Node 22 e Python 3.12. Executa os sete arquivos de testes JS e o validador de contrato Python. Aguardar resultado efetivo do GitHub Actions; não homologar nem remover fallback antes da validação. Nenhuma mudança funcional. 17/132.

## Validação CI aprovada
Execução 48555387244, commit 800904be72e8d53146970b976b7e8448ca3c170f: suíte Node 25 testes aprovados, zero falhas; contrato Python 3 casos válidos e 8 inválidos verificados. Logs e etapas conferidos. A contagem TAP não equivale ao número de asserções internas históricas. Próxima ação: validação de integração no navegador doméstico, incluindo carregamento do módulo e fallback, antes de remover duplicações. Progresso formal 17/132; sem alterações funcionais.

## Validação em Chromium — preparação
Teste de integração em navegador real automatizado, usando painel extraído literalmente do HTML e módulos servidos por HTTP local. Exercita carregamento normal, bloqueio do loader, PC/PH, PT, custo manual e invalidação de PH. Não substitui a validação da aplicação completa nem do servidor doméstico. Aguardar CI. Nenhuma alteração funcional; fallback preservado.

## Chromium — correção de infraestrutura
Execução 48556117287: regressões JS e contrato aprovados; instalação Chromium falhou por Ubuntu 26.04 incompatível com Playwright 1.51.1. Runner fixado em Ubuntu 24.04. Teste de navegador não chegou a executar; aguardar nova execução. Nenhuma mudança funcional.

## Chromium — integração isolada aprovada
Execução 48556345408: Node 25/25, contrato 11/11, Chromium aprovado nos cenários módulo e fallback, equivalência de resultados, custo manual preservado e invalidação PH. Não confundir com homologação da aplicação completa ou servidor doméstico. Próximo: validar a Forja completa em navegador e servidor doméstico; manter fallback até confirmação. 17/132; nenhuma alteração funcional.

## Integração HTML completo — preparação
Adicionado teste Chromium sobre index.html integral, HTTP estático local, nove etapas, painel experimental, módulo e fallback, custo manual. Rede externa bloqueada e rascunho sintético em contexto descartável; não valida serviços domésticos, biblioteca real ou identidade visual. Aguardar execução. Nenhuma mudança funcional; 17/132.

## Integração HTML completo — aprovada
Execução 48557078247: nove etapas, painel experimental, módulo e fallback, custo manual aprovados no HTML integral em HTTP estático isolado. Próxima validação: servidor doméstico com rascunho descartável, sem alterar biblioteca real. Manter fallback. A homologação doméstica requer acesso ao ambiente local ou confirmação do operador. 17/132.

## Validação doméstica — evidências funcionais aprovadas
Capturas do operador confirmam PB 9, PC 2, PH individual 3, PS/PE/PL 0, PT 14, custo sugerido 4, custo previsto 7 preservado; edição textual invalida PH, PT e custo sugerido e exige revisão. Loader no console não confirmado; não inferir uso do módulo externo a partir de resultados equivalentes. Manter fallback e retomar extrações reversíveis. 17/132.

## Fase D — incremento 3
Extraída preparação da avaliação e memória de cálculo para src/balance/draft-power-adapter.mjs, com fallback inline equivalente e sem alteração de interface, fórmulas ou custo manual. Quatro testes unitários adicionados; integração Chromium existente cobre módulo e fallback. Aguardar CI. HTML secundário divergente preservado. 17/132.

## Fase D — incremento 3 validado
CI 48561487043: 29 testes JS, 11 casos de contrato, integração isolada e HTML integral aprovados. Adaptador e fallback preservam cálculo e custo manual. Próximo: separar apresentação do painel experimental de sua lógica, mantendo compatibilidade e testes. Não remover fallback sem confirmação do loader doméstico. 17/132.

## Fase D — incremento 4
Extraída formatação dos resumos PC/PH e resultado JSON para power-panel-presenter.mjs. Primeiro passo da separação da apresentação; DOM, estilos, eventos e cálculos permanecem intactos. Fallback inline preservado. Dois testes unitários adicionados; aguardar CI. 17/132.

## Fase D — incremento 4 aprovado e incremento 5 publicado
CI 48562078911: 31 JS, 11 contratos, Chromium isolado e HTML integral aprovados. Operador confirmou seis testes domésticos aprovados; detalhes individuais não informados. Extraído painel experimental completo para experimental-panel.mjs, com acesso dinâmico ao rascunho via getData, dependências explícitas e painel legado preservado. Sem alteração intencional de DOM, estilos ou regras. Aguardar CI do incremento 5. 17/132.

## Fase D — incremento 5 validado e auditoria de dependências
CI 48562935082: 31 JS, 11 contratos, Chromium isolado e HTML integral aprovados. Auditoria: montagem experimentalPanel(f) na etapa 04; dependências getData/val/traits; dois chamadores externos de refreshExperimental (preview e construtor estruturado); chave experimentalPowerV1; seletor data-experimental-panel. O módulo não acessa diretamente armazenamento persistente. Fallback inline e HTML secundário divergente preservados. Adicionada verificação explícita de montagem modular e contingência ao teste integral. Aguardar CI antes de encerrar D; confirmação do loader doméstico permanece pendente. 17/132.

## Encerramento D / início E — 10/12/2026
CI 48563512126 aprovado: 31 JS, 11 contratos, integração isolada e HTML integral. D encerrada no escopo da extração do painel experimental; confirmação direta do loader doméstico transferida explicitamente para E.02, fallback preservado. E.01 concluída pela consolidação dos resultados; E.02–E.06 pendentes. Seis testes domésticos anteriores relatados pelo operador não comprovam loader. M02 biblioteca/Lady Jocastha permanece pendente; M03 04.4 PS é próxima atividade funcional após transição. 17/132 inalterado. Não alterar main.

## E.02 homologada / E.03 iniciada
Operador confirmou segundo comando refreshExperimental retornando function; loader confirmado anteriormente por captura. E.02 concluída. E.03 adiciona regressão de reconstrução do painel ao navegar entre etapas, preservando PC/PH/PS/PE/PL, PT e custo manual em modo modular e fallback. Fixture sintética sem acesso ao banco doméstico; persistência entre sessões e biblioteca real ainda não homologadas. Aguardar CI. Dois 404 de molduras permanecem fora do escopo. 17/132.

## E.03–E.05 concluídas / E.06 iniciada
CI 48567107375 concluída com sucesso (31 JS, 11 contratos, Chromium isolado e HTML integral). O teste integral inclui salvar IndexedDB, recarregar e reabrir rascunho em ambos os modos. E.03 concluída no escopo local sintético; E.04 contrato documentado e validado; E.05 consolidação documental. E.06 revisão de liberação iniciada. Próxima atividade funcional M03 04.4 PS, sem inventar coeficientes; M02 biblioteca real/Lady Jocastha e persistência remota permanecem pendentes, assim como dois 404 de molduras. Fallback mantido. 17/132 inalterado. Branch preview/ajustes-gerenciador; não alterar main.

## E.06 concluída / F iniciada — 04.4 PS
Homologação técnica no escopo local validado, CI 48567107375 e confirmação doméstica do loader e refresh. Persistência remota, biblioteca real/Lady Jocastha e molduras permanecem pendentes. Fontes 05_Manual_Balanceamento.md e 08_Mecanicas_Sinergias.md: interação = R(X+Y)-R(X)-R(Y)+R(base), conversão somente após calibração. Primeiro incremento implementa função pura synergyInteraction e quatro grupos de testes; distingue interação positiva, aditiva e negativa; ausências não viram zero; power permanece null. Não altera motor, interface, manifesto ou custo; módulo ainda não conectado ao painel. Próximo: CI, contrato de avaliação de cenários e integração com distribuição doméstica. 04.4 não homologada; 17/132 permanece. Registro histórico de 35 asserções locais não revalidado independentemente; usar CI verificável como evidência.

## 04.4 PS — contrato de cenários
CI 48568145954: 35 JS, 11 contratos, Chromium e persistência aprovados. Fontes 05 e 08 consultadas: contexto comum, métrica única, quatro observações, interação incremental sem conversão. Novo módulo synergy-scenario.mjs com formulário e contrato experimental; contexto textual obrigatório, não prova equivalência real dos cenários. PS manual e custo intactos. Integração/distribuição em próximo commit. 17/132.

## PS — validação funcional
CI 48568555551, 48568835159 e 48568906005 concluídas com sucesso; 37 JS, 11 contratos, Chromium isolado e HTML integral. Ampliado teste de interface para interação aditiva, negativa, observação ausente, contexto ausente e recuperação, mantendo PT e PS calibrado intactos. Aguardar CI e confirmação doméstica. Calibração não aprovada; 17/132.

## PS — planejamento de calibração
Plano experimental registrado em docs/forja-mestre/modules/M03-poder/PS-CALIBRATION.md. Fontes 05 e 08 v0.2 consultadas. CI 48570764374: JS e contratos aprovados, Chromium pendente na consulta. Homologação doméstica pendente; nenhum coeficiente aprovado. 17/132.

## PS.C02 / PS.C03
CI 48570764374 integralmente aprovada. Matriz PS-REFERENCE.json registra quatro perfis PB12, seis famílias de casos com IDs V4.5 e oito métricas operacionais propostas, unidades e direção. Campos desconhecidos null, sem resultados fabricados. C02/C03 definidos documentalmente; fixtures executáveis e coleta pendentes. Comparar quatro cenários por par e oito subconjuntos por trio; fixar contexto, horizonte e política de ação; para métricas de custo inverter interpretação, não somar unidades. Homologação doméstica pendente. 17/132.

## PS.C02–C05 — combate controlado
Fontes 00, 02 V4.5 R03.05/06, R04.02/11/14/15/24/25, 05 e 08 consultadas. Módulo puro ps-controlled-combat.mjs e fixture PS01-FIXTURE.json permitem quatro cenários PS01–03. Defesa atacante 3, Vida alvo 20, custo 3 e política de alvos distintos são escolhas experimentais explícitas. Testes verificam exemplo 15 dano, Vida 2, A9; ATIRADOR e DRENAR, letalidade e interrupção. CI pendente; PS04–06 e demais métricas não implementados. Sem coeficientes, sem integração doméstica nova. 17/132.

## PS04–PS06 — eventos controlados
CI 48572719103: job aprovado, 41 JS, 11 contratos e HTML integral. Fontes 00, 02 V4.5, 05 e 08 reabertas. Novo módulo ps-controlled-events.mjs e PS04-06-FIXTURES.json: PS04 barreira e cura real; PS05 capacidade, convocação paga hipotética, slots e INVESTIDA; PS06 oito subconjuntos, HERANÇA, gatilho SACRIFÍCIO e altar, sem payload inventado. Testes novos pendentes. Não modela resolução do SACRIFÍCIO, pagamento pelo altar, múltiplas rodadas, perfis PB12 ou todas as métricas. Nenhum coeficiente. Homologação doméstica pendente. 17/132.

## Ampliação PB12 e observações temporais
CI 48573259908 aprovado: 46 JS, 11 contratos, Chromium integral. Fontes 00, 02 V4.5, 05 e 08 consultadas diretamente. Novo ps-observation.mjs: quatro perfis PB12, três janelas de turno próprio para PS01–03, oito métricas com política explícita, dano persistente, pagamento integral altar/suprimentos R06.04. Alvos externos roteirizados, sem turno adversário simulado; ações úteis definidas como ação natural com dano positivo, consumo de cartas fornecido externamente, oportunidades de castelo por janela. Ataques ao castelo com efeitos não modelados rejeitados. PS04–06 multi-turno e efeitos completos pendentes; nenhum coeficiente. CI novo pendente, homologação doméstica pendente, 17/132.

## PS04–06 temporal
CI 48574355146: JS, contratos e Chromium isolado aprovados; HTML integral pendente na consulta. Fontes 00, 02 V4.5 R02.02, R04.09/12/19/26/27/28, R06.04, 05 e 08 abertas diretamente. Novo ps-temporal-events.mjs e três testes: eventos adversários roteirizados, persistência de Vida, barreira, ocupação, fonte de suprimentos, mão, estoque e altar. Não é motor de partida: remoções e dano adversário são entradas, cartas jogadas são observações externas, SACRIFÍCIO sem payload, sem simulação completa de ações adversárias ou castelo. Sem coeficientes. CI novo e homologação doméstica pendentes. 17/132.

## Executor experimental unificado
CI 48574355146 e 48574709082 aprovados (50 e 53 JS, respectivamente; 11 contratos e Chromium integral). Consultados 00, 02 V4.5 R02.01–05/R03.01–07, 05, 08 e 13. ps-executor.mjs agrega seis famílias, política scripted-v1, agenda alternada PLANEJADA (não log de execução), 18 métricas com null quando indisponíveis, quatro/oito subconjuntos e interações de pares/trio. Não implementa motor adversário autônomo nem turnos alternados efetivos para PS01–03; eventos PS04–06 continuam roteirizados. Consumo externo não é tratado como medição. Testes novos pendentes. Nenhum coeficiente; 17/132; doméstico pendente.

## Controlador alternado convencional
CI 48575252632 JS, contratos e Chromium isolado aprovados; HTML integral em execução na consulta. Fontes locais 00, 02 V4.5 R02.01/02/04 e R03.01–07, 05 e 08 consultadas. ps-alternating.mjs executa turnos reais com estado compartilhado, suprimentos, ação natural, alvos de vanguarda/retaguarda protegida, retaliação letal e vitória. Política experimental first-legal prioriza criaturas legais antes do castelo; criaturas pré-posicionadas e aptas no primeiro turno; sem características, movimentos, invocação, proteção especial do castelo ou respostas. Não conectado ainda ao executor PS01–06. Três testes novos pendentes. Sem coeficientes, 17/132, doméstico pendente.

## Comandos experimentais alternados
CI 48575252632 aprovado 56 JS/11 contratos; 48575627372 JS/contratos/Chromium isolado aprovados, HTML pendente. Manual V4.5 R02.03–05, R03.01–03, R04.22, R05.01–02 e documentos 00/05/08 consultados. Comandos roteirizados antes dos ataques: movimento, troca, invocação com custo e INVESTIDA, SOMBRAS. Origem mão/criada declarada, sem inventário real; não modela recuperação, guarnição, habilidades ou CONVOCAR completo. Integração PS01–06 ainda pendente; preparar adaptadores por efeito e comparar logs. Testes novos pendentes. 17/132.

## Adaptadores PS01–03 alternados
CI 48575627372 aprovado (59 JS, 11 contratos); 48576068541 JS/contratos aprovados, Chromium pendente na consulta. Fontes locais 00, 02 V4.5 R03.02–07, R04.02/11/14/15/24/25, 05, 08 e 13 efetivamente abertas. Controlador suporta quatro características e limite explícito ATIRADOR+MULT-ATAQUE II; DRENAR antes de retaliação, FORTALECER após sobrevivência, alvo recalculado, castelo no máximo uma vez por sequência. Adaptador separado compara quatro subconjuntos e extrai quatro métricas de eventos/estado. Política first-legal e alvo repetido são escolhas experimentais; não equivale ao exemplo de três alvos distintos. Ainda não ligado a ps-executor.mjs; PS04–06, inventário, proteções especiais, respostas e demais métricas pendentes. Novos testes CI pendentes. Sem coeficientes, doméstico pendente, 17/132.

## Adaptadores alternados PS04–06 (parciais)
CI 48576068541 aprovado 62 JS/11 contratos e Chromium; 48576452000 JS/contratos aprovados, Chromium pendente na consulta. Fontes locais 00, 02 V4.5 R04.09/12/19/26/27/28 e R06.04, 08 consultadas. Controlador incorpora barreira, cura inicial, suprimentos por fonte viva, comando de invocação condicionado a fonte, estoque simplificado de itens e gatilhos de destruição/altar. Adaptador separado quatro/oito subconjuntos. CONVOCAR ainda não possui política de ativação condicionada a recursos (comando caro pode falhar), SACRIFÍCIO payload não resolvido, HERANÇA usa fila de itens hipotética, altar sem pagamento integrado, sem banimento/silêncio, sem conexão ao executor unificado. Novos testes pendentes. Nenhum coeficiente; 17/132; doméstico pendente.

## Integração alternada ao executor
CI 48576452000 aprovado 65 JS/11 contratos/Chromium; 48576900105 JS/contratos/Chromium isolado aprovados, HTML integral em execução na consulta. Fontes locais 00, 02 V4.5 R04.09/19/28/29, R06.04, 05 e 08 reabertas. Executor aceita alternating-v1 opt-in para seis famílias, preserva scripted-v1, 18 métricas com null para indisponíveis, interações por subconjunto e logs reais. CONVOCAR roteirizado ignora falta de recurso/slot; pagamento altar integral 2:1. Testes novos pendentes. Não concluídos: payload SACRIFÍCIO, BANIMENTO/SILENCIAR completos, seleção de HERANÇA, inventário, destruição do altar, política autônoma e métricas restantes. Sem coeficientes, 17/132, doméstico pendente.

## Remoção e gatilhos parametrizados
CI 48576900105 (68 JS) e 48577380677 (71 JS) aprovados integralmente, 11 contratos cada. Fontes 00, 02 V4.5 R04.19/28/29, R05.03, R06.04, 05 e 08 consultadas. Comandos externos roteirizados banish/silence/destroy-altar; banimento marca zona separada sem gatilhos; silêncio limitado às características e modificadores modelados; altar perde saldo. HERANÇA seleciona item específico por igualdade em estoque simplificado, fallback fila legado. SACRIFÍCIO aceita payload experimental explícito gain-supplies com custo de suprimentos, não regra universal; outros payloads não suportados. Sem inventário completo, vínculos, IMUNIDADE, DEBILITAR, recuperação ou validação da origem/custo dos comandos externos. Quatro testes novos pendentes. 17/132, doméstico pendente, sem coeficientes.

## Inventário e persistência parcial
CI 48578199823 integral aprovado: 75 JS, 11 contratos, Chromium. Fontes locais 00, 02 R04.09/10/19/20/22/28/29, R06.01, 05 e 08 abertas. INDOMÁVEL bloqueia silêncio, DEBILITAR antes da retaliação e preservado no silêncio, vínculos simples para cemitério, recuperação por comando de criatura destruída sem ação imediata, HERANÇA com fonte items/deck/grave, SACRIFÍCIO heal-castle com máximo explícito. Inventário ainda parcial, sem identidade global de cartas, validação de custo/origem dos comandos, efeitos de vínculo, remoção explícita de imunidade, demais controles, regras de banimento com vínculos (rejeitado), nem integração UI. Recuperação limpa DEBILITAR como hipótese de nova instância a validar. Quatro testes pendentes; sem coeficientes; 17/132.

## Inventário estrito experimental
CI 48579508977 integral aprovado (79 JS, 11 contratos). Fontes 00, 02 R02.04/R06.01 e 11 reabertas. strictInventory opt-in valida IDs globais e zonas, custo de vínculo e bônus A/D positivos explícitos, origem/custo/ação/limite de habilidades de remoção e recuperação. Invocação estrita exige instância na mão e definição compatível; CONVOCAR estrito e INVESTIDA ainda rejeitados. Legado preservado. Pendentes: identidade de definição separada de ID de instância, validação de parâmetros de alvo e efeitos da habilidade, vínculos iniciais, duração/Vida, integridade por evento, inventário completo, integração executor opt-in e homologação. Quatro testes publicados, CI pendente. Sem coeficientes, 17/132.

## Revisão de escopo e progresso — 2026-12-10
Preservar as 132 subetapas, dez módulos, IDs, código, testes e decisões. Progresso formal 17/132; nenhuma homologação nova. A revisão é operacional, não altera regras ou coeficientes.
M03/04.4: limitar o simulador ao necessário para comparar PS01–06, quatro subconjuntos por par e oito por trio, contexto fixo, métricas com unidades, logs reproduzíveis, null para dados indisponíveis, sem dupla contagem. Não exigir motor universal de partida. Entrega experimental pode ser aceita com PS numérico bloqueado; conclusão formal e liberação numérica dependem dos critérios de calibração já registrados e aprovação. M05/06.11 e M10/11.6 concentram quantificação e validação, sem duplicar trabalho.
Critérios de saída técnica 04.4 (seis verificações de peso igual, indicador operacional não percentual de esforço): A matriz e fixtures de seis famílias existentes; B executor com comparações de subconjuntos existente; C métricas/logs com indisponíveis explícitos existente; D auditoria de cobertura e dupla contagem pendente; E contrato de saída PS nulo sem coeficientes aprovados e testes de integração pendentes de verificação; F regressão final e documentação de limites pendentes. Baseline documental 3/6, não homologação. Não inventar pesos de métricas. Se uma lacuna impedir um dos seis casos, corrigir apenas o mínimo necessário.
Transferir expansão de strictInventory (alvos genéricos, identidade definição/instância, duração/Vida de vínculos, CONVOCAR/INVESTIDA estritos, integridade por evento e integração estrita universal) ao M08, especialmente 09.1/09.8/09.9; preservar implementação opt-in e testes. IA adversária autônoma, regras universais de partida, respostas e UI de Arena não são requisitos de 04.4. M08 deve reutilizar o motor existente e avaliar cada critério original antes de marcar conclusão.
M01 mantém homologações; M02 entrega construtor estruturado e validação de biblioteca; M03 entrega seis componentes com incerteza e testes; M04 custo somente com parâmetros autorizados, incluindo zero e teto; M05 catálogo e quantificação rastreável; M06 alertas e testes de risco; M07 perfil estratégico e sugestões rastreáveis; M08 simulação delimitada, comparação, gráficos e registros; M09 integração e regressão visual/funcional; M10 calibração, playtests, aprovação e expansão por tipo. Para cada subetapa original exigir artefato verificável, teste ou revisão adequada, limitações registradas e homologação quando exigida. Não marcar concluída por número de commits ou testes. Indicadores: formal global e por módulo (concluídas/total); técnico por checklist explícito; regressão por SHA/run e estado; homologação separada. Não somar progresso parcial ao formal sem metodologia aprovada.
Protocolo de retomada: recuperar STATUS e checkpoint ativo, fontes vigentes e HEAD; agrupar leituras, transformação, publicação e releitura em ciclos sequenciais dependentes; registrar erros reais e último SHA; não encerrar após descoberta de ferramentas. Diagnóstico a49ecaf/baac90f validou leitura/escrita/exclusão. Não repetir etapas concluídas. Próximo: auditoria de cobertura e dupla contagem dos seis casos, sem expansão genérica do motor.

## Auditoria PS01–06 — incremento documental e contrato de entrada
Matriz PS-REFERENCE atualizada em 3329b9683a18460de630a75ccc75bae633318851: seis famílias disponíveis experimentalmente, duas políticas, dez IDs adicionais de métricas. Executor inspecionado: inclusão-exclusão por subconjunto e power:null/requiresCalibration:true. Testes de rejeição de entradas inválidas publicados em 497eef9fcede185ab8abcca2c8c970110e02d94a. Auditoria do agregador, testes de saída com fixtures reais, definições das dez métricas e regressão final ainda pendentes; manter 3/6 e 17/132. Sem expansão do motor ou alteração de coeficientes.

## Proteção PS/PE — 2026-12-10
Agregador experimental-power.mjs bloqueia PT e custo sugerido quando PS e PE são positivos sem declaração peExcludesSynergy:true. Declaração é manual, não prova de independência; painel ainda não oferece declaração, portanto bloqueia conservadoramente. Teste publicado em ea71fb6be946ba241cc4aafcc3524b24017ccb74. Reconstrução PS01–06 publicada em 91365e2. Regressão nova e revisão de compatibilidade pendentes; manter critérios D/E/F sem homologação e 17/132, 3/6. Nenhum coeficiente alterado.

## Regressão PS/PE — correção de compatibilidade
Runs 48600192558 e 48600224789 falharam por deepEqual: campo overlapReview:false adicional no contrato anterior, PT14 preservado. Corrigido em 175dd545302a466a3f69825a181d4d9cfc625dbd: campo presente apenas quando bloqueio ativo. Interface publicada em 99da0e3; validação Chromium e regressão nova pendentes. Manter 17/132 e 3/6 até evidência. Próximo: validar execução do commit corretivo e testar checkbox, persistência e mensagem.

## Chromium PS/PE
Teste HTML completo ampliado em 72af8e02dbea41bfe9b6c7f1c60003117d0e0f13: bloqueio, mensagem, confirmação, navegação e reabertura do rascunho no modo modular. Fallback legado ainda precisa de revisão de paridade PS/PE. Regressão 48600679425 estava na fila; D/E/F permanecem pendentes de validação, 17/132 e 3/6.

## Paridade PS/PE modular e legado
Fallback corrigido em 25ea251013a7d798a0c6b7e2a985aeb3bbc40e05; testes Chromium nos dois modos em ca7e9cdfd2637ba2a536bf2c9d331e3fc8f90063. STATUS anterior conferido semanticamente. Runs 48600679425 e 48600797262 ainda na fila na consulta. Nova regressão: [{"id":48600911510,"status":"queued","conclusion":null}]. D/E/F aguardam evidência de aprovação; formal 17/132, técnico 3/6. Sem mudança de coeficientes.

## Evidência de regressão
48600679425: etapas JavaScript, contrato, Chromium e HTML completo reportaram sucesso; conclusão global ainda pendente na primeira consulta. 48600797262 e 48600911510 aguardavam runner. Não homologar D/E/F antes da paridade final. STATUS registra estados observados. Próxima atividade após validação: recuperar próxima subetapa do roteiro vigente, sem liberar PS numérico.

## Desenvolvimento independente 04.5 — PE
Fonte 05_Manual_Balanceamento.md v0.2 reaberta: PE residual de tempo, flexibilidade e território. Implementado reviewResidualPower em 5c7abd137dd99555e3a284374bc8107aaf564fc9, testes em 2f235cf38086e7c4fb63e6c09035e08438cebb19. Evidência qualitativa e declarações de exclusão PC/PH/PS; não provam independência, não geram coeficientes. Ainda sem integração UI ou calibração. CI [{"id":48604264005,"status":"in_progress","conclusion":null}]. 04.4 permanece pendente; 04.5 desenvolvimento paralelo, sem crédito formal. Próximo: critérios de evidência e integração experimental, revisar fontes de estratégia e evitar dupla contagem com PL.

## Encerramento técnico delimitado 04.4
CI 48600911510 concluída success para ca7e9cd, com testes de paridade PS/PE modular e legado. D: reconstrução dos subconjuntos PS01–06 e guarda PS/PE; E: power:null/requiresCalibration e contrato de integração; F: regressão final aprovada e limites documentados. Aceite técnico experimental delimitado 6/6; não é validação de coeficientes, independência real de PE, motor universal ou homologação formal. 17/132 permanece. 04.5 PE em desenvolvimento independente; CI 48604264005: [{"id":149358663044,"status":"in_progress","conclusion":null}].

## 04.5 — evidência qualitativa e interface
Fontes 05 e 07 v0.2 consultadas. Contexto, contrajogo e exclusão PL são critérios experimentais de revisão, não regras oficiais. Painel modular e legado com uma evidência por rascunho, armazenamento peReviewV1, sem alterar PT ou custos. Testes unitários ampliados e Chromium ambos modos em 5d6c8b9cf61cebb001715b3d953891d07e68cca0; CI []; CI inicial 48604264005 [{"status":"completed","conclusion":"success"}]. Sem homologação 04.5; 04.4 técnico 6/6, formal pendente. Próximo: validar CI, revisar evidências múltiplas e rastreabilidade sem coeficientes.

## 04.5 — múltiplas evidências
Modular 4f83e36, legado 70c2867: peReviewsV2 com IDs persistentes, edição, exclusão, fonte textual e leitura compatível peReviewV1. Fonte é declarada, não verificada. Testes Chromium ampliados em bb5cc9b5e721dfa313b88ea57a0b842ce131db99, ambos modos. CI anterior 48604683891 [{"status":"completed","conclusion":"success","steps":[["Set up job","success"],["Run actions/checkout@v4","success"],["Run actions/setup-node@v4","success"],["Run actions/setup-python@v5","success"],["JavaScript regression suite","success"],["Install schema validator","success"],["Validate evaluation contract","success"],["Install browser test dependency","success"],["Install Chromium","success"],["Browser integration fixture","success"],["Full Forge HTML integration","success"],["Post Run actions/setup-python@v5","success"],["Post Run actions/setup-node@v4","success"],["Post Run actions/checkout@v4","success"],["Complete job","success"]]}]; nova CI []. Sem coeficientes ou crédito formal. Próximo: validar CI, migração explícita, persistência de múltiplas evidências após reabertura e duplicidade semântica.

## 04.5 — critérios de encerramento e migração
Paridade textual normalizada confirmada para c159e16. Correções 444ac32/cbb3906, testes ab10a1c/dea59f90cfadfb7e33ca8c789ee920440608fdea. A fontes e B motor qualitativo atendidos; C integração inicial aprovada 48604683891, nova paridade pendente; D referência textual e redundância normalizada implementadas, CI pendente; E migração V1/V2, IDs e reabertura múltipla implementadas, CI pendente; F regressão final pendente. Referências não autenticadas, equivalência semântica não inferida. CI [{"id":48605499827,"status":"in_progress","conclusion":null}]. 04.6 preparada em PL-PREPARATION.md conforme fonte 05 v0.2. Sem homologação ou coeficientes novos; 17/132.

## 04.5 encerramento técnico / 04.6 implementação inicial
CI 48605499827 concluída success em todas as etapas; PE A–F atendidos no escopo experimental (redundância textual, referências declaradas, sem calibração ou homologação formal). PL motor 4b4d301, painel modular 2890084, legado 8d8b5b0; classificação declarada, ônus/contexto/comparação/referência e exclusão PH/PE, revisão de benefício, power:null. Persistência plReviewV1, um registro por rascunho. Testes unitários e Chromium 21a11f05163e51d4fc4c1513594f3f036095f7ad; CI []. Próximo: validar CI, melhorar classificação e evidências múltiplas, verificar compensação e paridade. 17/132 formal inalterado.

## 04.6 — múltiplas limitações e critérios técnicos
CI inicial 48606233555 success. Motor acbefb5 e legado 7e971d9: múltiplos registros, IDs, redundância textual, fonte declarada, compensação none/partial/full/unknown, elegibilidade conservadora somente none, migração V1/V2. Testes aa1dca81e9aac1d1141f05229bd32260b5090036; CI []. Critérios A fontes e B motor inicial atendidos; C paridade final, D rastreabilidade/redundância/compensação, E migração/persistência, F regressão final pendentes de CI. 04.7 preparada em COEFFICIENT-PREPARATION.md. Sem homologação ou coeficientes novos; 17/132.

## 04.7 — núcleo experimental inicial
Fonte matriz v0.2 reaberta. Perfis isolados PB pesos e PH efeitos, revisão, histórico, restauração por parâmetro, comparação e exportação em 13eefb1da4d16facea0d23fd8858bae09fd335cc. Validação finita não negativa é decisão experimental para estes parâmetros, não limite oficial. Sem PS inventado, sem integração à calculadora ou UI. PL CI [{"id":48606779328,"status":"in_progress","conclusion":null}]. Próximo: verificar CI, ampliar catálogo com metadados e interface/persistência.

CI 48606779328 concluída success: PL A–F atendidos no escopo experimental, sem homologação formal. CI editor: [{"id":48607024914,"status":"in_progress","conclusion":null}].

## 04.7 — editor integrado
STATUS e CHECKPOINT confirmados semanticamente quanto a PL A–F. Catálogo ampliado PH frequência/alcance escalares; editor modular c5954dd/7518b86 e legado d4a7f5b, perfis por rascunho, comparação PB isolada, histórico e restauração. Testes 673a7e035a3967b00502ed44b4254217912f6fbe; CI inicial 48607024914 [{"status":"completed","conclusion":"success"}]; nova CI []. Sem alteração de PT oficial. Pendentes metadados por parâmetro, exportação na UI, validação de perfil carregado e comparação PH; catálogo não inclui intervalos ou parâmetros históricos PE/FL. 17/132 formal.

## 04.7 — regressão e critérios A–F
48607430335 falhou por seletor pre ambíguo na fixture Chromium; JS e contrato aprovados. Correção e testes catálogo, perfil, PH e exportação publicados em 0b35878b7f19fa673a79caf65d957e23981b4305. Critérios A catálogo/fontes, B perfis/histórico, C paridade, D PB/PH, E persistência/restauração/exportação, F CI final; todos aguardam confirmação integrada, sem crédito formal. 04.8 preparada em CALCULATION-MEMORY-PREPARATION.md. Próximo validar CI e corrigir falhas. 17/132.

## 04.7 encerramento / 04.8 início
CI 48607912645 success integral; editor A–F atendidos no escopo experimental, sem crédito formal. Memória inicial 4b45fc3, modular 51d1d08, legado e78acdc; snapshot de componentes, sinais, entradas, alertas, justificativa, custo manual e exportação. Perfil experimental não aplicado ao PT. Testes b3cb75cfac9022631e9382ba7b67238181b577c0, CI pendente. Próximo: validar CI, detalhar origem individual, histórico de snapshots e reprodução de agregações. 17/132.

## 04.8 — histórico e reprodução
CI inicial 48609109989 [{"status":"completed","conclusion":"success"}]. Motor bd6dcc9, legado afe21f1, modular 46f06db. Histórico V2, comparação últimas duas, reprodução PB/PT a partir dos valores registrados, detalhes PC/PH. Testes 2ba46b2c2d5119beb80edeead6d8092fdec98d17. Critérios A fontes, B memória e proveniência, C paridade, D histórico/comparação, E reprodução/persistência/exportação, F regressão final; pendentes confirmação integrada. Reprodução não recalcula agregações PC/PH nem valida curva; sem crédito formal. 04.9 preparada em docs/forja-mestre/modules/M03-poder/UNCERTAINTY-PREPARATION.md. 17/132.

04.8: reprodução de somas PC/PH registradas e curva, seleção histórica, testes 37e71405f5d819e0813c0981caa8a85301f54be6. 04.9 núcleo qualitativo 78361a52bc2408c97949178170df61d476e624ff e testes a61b876b2ea8186de72521264efa3e535808a287. CI final pendente; reprodução não reconstrói assinaturas originais. Sem crédito formal.

04.8 CI 48609894037 falhou na contagem de selects (3 vs 1); correção e testes seleção histórica em 6ee6a252fbf117e3b298cd716499460c9d52d0e9. A–F ainda pendentes de confirmação final. 04.9 interface modular e legado, cenários PT declarados, premissa/referência, delta ao PT base, persistência/exportação, sem inferência probabilística. 04.10 proposta docs/forja-mestre/modules/M03-poder/MATH-TESTS-PREPARATION.md. Sem crédito formal.

04.8 CI 48610308378 [{"status":"completed","conclusion":"success"}]; A–F atendidos no escopo registrado, sem homologação formal. 04.9 cenários parametrizados, edição/exclusão por índice, cálculo com bloqueio PS/PE, testes a0207f2563a75b04f440f7dfa6c80ef52c820342. Critérios A fontes, B motor e ausência, C paridade, D cenários/sensibilidade, E rastreabilidade/persistência/exportação, F CI integrada. 04.10 testes iniciais bd01725: fronteiras, monotonicidade, invariância e consistência. Sem crédito formal.

## 04.9 / 04.10 — ampliação de regressões
Commit c0f97be5af4d644749a33d32763080083edbbbeb: grade determinística de 432 avaliações, sensibilidade PC/PL, paridade de cenários com motor, ausência/invalidez e overflow. Conteúdo publicado e relido. CI [{"id":48663870666,"status":"in_progress","conclusion":null}]. Sem alteração de coeficientes ou custo oficial; sem crédito formal. Complementação funcional e homologação final pendentes.

## 04.9 / 04.10 — testes de edição e CI (2026-12-10)
CI anterior 48672891417: completed/success, JS, contrato e Chromium HTML integral (módulo e fallback). Regressão de edição de cenário manual, substituição sem duplicação, cancelamento, preservação de cenário e exclusão publicada em a8de9d18fc7383c859a66479edb939a6654ef4c2; CI 48673711830 queued na consulta. Não há crédito formal por teste automatizado isolado; 17/132. Homologação de 04.9/04.10 condicionada ao resultado integral da nova CI e aos requisitos de escopo experimental; coeficientes oficiais e main preservados.

## 04.9 / 04.10 — regressão final
CI 48673711830 completed/success no commit a8de9d18fc7383c859a66479edb939a6654ef4c2. Edição manual, cancelamento, exclusão e cenários parametrizados validados no escopo automatizado. Sem crédito formal ou calibração; 17/132. Próximo: revisar lacunas de validação experimental e doméstica antes da homologação.

## 04.9 / 04.10 — integridade e auditoria de cenários
23f3f2b376aa4ae5e824f2dfcb79d829e4959da1: proveniência, normalização e amplitude de 200 mil cenários. CI 48675115752: JS e contrato aprovados; Chromium pendente na consulta. Indicador rejectedStoredScenarios publicado em 6ec08edf997a059935b10936ed84321f08054076 e 26be62ae7c1883dce865ab8f2647ae40e0408dda, paridade relida. Próximo: testar indicador na interface, confirmar CI integral e revisar critérios A–F. Sem crédito formal; 17/132.

## 04.9 / 04.10 — regressão de integridade aprovada
CI 48675115752 completed/success. STATUS relido semanticamente, dados anteriores presentes. Testes de proveniência e indicador zero na interface/exportação publicados em ddf5934a5a84ff0f4d0f09f8ad4398003e1bad27; CI pendente. Falta testar rejeição positiva na interface e validar CI final. Sem homologação, 17/132.

## 04.9 — rejeição positiva
Teste HTML modular/fallback com cenário persistido inconsistente (PT 99, componentes zero), commit 04536dabcc609203755e5400748ea971213549d0, publicado e relido. CI anterior 48675435274 em andamento na primeira consulta. Validação final pendente. Sem crédito formal; 17/132.

## 04.9 — persistência da auditoria
CI 48675738680 falhou no HTML integral (0 versus 1, linha 124); JS, contrato e fixture aprovados. Correção de persistência do contador em 1eb83beb695d159a1d30f0c10d2c11857700ea28 e f0f935df6deebfcd61008e825909073c62337043, relida. CI 48682208795 em andamento, JS aprovado. Sem homologação; 17/132. Próximo: confirmar HTML integral e retenção após recarga.

## 04.9 — correção da fixture
CI 48682208795 falhou novamente 0 versus 1. Diagnóstico 77a3e72a; fonte index.html confirma namespace experimentalPowerV1. Fixture corrigida em 775ad661b9c03d0e2cb6a95ddde37c7b7d5b5775, relida; expectativa positiva preservada. CI final pendente. 17/132, sem homologação.

## Transição técnica M03 / M04
CI 48682978732 completed/success integral; 04.9 e 04.10 critérios técnicos atendidos no escopo experimental automatizado, sem homologação doméstica ou coeficientes. 05.1 núcleo read-only src/balance/cost-integration.mjs cb1e47f79683bc605a0b285e5fea355a9f1b0d55; testes f21113ae3389ec2fc522080c0fbce9255e5a7b61, ambos relidos. CI e integração UI pendentes. Formal 17/132, next 04.4 preservado.

## Revisão independente 04.4 PS — 2026-12-12

Releitura independente de código e checkpoint, sem nova execução de testes e sem alteração de regra, custo ou coeficiente. HEAD consultado: `037e643a6d075d7bc3e677eb86ce1a62dd225200`. Evidência N2 preexistente: GitHub Actions 48600911510, commit `ca7e9cdfd2637ba2a536bf2c9d331e3fc8f90063`, concluído com sucesso; o aceite técnico 6/6 já consta neste checkpoint e não foi reatribuído.

**Constatações limitadas à revisão de fonte:**
- `src/balance/ps-executor.mjs` declara PS01–PS06, monta os subconjuntos de pares (4) e trio (8), mantém métricas ausentes como `null`, calcula interações nas unidades das métricas e retorna `power:null`/`requiresCalibration:true`. Distingue `alternating-v1` com registros executados de `scripted-v1`, em que parte das janelas é planejada, não log de turnos executados.
- `src/balance/synergy-interaction.mjs` e `synergy-scenario.mjs` calculam `combined-x-y+base` apenas quando há números finitos, unidade de métrica e contexto preenchido; resultado não é pontuação PS calibrada.
- `src/balance/residual-power-review.mjs` exige declaração de exclusão de PC/PH/PS/PL e fonte para **elegibilidade de revisão qualitativa** de PE. Essa declaração não demonstra independência causal, nem gera coeficiente.
- `src/balance/experimental-power.mjs` bloqueia PT sugerido quando PS e PE são positivos sem `peExcludesSynergy===true`. Trata componentes numericamente informados como dados experimentais e não equivale a aprovar o coeficiente PS. `src/balance/cost-integration.mjs` declara integração somente experimental/read-only, com `officialCostAdjustment:null`.

**Pendências reais para decisão posterior:** calibração de unidades e pesos de PS, comprovação empírica da independência residual PE/PS, avaliação por partidas e homologação dos coeficientes por decisão do usuário. Conforme distribuição modular, quantificação é trabalho de M05/06.11 e M10/11.6; não reabrir o executor PS01–06 nem exigir simulação universal para encerrar esta revisão documental. A verificação formal 04.4 permanece pendente; 17/132 inalterado. Não inferir que uma Beta experimental aplica custos oficiais.

## Revisão independente 04.5 PE — 2026-12-12

Revisão documental de escopo da etapa 04.5 (Poder Estratégico residual), sem repetir auditorias ou testes já aprovados. Base consultada: HEAD `f08462c3464acb64f10fce9cdf32af7ea42a3ddb`. A CI `48605499827` no SHA `dea59f90cfadfb7e33ca8c789ee920440608fdea` está `completed/success`, verificando o encerramento técnico experimental A–F já registrado neste checkpoint. CI inicial de integração e Chromium `48604683891` no SHA `5d6c8b9cf61cebb001715b3d953891d07e68cca0` também está `completed/success`. Evidências reutilizadas; **nenhum teste novo executado**.

**Releitura do código e dos testes da branch:**
- `src/balance/residual-power-review.mjs` limita a revisão qualitativa às dimensões `tempo`, `flexibilidade` e `territorio`. Cada evidência exige ID, justificativa, contexto, contrajogo, fonte textual declarada, exclusões PC/PH/PS/PL e ausência de duplicidade textual normalizada para ser elegível. A fonte é declarada pelo autor, não autenticada; normalização textual não demonstra equivalência semântica nem independência causal.
- A mesma implementação preserva migração `peReviewV1` para `peReviewsV2`, IDs únicos, lista vazia explícita, inclusão/edição/exclusão de múltiplos registros e interface de revisão. O teste `tests/residual-power-review.test.mjs` cobre elegibilidade, ausência de campos, duplicidade normalizada, referência e migração, sem substituir observação de partidas.
- O retorno permanece `power:null` e `requiresCalibration:true`. `src/balance/experimental-power.mjs` mantém bloqueio de possível sobreposição PS/PE quando a exclusão de sinergia não foi declarada. Essa declaração é um controle de revisão, **não prova** de que o componente é independente.

**Resultado:** critérios técnicos A–F já concluídos no âmbito experimental, sem reatribuição de crédito. Nenhuma lacuna funcional nova comprovada na revisão das fontes; PE não tem coeficientes aprovados, atribuição automática de Poder ou homologação formal. Para eventual decisão futura, faltam evidências empíricas de partidas, validação das referências declaradas, comparação residual após retirar PC/PH/PS/PL e aprovação expressa de coeficientes pelo usuário. A quantificação/calibração e revisão transversal ficam nos módulos M05/06.11 e M10/11.6 conforme divisão vigente; não duplicar aqui.

**Preservação:** `STATUS.json` permanece com 17/132 subetapas formais, `next:04.4` e 04.5 pendente até homologação específica; nenhuma regra, custo, coeficiente, reserva, automação, Arena, moldura, Beta ou branch main foi modificada. O código N2 previamente aprovado permanece intocado. A etapa 04.6 já tem evidência técnica prévia; seu próximo tratamento deve evitar nova implementação sem lacuna demonstrada.

## Revisão independente 04.6 PL — 2026-12-12

Revisão de escopo solicitada, sem alteração funcional e sem reexecução de testes. HEAD consultado: `9fda680c01c0866cacd68d26435738c8b6a7f367`. Fonte de referência: `05_Manual_Balanceamento.md` v0.2 (PL: restrição efetivamente onerosa; sacrifício pode beneficiar o deck; evitar duplicidade PH/PL; teto histórico de 30% apenas hipótese).

**Evidências reaproveitadas:** CI inicial `48606233555` no commit `21a11f05163e51d4fc4c1513594f3f036095f7ad` completed/success; CI final `48606779328` no commit `aa1dca81e9aac1d1141f05229bd32260b5090036` completed/success. O `STATUS.json` já registra critérios técnicos PL A–F atendidos (6/6) e crédito formal zero; nenhum novo crédito foi atribuído.

**Revisão de fontes, sem alterações de código:** `src/balance/limitation-review.mjs` e `tests/limitation-review.test.mjs` comprovam avaliação qualitativa de restrição, contexto, comparação sem restrição, ônus, referência, possível compensação, declarações de exclusão de PH/PE, múltiplos registros, redundância textual normalizada, migração V1/V2 e preservação de lista explicitamente vazia. No agregador `reviewLimitations`, somente classificação onerosa com ônus observado, benefício revisado, sem duplicidade e `benefitAssessment:'none'` fica elegível para revisão, ainda assim com `power:null` e `requiresCalibration:true`. Compensações `partial`, `full` e `unknown` bloqueiam a elegibilidade. `reviewLimitation` é classificação preliminar de um único registro e não deve ser confundida com a elegibilidade conservadora do agregador.

**Limites e lacunas externas à implementação aprovada:** referência é texto declarado, não prova verificada; redundância textual não identifica todas as equivalências semânticas; avaliação subjetiva do ônus não comprova impacto empírico nem ausência de dupla contagem. A calibração de PL, critérios de aprovação dos coeficientes, confirmação de compensações em partidas, limite de desconto e homologação formal dependem de evidências e decisão do usuário conforme módulos M05/06.11 e M10/11.6. Teto de 30% **não** deve ser ativado automaticamente. Nenhuma lacuna funcional comprovada exigiu correção neste bloco.

**Estado preservado:** 04.6 aprovada apenas tecnicamente no escopo experimental, não formalmente homologada; `STATUS.json`: 17/132 e próximo formal 04.4 permanecem inalterados. Não alterados coeficientes, custo, motor, interface, Beta, main, ERR-003, automação, reservas ou arte de molduras. Sem novos testes.

## Revisão independente 04.7 — Editor de Coeficientes (2026-12-12)

Revisão documental e estática autorizada, sem reexecução de testes e sem mudança de código ou de coeficientes. HEAD consultado `4fa70ba82ca19faa17c8457d8d43d0d6700d9488`. Evidence baseline `0b35878b7f19fa673a79caf65d957e23981b4305`, CI final `48607912645` completed/success, substituindo a falha anterior de fixture do workflow `48607430335`. `STATUS.json` já registra A–F (6/6) technical_scope_passed e formalCredit:0; mantidos os resultados e a contagem 17/132 sem duplo crédito.

**Fontes inspecionadas:** `COEFFICIENT-PREPARATION.md`, `src/balance/coefficient-profile.mjs` e `tests/coefficient-profile.test.mjs`. O catálogo distingue parâmetros editáveis PB/PH experimentais de valores históricos PE/PC/FL e parâmetros PS/custo zero ainda não calibrados. Perfis isolados possuem ID, schemaVersion, revisão, fonte, justificativa, histórico, restauração, comparação PB/PH, exportação JSON e validação que reexecuta a sequência histórica para rejeitar valores inconsistentes. A UI mantém os dados em `coefficientProfilesV1` e `coefficientActiveId`, com criação/abertura de perfil e edição em espaço experimental.

**Limites:** a validação de edição exige número finito não negativo e justificativa, mas não cria novos limites oficiais ausentes da fonte. Valores históricos no catálogo são **referências**, não autorização para edição ou publicação. O editor experimental não está ligado à atualização de custo oficial; não foram autorizados novos coeficientes, homologação matemática, calibração, valores de PE/PL/PS ou novos thresholds. Comparações PB/PH são análises isoladas, não prova de balanceamento. Nenhuma falha funcional concreta nova foi comprovada por esta revisão de fonte; portanto não há justificativa para correção ou reexecução de testes.

**Próxima continuidade:** 04.8 — Memória de Cálculo, cujo desenvolvimento técnico já foi registrado; revisão apenas das lacunas não resolvidas, sem repetir implementações aprovadas. Não converter retrospectivamente 04.7 em homologação formal; manter STATUS.next=04.4, formalCompleted=17 e a separação de autorizações. Preservados main, ERR-003, molduras, Arena, Beta, automação, reservas e outros agentes.
