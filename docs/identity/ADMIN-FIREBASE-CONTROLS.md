# ADMIN-FIREBASE-002 • controles originais e autenticação no laboratório

15/12/2026 · N3 · base 2d35bf3b576ce6d6334e90bbefb94915eee180b6

O teste agora usa o seletor original de Importar JSON, o formulário da Central Editorial, os atalhos de missões e medalhas e os recipientes existentes para jogadores, mensagens, histórico e configurações. O adaptador de teste monta ações auxiliares nessas áreas. A importação mostra uma prévia. O editor aceita título e conteúdo. Imagens, compras e publicações permanecem simuladas.

A entrada do perfil de teste chama o Auth Emulator com os dados sintéticos do formulário. Uma ponte local mantém o token fora da página e o Admin SDK verifica o token, a conta desativada e a verificação de e-mail. O serviço consulta o papel no Firestore em cada transação. A saída descarta a sessão da ponte. A revogação de papel limpa a interface na próxima consulta. A página ainda usa fixtures para o perfil e demais serviços. A ponte é exclusiva do Playwright e não é um servidor publicado.

## Reprodução

Use cópia descartável com Java 21, Node, Chrome e dependências em uma pasta pai. Versões validadas de firebase-tools 14.27.0, firebase-admin 13.10.0, firebase 12.19.0, @firebase/rules-unit-testing 5.0.2 e playwright 1.51.1. O laboratório usa somente demo-tharis nas portas locais 18487 e 19099. Não reutilize contas ou emuladores reais. A configuração firebase.admin-lab.json é exclusiva de emulação.

No PowerShell na pasta pai da cópia manager, com Java no PATH, execute

```powershell
$env:JAVA_TOOL_OPTIONS='-Xmx512m -Duser.language=en -Duser.country=US -Dfile.encoding=UTF-8'
$env:CHROME_BIN='C:/Program Files/Google/Chrome/Application/chrome.exe'
node node_modules/firebase-tools/lib/bin/firebase.js emulators:exec --config manager/firebase.admin-lab.json --project demo-tharis --only auth,firestore 'node manager/tests/admin-lab/run.mjs'
```

Para inspeção manual opcional, antes do comando defina `$env:TD_ADMIN_INSPECT='1'`. A janela aguarda Enter no terminal antes do teste de revogação. Não recarregue nem saia da conta durante a pausa. Essa pausa não foi executada na validação automática.

## Evidências e pendências

A execução conjunta terminou com código 0 e desligou ambos os emuladores. Passaram regras do Firestore, isolamento entre contas, transações simultâneas, senha incorreta, e-mail não verificado, conta desativada, revogação, saída e as oito seções. As recusas PERMISSION_DENIED são esperadas nos testes negativos. Os 153 testes Node também passaram. A primeira tentativa conjunta falhou ao iniciar Chrome com USERPROFILE substituído. A repetição sem substituir o perfil do sistema passou. As imagens do Gerenciador foram omitidas por limite de memória.

O site publicado não importa o adaptador. Faltam revisão independente, CI, verificação visual, autenticação integrada ao serviço de implantação, contratos de dados reais, aprovação das operações protegidas e homologação. Não houve alteração de HTML, regras implantadas, dados reais ou credenciais.
