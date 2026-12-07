# Retorno ao Supabase — diretriz V4.5

Decisão do proprietário: retornar ao Supabase como ambiente definitivo, preservando a versão funcional anterior à migração doméstica. Não substituir integralmente a base estável pelo index.html atual.

## Integração
1. Identificar commit e versão implantada antes da migração; registrar backup de banco, Storage, configuração e código, sem expor segredos.
2. Criar branch de integração a partir da base estável identificada. Não publicar diretamente em produção.
3. Extrair mudanças funcionais seletivamente, revisar dependências e conflitos. Não transportar adaptações SQLite, autenticação doméstica ou rotas locais.
4. Testar autenticação, permissões, biblioteca, criação/edição, aprovação, imagens, glossário e demais áreas existentes antes e depois de cada lote.
5. Importar dados locais seletivamente, preservando IDs, vínculos, autoria e arquivos; gerar relatório de conflitos antes de gravar. Não sobrescrever registros automaticamente.
6. Validar em ambiente separado; publicar com plano de reversão.

## Registro de alterações portáveis
- Glossário V4.5: 4f3c4d86433ad8462051656ea5086a25c75d3dde — extrair definições e lógica de apresentação, não o HTML inteiro.
- FAQ: b037b9ebf075080c16b761c91969d56d2c272936 e e97edc8e2ebbab80748c6b4e0c7ae5950b442957 — dados e integração da categoria Dúvidas.
- Criador: 6044f6b0d71c314348242f29cc8356c8cd32c55f — catálogo, avisos legados e exclusividade de níveis. Testes de navegador pendentes.

## Contrato de dados aprovado
Campos opcionais e aditivos em card_data: rulesVersion, traitParameters, abilities, guardianProgression. Ausência significa não configurado, nunca inventar parâmetros. Separar definição da carta de estado de partida. Progressão GUARDIÃO: 0/3/6 XP; gatilhos e benefícios por carta. Preservar campos desconhecidos em edições. Não migrar MULT-ATAQUE automaticamente. Não alterar banco, RLS, Auth ou Storage de produção nesta fase.

## Pendências
Identificar base estável exata, auditar persistência e dados locais, validar contrato em ambiente de teste e implementar módulos portáveis. Nenhuma migração de produção autorizada neste registro.
