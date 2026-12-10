# Arquitetura proposta
M01 fornece conhecimento; M02 produz rascunhos; M03 avalia componentes; M04 calcula PT/custo; M05–M08 analisam e simulam; M09 integra; M10 calibra e expande. Extrair gradualmente lógica pura para módulos, manter adaptadores DOM e persistência separados. Código atual permanece em index.html e src/balance/experimental-power.mjs. Não remover código antes de regressão e integração. Dependências futuras são propostas, não APIs implementadas.


## Fase D — extração gradual
`src/balance/experimental-power-loader.mjs` importa o motor puro já existente e publica API congelada em `window.TharisExperimentalPower`. O painel de `index.html` usa a API externa quando disponível, conservando fallback inline original até validação em navegador. O loader não grava dados, não modifica custos oficiais e não acrescenta coeficientes. PC/PH e persistência continuam no HTML. HTML secundário divergente não foi sincronizado por sobrescrita.

## Contrato de integração vigente — incremento 06
O painel modular importa motor, agregadores, adaptador e presenter. A montagem recebe getData(), val() e traits(); getData resolve o rascunho corrente. A interface hospedeira monta na etapa 04 e solicita refreshExperimental() via seletor [data-experimental-panel] em preview e construtor estruturado. A chave experimentalPowerV1 mantém o formato existente; persistência permanece responsabilidade da aplicação hospedeira. O loader congelado expõe mountExperimentalPanel; fallback inline permanece disponível. Não confundir extração do painel com modularização de todo o gerenciador.

## E.04 — contrato de rascunho
Envelope tharis-forge-card versão 1: id, step, data; updatedAt no salvamento. data é copiado via JSON; experimentalPowerV1 permanece dentro de data, sem migração. IndexedDB tdForgeDraftsDB/drafts é armazenamento local; tdForgeDraftsV1 e tdForgeDraft são fontes legadas. API /api/drafts GET/PUT/DELETE é responsabilidade do hospedeiro; painel não realiza chamadas. O teste offline verifica cópia local, não confirma servidor remoto. Preservar campos desconhecidos e custo manual.

## E.03–E.05 concluídas / E.06 iniciada
CI 48567107375 concluída com sucesso (31 JS, 11 contratos, Chromium isolado e HTML integral). O teste integral inclui salvar IndexedDB, recarregar e reabrir rascunho em ambos os modos. E.03 concluída no escopo local sintético; E.04 contrato documentado e validado; E.05 consolidação documental. E.06 revisão de liberação iniciada. Próxima atividade funcional M03 04.4 PS, sem inventar coeficientes; M02 biblioteca real/Lady Jocastha e persistência remota permanecem pendentes, assim como dois 404 de molduras. Fallback mantido. 17/132 inalterado. Branch preview/ajustes-gerenciador; não alterar main.
