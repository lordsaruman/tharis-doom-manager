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

## Fechamento 01.2 — 08/12/2026
Testes permanentes publicados: evaluation-contract.test.mjs (d1d9aa7038bd94455546940003bb879c7af4a354) e validate_contract.py (c4e72e08f46ef23875d9e5076808de8bc0c046c3). Cinco arquivos reconstruídos em ambiente isolado e hashes Git idênticos aos remotos. Node 22.16.0: 6 testes ESM aprovados, zero falhas. Python jsonschema 4.26.0 Draft202012: schema válido, 3 fixtures válidas aceitas e 8 inválidas rejeitadas. Contrato inicial e fronteiras modulares concluídos no escopo 01.2; 2/7 (28,6%). Cópia superficial, snapshot profundo, validação semântica completa e integração UI/persistência permanecem futuras; não aprova coeficientes. Próximo 01.3: importar fontes vigentes com hashes e classificação. HTML, main e bancos intocados.
