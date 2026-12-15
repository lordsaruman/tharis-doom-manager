# ADMIN-FIREBASE-002 • N3 • 15/12/2026

Base ce1084510468f11044c26690d11cc06e8dafe23c. A sessão real no Opera mostrou cinco ferramentas desativadas. A correção permite exportar as cartas carregadas, consultar totais e facções e experimentar imagens na sessão do administrador Firebase. O backup não inclui contas, economia ou histórico. A prévia de imagem é temporária.

## Evidências e limites
- 153 testes Node passaram. Os HTML são idênticos e 16 scripts passaram na verificação de sintaxe.
- Chrome com serviços simulados verificou o download e o conteúdo do JSON, painel de facções, aparência, saída, jogador e colaborador. A Forja passou nas nove etapas, fallback e navegação de rascunho. Depois de timeouts e pressão de memória no recarregamento, os testes locais passaram com carregamento de imagens desativado somente no navegador de teste.
- Pendentes CI com imagens, revisão independente e homologação real. Sem alteração de produção, permissões, contas, dados ou serviços.

## Integrações pendentes
- Importação compartilhada exige validação de formato, IDs e conflitos antes da publicação autorizada no GitHub. Preservar a autorização independente de publicação.
- A edição de publicações usa devlog_posts. Missões, medalhas, mensagens, equipe, jogadores, acessos e auditoria precisam de contratos do servidor com perfis verificados. Testar leitura por proprietário, bloqueio entre contas, revogação e histórico antes de migrar dados.
- Métricas de uso dependem do serviço legado. Separar dados indisponíveis de totais zero. Imagens compartilhadas exigem Storage autorizado.
- Loja e revisão de cartas já possuem integração parcial. Homologar com contas reais separadamente. Compras, saldo, inventário e concessões exigem transações idempotentes e auditoria no servidor. Não conceder acesso a partir do papel informado pelo navegador.
