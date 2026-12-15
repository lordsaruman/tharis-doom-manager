> Registro histórico do primeiro laboratório. Para executar a versão atual, consulte [Controles originais e autenticação](ADMIN-FIREBASE-CONTROLS.md).

# ADMIN-FIREBASE-002 • laboratório de migração • 15/12/2026

Base 71942030cf1d9a0d8107116e37cf0cdf76fa7db4. N3. Experimento restrito ao projeto demo-tharis no emulador local. Os HTML, as regras existentes e o site publicado não mudaram neste lote.

## O que foi exercitado

O teste de perfil abre o Gerenciador com uma conta simulada. Quando TD_ADMIN_LAB=1, o Playwright monta um painel adicional na Administração depois de verificar a lista de controles originais. O painel chama um serviço Node em memória. O serviço usa o Admin SDK no Firestore local e verifica o perfil a cada transação. A sessão simulada não representa verificação de token real. Não publicar o serviço nem expor a ponte de teste.

- Visão geral, equipe, ferramentas, jogadores, acessos, atividades, mensagens e configurações. Cada consulta lê no máximo 50 registros.
- Mensagem com resposta e notificação privada, missão para colaborador e medalha para jogador. A lista de perfis é de leitura. Não há alteração de privilégios pela interface.
- Prévia de até 100 IDs e nomes de cartas sem gravar na Biblioteca. Rascunho e publicação editorial apenas no emulador. Referência de imagem fictícia sem upload.
- Créditos e compra fictícia de um pacote com transação, registro de saldo anterior e posterior, estoque e recibo por operação. Valores e limites são exclusivos dos testes. O mesmo ID não pode ser reutilizado com conteúdo diferente.
- Recusa de leituras cruzadas, tentativas de mudar o papel, escrita direta, perfil não verificado, saldo insuficiente e acesso depois da revogação. O teste concorrente enviou duas vezes o mesmo crédito e duas vezes a mesma compra. Restaram 5 unidades e um pacote após crédito de 10 e compra de 5.

## Reprodução isolada

Use uma cópia descartável. Instale fora do repositório, em uma pasta pai, firebase-admin 13, firebase 12, @firebase/rules-unit-testing 5 e playwright 1.51.1. Execute a partir da raiz da cópia. Use um emulador vazio e exclusivo. O teste grava perfis sintéticos com IDs fixos e não usa credenciais. Não reutilize o emulador para outros projetos.

```powershell
java -Xmx512m "-Duser.language=en" "-Duser.country=US" "-Dfile.encoding=UTF-8" -jar <caminho-do-emulador-1.19.8.jar> --host 127.0.0.1 --port 18487 --project_id demo-tharis --rules firebase/firestore.rules
```

Em outro terminal, com Chrome instalado ou Chromium do Playwright disponível, execute a sequência uma vez por emulador vazio.

```powershell
$env:FIRESTORE_EMULATOR_HOST='127.0.0.1:18487'
node firebase/test-rules.mjs
node tests/admin-lab/test.mjs
$env:TD_ADMIN_LAB='1'
$env:CHROME_BIN='C:/Program Files/Google/Chrome/Application/chrome.exe'
node tests/identity-profile-browser.mjs
node --test tests/*.test.mjs tests/balance/*.test.mjs
```

## Resultado e pendências

Testes locais aprovados no emulador reiniciado, oito áreas no Chrome sem carregar imagens do Gerenciador, 153 testes Node e igualdade dos HTML. A primeira execução das regras travou. O teste passou após reinício com Java 21, heap de 512 MB e UTF-8. Sem conclusão sobre a causa do travamento.

Antes de qualquer habilitação real, revisar o código de forma independente, definir os contratos definitivos de servidor e integração com os controles originais, verificar tokens e revogação, migrar históricos com reconciliação e reversão, validar autorização GitHub e Storage, aprovar regras econômicas, executar CI e homologar com contas autorizadas. Nenhum dado real foi transferido.
