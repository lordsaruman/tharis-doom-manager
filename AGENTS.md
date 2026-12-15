# Tharis Doom TCG — instruções de desenvolvimento

## Objetivo
Desenvolver um TCG digital completo, competitivo, estável e divertido para um grupo privado de amigos. Priorizar regras, equilíbrio, segurança, integridade, backups e funcionalidade. Economia virtual sustentável desde a primeira versão jogável; compras com dinheiro real e monetização fora do escopo atual.

## Git e segurança
- Repositório: lordsaruman/tharis-doom-manager.
- Base de trabalho: preview/ajustes-gerenciador. Nunca alterar, mesclar ou publicar main sem autorização explícita.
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
- Executar solicitações autorizadas diretamente pelo GitHub e Supabase, sem exigir Codex, cópia local, transferência de prompts ou relatórios manuais.
- A auditoria inicial somente leitura está encerrada; não constitui restrição para novas tarefas autorizadas.
- A autorização explícita do ajuste solicitado é suficiente para executar seu escopo, inclusive alterações necessárias de permissões especificamente solicitadas. Preservar demais controles de segurança.
- Prosseguir até publicar e verificar, ou informar o impedimento concreto retornado pela ferramenta. Não encerrar apenas com plano quando a execução foi solicitada.

## Protocolo visual obrigatório — v1.1
- Antes de qualquer alteração visual, ler [docs/PROCESSO_VISUAL.md](docs/PROCESSO_VISUAL.md) e [docs/PROGRESSO_VISUAL.md](docs/PROGRESSO_VISUAL.md).
- Seguir as etapas 00–10 em ordem. Os marcos de aprovação explícita 00 (Matriz Visual), 05 (estrutura funcional) e 10 (validação final) são obrigatórios.
- A aprovação da matriz não autoriza produção artística definitiva. Não iniciar etapas 06–09 antes da aprovação estrutural.
- Atualizar o registro por interface após cada intervenção e comunicar etapa atual, próxima ação e limitações.

## Governança transversal obrigatória
Consultar `docs/governance/ERROR_PROTOCOL.md` e `docs/governance/ERROR_REGISTRY.json` em toda retomada e diante de erros; atualizar registros junto aos commits.

## Validação econômica da Forja em preview
- Aplicar SESSION_V4.md. Agrupar pedidos do mesmo escopo em uma reserva e um push por lote. Reutilizar leituras por SHA e resultados com entradas e ambiente equivalentes. Mostrar resumos e abrir logs detalhados apenas em falhas.
- Antes do push conferir o diff completo, espelhos HTML e sintaxe. N1 exige inspeção visual se aplicável. N2 exige testes específicos e navegador para interação. N3 mantém regressão, controles independentes e homologação. Usar o maior risco. Para consolidação ou dúvida usar também workflow_dispatch completo.
- Conferir Forja regression, ID04 e publicação pelo mesmo SHA. Uma execução não comprova as demais. Não repetir localmente a suíte integral já coberta no CI quando a verificação direcionada for suficiente. Registrar testes, omissões, falhas e duração no checkpoint do lote.
