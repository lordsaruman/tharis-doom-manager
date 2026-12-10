# Protocolo obrigatório de continuidade — Balanceamento
Aprovado pelo responsável em 08/12/2026. Escopo: Forja do Mestre e motor de balanceamento, com portabilidade futura para Supabase.
## Retomada
1. Ler AGENTS.md, docs/balance/HANDOFF.md e este arquivo; consultar ROADMAP.md, STATUS.json, DECISIONS.md, BLOCKERS.md, TEST_REPORT.md, ARCHITECTURE.md e CHANGELOG.md quando existentes. Não presumir que arquivos planejados já existem.
2. Consultar fontes vigentes do projeto (Base de Consulta v0.2 e documentos temáticos). Bíblia original exclusivamente histórica.
3. Conferir HEAD da branch preview/ajustes-gerenciador, commits posteriores ao checkpoint e conteúdo efetivo dos arquivos. Não confiar apenas no histórico do chat.
4. Identificar última atividade concluída, atividade em andamento, testes pendentes e próxima ação. Retomar sem repetir trabalho comprovado.
## Durante o trabalho
Antes de cada unidade de alteração, registrar intenção e estado em HANDOFF.md. Após cada commit ou tentativa relevante, registrar SHA, arquivos, resultados de testes efetivamente executados, impedimentos, próxima ação e estado. Se houver interrupção entre commit e checkpoint, reconciliar histórico Git antes de continuar. Não marcar como concluído sem evidência. Não sobrescrever trabalho alheio. Não alterar main nem Supabase de produção sem autorização específica.
## Restrições
Motor puro e modular; adaptadores de persistência separados; contratos JSON versionados; preservar IDs e campos desconhecidos; validação de permissões no servidor e RLS na futura migração. Coeficientes experimentais não são regras oficiais; ausência de avaliação não equivale a zero.
## Estado inicial
Etapa 00 parcialmente homologada. HANDOFF.md contém checkpoint inicial. Os demais registros planejados devem ser criados incrementalmente e não são declarados existentes por este protocolo.
## Comando de retomada
Retome o desenvolvimento da Forja do Mestre seguindo docs/balance/CONTINUITY.md e HANDOFF.md na branch preview/ajustes-gerenciador. Confira commits e fontes vigentes, recupere o progresso e execute a próxima atividade pendente sem repetir etapas concluídas.
## Limite
Este protocolo reduz perda de contexto, mas não garante acesso futuro ao conector, execução ininterrupta ou recuperação de alterações nunca gravadas. Se o acesso falhar, informar o impedimento e solicitar os registros necessários.

03.7 parcial: 04794420781e482ed0c1f7cd4693b02c87930d60; testes 8ea88104b4ea792205c859df6e641e3d8da49f23; 67 asserções DOM simulado e sintaxe Forja aprovadas; releitura true. Quantidade de duração inteira não negativa (convenção técnica, zero explícito não autoriza efeito), unidade e detalhe de frequência livres e opcionais; sem limites automáticos. Próximo 03.8 custos de ativação. Navegador/legado pendentes; 17/132.

03.8 parcial: f4f72ba4ad355933baf6a5e102127963a5dbd559; testes 75440c90c5b11e8f5c1ff6b205a956c5cb76bec0; 79 asserções DOM simulado e sintaxe Forja aprovadas; releitura true. Custos de suprimentos inteiros não negativos provisórios, consumo de ação natural opcional e outros custos livres; legado preservado, sem débito ou autorização de pagamento por altar. R02.04/R06.05. Próximo 03.9 limites de ativação. Navegador/legado pendentes; 17/132.

03.9 parcial: 62a98350f114cd1f078ad43f62c01c1d3c3bcd17; testes 67735029644bcf5cacc93790a3efaeca23081bba; 91 asserções DOM simulado e sintaxe Forja aprovadas; releitura true. Limite opcional, máximo inteiro não negativo provisório, período livre, modo sem limite explícito não autoriza ações extras; valores legados preservados. R02.04. Próximo 03.10 múltiplos efeitos. Navegador/legado pendentes; 17/132.

03.10 parcial: f0ea8e4ac122025afe33d46eabdf64df2eb113f5; testes 1483c493905a0d5af51d36215dd87c8eeda28075; 98 asserções DOM simulado e sintaxe Forja aprovadas; releitura true. Efeitos adicionais com categoria, intensidade, alvos e duração independentes, texto legado preservado; sem ordem automática. Próximo aprofundar edição e parâmetros de efeitos adicionais. Navegador/legado pendentes; 17/132.

03.10 parcial: 19d9be4514b90fe97beea99ae59275a815381516; testes 7dd63e58fd128227681b817298d17b7ce413dd34; 107 asserções DOM simulado e sintaxe Forja aprovadas; releitura true. Duração/frequência catalogadas por efeito, característica e condição livres, referências deduplicadas; sem execução automática. Próximo edição/remoção segura de efeitos. Navegador/legado pendentes; 17/132.

## Método incremental restaurado
Por solicitação do responsável, retomar o método anterior ao agrupamento intensivo: um incremento funcional por ciclo, testes correspondentes, publicação, releitura e checkpoint; aguardar próximo comando após relatório. Preservar todos os commits existentes e o ponto atual. Solicitar intervenção apenas quando necessária.

## Entrada modular autorizada
Consultar docs/forja-mestre/README.md e STATUS.json para retomada por módulo. Histórico e roadmap originais preservados; código ainda não extraído. M03 ativo, 04.4 PS.

## Governança transversal obrigatória
Consultar `docs/governance/ERROR_PROTOCOL.md` e `docs/governance/ERROR_REGISTRY.json` em toda retomada e diante de erros; atualizar registros junto aos commits.
