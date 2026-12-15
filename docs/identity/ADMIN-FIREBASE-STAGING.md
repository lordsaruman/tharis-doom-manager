# ADMIN-FIREBASE-002 • preparação da homologação • 15/12/2026

Base 1acdfba2d3fb915358418838eb9522904311cb2e. Thiago autorizou preparar um ambiente separado sem despesas e sem alterações de produção.

No console Firebase foi criado Tharis Doom Staging, ID tharis-doom-staging, plano Spark. O console confirmou um app Web após o registro de Gerenciador Staging e indicou E-mail/senha ativado. Sem adesão ao programa de desenvolvedores, Analytics ou Gemini no assistente. Nenhum usuário criado, nenhum dado importado e nenhum upgrade solicitado. O projeto tharis-doom-identity não foi modificado.

O serviço só aceita ADMIN_STAGING_PROJECT e GOOGLE_CLOUD_PROJECT iguais a tharis-doom-staging, com ADMIN_ENVIRONMENT=staging e origem independente da Beta. O cliente continua com adminEndpoint nulo. Nenhuma configuração privada foi copiada para o repositório.

Validação local de sintaxe do ponto de entrada e 157 testes Node aprovados, incluindo recusa do projeto da Beta mesmo quando ambas as variáveis têm o mesmo ID. Não houve implantação.

## Firestore em São Paulo • 15/12/2026

Thiago autorizou expressamente a região permanente southamerica-east1 (São Paulo). Na base 86edba7 foi criado o banco Standard (default) de tharis-doom-staging. O console confirmou a região, o banco pronto sem coleções e o plano Spark. Backups programados não foram ativados.

Na aba Regras, a versão 2 publicada continha allow read, write: if false; para todos os documentos. A conferência foi feita pelo console, sem gravar dados ou executar consultas de cliente remoto. Nenhuma alteração em tharis-doom-identity ou na Beta.

Pendentes a revisão das regras específicas de homologação, a origem HTTPS isolada, a integração do cliente e do serviço, CI, revisão independente e validação de ponta a ponta.

## Prévia local e regras publicadas • 15/12/2026

Base 3ba3cef. Em tharis-doom-staging (default), publiquei firebase/staging.rules após testar com o emulador Firestore e firebase/test-staging.mjs em demo-tharis. Conferi o conteúdo após recarregar o console. O acesso direto a adminWorkspace continua bloqueado. Para voltar ao bloqueio integral, restaurar a revisão anterior no histórico do console de homologação.

Execute `node staging/preview.mjs` e abra http://127.0.0.1:41873/setup. Cole apenas o exemplo do SDK Web de Gerenciador Staging. A configuração pública fica na sessão da aba. Use essa origem exclusivamente para homologação. O servidor adapta o HTML em memória e substitui a configuração do cliente. Feche a aba e encerre o processo ao terminar.

No Opera, a prévia confirmou a identificação do projeto no Auth e recebeu permission-denied ao consultar adminWorkspace/staging sem login. Nenhuma escrita remota de documentos, criação de conta ou alteração da Beta. Os HTML permaneceram idênticos, 16 scripts clássicos inline passaram na análise sintática e 159 testes Node passaram.

Faltam conta de teste verificada e perfil administrativo correspondente, serviço HTTPS autenticado, configuração do endpoint, testes administrativos de ponta a ponta, CI, revisão independente e homologação. A prévia não libera operações remotas por conta própria.
