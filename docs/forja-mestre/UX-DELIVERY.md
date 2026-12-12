# UX-01 / UX-02
Reorganização dos controles existentes em seções e navegação por âncoras; preserva eventos, estado e identificadores. Sem alterar motor ou Biblioteca. Campos avançados continuam acessíveis, sem recolhimento automático nesta primeira entrega. CI e Beta pendentes.

UX-02: configurações avançadas recolhidas inicialmente, efeitos adicionais expansíveis, atalho abre seção avançada. Controles e eventos preservados. Validação pendente; não declarar Beta confirmada.

CI 49032620295 e 49032701717: 138/140, dois testes DOM simulado sem before. Guarda de capacidade mantém montagem estrutural nos testes; navegador usa UX. Campos específicos de atributos, quantidades e limites ocultados somente quando desabilitados pela lógica existente e vazios; valores preenchidos permanecem visíveis. CI/Beta pendentes.

CI 49032808972: 139/140; teste de referências selecionava primeiro details, agora montagem simulada mantém div. UX-03/04: estilo do painel, grade PH e indicadores PT/custo recomendado/previsto; relatório original preservado. CI/Beta pendentes.

UX-05: CSS restrito a #tdForge, superfície escura, controles consistentes, foco visível, responsividade. Sem alteração de estado ou motor. CI 49033145974: classificação e isolamento aprovados, regressão em execução na consulta. Nova revisão e Beta pendentes de verificação.

CI 49033145974 e 49033250631: 139/140; teste de custo dependia da posição do relatório, agora usa atributo semântico existente. Sem novas funcionalidades. Validação final pendente.

Revisão visual após captura: CI 49033343616 aprovado; revisão servida não identificável via acesso HTTP. Construtor central, painel experimental realocado para lateral na etapa 5, JSON principal recolhível; montagem e limpeza por etapa, atualização via seletor global da Forja. N2 DOM; validação pendente. Motor e Biblioteca intactos.

CI 49034619701: 138/140; referência q ausente no construtor isolado. Corrigida resolução local com fallback ao ancestral #tdForge, preservando atualização lateral. CI pendente.

CI 49034831888: unitários e integração Chromium do painel aprovados; HTML completo falhou na leitura innerText do JSON recolhido. Teste passa a ler textContent, mantendo as asserções numéricas. Publicação Pages ainda não verificada.

UX-06 feedback: seletores de característica, alinhamento e método de seleção; campos numéricos preservam legado textual; PC experimental padrão ativo no módulo (opt-out explícito preservado); resumo lateral e controles avançados recolhidos. Sem coeficientes novos. N2 pendente; CI anterior 49035092329 aprovado. Fallback legado não recebe cálculo PC automático nesta revisão.

CI 49037465774: classificação aprovada, regressão omitida por diff documental. Teste Chromium ampliado para seleção/remoção de ATIRADOR e abertura explícita de controles recolhidos. N2 ainda pendente.

CI 49037794294: paridade manual falhou exclusivamente por campo source adicional; preservado formato anterior para linhas manuais. PC vazio = 0 no módulo; testes numéricos de inclusão/remoção e ausência adicionados. N2 pendente.

CI 49038012424: unitários e paridade Chromium aprovados, isolamento aprovado; HTML completo falhou por seletor input[value] inexistente. Corrigido para nome acessível exato do checkbox, mantendo asserções numéricas. Beta e N2 final pendentes.

CI 49038353489: inclusão ATIRADOR 1,8 aprovada no HTML; remoção retornou null. Adaptador ignorava PC automático vazio e consultava exclusivamente manual. Corrigido fallback para pc.total quando manual ausente, mantendo manual explícito. N2 pendente.
