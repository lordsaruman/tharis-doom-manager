# ADMIN-FIREBASE-002 • preparação da homologação • 15/12/2026

Base 1acdfba2d3fb915358418838eb9522904311cb2e. Thiago autorizou preparar um ambiente separado sem despesas e sem alterações de produção.

No console Firebase foi criado Tharis Doom Staging, ID tharis-doom-staging, plano Spark. O console confirmou um app Web após o registro de Gerenciador Staging e indicou E-mail/senha ativado. Sem adesão ao programa de desenvolvedores, Analytics ou Gemini no assistente. Nenhum usuário criado, nenhum dado importado e nenhum upgrade solicitado. O projeto tharis-doom-identity não foi modificado.

O serviço só aceita ADMIN_STAGING_PROJECT e GOOGLE_CLOUD_PROJECT iguais a tharis-doom-staging, com ADMIN_ENVIRONMENT=staging e origem independente da Beta. O cliente continua com adminEndpoint nulo. Nenhuma configuração privada foi copiada para o repositório.

Firestore Standard (default) ainda não criado. O console avisou que a região não pode ser alterada e a revisão automática bloqueou a confirmação de São Paulo sem autorização explícita. Aguardar escolha de Thiago. Manter acesso inicial fechado. Também faltam regras de homologação, origem HTTPS isolada, integração do cliente e serviço, revisão independente, CI e homologação de ponta a ponta.

Validação local de sintaxe do ponto de entrada e 157 testes Node aprovados, incluindo recusa do projeto da Beta mesmo quando ambas as variáveis têm o mesmo ID. Não houve implantação.
