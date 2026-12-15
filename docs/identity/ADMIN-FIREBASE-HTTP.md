# ADMIN-FIREBASE-002 • serviço HTTP de homologação • 15/12/2026

Base 76eb14808de1c7ea26d144837f449ffe5058169a. N3. Somente testes locais com dados sintéticos. Nenhum projeto de homologação remoto foi selecionado. A Beta permanece inalterada.

## Integração

O Gerenciador carrega o cliente e os controles administrativos somente quando adminEndpoint é definido na compilação de homologação em identity-v1/profile-ui.mjs. O valor padrão é null. O cliente envia o token Firebase em POST /v1/admin por HTTPS, sem cookies ou redirecionamento, e descarta resultados após troca de conta. O servidor valida o token e a revogação, exige e-mail verificado e consulta o perfil correspondente dentro da transação. Os comandos usam um recibo por ID. A repetição de um comando com o mesmo ID e conteúdo retorna duplicate. O cliente ainda não recupera automaticamente o ID após uma falha de rede.

O diretório retorna até 50 identificadores, nomes e papéis. Mensagens, respostas, missões, medalhas, prévias de importação, publicações editoriais internas e registros usam adminWorkspace/staging. Notificações de resposta usam o perfil do proprietário. Uma publicação editorial interna não publica cartas no GitHub. A prévia recebe somente nomes e IDs, aceita até 100 cartas e arquivo de até 1 MB. O histórico de acessos exibe eventos disponíveis e não substitui logs do provedor. O serviço de homologação recusa carteiras, compras, concessões e alterações de imagens. Dados históricos não foram importados.

## Validação

Siga [Controles originais](ADMIN-FIREBASE-CONTROLS.md) em uma cópia isolada. Defina TD_ADMIN_STAGING_TEST=1 antes da execução para usar o contrato restrito, sem a economia de demonstração. Sem essa opção o teste também verifica as ações fictícias. Ambos usam Auth Emulator e Firestore Emulator. Playwright encaminha a requisição de um domínio de teste para o servidor HTTP em 127.0.0.1. Os testes diretos verificam origem, preflight, autenticação, revogação, privacidade, duplicidade e permissões. O perfil de interface continua simulado. Não houve validação de DNS, TLS externo ou contas reais.

As duas execuções passaram nas oito seções do Chrome com imagens omitidas. Após limitar a prévia a nomes e IDs, repetimos a execução de demonstração. Os 156 testes gerais passaram. Durante o desenvolvimento corrigimos uma colisão de nomes no formulário de missão e uma variável de teste fora do escopo.

## Antes de implantar

Confirmar projeto Firebase isolado e origem HTTPS do Gerenciador, configurar o cliente Firebase desse mesmo projeto e obter revisão independente e autorização para acesso, infraestrutura e possíveis despesas. Não apontar para a identidade da Beta. O pacote admin-service usa Node 22 ou posterior, npm ci e npm start. O ambiente precisa fornecer identidade gerenciada restrita, ADMIN_ENVIRONMENT=staging, ADMIN_STAGING_PROJECT igual a GOOGLE_CLOUD_PROJECT, ADMIN_ORIGIN com origem HTTPS exata e PORT opcional. Essas variáveis não comprovam que o projeto está isolado. O serviço precisa de terminação TLS, controles de tráfego e revisão de permissões antes da exposição. Não distribuir segredos ao navegador.

A reversão do cliente consiste em manter adminEndpoint nulo e republicar somente após autorização. Não excluir dados. Pendentes CI, validação visual com imagens e homologação humana.
