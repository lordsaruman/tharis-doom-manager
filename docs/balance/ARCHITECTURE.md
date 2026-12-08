# Arquitetura de balanceamento — v0.1
Estado: registro da arquitetura ativa e diretrizes propostas; 08/12/2026.
## Auditoria 01.1
index.html (blob ccc326a8fc16327e1be3c62e40aa3f3bfd743b0c) contém td-forge-inline e bundle PB. Servidor local serve Gerenciador/index.html; sincronização distribui somente esse HTML. HTML legado (751a9b3267dfed680208d8401538c551faac0fe2) não contém td-forge-inline; modules/card-forge.js (dec43b74b365db728a7572a6c58e2f7045b5a3db) não é referenciado diretamente pelo HTML ativo. Preservar ambos; não declarar legado descartável sem auditoria adicional.
## Fluxo atual
Rascunho da Forja → bridge de tipo efetivo → forge-adapter.mjs → power-engine.mjs → forge-presenter.mjs → painel. scripts/balance/patch-forge-pb.mjs incorpora fontes modulares no HTML. Motor recebe type, attack, defense, life; saída matrixVersion, status, PB, PC, PH, PS, PE, PL, PT, suggestedCost, efficiency. PB experimental; demais nulos. Tipo presumido sinalizado na UI, sem mutação do rascunho.
## Diretrizes 01.2
Motor puro sem DOM, rede ou banco. Separar adaptação, apresentação, distribuição e persistência. Contrato JSON versionado, preservar IDs e campos desconhecidos; campos opcionais conforme especificação v0.2: rulesVersion, matrixVersion, traitParameters, abilities, guardianProgression, balanceReport. Futuro adaptador Supabase separado do motor; aprovação e validação no servidor, RLS e permissões antes de migração. Nenhuma tabela ou política criada. Não salvar custo automaticamente. Valores ausentes nulos, não zero. Contrato definitivo e testes ainda pendentes.
## Fontes
00_Indice_Governanca.md, 05_Manual_Balanceamento.md, 11_Especificacao_Tecnica.md, Base de Consulta v0.2; Manual V4.5 referência operacional. Homologação 00 não aprova coeficientes.
