# Registro de progresso visual

Protocolo vigente: [PROCESSO_VISUAL.md](PROCESSO_VISUAL.md) v1.1.

## Administração
- Matriz: conceito de Administração com menu lateral, visão geral, indicadores, últimos acessos e atalhos, apresentado na conversa de Administração em 03/12/2026.
- Versão: v1 (referência conceitual).
- Aprovação explícita da matriz v1: 03/12/2026, responsável respondeu “sim. segue a matriz visual” e anexou a imagem correspondente.
- Arquivo da matriz no repositório: [administracao-v1.webp](matrizes/administracao-v1.webp), upload verificado (407808 bytes, blob c5bfde3adbff8c1ad0bf4a21cf21abd58c5eeaa0).
- Etapa 00: concluída; aprovação explícita registrada e arquivo armazenado.
- Etapa 01: planejamento definido: cabeçalho temático, menu lateral, quatro indicadores, últimos acessos e seis atalhos, preservando a navegação global.
- Etapa 02: protótipo CSS publicado; responsável aprovou direção visual em 03/12/2026 (“esta otimo”). Não equivale ao marco 05.
- Etapa 03: missão ativa com contagem real por perfil, atalhos administrativos restritos, configurações e contador de mensagens sem resposta implementados. Fluxo de aprovação de cartas não identificado no código atual; indicador indisponível, sem dados fictícios. Testes no navegador e sintaxe integral pendentes.
- Etapa 04: regras responsivas CSS implementadas; validação visual em diferentes resoluções pendente.
- Etapa 05: pendente.
- Etapas 06–10: bloqueadas até aprovação estrutural.
- Próxima ação: completar integrações e validar funcionamento e proporções no gerenciador antes do marco 05.

## Demais interfaces
Inventariar individualmente antes da próxima intervenção visual. Não presumir aprovação retroativa.

## Perfil
- Matriz v1 aprovada em 03/12/2026; [perfil-v1.webp](matrizes/perfil-v1.webp), verificada na árvore Git (511598 bytes).
- Etapas 00 e 01 concluídas; etapa 02: protótipo CSS de três colunas e identificação do perfil. Integrações futuras sinalizadas.
- Etapas 03–05 pendentes de integração e testes; 06–10 aguardam aprovação estrutural.

## Glossário
- Matriz v1 aprovada em conversa de Glossário; [glossario-v1.webp](matrizes/glossario-v1.webp) confirmado.
- Etapas 00–01 concluídas. Etapa 02: protótipo CSS em três painéis, seleção e filtros locais, definições reais; edição existente preservada. Sem alteração de banco.
- Exceção técnica: HTMLs já divergentes antes da intervenção; patch localizado equivalente aplicado a ambos para preservar alterações independentes. Sincronização integral pendente. Testes de navegador e sintaxe integral pendentes.
- Próxima ação: validar protótipo, etapa 03. Artes definitivas aguardam marco 05.

- Glossário etapa 03: pesquisa sem acentos, eventos diretos de edição/exclusão, proteção de gravação por perfil e descarte de respostas obsoletas no carregamento. Sem novas consultas ou mudanças de banco. Testes integrais e navegador pendentes; próxima etapa 04 após validação funcional.

- Glossário etapa 04: proporções desktop 20/25/55, espaçamento fluido, alturas mínimas, rolagem interna e layout responsivo em duas/uma coluna. Ajustes CSS localizados nos dois HTMLs. Sem alterações de dados. Conferência visual em navegador e aprovação estrutural (05) pendentes; não iniciar artes.

- Etapa 05: responsável aprovou explicitamente a estrutura funcional do Glossário V1 em 03/12/2026 (checklist 6/6). Aprovação registrada; testes técnicos independentes ainda pendentes.
- Etapa 06: inventário artístico proposto de 9 arquivos em 7 lotes, dimensões de origem e formatos registrados em [GLOSSARIO_V1_ARTES.md](GLOSSARIO_V1_ARTES.md). Inspeção direta da matriz e medidas no navegador pendentes antes da produção. Próxima etapa 07, lote 01.

- Glossário V3 — 07/12/2026: layout e pergaminho aprovados nas conversas anteriores; acabamento CSS publicado em index.html (commit c60ab7d0412eaa1cd071081bf74a15339fff5477). Remoção de rolagem interna, preenchimento dos termos, contraste das plaquetas, títulos em linha única e preservação da textura V3. Releitura do arquivo publicado confirmou igualdade integral com o conteúdo enviado. HTML legado divergente e sem layout V3; preservado para evitar sobrescrever trabalho independente. Sem alteração de scripts ou banco. Etapa 10: validação visual no navegador e aprovação final pendentes.

- Glossário V3 — revisão após captura do responsável: altura dos termos sincronizada com categorias via ResizeObserver, rolagem interna invisível, rótulos limitados a duas linhas e pergaminho aplicado diretamente com cor de fallback. Commit 348f360457c3ab96cabc6fa26039dbc7e3ba0d4e; releitura integral confirmada. Validação no navegador pendente; HTML legado preservado.


## Forja de Cartas — 08/12/2026
- Molduras aprovadas pelo responsável; sete arquivos confirmados em assets/molduras/criaturas. Etapa 08: correção do redesenho da prévia ao carregar cada moldura e remoção do fallback de raridade incorreta em index.html (810f8edaa6cebcbf8c545acd1389dc663d40af3f). Releitura confirmou patch. HTML legado divergente preservado. Animação WebP/GIF presente, integração e validação visual pendentes. Próxima ação: testar cinco raridades no navegador e validar animação Platina. Marco 10 pendente.

- Revisão após captura: canvas sem moldura; assets confirmados na preview e diretório ausente na main. Adicionado fallback raw.githubusercontent.com da preview para cada raridade e redesenho prioritário. Commit 9ab0165b3fd4d5633c406b086edd389ec5eb7a8c, releitura confirmada. Causa de rede ainda não comprovada no navegador; validação pendente.

- Forja do Mestre: integração experimental PB na etapa Atributos, sem nova arte ou alteração estrutural ampla. index.html commit 27837d94e5f2e6c6b6b8f5bf4725f69a99502bac, sintaxe do script alterado e reversão local aprovadas; validação visual/funcional real pendente. Legado sem estrutura equivalente preservado.

- Forja do Mestre: captura confirmou falha de importação ESM. Correção db6b4c6afd3a5c33f679d2006dd35811628d62c3 move PB para painel Análise de Poder existente e incorpora bundle gerado dos módulos. Releitura confirmada; testes de sintaxe e navegador pendentes.

## Construtor de habilidades V1 — 09/12/2026
- Marco 00 aprovado explicitamente pelo responsável; [matriz estrutural V1](matrizes/construtor-habilidades-v1.md), referência textual arquivada.
- Etapa 01: grade responsiva na etapa Habilidades da Forja do Mestre, editor manual preservado. Etapa 02 em andamento; sem arte definitiva.

- Etapa 02: protótipo CSS publicado em index.html, commit 7cfad194cc38b2ac59269cd6c1ba3ff5c402e020, releitura confirmada. Etapa 03 parcial; persistência, sintaxe integral e navegador pendentes. Legado preservado.

- Etapa 03 parcial: persistência do protótipo no rascunho existente, commit a1acc7123c982300eff65248ea9550005dad0b87; releitura e seis verificações textuais confirmadas. Testes de navegador e sintaxe integral pendentes.

- Etapa 03 parcial: seletor de 20 eventos V4.5 publicado em index.html (49ac31ed64cbe6c9f6173f854e86fbdd85898748). Releitura e verificações textuais confirmadas; execução pendente.

- Etapa 03: correção de hidratação e seis testes em DOM simulado aprovados; sintaxe script Forja: aprovada. Navegador real pendente.

Construção — etapa 08: moldura aprovada aplicada ao renderer compartilhado em aae891aa039a5dfbdedcc819be900704c05f0e4b. Releitura confirmou seleção e asset. Layout textual de magia reutilizado provisoriamente; custo calibrado por referência visual. Sem alteração de regras, legado, main ou Supabase. Sintaxe integral, navegador e publicação Pages pendentes; etapa 10 aguarda validação.

Construção: commit 21bb75a659424a74243a2449a8c367f6a98b02c7 aplica máscara alfa calculada por preenchimento das transparências externas conectadas às bordas, cacheada, somente para Construção. Releitura confirmou máscara e composição. Teste visual e sintaxe integral pendentes; depende de contorno fechado e PNG com alfa. Main e legado preservados.

Lore: commit 503c9f1636d9d43625d47e7006aadf9a5daa1392, barra equivalente às habilidades, posição e fonte independentes, repassadas à prévia. Itálico padrão informativo, não alternável. Releitura confirmou integração; teste visual e publicação Pages pendentes. Próxima ação: validação no navegador.

Composição: commit 90341d8f29998a11fbf85074f4d5717122315d6e. Nome com estilo integral e tamanho, posição livre de nome/habilidades/Lore/divisória, zoom 0–250% (100% original). Releitura: {"name":true,"divider":true,"zoom":true,"unlimited":true}. Nome avançado no Mestre, renderizadores Criatura/Magia/Construção. Navegador e publicação pendentes; deslocamento pode sair do canvas. Próxima ação: validação visual.

Degradê: commit d190c8260d54a8627f2c6feceb59f3b10c5c5aa2, deslocamento vertical livre adicional ao posicionamento original vinculado ao nome, controles Mestre/Artesão, reset no Mestre. Releitura {"renderer":true,"master":true,"artisan":true}. Teste visual e publicação pendentes; próxima ação validar navegador.

Degradê: commit dff70b993070428123b2a6d2f5fd194e557329ac amplia intervalo 0–400% Mestre/Artesão e renderer, padrão 180%, alfa limitado a 1. Quatro verificações textuais: [true,true,true,true]. Teste visual e publicação pendentes.

Habilidades: 363cebbf0fc1f6f819ed8c96d5d89b9306ea2ce4 remove corte vertical interno, mantém largura, entrelinha e centralização do bloco completo. Releitura: true. Teste visual e publicação pendentes; textos podem sobrepor outros campos. Próxima ação: validar Aveline no navegador.

10/12 — 03.3 parcial: seletor de 20 categorias de efeitos V4.5, effectId, referências e recuperação de legado publicados em ce011e4b1b6c249a517910565ff8e05332dfc183; testes ampliados em 775031831685e66da0290681fc850687e6884e56. Dez asserções DOM simulado e sintaxe do script Forja aprovadas antes da publicação; releitura integral confirmada. Navegador real e HTML legado divergente pendentes; 17/132 formal, 03.1 aberta. Próximo intensidade e parâmetros específicos, sem coeficientes presumidos. Sem mudanças em regras, cartas, main ou banco.

03.4 parcial: corrigido teste que selecionava campo por índice incorreto. e5cb02ade9a9add0bc03c86498bdeca995496542; testes c805bfc2e7517416b85eb7a280f60f7b55958df8; 16 asserções simuladas e sintaxe Forja aprovadas; releitura true. Dano/cura/compra inteiros não negativos, atributos com sinal, convenção provisória; vazio null; texto original preservado. Sem alteração visual global, regras ou coeficientes. Próximo parâmetros por atributo e demais efeitos; navegador e legado pendentes; 17/132.

03.4 parcial: 498a724ca90e1061f69562704d74b2227ca9acd8; testes ef52db6f709245c1e44e8e056234b3c52dc01b15; 21 asserções DOM simulado e sintaxe Forja aprovadas; releitura true. A/D/V máxima independentes, inteiros com sinal, vazio null, zero explícito; texto preservado ao trocar categoria. Intensidade genérica legada não atribuída automaticamente. Sem coeficientes ou mudança global visual. Navegador e HTML legado pendentes; 17/132. Próximo expandir parâmetros quantitativos restantes.

03.4 parcial: 6b130fa2c242ce903c83cb21c447ee4fcce519a3; testes 99f9f8df2d48d5d87fe5a2c1a2ec15f2caf10799; 29 asserções simuladas e sintaxe Forja aprovadas; releitura true. Quantidades específicas preservadas por categoria, inteiros não negativos provisórios; ataques adicionais 1/2 conforme R04.24/25, sem inferir exceções. Suprimentos conjunto conforme R04.26 sem teto artificial de dez. Sem mudança de regras, cartas, banco ou identidade. Navegador/legado pendentes; 17/132. Próximo 03.5 alvos e cobertura, mantendo homologação 03.1 aberta.

03.5 parcial: 3842c53dd134dc4ab94701c5861106edaf54236f; testes b42e1782756fe5e6f0e32b70aab50d2ea728f2b0; 34 asserções simuladas e sintaxe Forja aprovadas; releitura true. Dez campos do proposedSelector, opções descritivas provisórias, sem defaults ou permissões; quantidade inteira positiva proposta; Alvos legado preservado. D04/P05 pendentes. Próximo integrar referências de elegibilidade e resolução do catálogo. Navegador/legado pendentes; 17/132.

03.5 parcial: 2e33070b811b0bafbe523243ad67788cbdf4f566; testes 08b8b9f5eda9995e13e0d9dc0f3f073fc82ff9b7; 40 asserções simuladas e sintaxe Forja aprovadas; releitura true. Painel recolhível consultivo com 19 entradas e seis grupos do catálogo, textos e IDs preservados; não motor de elegibilidade nem ordem global. D04/P05 preservadas. Próximo 03.6 condições. Navegador/legado pendentes; 17/132.

03.6 parcial: 947e8e1fa4436aa53d573411152a80fbd8b9cb9d; testes 3b8e6dd1e1dbf7773f8b817178514e34b8a3bf56; 46 asserções simuladas e sintaxe Forja aprovadas; releitura true. Referências opcionais R05.01–03 por condição livre, painel distingue sete características relacionadas. Sem lógica de ativação automática. Próximo estruturar predicados e operadores sem presumir lógica. Navegador/legado pendentes; 17/132.

03.6 recuperação: teste anterior falhou por fixture selecionar penúltimo input, deslocado pelo novo campo; versão anterior 46/46 confirmada. Corrigido seletor por rótulo. 66c33e50b04f45b04f8de67fc0e6843cb112dc29; testes 97e8ecae61753851ada3d9495a1c24e102c38efd; 50 asserções simuladas e sintaxe aprovadas; releitura true. Operadores e valor descritivos opcionais, sem precedência ou avaliação automática. Próximo duração/frequência; navegador/legado pendentes; 17/132. Em retomadas, executar leitura mínima e teste baseline antes de alteração; registrar erro concreto e não alegar indisponibilidade sem tentativa.

03.7 parcial: b6afee0c6a248daa6b1b4228b8dcb8bf9ef5a0e6; testes 850a7a83371b63a18015243599ecb81dcd81aa83; 57 asserções DOM simulado e sintaxe Forja aprovadas; releitura true. Sete durações e sete frequências, IDs técnicos opcionais, legado preservado. Sem execução automática. Próximo parâmetros temporais específicos. Navegador/legado pendentes; 17/132.

03.7 parcial: 04794420781e482ed0c1f7cd4693b02c87930d60; testes 8ea88104b4ea792205c859df6e641e3d8da49f23; 67 asserções DOM simulado e sintaxe Forja aprovadas; releitura true. Quantidade de duração inteira não negativa (convenção técnica, zero explícito não autoriza efeito), unidade e detalhe de frequência livres e opcionais; sem limites automáticos. Próximo 03.8 custos de ativação. Navegador/legado pendentes; 17/132.

03.8 parcial: f4f72ba4ad355933baf6a5e102127963a5dbd559; testes 75440c90c5b11e8f5c1ff6b205a956c5cb76bec0; 79 asserções DOM simulado e sintaxe Forja aprovadas; releitura true. Custos de suprimentos inteiros não negativos provisórios, consumo de ação natural opcional e outros custos livres; legado preservado, sem débito ou autorização de pagamento por altar. R02.04/R06.05. Próximo 03.9 limites de ativação. Navegador/legado pendentes; 17/132.

03.9 parcial: 62a98350f114cd1f078ad43f62c01c1d3c3bcd17; testes 67735029644bcf5cacc93790a3efaeca23081bba; 91 asserções DOM simulado e sintaxe Forja aprovadas; releitura true. Limite opcional, máximo inteiro não negativo provisório, período livre, modo sem limite explícito não autoriza ações extras; valores legados preservados. R02.04. Próximo 03.10 múltiplos efeitos. Navegador/legado pendentes; 17/132.

03.10 parcial: f0ea8e4ac122025afe33d46eabdf64df2eb113f5; testes 1483c493905a0d5af51d36215dd87c8eeda28075; 98 asserções DOM simulado e sintaxe Forja aprovadas; releitura true. Efeitos adicionais com categoria, intensidade, alvos e duração independentes, texto legado preservado; sem ordem automática. Próximo aprofundar edição e parâmetros de efeitos adicionais. Navegador/legado pendentes; 17/132.

03.10 parcial: 19d9be4514b90fe97beea99ae59275a815381516; testes 7dd63e58fd128227681b817298d17b7ce413dd34; 107 asserções DOM simulado e sintaxe Forja aprovadas; releitura true. Duração/frequência catalogadas por efeito, característica e condição livres, referências deduplicadas; sem execução automática. Próximo edição/remoção segura de efeitos. Navegador/legado pendentes; 17/132.

03.10 parcial: 00b8d66d075fa78f343e2b84fb29a69e9fa48ebc; testes c2607ce4c7e887a4123466a512028c06ac7ad938; 113 asserções DOM simulado e sintaxe aprovadas; releitura true. Remoção reversível por slot, marcador removed, dados preservados; consumidores futuros devem excluir removidos. Próximo prévia e exportação filtradas. Navegador/legado pendentes; 17/132.

03.10–03.11 parcial: deddb4bd0139335dfe872a542f7dff7ef00929bc; testes 95caf55d9b574e562144d4f7e1ce05c3294b7f45; 120 asserções simuladas, sintaxe aprovada, releitura true. Prévia e validação filtradas, exportação JSON descritiva independente (não exportação global de cartas), alternativas livres por efeito. Próximo texto mecânico e modelos. Navegador/legado pendentes; 17/132.

03.12–03.14 parcial: f77387d6945c38539d684854c7d343f1ea16b4eb; testes 52081df2bf684d91776a80b6f0f94d476517b4c3; 127 asserções simuladas, sintaxe aprovada, releitura true. Texto proposto por rótulos, snapshots locais de modelos e duplicatas independentes; seleção/restauração e edição de cópias ainda pendentes. Próximo completar fluxo de modelos e prévia. Navegador/legado pendentes; 17/132.

03.13–03.14 parcial: db753371b7d47e45eca6c10f3dd8cdbe501b2cc1; testes 60d2b93ac62366451ed3ff674b28765f584e2850; 133 asserções simuladas, sintaxe aprovada, releitura true. Carregamento de modelos e cópias com backup automático; armazenamento local ao rascunho. Próximo prévia integrada e validação da biblioteca. Navegador/legado pendentes; 17/132.

03.15 parcial: 0c255d4b2a17420af3e46f272dd413f0fdc6c41f; testes 4971a44f41cea3095ad876462f0d4ae99b31bb06; 138 asserções simuladas, sintaxe aprovada, releitura true. Prévia textual ao vivo, exportação antiga invalidada, avisos de categoria e alternativa sem condição. 03.16 biblioteca local e Lady Jocastha ainda não verificadas. Navegador/legado pendentes; 17/132.
