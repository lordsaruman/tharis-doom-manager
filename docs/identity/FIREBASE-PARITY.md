# Integração do Gerenciador com Firebase • 14/12/2026

Este checkpoint atualiza o estado histórico do ID-06. O perfil migrado é somente leitura. Firebase Auth salva o nome e a URL HTTPS da foto. A edição não exige uma sessão Supabase. As regras do Firestore foram testadas em demo-tharis e conferidas no console após publicação. Storage não foi alterado.

- A equipe edita storefront/draft. A publicação do administrador grava draft e published na mesma transação. O conteúdo é visual. A simulação não movimenta saldo. A loja começa com os padrões do Gerenciador na ausência de configuração Firebase. Nenhuma importação automática do legado.
- Biblioteca → Revisar cartas recebe arquivos da Forja para revisão privada da equipe. O administrador pode rejeitar ou revisar na Forja, confirmar a publicação GitHub e registrar a revisão exata em cardReviews. Somente o GitHub determina a presença pública. O status do Firestore é um registro administrativo e não concede acesso ao GitHub. Se a confirmação administrativa falhar depois da publicação, conferir o SHA e reconciliar antes de repetir. Até 50 pendências por leitura e payload de revisão inferior a 950 kB.
- Cada usuário edita os próprios decks em identityProfiles/{uid}/preferences/decks. O ponto inicial é o perfil migrado. As alterações são versionadas e não concedem cartas ou recursos. Notificações permitem somente a marcação de leitura do proprietário.
- A identidade não fornece uma sessão Supabase. Operações econômicas, concessões, compras, importação de históricos e gravação de imagens em Storage permanecem fora das permissões implantadas. Não simular crédito ou posse no cliente. Para habilitar essas ações, validar os contratos antigos, dados e um executor confiável de operações econômicas.
- Os testes usam dados sintéticos. Não foram criados registros reais para teste. A revisão independente e homologação com as contas reais continuam pendentes.

## Reversão

A revisão anterior do Firestore permitia somente get do próprio identityProfiles/{uid} com e-mail verificado e negava demais operações. Preservar o histórico de versões, não excluir documentos e revalidar o estado corrente antes de qualquer reversão autorizada.
