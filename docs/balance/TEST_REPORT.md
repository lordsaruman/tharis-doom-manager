# Relatório de homologação — Etapa 00

Estado: 12/13 critérios; aguardando homologação explícita.

## Evidências
- Motor, adaptador e apresentação: testes isolados registrados no HANDOFF.md, com versões e limitações por execução.
- Integração real: captura A5/D5/V5, PB15 provisório.
- Aceitação humana: responsável confirmou cinco testes (tipo explícito, PB15, PB16 imediato, persistência após recarga, prévia Artesão). Não equivale a regressão completa do Artesão.
- Reversão: regeneração idêntica e roundtrip textual verificados no HTML publicado; CLI Node ainda não executada para gerador atual.

## Pendências de fechamento
1. Identificar arquivo físico servido e versão local, sem expor credenciais.
2. Validar execução integral no ambiente real, incluindo navegação e dependências; não confundir com teste isolado da Forja.
3. Consolidar evidências e obter homologação final explícita.

## Restrições
PB experimental, pesos 1:1:1; outros componentes não avaliados. Sem alteração automática de custos. Fontes: índice v0.2, Manual de Balanceamento v0.2 e Especificação Técnica v0.2. Main e Supabase de produção fora do escopo. Não iniciar etapa 01 antes de homologação.

## Identificação do servidor local
server.js fornecido pelo responsável e inspecionado sem execução; node --check aprovado. Raiz Gerenciador relativa ao diretório Servidor; rota / serve index.html. BAT anterior estabelece D:\TharisDoom. Tharis Sync baixa exclusivamente index.html da branch preview/ajustes-gerenciador, com validação de hash e backup; MIME .mjs suportado. Ausência de módulos locais é hipótese para falha anterior, não comprovada. Identificação física por configuração e testes humanos anteriores: 11/13 critérios. Hash da cópia local não medido. Restam verificação de navegação e dependências no ambiente real e homologação explícita. Próximo: usuário consultar /health e /api/sync/status e confirmar navegação Biblioteca, Glossário e Desenvolvimento sem gravar dados. Nenhuma alteração funcional, servidor não iniciado, banco e Supabase intocados.

## Diagnósticos finais — 08/12/2026
Capturas do responsável: /health status ok, managerPresent true, SQLite 3.54.1, cardWriteApi e cardArtApi true; /api/sync/status unchanged, checkedAt 2026-12-08T21:56:41.367Z. Cinco itens da lista de verificação marcados pelo responsável, incluindo navegação Biblioteca, Glossário e Desenvolvimento (declaração via checklist, não teste automatizado). Critério de execução integral limitado ao escopo de navegação e diagnósticos acordado: aprovado. 12/13 critérios. Homologação explícita ainda pendente; não iniciar etapa 01 até autorização. APIs habilitadas não comprovam gravação real; nenhuma alteração funcional ou de banco. HEAD anterior 48dd57d7d859c37d4a5845b2a5b5bceab87364ec.

## Fechamento
Responsável confirmou os cinco testes finais e homologou explicitamente. Pendências de fechamento acima encerradas no escopo de aceitação definido; hash local não medido, regressão exaustiva não realizada. Autorizada Etapa 01.

## Fechamento 01.2 — 08/12/2026
Testes permanentes publicados: evaluation-contract.test.mjs (d1d9aa7038bd94455546940003bb879c7af4a354) e validate_contract.py (c4e72e08f46ef23875d9e5076808de8bc0c046c3). Cinco arquivos reconstruídos em ambiente isolado e hashes Git idênticos aos remotos. Node 22.16.0: 6 testes ESM aprovados, zero falhas. Python jsonschema 4.26.0 Draft202012: schema válido, 3 fixtures válidas aceitas e 8 inválidas rejeitadas. Contrato inicial e fronteiras modulares concluídos no escopo 01.2; 2/7 (28,6%). Cópia superficial, snapshot profundo, validação semântica completa e integração UI/persistência permanecem futuras; não aprova coeficientes. Próximo 01.3: importar fontes vigentes com hashes e classificação. HTML, main e bancos intocados.
