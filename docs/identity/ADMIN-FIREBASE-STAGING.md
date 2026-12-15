# ADMIN-FIREBASE-002 • preparação da homologação • 15/12/2026

Base 1acdfba2d3fb915358418838eb9522904311cb2e. Thiago autorizou preparar um ambiente separado sem despesas e sem alterações de produção.

No console Firebase foi criado Tharis Doom Staging, ID tharis-doom-staging, plano Spark. O console confirmou um app Web após o registro de Gerenciador Staging e indicou E-mail/senha ativado. Sem adesão ao programa de desenvolvedores, Analytics ou Gemini no assistente. Nenhum usuário criado, nenhum dado importado e nenhum upgrade solicitado. O projeto tharis-doom-identity não foi modificado.

O serviço só aceita ADMIN_STAGING_PROJECT e GOOGLE_CLOUD_PROJECT iguais a tharis-doom-staging, com ADMIN_ENVIRONMENT=staging e origem independente da Beta. O cliente continua com adminEndpoint nulo. Nenhuma configuração privada foi copiada para o repositório.

Validação local de sintaxe do ponto de entrada e 157 testes Node aprovados, incluindo recusa do projeto da Beta mesmo quando ambas as variáveis têm o mesmo ID. Não houve implantação.

## Firestore em São Paulo • 15/12/2026

Thiago autorizou expressamente a região permanente southamerica-east1 (São Paulo). Na base 86edba7 foi criado o banco Standard (default) de tharis-doom-staging. O console confirmou a região, o banco pronto sem coleções e o plano Spark. Backups programados não foram ativados.

Na aba Regras, a versão 2 publicada continha allow read, write: if false; para todos os documentos. A conferência foi feita pelo console, sem gravar dados ou executar consultas de cliente remoto. Nenhuma alteração em tharis-doom-identity ou na Beta.

Pendentes a revisão das regras específicas de homologação, a origem HTTPS isolada, a integração do cliente e do serviço, CI, revisão independente e validação de ponta a ponta.
