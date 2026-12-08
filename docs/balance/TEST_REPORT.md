# Relatório de homologação — Etapa 00

Estado: 11/13 critérios; homologação parcial.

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
