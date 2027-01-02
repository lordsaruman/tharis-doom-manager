# Administração Firebase no Gerenciador desktop

Base publicada 1b2014f4. Este lote é local. Não há função paga nem envio por servidor próprio.

## Ativação e reversão

Antes de publicar, conferir novamente a versão das regras ativas e preservar mudanças concorrentes. Implantar as regras testadas antes do cliente. O Firebase Auth precisa permitir login por link de e-mail, mantendo o login por senha, e autorizar lordsaruman.github.io. A mudança do provedor afeta o projeto compartilhado e requer autorização para produção. Confirmar entrega, URL de retorno em /tharis-doom-manager/convite.html e login com uma conta de homologação. Sem essa configuração o envio pode falhar e o cadastro fica pendente.

Para reverter, restaurar primeiro a interface anterior e depois as regras anteriores verificadas, sem apagar documentos ou alterar cargos automaticamente. Desabilitar login por link somente se habilitado exclusivamente para este lote e sem outro cliente dependente.

## Operação

- Em Jogadores, preencher nome e e-mail. O convite privado fica pendente até a confirmação. Reenvio usa o mesmo registro. A aceitação exige e-mail verificado correspondente e prazo inferior a sete dias. O link de autenticação pode vencer antes disso.
- Cancelar bloqueia a aceitação do registro. Isso não invalida uma credencial de autenticação já emitida pelo Firebase nem impede um cadastro independente permitido pelas regras preexistentes.
- A página do convite usa sessão em memória. Contas novas definem a senha. Contas existentes preservam perfil, senha, cargos e saldo. Se a etapa de senha for interrompida, usar a redefinição do Firebase.
- Jogadores e Equipe permitem alternar jogador e colaborador nos perfis sincronizados. Reentrar no Gerenciador para atualizar o painel de uma sessão aberta. O servidor consulta o cargo atual. A operação conjunta grava o perfil, o diretório e um evento imutável em forgeRoleChanges. Não há promoção para administrador.
- Convites contêm dados pessoais. A listagem é restrita a administradores. Não compartilhar logs de links de acesso.

## Testes isolados

Usar Node com as dependências do fluxo firebase-parity, Java 21 e emuladores em loopback. Executar separadamente, usando demo-tharis. Os testes de navegador interceptam os serviços externos.

```sh
firebase emulators:exec --only firestore --project demo-tharis "node firebase/test-rules.mjs"
firebase emulators:exec --only firestore,auth --project demo-tharis "node firebase/test-invites.mjs"
node tests/identity-profile-browser.mjs
```

O emulador Auth não reproduz o redirecionamento automático de handleCodeInApp. O teste recompõe a URL de retorno a partir do link sintético do emulador.
