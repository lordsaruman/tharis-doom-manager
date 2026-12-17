# Tharis Doom TCG — instruções de desenvolvimento

## Objetivo
Desenvolver um TCG digital completo, competitivo, estável e divertido para um grupo privado de amigos. Priorizar regras, equilíbrio, segurança, integridade, backups e funcionalidade. Economia virtual sustentável desde a primeira versão jogável; compras com dinheiro real e monetização fora do escopo atual.

## Git e segurança
- Repositório: lordsaruman/tharis-doom-manager.
- Base padrão somente para atividades do Gerenciador: preview/ajustes-gerenciador; prevalece a branch autorizada na tarefa. Nunca alterar, mesclar ou publicar main sem autorização explícita.
- Inspecionar o estado atual antes de editar. Não sobrescrever trabalho existente.
- Não solicitar nem expor segredos, tokens ou credenciais. Não alterar produção, dados ou políticas Supabase sem autorização específica.
- Preservar autenticação, permissões, economia, coleção e regras existentes.
- Manter index.html e tharis-doom-manager-novo (1).html idênticos enquanto ambos forem necessários; verificar igualdade antes e depois. Validar sintaxe dos scripts inline e executar testes disponíveis.
- Informar arquivos alterados, testes executados, limitações e riscos. Não declarar sucesso de testes ou deploy sem evidência.

## Identidade visual
- Direção aprovada: dark fantasy fotorealista, mármore negro, ouro e prata envelhecidos, ornamentos metálicos, sem paisagens no fundo da Biblioteca.
- Biblioteca Teste isolada; preservar Biblioteca original. Filtros estreitos, um controle por linha. Preservar cartas reais e funções existentes.
- Usar superfícies CSS provisórias nas etapas estruturais; usar assets gráficos reais somente nas etapas artísticas autorizadas pelo protocolo visual. Separar textos dinâmicos das imagens. Estados normal, hover, ativo e desabilitado; camadas de fissuras luminosas independentes para animação, com opção de movimento reduzido.
- A referência visual aprovada e os assets finais ainda precisam ser incorporados ao repositório. Não inventar que estão disponíveis.

## Arquitetura
- Motor de regras independente da interface; PvP e PvE compartilham regras.
- Servidor valida ações importantes; proteger mãos e dados privados; versionar cartas e regras de partidas.
- Economia auditável e operações protegidas contra duplicidade.
- Modularizar gradualmente, sem migração destrutiva. Auditar dependências e contratos antes de mudanças estruturais.

## Fluxo de trabalho direto
- Seguir a política canônica V2 em governance/multiagent-v1: docs/governance/orchestration/GLOBAL_POLICY.md e ORCHESTRATION.md. ChatGPT pode executar diretamente ajustes autorizados; Codex não é obrigatório.
- Leituras imediatas; escritas respeitam escopo, HEAD e reservas. Supabase, produção e permissões sensíveis exigem autorização específica.
- Prosseguir até verificar a alteração ou informar impedimento concreto.

## Protocolo visual obrigatório — v1.1
- Antes de qualquer alteração visual, ler [docs/PROCESSO_VISUAL.md](docs/PROCESSO_VISUAL.md) e [docs/PROGRESSO_VISUAL.md](docs/PROGRESSO_VISUAL.md).
- Seguir as etapas 00–10 em ordem. Os marcos de aprovação explícita 00 (Matriz Visual), 05 (estrutura funcional) e 10 (validação final) são obrigatórios.
- A aprovação da matriz não autoriza produção artística definitiva. Não iniciar etapas 06–09 antes da aprovação estrutural.
- Atualizar o registro por interface após cada intervenção e comunicar etapa atual, próxima ação e limitações.

## Governança transversal obrigatória
Aplicar o ERR-003 canônico na branch governance/multiagent-v1 diante de erro concreto; consultar registros pertinentes e atualizar evidências junto aos commits. Leituras não dependem de consultas preparatórias.

## PPC-001
Consultar protocolo e índice central na branch canônica governance/multiagent-v1: docs/governance/orchestration/PPC-001.md e docs/governance/knowledge/INDEX.json. Capturar decisões e checkpoints durante a sessão; preservar fontes e homologações.
