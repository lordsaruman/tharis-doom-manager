# Balanceamento — Etapa 00
Estado: homologação parcial, não aprovada.
Fontes: índice v0.2, manual de balanceamento v0.2, matriz experimental, especificação técnica v0.2. PB=A+D+V experimental; demais componentes nulos.
Criados modules/balance/power-engine.mjs e tests/balance/power-engine.test.mjs. Node 22: cinco testes locais aprovados; Chromium/Playwright: teste básico de clique aprovado, não teste da Forja.
index.html blob 5aa9c7d08f221f49c076dc4196566ba23918dbe8 e HTML legado blob 751a9b3267dfed680208d8401538c551faac0fe2 divergem; preservar ambos até identificar implantação real. server.js ausente na branch. Clone direto bloqueado por DNS; conector GitHub funciona.
Arquitetura: motor puro, contrato JSON versionado, adaptadores local e Supabase separados, preservar IDs e campos desconhecidos. Aprovação no servidor, RLS e permissões a validar em ambiente de teste. Nenhuma alteração no Supabase ou main.
Próximo: obter cópia executável integral da branch, validar dependências e HTML ativo, integrar PB em ambiente isolado, testar atualização, rascunhos, Artesão e reversão. Não iniciar etapas seguintes antes de homologação. Roadmap original de 132 subetapas permanece proposta; entregas independentes conforme auditoria.

## Retomada 08/12/2026
HEAD conferido 14629c55e1925870ed2808bd311359a833910637. Fontes v0.2 e manual V4.5 reabertos. Node 22: 5/5 testes repetidos; hashes locais correspondem aos blobs publicados. Git ls-remote falhou por DNS. Intenção: criar prova isolada de adaptador de dados da Forja e validar sem modificar HTML principal divergente. Não declarar homologação integral.

Resultado: adaptador forge-adapter.mjs publicado c1ddcce0f9cccaa2cbe2a930a2b09156ec55616c; testes publicados 872f4b4865492d5f728bd7bda6df1ec3254829aa. Node --test tests/balance/*.test.mjs: 9/9 aprovados. Blobs 2fbe75b442d5b7836e4bc3b8160f174e798b6d76 e 843698d71856af815ce8894b38ceaeb0a6fec2eb conferidos. Adaptador usa campos reais observados no script inline; não altera rascunho, vazio não vira zero, tipo explícito exigido. HTML principal não alterado; integração visual ainda pendente. Próximo: obter cópia integral executável (ZIP da branch se DNS continuar bloqueado), identificar HTML servido e testar integração isolada. Homologação permanece 4/13; testes de contrato adicionais não equivalem a homologação da interface.

## ZIP recebido
Arquivo da branch extraído (626 entradas); index.html hash 5aa9c7d08f221f49c076dc4196566ba23918dbe8. Node v22.16.0: 9/9 testes aprovados diretamente na cópia. Chromium/Playwright: navegação HTTP local bloqueada ERR_BLOCKED_BY_ADMINISTRATOR; tentativa set_content expirou em 10s. Não houve integração nem alteração de HTML. Próximo: testar fixture isolada da Forja com dependências externas explicitamente desativadas, sem contornar restrições de rede; validar ambiente real separadamente. Cópia integral obtida, homologação 5/13. Supabase e main intocados.

## Próxima unidade
Testar fixture isolada com script real da Forja e dependências simuladas explicitamente. Preferência aprovada: destacar em verde ausência de ação do usuário e em vermelho ação necessária, com instruções. Não modificar HTML principal antes de validar.

Resultado desta unidade: Node 22.16.0 9/9 aprovados novamente. Chromium real via Playwright set_content com seção tdForge e script inline extraídos do ZIP, rede abortada, renderizador/catálogo/stepper e armazenamento simulados. Injeção local de evaluateForgeDraft em preview(): PB 19 para A6/D5/V8; vazio mostra —; A0 mostra 13; botão salvar preserva A0 em armazenamento simulado. 4 verificações aprovadas. Não testa persistência real, Artesão, hospedagem ou carregamento ESM real (exports removidos apenas na fixture). HTML GitHub não modificado. Próximo: preparar integração ESM reversível e validar em ambiente servido real; identificar HTML efetivamente servido. Homologação integral permanece 5/13; evidência parcial de integração e atualização em fixture. Nenhuma ação do usuário nesta unidade.

## Integração ESM — preparação
HEAD 529f0600435fa495d2868fc4e8580e4b620767d0 conferido. Intenção: criar módulo de apresentação independente, sem modificar HTML divergente, com testes de atualização e falha segura. Fontes: índice, matriz, manual de balanceamento e especificação v0.2. Aguardar identificação do HTML servido antes de publicar integração principal.

Resultado: presenter publicado 40d1cc3e22f75dae899f8c91a55d4cf1144c0014 e teste 0c92166be1c250386670e1bcd7f9a54aaf190b8a; blobs conferidos com git hash-object local 1756f3a4abf1f731f8e796ae9341e83241fa6b59 e 5a18f0ed9c540293bc09978dbf994646167cc388. Node 22.16.0 executou 11/11 testes aprovados. Presenter recebe elemento de saída e rascunho, não modifica rascunho, exibe — para PB ausente. Não é teste de navegador. README contém somente título, não identifica HTML servido. Próxima ação necessária do usuário: informar URL/endereço exibido no navegador ao abrir gerenciador, sem credenciais; se endereço não identificar HTML, confirmar arquivo servido. HTML não alterado, homologação 5/13. Sem alterações Supabase/main. Pendente validar faixa máxima de atributos conforme fontes antes da liberação.

## Identificação do ambiente pelo responsável
URL local 127.0.0.1:8080; captura do console confirma true para !!document.getElementById('td-forge-inline'). Estrutura ativa compatível com index.html da branch; identidade integral e nome físico do arquivo não comprovados. Captura também mostra 404 de asset de moldura, pendência separada. Próximo: preparar patch reversível para estrutura identificada, verificar limites de atributos e testar antes da publicação. Nenhuma alteração funcional nesta unidade.

## Unidade atual
HEAD 37558f406c8222981c915c1aba74a83ce59d565d confirmado. Manual V4.5, índice, especificação e balanceamento consultados: atributos impressos 0–10; PB experimental 0–30. Corrigir validação de teto e testar. Preparar patch reversível separado, sem sincronizar HTML legado divergente nem modificar produção.

Resultado: limite 0–10 publicado ab7fd0391b50452016dbb78f2b44fbb2ddb6a609; teste 401b44fc202c5a3c4173b65d270195eddc3726d7. Node 22.16.0 executou 10/10 testes do motor/adaptador na cópia ZIP atualizada; hashes dos dois arquivos alterados coincidem com GitHub. Presenter não incluído nessa execução (ZIP anterior). Próximo: preparar patch ESM e testar sintaxe e integração; HTML ainda intacto. Homologação 5/13. Nenhuma ação do usuário.

## Patch seletivo
HEAD a52ec70639a62ad6441be37fe853acfe39b14e9e confirmado. Intenção: publicar script de aplicação/reversão com âncoras exatas do index.html, sem alterar HTML principal até teste local. Fontes índice e especificação v0.2 e manual de balanceamento consultadas.

Resultado: scripts/balance/patch-forge-pb.mjs publicado 86bf917d8c166262723d53f2a378435f40d4cfc6; blob a8863c965cfa3f3a63076f1b9dbfcee0d15e8161 confirmado por git hash-object local. Aplicação em cópia do ZIP, node --check do script inline modificado e reversão byte a byte (cmp) aprovados. Importação ESM no navegador real ainda não testada. HTML principal não alterado. Próximo: validar patch em navegador e publicar seletivamente no index.html, preservar legado; homologação 5/13, reversão do patch comprovada isoladamente. Nenhuma ação do usuário agora.

## Publicação experimental
HEAD ec948474f9c9e0666f31de3687da7781ab86900d confirmado. Intenção: aplicar patch seletivo ao index.html após conferir âncoras e sintaxe; preservar legado divergente. Validar ESM e atualização no servidor do responsável após publicação. PB continua experimental, sem escrita de dados.

Resultado: index.html publicado 27837d94e5f2e6c6b6b8f5bf4725f69a99502bac, blob f6d725e1b48ddfd985a8c1fa04363010ed225e5f idêntico ao patch local. node --check inline aprovado, reversão cmp aprovada. 9 testes executados na cópia antiga (não representam motor atualizado). ESM real ainda pendente; usuário deve atualizar cópia local pelo procedimento habitual e testar Criatura A6/D5/V8=19, A7=20, vazio=—, custo inalterado. Legado sem td-forge-inline preservado. Homologação 5/13 até teste real. Sem alterações main/Supabase.

## Falha observada no navegador
Captura do responsável: A6/D5/V8, PB experimental Indisponível. Import dinâmico rejeitado; causa específica (MIME, 404 ou outra) não comprovada. Intenção: gerar bundle inline a partir dos três módulos publicados, mantendo fontes modulares e evitando dependência de MIME no servidor local; usar linha PB existente no painel. Sem alteração de dados.

Resultado: correção publicada db6b4c6afd3a5c33f679d2006dd35811628d62c3, blob a9c7d7cc20b47b1d38aca83c070a16f7e04d4ffc; releitura integral idêntica. Bundle gerado diretamente dos três módulos, sem import dinâmico, resultado na linha PB do painel. Não foram executados novos testes de sintaxe ou navegador nesta unidade; atualização e teste real pendentes. Script de patch anterior não reverte esta revisão; próximo criar gerador/reversão atualizados. Homologação 5/13. Main, legado e Supabase preservados.

## Segunda captura
PB — com atributos 6/5/8. Código confirma revisão e prévia usam fallback Criatura quando tipo vazio, mas adaptador exige tipo explícito. Hipótese principal: divergência de tipo padrão. Corrigir na interface, usando mesmo tipo efetivo da prévia sem gravar rascunho; sinalizar tipo presumido. Manter adaptador estrito.

Resultado: {"commit_sha":"d157dbd8172a377aa024a3e8a4f7aea8df817ddf","content_sha":"ccc326a8fc16327e1be3c62e40aa3f3bfd743b0c"}; cinco testes executados do trecho real com saída simulada: tipo vazio 19 provisório, explícito 19, ataque 7 =20, magia e atributo vazio —. Releitura true. Navegador real pendente; tipo vazio na captura é hipótese, não confirmado. Próximo atualizar e testar. Homologação 5/13.

## Evidência de execução real — terceira captura
HEAD ec47694f70b058416ea356294670121cc0c88b2a conferido; index.html blob ccc326a8fc16327e1be3c62e40aa3f3bfd743b0c contém correção. Captura do responsável no servidor 127.0.0.1:8080 mostra A5/D5/V5 e PB 15 (provisório) na etapa Atributos. Integração real do PB comprovada para esse estado; tipo presumido sinalizado. Não comprova sequência de atualização sem recarga, persistência real ou regressão Artesão. Homologação 6/13 (integração PB acrescentada). Próximo: atualizar mecanismo de geração/reversão do bundle e testar; depois agrupar validações restantes em uma única intervenção do responsável. Nenhum código funcional alterado nesta unidade. Nenhuma ação do usuário agora.

## Manutenção do bundle
Intenção: substituir patch ESM obsoleto por gerador/reversor do bundle atual, testar contra HTML publicado sem alterar interface. Fontes índice, Base v0.2, manual de balanceamento e especificação reabertos. Preservar módulos e comportamento provisório.

Resultado: gerador/reversor atualizado commit 3e01abc17e6b65b9f81abe7592be5cd4f06636c9, blob 6869ed38638759f73113de116d158c32a8072499, releitura idêntica. Testes JS no conteúdo real recuperado: regeneração idêntica, reversão seguida de reaplicação idêntica, compilação sintática dos scripts inline resultantes aprovada via Function. CLI Node não executada nesta unidade; navegador não repetido. HTML funcional não alterado. Homologação 7/13 considerando reversão textual atual comprovada. Próximo: validação agrupada pelo responsável: tipo explícito Criatura, A5/D5/V5=15, A6=16 sem recarga, salvar rascunho e recarregar, abrir Artesão e conferir prévia sem salvar carta real. Identificação física do HTML e execução integral ainda não comprovadas. Main e Supabase intocados.

## Validação agrupada pelo responsável
HEAD 127f442d489bb910133e25e3360ae4d24f347da6 conferido. Responsável confirmou explicitamente os cinco testes: Criatura explícita, PB15, atualização imediata PB16, rascunho após recarga e prévia Artesão. Evidência declarada pelo usuário, não execução automatizada. Homologação 10/13. Restam identificação física do HTML servido, execução integral e homologação final. Próxima unidade: consolidar relatório de testes e critérios de fechamento, sem iniciar etapa 01 antes da homologação. Nenhuma alteração funcional.

Relatório TEST_REPORT.md criado e conferido: {"commit_sha":"7e6dea8bae98354c7ba95834fb9bb47369ee3f81"}. Próximo: identificar comando de inicialização do servidor local e validar navegação integral; não repetir cinco testes aprovados. Sem novos testes automatizados ou alterações funcionais nesta unidade.

Responsável informou inicialização por atalho na área de trabalho. Destino e diretório de trabalho ainda desconhecidos. Solicitada captura das propriedades, sem credenciais. Homologação permanece 10/13; nenhum teste novo ou alteração funcional.

Capturas das propriedades confirmam arquivo THARIS-INICIAR-TUDO.bat na área de trabalho, não atalho .lnk. Conteúdo e diretório servido ainda desconhecidos. Solicitado arquivo ou texto sem credenciais. Homologação 10/13; nenhuma alteração funcional.

BAT enviado e inspecionado como texto, sem execução. TD_ROOT D:\TharisDoom; inicia Servidor\server.js com diretório de trabalho TD_ROOT, além de publisher.js e receiver.js do Transfer. Node em D:\Nova pasta\node.exe. Arquivo físico HTML ainda não identificado; solicitado server.js local sem credenciais. Homologação 10/13; nenhuma alteração funcional ou novo teste de execução.

## Identificação do servidor local
server.js fornecido pelo responsável e inspecionado sem execução; node --check aprovado. Raiz Gerenciador relativa ao diretório Servidor; rota / serve index.html. BAT anterior estabelece D:\TharisDoom. Tharis Sync baixa exclusivamente index.html da branch preview/ajustes-gerenciador, com validação de hash e backup; MIME .mjs suportado. Ausência de módulos locais é hipótese para falha anterior, não comprovada. Identificação física por configuração e testes humanos anteriores: 11/13 critérios. Hash da cópia local não medido. Restam verificação de navegação e dependências no ambiente real e homologação explícita. Próximo: usuário consultar /health e /api/sync/status e confirmar navegação Biblioteca, Glossário e Desenvolvimento sem gravar dados. Nenhuma alteração funcional, servidor não iniciado, banco e Supabase intocados.

## Diagnósticos finais — 08/12/2026
Capturas do responsável: /health status ok, managerPresent true, SQLite 3.54.1, cardWriteApi e cardArtApi true; /api/sync/status unchanged, checkedAt 2026-12-08T21:56:41.367Z. Cinco itens da lista de verificação marcados pelo responsável, incluindo navegação Biblioteca, Glossário e Desenvolvimento (declaração via checklist, não teste automatizado). Critério de execução integral limitado ao escopo de navegação e diagnósticos acordado: aprovado. 12/13 critérios. Homologação explícita ainda pendente; não iniciar etapa 01 até autorização. APIs habilitadas não comprovam gravação real; nenhuma alteração funcional ou de banco. HEAD anterior 48dd57d7d859c37d4a5845b2a5b5bceab87364ec.

## Encerramento Etapa 00 — 08/12/2026
Responsável confirmou cinco testes finais: health, sync, Biblioteca, Glossário e Desenvolvimento; homologou explicitamente e autorizou Etapa 01. 13/13 critérios de aceitação definidos, sem alegar regressão exaustiva. HEAD anterior 48dd57d7d859c37d4a5845b2a5b5bceab87364ec. Início 01: auditar arquitetura ativa e documentar distribuição, versões e contratos; fontes índice, Base v0.2, balanceamento e especificação consultadas. Nenhuma mudança funcional.

Etapa 01.1 concluída no escopo da auditoria de entrada ativa; ARCHITECTURE.md criado, commit ce77958de38f9fac87fde823dfd7845cce615804, releitura true. 01.2 iniciada, contrato definitivo e testes pendentes. Próximo: versionar contratos e catálogo de fontes, importar documentação vigente com integridade e registrar roadmap. Etapa 01: 1/7 concluída. Nenhum código funcional alterado ou novo teste de execução. Nenhuma ação do usuário.

## 01.2 — Contrato inicial
HEAD b30524ac879fb4f303fe5bee3bc768d8f47521d9 conferido. Índice, especificação e manual de balanceamento reabertos. Intenção: publicar contrato JSON v0.1 de envelope de avaliação, independente de persistência, compatível com saída PB atual, sem alterar HTML. Testar casos válidos e inválidos; não definir estruturas mecânicas ainda desconhecidas.

Contrato inicial publicado f4382924affe766fbd8775c8cbb1c43ca60a124a; releitura true. Schema estrutural permissivo para extensões; não valida coerência entre versões, fórmulas ou regras de outros tipos. Validação formal e fixtures pendentes; 01.2 permanece em andamento, 1/7 concluída. Nenhuma alteração funcional. Próximo: testes de contrato e integração não destrutiva.

## Validação 01.2
HEAD abf0d2acafe254657618a9ef2ae65560e11553d3 conferido. Intenção: testar envelope e coerência de versões com motor atual, sem alterar interface. Fontes índice, especificação e balanceamento consultadas. Validação estrutural separada da semântica.

Builder evaluation-contract.mjs publicado 6ad75784ba7703c7f4d0840640953c929d8a1e75; releitura true. 11 verificações JS isoladas aprovadas usando fonte real do motor e builder (imports/exports removidos para execução). Não equivale a teste ESM Node ou validação JSON Schema formal. Preserva campos por cópia superficial; não é snapshot profundo. Próximo: fixtures e validação formal, testes persistentes. 01.2 em andamento, 1/7. HTML e banco intocados.

## Testes permanentes 01.2
HEAD 93fc8c2ae977a9d1b531efdefb85531d6f689b44 conferido. Fontes locais índice, Base v0.2, manual balanceamento e especificação reabertas. Intenção: publicar testes Node ESM e validação formal Python jsonschema, sem alterar motor ou HTML. Cópia superficial mantida como limite explícito; persistência futura exige snapshot JSON.

## Fechamento 01.2 — 08/12/2026
Testes permanentes publicados: evaluation-contract.test.mjs (d1d9aa7038bd94455546940003bb879c7af4a354) e validate_contract.py (c4e72e08f46ef23875d9e5076808de8bc0c046c3). Cinco arquivos reconstruídos em ambiente isolado e hashes Git idênticos aos remotos. Node 22.16.0: 6 testes ESM aprovados, zero falhas. Python jsonschema 4.26.0 Draft202012: schema válido, 3 fixtures válidas aceitas e 8 inválidas rejeitadas. Contrato inicial e fronteiras modulares concluídos no escopo 01.2; 2/7 (28,6%). Cópia superficial, snapshot profundo, validação semântica completa e integração UI/persistência permanecem futuras; não aprova coeficientes. Próximo 01.3: importar fontes vigentes com hashes e classificação. HTML, main e bancos intocados.

## 01.3 — Importação de fontes
HEAD 79433563ba06d84f4ee49fa40b39c1b05de54141 conferido. Arquivos originais locais disponíveis; SHA-256 calculados. Intenção: catálogo de integridade e importação literal em docs/balance/sources/v0.2, sem alterar regras. Conector aceita texto UTF-8, não caminho local; arquivos extensos exigem transferência íntegra, não reconstrução por resumo.

Manifesto publicado 2218c59c4473f9ae5f7f20ad508a65628d072c74 e conferido. ZIP local de 16 originais, 759231 bytes descompactados; UTF-8 e JSON verificados, ZIP testzip e comparação byte a byte aprovados. Conector GitHub create_file aceita apenas texto, não referência de arquivo local; transferência integral dos arquivos grandes requer upload manual. Solicitar extração e upload dos 16 arquivos na pasta docs/balance/sources/v0.2; verificar hashes remotos antes de concluir. 01.3 em andamento, 2/7. PDF original não disponível; transcrição preservada. Nenhuma alteração funcional.

## Fechamento 01.3
Upload confirmado; HEAD b7f4ce7f342683293acda689a64170c6ce9e3f35. 16/16 textos remotos recuperados, SHA-256 UTF-8 idênticos ao manifesto original; implementação SHA-256 conferida com vetor abc; JSON parse aprovado para todos os JSON. Manifesto atualizado commit 41abf8e1a9f0a4cb71165b21fcf89456d0fac07b. 3/7 concluídas. Início 01.4: registrar versões de regras, matriz histórica e motor experimental separadamente, sem modificar coeficientes ou interface.

01.4: versions.json publicado 01973dd650159012ef1506d222136cd20403fb5f; releitura idêntica. Registro separa versão operacional V4.5, matriz experimental suspensa, contrato 0.1 e arquivo fonte 0.2. Registro declarativo, ainda não consumido pelo motor; validação de referências e política de evolução pendentes. 3/7 (42,9%). Próximo: conferir referências, coerência com motor e classificar informações 01.5. Nenhuma alteração de interface ou banco.

## Validação 01.4 e início 01.5
HEAD 1dcd36a7ef65a4fae6f49f98dcc386d629de3a49 conferido. Validar referências e coerência do registro com fontes e motor; publicar política de evolução e classificação inicial rastreável a D01–D05/P01–P06. Sem alteração funcional.

01.4 concluída: 8 verificações isoladas aprovadas; VERSION_POLICY.md 555c0cd1ba42ee7bc06100de1d6c2374c12e9e4b. 4/7. Registro declarativo, sem enforcement em persistência. Próximo 01.5: catálogo inicial de estados.

01.5: knowledge-status.json publicado af372e4aa3938800673e0d4fb2fcb9587e8b1f9d; 5 verificações estruturais aprovadas, 16 entradas (3 aprovadas, 1 experimental, 1 divergente, 11 pendentes, 0 inferidas). IDs AD-1–5 técnicos para pendências adicionais, sem nova decisão normativa. Classificação inicial não cobre todas as regras; revisão de auditoria focal e política de consumo pendentes. 4/7 (57,1%). Próximo: completar 01.5 com auditoria e iniciar roadmap. HTML e bancos preservados.

## Fechamento 01.5 — intenção
HEAD f1c259d8ce38858fd0093eb00727c88beabe3161 conferido. Separar estado de auditoria de autoridade normativa; indexar integralmente auditoria focal sem promover regras parcialmente confirmadas ou a rastrear. Publicar política de consumo e verificar referências ao manual.

Índice rule-audit-index.json publicado a5577ace5e7281e4463369e2bbfd69158cb39c13; quatro verificações estruturais aprovadas, 64 referências ao manual. Estado de auditoria separado da classificação normativa. Próximo: política de consumo e roadmap.

01.5 concluída no escopo de governança: 64 entradas de auditoria (11 confirmadas, 3 parciais, 1 divergente, 49 a rastrear), 16 decisões/pendências indexadas separadamente. KNOWLEDGE_POLICY.md cfe0679e83214be183cbababfe5f3b8c7f8c80be conferido. Auditoria individual futura não encerrada. 5/7 (71,4%). Próximo 01.6: roadmap permanente e estado estruturado. Nenhuma alteração funcional.

## 01.6 — intenção
HEAD a83c800c15a7485d469166d2f1209208be6d9b77 conferido; cinco registros planejados ausentes (404). Publicar roadmap recuperado do planejamento de 12 fases, estado, decisões técnicas, impedimentos e changelog. Não alterar código.

01.6 concluída: cinco registros publicados e relidos integralmente; {"ROADMAP.md":"794e55450536820232a78da646251423af70d465","DECISIONS.md":"028a2ded06f977c0de4ec07a3a32bcf83bb8aeb4","BLOCKERS.md":"eb27e8cad34c260075df0bd9d7ab7d30b155938f","CHANGELOG.md":"f0ce592dc2f9024b21e7911c44ad978632e5a15c","STATUS.json":"47828a8363e9d226ba3230e39657f1a7ec7cc214"}. Roadmap 132 subetapas em 12 fases, recuperado do planejamento histórico, sem nova aprovação normativa. 6/7 da etapa 01. Próximo 01.7 compatibilidade. Nenhuma alteração funcional.

## 01.7 — intenção
HEAD 113b1600d401764e4c9a5d2dd4eb1e48d8807c21 conferido. Auditar compatibilidade estática, roundtrip gerador e preservação de dados em fixtures, sem gravar HTML ou banco. Legado divergente permanece protegido.

01.7 auditoria inicial: 11 verificações isoladas aprovadas; COMPATIBILITY.md f031bd72fa7cd3d9089335dc855c111bb7c9429b conferido. HTMLs intactos. Legado rejeitado pelo gerador como esperado; consumidores residuais não identificados. Testes reais de leitura/gravação e regressão não executados. 01.7 em andamento, 6/7; próximo consolidar critérios e verificar consumidores do legado antes do fechamento.

## 01.7 — continuidade
HEAD 5168edd69578e4b5117a772d673b908f94d4e12c conferido. Tentativa de árvore recursiva via GitHub fetch rejeitada HTTP 400 (invalid repository path). Investigar listagem alternativa; não afirmar ausência de consumidores sem evidência.

01.7 concluída no escopo de fundação: árvore por SHA recuperada, varredura integral excedeu limite, inspeção focal de 10 arquivos aponta index.html nos três agentes. Legado preservado; paridade/consumidores externos e regressão real pendentes antes de implantação. COMPATIBILITY 12e7fe8d6827a1c09e0170e50d63e5ab0ebc5dba; STATUS 88a298b573e5739016e44a3aa84304f03e0080d7; BLOCKERS 541c5132c3c05eb4d79ec94a1758b723a4ea342d. 7/7; 7/132. Próximo 02.1 características. Nenhuma alteração funcional.

## 02.1 — intenção
HEAD 510e38bd5652c6a917847c0723ac230a2daf4142 conferido. Extrair catálogo de características do manual V4.5 com IDs, texto, status, auditoria e decisões; parâmetros não definidos permanecem nulos. Sem alteração de UI ou banco.

02.1: catálogo traits-v4.5.json c9742680192a6db0bee8dcfa81d490d2c935a7a0 publicado e relido. 29 características, sete verificações estruturais aprovadas. Parâmetros técnicos iniciais não exaustivos, sem valores inventados; PC nulo. Próximo: estruturar gatilhos/duração/efeitos e testes por característica, sem alterar regras. 02.1 em andamento; 7/132.

02.1 continuidade: HEAD 9af25f1a9cf2622299b176c25112c5ff70cd3862 conferido. Criar perfis descritivos e cenários propostos, sem execução de combate.

02.1: trait-profiles-v4.5.json 2c358c0f5f622f6dfe15bfad77e4d6f4711eefea; 29 perfis e 29 cenários propostos, cinco verificações estruturais aprovadas, releitura true. Interações, contrajogo e risco ainda nulos; testes de combate não executados. Próximo completar revisão desses campos. 7/132.

02.1 revisão: HEAD 072d391e87d95f32e5edbe966118b1eaf8de7e5d conferido; completar interações, contrajogo e riscos como hipóteses rastreáveis, sem coeficientes.

02.1 concluída no escopo de catálogo preliminar: 29 perfis com interações, contrajogo e risco como análises propostas; 4 verificações estruturais aprovadas; 73844db75d9d31f0db9dd60dba2f478430efd8a3. STATUS 5b3f5700d8ba79510d37b717d375e85da8d74f30. 8/132; próximo 02.2 condições. Cenários não executados, riscos não calibrados, divergência MULT-ALVOS preservada. Sem alteração funcional.

02.2 intenção: HEAD 04807be0b2891ca887caa03104e54ec22423abb8 conferido. Catalogar R05.01–03 e distinguir estados derivados de características; preservar pendência P05.

02.2 concluída no escopo documental: 3 condições explícitas, 7 características relacionadas, 3 cenários não executados, 6 verificações estruturais aprovadas. conditions-v4.5.json 856b256dc7354b5559f92c34e6411dbec3230163; STATUS c03b43be7afe873527a025984d813fefb1a8675b. Inferência de remoção posicional sinalizada; P05 preservada. 9/132. Próximo 02.3 eventos e gatilhos. Sem alteração funcional.

02.3 intenção: HEAD 7f28fc023204de421a826ff30c4bb393125e3fc0 conferido. Catalogar eventos técnicos da especificação e gatilhos do manual; preservar P03/P05 e ordem parcial.

02.3 concluída no escopo documental: 20 eventos técnicos, 6 registros de ordenação parcial, 6 verificações estruturais aprovadas. events-v4.5.json 93f924b3ffc7a745df103f9d151d1d611dbd54e2. P03/P05 preservadas; sem motor ou testes de combate. 10/132; próximo 02.4 alvos e restrições.

02.4 intenção: HEAD 2a911684842775eb42cceef0b0a01629d2b7689a conferido. Estruturar alvos e restrições com evidência V4.5, separar elegibilidade e resolução, preservar D04/P05.

02.4 tentativa inicial interrompida: contagem esperada de registros de resolução incorreta (6 em vez de 7). Nenhum catálogo publicado. Corrigir teste e repetir.

02.4 concluída no escopo documental: 19 registros com texto original, 10 campos propostos sem defaults, 6 verificações estruturais aprovadas após correção da contagem. targets-v4.5.json 5816ae409c241872c67ddf341cd0ab61b78aabfa. D04/P05 preservadas. Sem validador executável. 11/132; próximo 02.5 efeitos duração frequência.

02.5 intenção: HEAD 9d50e2519da1599fb54036cf2c80a89218c2c17b conferido. Catalogar efeitos, duração, frequência e acumulação com evidências; sem coeficientes.

02.5 concluída no escopo documental: 20 efeitos, 7 durações, 7 frequências, 7 padrões de acumulação, 11 parâmetros nulos; 7 verificações estruturais aprovadas. effects-v4.5.json 7e9894fc34881ae0b74586af899cea2cc6fecb2f. D05/P03/P04/P05 preservadas. Sem motor executável ou coeficientes. 12/132; próximo 02.6 combate e posicionamento.

02.6 intenção: HEAD be3b941a9414387744e373974507b6b3aca164ab conferido; publicar catálogo documental de combate e posicionamento, sem motor executável.

02.6 concluída documentalmente: 34 regras, 7 cenários propostos, 7 verificações estruturais aprovadas; combat-v4.5.json 15ad8533af8fe1aaf4d53c8ee6a1ad8930556bc7. P02/P03/P05/D04 preservadas. Sem execução de combate. 13/132; próximo 02.7 economia.

02.7 intenção: HEAD 7d1611ac04135e28488f8cfe83efc82a9dd916bd conferido; catálogo econômico documental, sem alteração de economia real ou coeficientes.

02.7 concluída documentalmente: 16 regras, curva natural 13 rodadas, 8 cenários propostos, 9 verificações estruturais/aritméticas aprovadas. economy-v4.5.json ec3a9441134f0199b7dd32bfb3f403cfb41523d9. P01/P02/P04/D05 preservadas; sem motor, coeficientes ou alterações de economia real. 14/132; próximo 02.8 exceções.

02.8 intenção: HEAD f89ba3ebd15c06c2fe7a60940f4232d1813c2b86 conferido; indexar exceções e conflitos sem criar precedência global.

02.8 concluída documentalmente: 32 registros de exceções, 8 cenários propostos, 8 verificações estruturais aprovadas. exceptions-v4.5.json 4fe4a1cc826bb69a1e7c86028ade0e368febdfc6. D04 e P01–P06 preservadas; sem motor ou resolução de conflitos novos. 15/132; próximo 02.9 importação de habilidades da Biblioteca.

02.9 intenção: HEAD 53e73b95bca80fbf81a060626e9767a472ddb0df conferido. Importar projeção mecânica de cards Supabase somente SELECT, sem imagens ou dados de usuários; preservar texto e IDs, sem migração.

02.9 falha anterior: parser de retorno SQL; retomar em lotes de 8 para evitar truncamento. Contagem SELECT confirmada 47.

02.9 snapshot publicado: 47 cartas, 5 verificações aprovadas, 9f7f6c4e2047f27067cb6c303f2ab88e2e1123d5. Leitura paginada não atômica; classificação e paridade local pendentes. Sem escrita Supabase.

02.9 classificação: HEAD aa44c077bfbc8cbc4d161e238fa488f7cd35c8cc; corrigir busca nominal: Lady Jocasta D'Meer existe. Revisão individual proposta dos 47 registros, sem alterar originais.

02.9 revisão textual individual publicada: 47 registros, 5 verificações aprovadas, 0369ee5da968ce2db0768f3424244c20f4ff00fb. Lady Jocasta D'Meer localizada (grafia anterior incorreta). Importação e revisão do snapshot concluídas; paridade local e decomposição executável não verificadas. Próximo 02.10 lacunas; 16/132 no escopo do snapshot.

Correção 02.9: usuário identificou que a Biblioteca vigente é a do host doméstico, não Supabase. Reabrir 02.9; snapshot e revisão Supabase preservados como secundários, não representativos da Biblioteca vigente. Solicitar exportação local somente leitura; sem alteração de banco. Progresso 15/132.


## Retomada 09/12/2026 — Biblioteca local
HEAD 9552add8a679925935459e41eebcb63ec006bacd conferido. AGENTS, CONTINUITY, STATUS, BLOCKERS, ARCHITECTURE, DECISIONS, CHANGELOG, TEST_REPORT e índice v0.2 consultados. Intenção: obter snapshot somente leitura da Biblioteca vigente via GET /api/cards, identificado no index.html ativo. Não usar Supabase como fonte primária. Acesso ao loopback do responsável não disponível nesta sessão; solicitar exportação JSON local. 02.9 permanece pendente, 15/132. Nenhum teste de execução local, alteração funcional ou de banco realizado.

02.9 intenção: exportação local recebida, 48 cartas (29 criaturas, 19 magias), 41 efeitos não vazios. Publicar projeção mecânica local separada, preservar snapshot Supabase e revisar divergências sem alterar cartas.

02.9 triagem local: commit be0e3cffae3da54b08cecea6e992922667ff67d9, data/balance/library-local-triage.json blob e778023e00f4ea1532ff6c7899c5334715746d5e. 48 entradas, nomes únicos e releitura textual idêntica verificados; análise proposta, não validação normativa. Snapshot integral com IDs e textos ainda pendente; 15/132. Próximo publicar projeção mecânica e verificar correspondência com triagem e fonte local. Nenhuma alteração funcional ou banco.

02.9 intenção: publicar projeção de 14 campos do JSON local; SHA256 original 380818444ff165b52cb4e77034931b853388e32004e6cde5d224d656881a9839. Preservar textos e valores nulos.

02.9 concluída no escopo documental local: snapshot 9ba4de0e31bd27644a845d4fd7792e0592ae608c, blob ca00f43c33dd748efa98c876dfe0718939460541; 48 registros, 14 campos, IDs únicos, 41 efeitos, correspondência nominal e ordinal com triagem, releitura idêntica. Projeção transcrita da extração automatizada; comparação automatizada campo a campo entre ambientes não executada. Supabase secundário. STATUS 5622211313608e366307f75500fb8ec9cf148a87. 16/132; próximo 02.10 lacunas. Sem alteração funcional, banco ou coeficientes.

02.10 intenção: cruzar snapshot local e triagem com catálogos V4.5; registrar lacunas propostas por carta e requisitos, sem resolver regras pendentes.

02.10 catálogo publicado: bf11e2a75c923dffa69c747538a3c2f9714ef8b7; mechanical-gaps-v4.5.json, 48 IDs cobertos em 17 grupos, releitura idêntica. Classificação proposta, não validação executável. Próximo conferir critérios formais de encerramento e atualizar STATUS/CONTINUITY. 16/132.

Correção: catálogo contém 16 grupos (não 17). Intenção: fechar 02.10 documental e apontar 03.1; não homologar execução nem regras pendentes.

02.10 concluída documentalmente: 48/48 cartas, 16 grupos, catálogo bf11e2a75c923dffa69c747538a3c2f9714ef8b7, STATUS 089197e4137424a3e5e1088751545a8e94596cdf. Etapa 02 10/10; 17/132. Próximo 03.1 interface do construtor. Lacunas permanecem propostas; sem testes de execução ou homologação normativa. CONTINUITY é protocolo estável, não alterado.


03.1 — retomada: HEAD da4fecd69c8c20e20d39bd90eab7f1b2846d89d7 conferido. PROCESSO_VISUAL v1.1 e PROGRESSO_VISUAL consultados. Não há aprovação explícita registrada de matriz própria do construtor de habilidades. Esquema conceitual apresentado no chat; solicitar aprovação específica e arquivar referência antes de prototipar. 03.1 permanece pendente, 17/132. HTML legado divergente preservado. Nenhuma alteração funcional ou teste de navegador.

03.1 intenção: HEAD 678266402693f4b4dcbaa3a168a298cdf0d14b7c; aprovação explícita 09/12/2026, matriz 545e9104e21326227245837ce9a396c549495897. Protótipo CSS na etapa Habilidades, isolado do editor manual, sem gravação de cartas. HTMLs divergentes: ccc326a8fc16327e1be3c62e40aa3f3bfd743b0c / 751a9b3267dfed680208d8401538c551faac0fe2. Preservar legado sem estrutura equivalente.

03.1 tentativa inicial de patch interrompida por SyntaxError; verificar arquivo antes de repetir. Sem declaração de publicação.

03.1 protótipo CSS publicado: 7cfad194cc38b2ac59269cd6c1ba3ff5c402e020; releitura integral confirmada, quatro verificações textuais true. Primeira tentativa SyntaxError, substituída por patch simplificado. Sintaxe integral e navegador não testados. Campos temporários reiniciam ao trocar etapa, duplicação apenas descritiva, validação de preenchimento não normativa. Legado preservado. 03.1 permanece aberta, 17/132; próximo persistência de rascunho e testes antes de concluir.

03.1 intenção: HEAD ce47015e65869622ad77149025b87295586e6d4e; persistir campos do protótipo em abilityBuilderDraftV1 no rascunho existente, sem alterar abilities oficiais ou editor manual. Preservar campos desconhecidos e legado.

03.1 persistência publicada a1acc7123c982300eff65248ea9550005dad0b87; releitura integral confirmada; seis verificações textuais true. abilityBuilderDraftV1 usa rascunho existente, gravação explícita pelo botão Salvar. Limite técnico provisório de 100 campos por categoria, não regra. Sem testes de execução ou sintaxe integral; duplicação ainda descritiva. Próximo validar execução e integrar gatilhos do catálogo V4.5. 03.1 aberta, 17/132.

03.1/03.2 intenção: HEAD 3a4010e3fbb76c9bb8f38e8e6ddbc01b114c8daa; integrar seleção de eventos do catálogo blob fac5de273f3e1bd487046c12c8f2e1e5321e76db, preservar texto legado e IDs técnicos propostos. Sem execução de regras.

03.1/03.2 seletor de eventos publicado: 49ac31ed64cbe6c9f6173f854e86fbdd85898748; releitura integral confirmada, seis verificações textuais true. 20 eventos, IDs propostos, referências e texto legado preservados. Testes de sintaxe integral e execução não realizados; 03.1 permanece aberta, 17/132. Próximo testar navegação, salvamento e seleção; depois categorias de efeito. Nenhuma alteração de banco ou regras.

03.1/03.2 intenção: HEAD 550605ff646bf884b2c2c96ce2a3600e4b8e2d95; corrigir hidratação de triggerId e publicar teste reproduzível de DOM simulado para navegação e serialização. Resumo curto por atualização solicitado pelo responsável.

03.1/03.2: hidratação de triggerId corrigida 367d28dbd14a7e664561cbb3a500a07ebd13d617; teste reproduzível tests/ability-builder-draft.test.mjs dbd47326fecf9a4370b786f3a77ba2157a17930b, 6/6 asserções executadas em DOM simulado (seleção, ID, reconstrução, serialização, legado, hidratação). Sintaxe script Forja: aprovada. Navegador real não testado. 03.1 aberta, 17/132. Próximo integrar categorias de efeito após revisão de eventuais erros de sintaxe. Resumo final curto por atualização.

## Rascunhos GitHub — intenção 09/12/2026
Autorizado envio sem login Supabase. Implementar API Contents diretamente com autorização individual GitHub somente em memória, cópia IndexedDB, arquivos JSON individuais em data/drafts/forge, leitura dinâmica e proteção contra sobrescrita concorrente. HTML ativo blob 6d9a7fc2f1cc869d96a64a5b0e6d81c7c845a74a; legado divergente preservado. Consulta HEAD por URL codificada rejeitada. Sem alterações Supabase/main.

Resultado: commit 2027a30f0639c727deeb778407d1f810770a0d87, index.html blob f91f29ba6bd29beb5291630eab3fcd6e6e3354d7. Releitura e cinco verificações textuais aprovadas. Token GitHub solicitado na sessão, sem persistência; cópia local antes de envio; confirmação de substituição e SHA; listagem dinâmica pública (repositório privado exige token). Sem teste de navegador, sintaxe integral ou envio autenticado; publicação Pages não confirmada. Próximo: homologar criação, atualização e recuperação em dois dispositivos. Supabase/main/legado intocados.

09/12: usuário confirmou publicação Pages, cópia local e PUT HTTP 403 persistente. Intenção: expor mensagem sanitizada da API e permissões aceitas, sem mudar autorização. Blob atual f91f29ba6bd29beb5291630eab3fcd6e6e3354d7.

Diagnóstico publicado 0fe3358a06cb653685cb2f92da3f3e3ce52b5e8f; releitura confirmou alerta sanitizado, permissões quando disponíveis. Sem teste navegador/PUT; aguardar mensagem detalhada. Nenhuma mudança de permissões, Supabase ou main.

Construção: intenção de integrar moldura aprovada pelo responsável em assets/molduras/moldura_construcao_900x1701.png ao renderer compartilhado, preservando regras e demais tipos. Blob inicial cbce12149d5c83b0222900d0f6d620f8930a3889.

Construção — etapa 08: moldura aprovada aplicada ao renderer compartilhado em aae891aa039a5dfbdedcc819be900704c05f0e4b. Releitura confirmou seleção e asset. Layout textual de magia reutilizado provisoriamente; custo calibrado por referência visual. Sem alteração de regras, legado, main ou Supabase. Sintaxe integral, navegador e publicação Pages pendentes; etapa 10 aguarda validação.

Construção: corrigir vazamento de ilustração nas margens externas, restringindo área de pintura sem alterar moldura ou demais tipos. Blob 48b89d45cf6e49e348209a3387cad6d0e03424f9.

Construção: commit 21bb75a659424a74243a2449a8c367f6a98b02c7 aplica máscara alfa calculada por preenchimento das transparências externas conectadas às bordas, cacheada, somente para Construção. Releitura confirmou máscara e composição. Teste visual e sintaxe integral pendentes; depende de contorno fechado e PNG com alfa. Main e legado preservados.

Intenção: remover compressão de fonte e entrelinha de habilidades no renderer compartilhado; manter recorte horizontal e vertical para proteger demais campos, indicar excesso na prévia. Blob d64b1ff8f69904efdd73e3d7048f0b91b0164441.

Commit 810dbefa673257e8d44b53b64d01896511453539: fonte escolhida preservada, entrelinha mínima 125%, linhas que excedem área não pintadas. Releitura confirmada. Aviso visual de excesso não implementado; teste navegador pendente. Flavor e demais campos preservados.

Intenção: expor controle de degradê compartilhado Magias/Construção na Forja do Mestre abaixo da prévia e no Artesão, persistindo no rascunho. Blob 5d6ab82dc444f24c5d6f997ffdaa7c650f5e9904.

Degradê: commit c88369bd89bd6dd359caccaaf0f6a1d60ef96465; controle integrado, teste visual pendente. Intenção: replicar barra de habilidades em Lore com ajustes independentes. Blob f82a644defdeb89ae8b25e24aa64037692d69dbb.

Lore: commit 503c9f1636d9d43625d47e7006aadf9a5daa1392, barra equivalente às habilidades, posição e fonte independentes, repassadas à prévia. Itálico padrão informativo, não alternável. Releitura confirmou integração; teste visual e publicação Pages pendentes. Próxima ação: validação no navegador.

Intenção: controles de nome, deslocamentos livres, zoom até redução integral e divisória na Forja do Mestre. Blob aaa1d58479786a61d701d973bceec791aabecb16.

Composição: commit 90341d8f29998a11fbf85074f4d5717122315d6e. Nome com estilo integral e tamanho, posição livre de nome/habilidades/Lore/divisória, zoom 0–250% (100% original). Releitura: {"name":true,"divider":true,"zoom":true,"unlimited":true}. Nome avançado no Mestre, renderizadores Criatura/Magia/Construção. Navegador e publicação pendentes; deslocamento pode sair do canvas. Próxima ação: validação visual.

Intenção: deslocamento vertical independente do degradê em Magias e Construção, mantendo padrão anterior quando zero. Blob 5bc12e63ab6d6b4088c2e6a7ae449de47d050bb0.

Degradê: commit d190c8260d54a8627f2c6feceb59f3b10c5c5aa2, deslocamento vertical livre adicional ao posicionamento original vinculado ao nome, controles Mestre/Artesão, reset no Mestre. Releitura {"renderer":true,"master":true,"artisan":true}. Teste visual e publicação pendentes; próxima ação validar navegador.

Intenção: ampliar intensidade do degradê para 400% nas duas Forjas, preservando padrão 180% e limitando alfa a 1.

Degradê: commit dff70b993070428123b2a6d2f5fd194e557329ac amplia intervalo 0–400% Mestre/Artesão e renderer, padrão 180%, alfa limitado a 1. Quatro verificações textuais: [true,true,true,true]. Teste visual e publicação pendentes.

Intenção: remover corte vertical de habilidades, preservar largura e entrelinha, limitar apenas ao canvas. Blob b4df0caf53dd5662997b546742a7ccfdbb7d0c75.

Habilidades: 363cebbf0fc1f6f819ed8c96d5d89b9306ea2ce4 remove corte vertical interno, mantém largura, entrelinha e centralização do bloco completo. Releitura: true. Teste visual e publicação pendentes; textos podem sobrepor outros campos. Próxima ação: validar Aveline no navegador.

10/12 — intenção 03.3: HEAD 5afbfb580c4b5c0b0bcdf1e8749f49a467683eb7; integrar categorias do catálogo d7298f22b3c7008ac368b0a2499f59f17e08aeb5 ao protótipo, preservar alterações recentes e HTML legado divergente.

10/12 — 03.3 parcial: seletor de 20 categorias de efeitos V4.5, effectId, referências e recuperação de legado publicados em ce011e4b1b6c249a517910565ff8e05332dfc183; testes ampliados em 775031831685e66da0290681fc850687e6884e56. Dez asserções DOM simulado e sintaxe do script Forja aprovadas antes da publicação; releitura integral confirmada. Navegador real e HTML legado divergente pendentes; 17/132 formal, 03.1 aberta. Próximo intensidade e parâmetros específicos, sem coeficientes presumidos. Sem mudanças em regras, cartas, main ou banco.

03.4 intenção: HEAD 92905e6bb4afb76029a43bd45d74728a42d24735; matriz alternativa descartada pelo responsável, preservar identidade existente. Parametrização quantitativa provisória de dano, cura, compra e atributos; preservar texto livre legado e não calcular poder.

03.4 retomada HEAD b920d60e6be0076c3a11d7940b74261862b5db1e: duas tentativas anteriores falharam em amount antes de publicar. Corrigir teste para localizar campo pelo rótulo, não índice; preservar identidade.

03.4 parcial: corrigido teste que selecionava campo por índice incorreto. e5cb02ade9a9add0bc03c86498bdeca995496542; testes c805bfc2e7517416b85eb7a280f60f7b55958df8; 16 asserções simuladas e sintaxe Forja aprovadas; releitura true. Dano/cura/compra inteiros não negativos, atributos com sinal, convenção provisória; vazio null; texto original preservado. Sem alteração visual global, regras ou coeficientes. Próximo parâmetros por atributo e demais efeitos; navegador e legado pendentes; 17/132.

03.4 intenção HEAD 633a2eb05dec76b1445f8b712ebb2d71de35c807: adicionar A/D/V independentes no grid existente, preservar intensidade legada sem atribuir automaticamente a atributo. R03.03/R03.04.

03.4 parcial: 498a724ca90e1061f69562704d74b2227ca9acd8; testes ef52db6f709245c1e44e8e056234b3c52dc01b15; 21 asserções DOM simulado e sintaxe Forja aprovadas; releitura true. A/D/V máxima independentes, inteiros com sinal, vazio null, zero explícito; texto preservado ao trocar categoria. Intensidade genérica legada não atribuída automaticamente. Sem coeficientes ou mudança global visual. Navegador e HTML legado pendentes; 17/132. Próximo expandir parâmetros quantitativos restantes.

03.4 intenção HEAD 63ebb1d54eabc8bbcf8d789c640cc6d352c723d9: parâmetros específicos de convocação, itens, capacidade/geração conjunta e ataques adicionais; R04.09/01/19/26/24/25. Não inferir origem, destino ou intensidade legada.

03.4 parcial: 6b130fa2c242ce903c83cb21c447ee4fcce519a3; testes 99f9f8df2d48d5d87fe5a2c1a2ec15f2caf10799; 29 asserções simuladas e sintaxe Forja aprovadas; releitura true. Quantidades específicas preservadas por categoria, inteiros não negativos provisórios; ataques adicionais 1/2 conforme R04.24/25, sem inferir exceções. Suprimentos conjunto conforme R04.26 sem teto artificial de dez. Sem mudança de regras, cartas, banco ou identidade. Navegador/legado pendentes; 17/132. Próximo 03.5 alvos e cobertura, mantendo homologação 03.1 aberta.

03.5 intenção HEAD 8f8ecc664e36bacd0b6464bfe933f5553f21e02d: seletor descritivo de alvos, sem permissões implícitas, preservar Alvos legado e D04/P05. Catálogo targets-v4.5.

03.5 parcial: 3842c53dd134dc4ab94701c5861106edaf54236f; testes b42e1782756fe5e6f0e32b70aab50d2ea728f2b0; 34 asserções simuladas e sintaxe Forja aprovadas; releitura true. Dez campos do proposedSelector, opções descritivas provisórias, sem defaults ou permissões; quantidade inteira positiva proposta; Alvos legado preservado. D04/P05 pendentes. Próximo integrar referências de elegibilidade e resolução do catálogo. Navegador/legado pendentes; 17/132.

03.5 intenção HEAD 66e432b0495132088793c6f90451ddc026c99f9a: painel consultivo com 19 referências do catálogo, agrupadas por etapa sem inferir ordem ou elegibilidade automática.

03.5 parcial: 2e33070b811b0bafbe523243ad67788cbdf4f566; testes 08b8b9f5eda9995e13e0d9dc0f3f073fc82ff9b7; 40 asserções simuladas e sintaxe Forja aprovadas; releitura true. Painel recolhível consultivo com 19 entradas e seis grupos do catálogo, textos e IDs preservados; não motor de elegibilidade nem ordem global. D04/P05 preservadas. Próximo 03.6 condições. Navegador/legado pendentes; 17/132.

03.6 intenção HEAD 372020513d4ea6d9c8580e3a19c6ad5db6455bd4: preservar condição livre e adicionar referência opcional às três condições oficiais, distinguir sete características relacionadas; sem lógica automática.

03.6 parcial: 947e8e1fa4436aa53d573411152a80fbd8b9cb9d; testes 3b8e6dd1e1dbf7773f8b817178514e34b8a3bf56; 46 asserções simuladas e sintaxe Forja aprovadas; releitura true. Referências opcionais R05.01–03 por condição livre, painel distingue sete características relacionadas. Sem lógica de ativação automática. Próximo estruturar predicados e operadores sem presumir lógica. Navegador/legado pendentes; 17/132.

Diagnóstico: duas respostas anteriores sem tentativa de ferramenta registrada; leitura atual funcional, HEAD b75623ab3608c61ee57a80e8c43dc5d9ce79e467. Causa interna da omissão não verificável. Retomar 03.6 com operadores descritivos, sem execução automática.

Teste falhou: Error: legacy condition preserved

03.6 recuperação: teste anterior falhou por fixture selecionar penúltimo input, deslocado pelo novo campo; versão anterior 46/46 confirmada. Corrigido seletor por rótulo. 66c33e50b04f45b04f8de67fc0e6843cb112dc29; testes 97e8ecae61753851ada3d9495a1c24e102c38efd; 50 asserções simuladas e sintaxe aprovadas; releitura true. Operadores e valor descritivos opcionais, sem precedência ou avaliação automática. Próximo duração/frequência; navegador/legado pendentes; 17/132. Em retomadas, executar leitura mínima e teste baseline antes de alteração; registrar erro concreto e não alegar indisponibilidade sem tentativa.


03.7 intenção: integrar seletores de duração e frequência do catálogo V4.5, preservar valores legados, sem execução automática. Baseline 50/50.

03.7 parcial: b6afee0c6a248daa6b1b4228b8dcb8bf9ef5a0e6; testes 850a7a83371b63a18015243599ecb81dcd81aa83; 57 asserções DOM simulado e sintaxe Forja aprovadas; releitura true. Sete durações e sete frequências, IDs técnicos opcionais, legado preservado. Sem execução automática. Próximo parâmetros temporais específicos. Navegador/legado pendentes; 17/132.

03.7 parcial: 04794420781e482ed0c1f7cd4693b02c87930d60; testes 8ea88104b4ea792205c859df6e641e3d8da49f23; 67 asserções DOM simulado e sintaxe Forja aprovadas; releitura true. Quantidade de duração inteira não negativa (convenção técnica, zero explícito não autoriza efeito), unidade e detalhe de frequência livres e opcionais; sem limites automáticos. Próximo 03.8 custos de ativação. Navegador/legado pendentes; 17/132.

03.8 parcial: f4f72ba4ad355933baf6a5e102127963a5dbd559; testes 75440c90c5b11e8f5c1ff6b205a956c5cb76bec0; 79 asserções DOM simulado e sintaxe Forja aprovadas; releitura true. Custos de suprimentos inteiros não negativos provisórios, consumo de ação natural opcional e outros custos livres; legado preservado, sem débito ou autorização de pagamento por altar. R02.04/R06.05. Próximo 03.9 limites de ativação. Navegador/legado pendentes; 17/132.

03.9 parcial: 62a98350f114cd1f078ad43f62c01c1d3c3bcd17; testes 67735029644bcf5cacc93790a3efaeca23081bba; 91 asserções DOM simulado e sintaxe Forja aprovadas; releitura true. Limite opcional, máximo inteiro não negativo provisório, período livre, modo sem limite explícito não autoriza ações extras; valores legados preservados. R02.04. Próximo 03.10 múltiplos efeitos. Navegador/legado pendentes; 17/132.

03.10 intenção: estruturar efeitos adicionais preservando texto legado; baseline 91. Primeira fixture falhou por lista DOM desatualizada após append; corrigida com render.

03.10 parcial: f0ea8e4ac122025afe33d46eabdf64df2eb113f5; testes 1483c493905a0d5af51d36215dd87c8eeda28075; 98 asserções DOM simulado e sintaxe Forja aprovadas; releitura true. Efeitos adicionais com categoria, intensidade, alvos e duração independentes, texto legado preservado; sem ordem automática. Próximo aprofundar edição e parâmetros de efeitos adicionais. Navegador/legado pendentes; 17/132.

03.10 intenção: ampliar efeitos adicionais com duração/frequência catalogadas, característica, condição e referências; baseline 98.

03.10 parcial: 19d9be4514b90fe97beea99ae59275a815381516; testes 7dd63e58fd128227681b817298d17b7ce413dd34; 107 asserções DOM simulado e sintaxe Forja aprovadas; releitura true. Duração/frequência catalogadas por efeito, característica e condição livres, referências deduplicadas; sem execução automática. Próximo edição/remoção segura de efeitos. Navegador/legado pendentes; 17/132.

03.10 intenção: remoção reversível por slot estável, sem apagar valores; baseline 107.

03.10 parcial: 00b8d66d075fa78f343e2b84fb29a69e9fa48ebc; testes c2607ce4c7e887a4123466a512028c06ac7ad938; 113 asserções DOM simulado e sintaxe aprovadas; releitura true. Remoção reversível por slot, marcador removed, dados preservados; consumidores futuros devem excluir removidos. Próximo prévia e exportação filtradas. Navegador/legado pendentes; 17/132.

03.10–03.11 intenção: filtrar prévia e exportação descritiva independente, alternativas livres; baseline 113.

03.10–03.11 parcial: deddb4bd0139335dfe872a542f7dff7ef00929bc; testes 95caf55d9b574e562144d4f7e1ce05c3294b7f45; 120 asserções simuladas, sintaxe aprovada, releitura true. Prévia e validação filtradas, exportação JSON descritiva independente (não exportação global de cartas), alternativas livres por efeito. Próximo texto mecânico e modelos. Navegador/legado pendentes; 17/132.

03.12–03.14 intenção: texto proposto e snapshots locais independentes; baseline 120.

03.12–03.14 parcial: f77387d6945c38539d684854c7d343f1ea16b4eb; testes 52081df2bf684d91776a80b6f0f94d476517b4c3; 127 asserções simuladas, sintaxe aprovada, releitura true. Texto proposto por rótulos, snapshots locais de modelos e duplicatas independentes; seleção/restauração e edição de cópias ainda pendentes. Próximo completar fluxo de modelos e prévia. Navegador/legado pendentes; 17/132.

03.13–03.14 intenção: carregar snapshots com backup automático do rascunho atual; baseline 127.

03.13–03.14 parcial: db753371b7d47e45eca6c10f3dd8cdbe501b2cc1; testes 60d2b93ac62366451ed3ff674b28765f584e2850; 133 asserções simuladas, sintaxe aprovada, releitura true. Carregamento de modelos e cópias com backup automático; armazenamento local ao rascunho. Próximo prévia integrada e validação da biblioteca. Navegador/legado pendentes; 17/132.

03.15 intenção: prévia mecânica ao vivo, invalidar exportação desatualizada, avisos descritivos; baseline 133.

03.15 parcial: 0c255d4b2a17420af3e46f272dd413f0fdc6c41f; testes 4971a44f41cea3095ad876462f0d4ae99b31bb06; 138 asserções simuladas, sintaxe aprovada, releitura true. Prévia textual ao vivo, exportação antiga invalidada, avisos de categoria e alternativa sem condição. 03.16 biblioteca local e Lady Jocastha ainda não verificadas. Navegador/legado pendentes; 17/132.

04 intenção: iniciar motor puro experimental PB/PT e curva de criaturas conforme Manual v0.2; 03.16 permanece pendente por biblioteca doméstica. Baseline 138.

04 parcial: 088305cbaa77b2fbe0ca86ca9b1d6253bb7971f7; testes 39c682f874059441d8cffdd0668f1e317ca71b21; 25 asserções executadas em JS com imports adaptados, baseline 138. Motor puro não integrado à UI; tipo técnico creature, componentes não negativos explícitos, desconhecidos null; curva experimental somente criaturas, zero e acima de 68 revisão. 03.16 biblioteca doméstica pendente; 17/132. Próximo integrar adaptador e revisar contratos.

04 intenção: painel manual experimental na etapa habilidades, sem alterar custo; baseline 138.

04 parcial: cf490768721be3c81c8dc66a183f4073007a2d71; releitura true; 138 asserções anteriores e quatro verificações de painel simulado aprovadas, sintaxe Forja aprovada. Motor incorporado como cópia inline para compatibilidade atual; risco de divergência, migrar para módulo compartilhado. Avaliações manuais não negativas, sem cálculo automático de características; custo oficial preservado. Navegador e biblioteca doméstica pendentes.

04 intenção: PC individual manual por característica selecionada, sem coeficientes históricos automáticos; preservar PC legado sem somar duas vezes.

04 parcial: 614cf1f3c12ac9d1b50dca77244a6e019c94ba81; releitura true; oito verificações do agregador puro e sintaxe Forja aprovadas. PC individual substitui manual agregado quando há características selecionadas; valores antigos preservados, zero explícito, ausência null, sem coeficientes automáticos. Teste DOM integrado e navegador pendentes. Próximo PH individual e testes integrados.

04 intenção: PH individual por slot de habilidade textual, invalidar avaliação quando texto muda; manter agregado legado sem dupla contagem.

04 parcial: 2b817775dcfc3280570ee2108a436187383f9b05; releitura true; seis testes puros e sintaxe Forja aprovados. PH por dois slots textuais, assinatura invalida avaliação após edição, agregado legado só sem slots preenchidos. Construtor estruturado não mapeado automaticamente. DOM real e biblioteca pendentes. Próximo integrar testes e avaliação estruturada.

Diagnóstico de continuidade: duas respostas sem chamadas registradas ao conector, causa interna não demonstrável. Leitura de index.html e HANDOFF bem-sucedida; baseline 138/138 e sintaxe Forja aprovadas. Retomar por chamada efetiva, registrar erro concreto se houver, agrupar testes e alterações sem aprovações intermediárias. Nenhuma alteração funcional neste diagnóstico.

04 intenção: PH estruturado como alternativa explícita ao textual, assinatura do rascunho ativo, sem dupla contagem; memória de cálculo e regressão.

04 parcial: 889b9afbf6863aba9658c360e8b65078d6ff80a2; 138 regressões simuladas e 6 verificações PH estruturado, sintaxe aprovada. Modo explícito textual/estruturado, sem soma duplicada; memória de cálculo exibida. Assinatura conservadora pode invalidar por campos inativos; DOM real e biblioteca pendentes. Próximo testes integrados e PS/PE/PL. 17/132.

## Governança transversal obrigatória
Consultar `docs/governance/ERROR_PROTOCOL.md` e `docs/governance/ERROR_REGISTRY.json` em toda retomada e diante de erros; atualizar registros junto aos commits.
