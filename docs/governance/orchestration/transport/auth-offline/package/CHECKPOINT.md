# TRANSPORT-001 — consolidação offline da autorização

Referência de governança: 314a0d3388bcd6d68902bf572b0d0fc346e1eda2. Base de código: 758a8ac292ae98c18d550306ea57544df88e3e8d. ZIP original verificado: SHA-256 59b9b59bd251252eab422b5c41d4afaa6f96ea0907798d9fa00865c5f97b4649. Os cinco arquivos do transporte homologado e os cinco arquivos de teste anteriores foram preservados.

## Execução no Windows

Confira o SHA-256 externo do ZIP e extraia em local controlado. Use Windows PowerShell 5.1 e Node. Crie um diretório exclusivo para os relatórios sob um perfil com ACL adequada. Execute `VALIDAR-CONSOLIDADO.ps1 -ReportDirectory <diretório>`. O Node valida o manifesto e executa as suítes com proteção de rede. A última etapa cria um diretório descartável com DACL explícita e usa o verificador nativo no caminho de autorização e na recuperação local. Os arquivos JSON e TAP filtrados podem ser compartilhados. A árvore da fixture e seus arquivos internos são locais.

## Controle e recuperação

O verificador combina os IDs dos diretórios com uma impressão digital dos descritores de segurança. Examina ancestrais, reparse points e os descendentes antes do uso e repete a verificação antes dos pontos críticos. O caminho permanece sujeito à semântica de caminhos e às corridas do sistema operacional. A proteção assume que o usuário proprietário, SYSTEM e administradores são confiáveis. O ambiente offline não comprova isolamento em nível de firewall nem segurança contra troca de caminho por um principal privilegiado.

O emissor fixo é simulado. O marcador exclusivo e sincronizado é consumido antes do emissor. A resposta passa por limite de tamanho, verificação do Git blob, decodificação UTF-8 e validação de esquema com automação desativada. Só após validar a resposta o fluxo publica o cache local por renomeação. Na recuperação, um marcador incompleto ou a ausência de cache deixa a tentativa consumida e impede novo envio. Um cache íntegro pode ser reprocessado com leituras de evidência simuladas. Cada reprocessamento usa diretório de trabalho próprio e publica a projeção completa por renomeação. Diretórios abandonados não são publicados nem removidos automaticamente. Os testes de interrupção encerram subprocessos, cobrindo perda de processo. Perda de energia, falha de mídia e persistência das entradas de diretório ficam fora dessa evidência.

## Condições verificáveis para uma futura validação autenticada

- **Credencial:** inspeção independente dos metadados locais de uma credencial dedicada, com validade, conta esperada e escopo restrito ao repositório. Guardar apenas identidade operacional ou referência redigida e data. A credencial nunca entra no ZIP ou no relatório.
- **Permissões:** evidência do grant efetivo de leitura de Contents e metadados da instalação ou token e ausência de capacidades de escrita, Actions ou administração. Confirmar o repositório e o endpoint exatos, além da ACL da localização operacional sob a identidade efetiva. A inspeção e qualquer prova autenticada exigem autorização separada.
- **Custos:** registrar evidência de cobrança para a identidade e a operação concretas, com aprovação humana e mecanismo tecnicamente aplicável que impeça gasto adicional. Atingir o limite deve impedir qualquer nova tentativa. Sem essa prova, permanecer em orçamento zero. Esta execução não confirma credenciais, permissões remotas ou custos de uma operação autenticada.

Release bloqueado. Orçamento real zero. A publicação dos artefatos usa o conector GitHub, separadamente do módulo. Revisão independente solicitada na fila de governança.
