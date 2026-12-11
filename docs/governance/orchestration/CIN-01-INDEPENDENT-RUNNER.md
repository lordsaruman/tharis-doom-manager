# CIN-01 — runner independente

O [job verify](https://github.com/lordsaruman/tharis-doom-manager/actions/runs/48839340786/job/150174709609) concluiu com sucesso em Ubuntu 24.04, em runner padrão de repositório público. O workflow de coleta foi isolado no [commit d533ca4](https://github.com/lordsaruman/tharis-doom-manager/commit/d533ca407ef649347c1e01cc4578d37b93616887), com permissão somente de leitura e sem upload de artefatos. O checkout testado foi d0b067c4f4a5803afb49fec5fa6425f07cee919a com Node v26.14.0.

O log registra 46 verificações SHA-256 de PNG/GIF bem-sucedidas, 23 antes e 23 depois da regeneração. A verificação do manifesto também passou, com SHA-256 `5e34ed09a14acf274f3b0f18dbdc564b630d2d1c7afeeef390b41c2089f31dd3`. O log contém o digest de cada arquivo.

Em Chromium, protótipo e regressão existente passaram em desktop, mobile e movimento reduzido (`prototype_first=0`, `legacy_exit=0`). O log registra a ocorrência histórica do Windows em `img.decode()`: `EncodingError: The source image cannot be decoded.` A falha não se repetiu no runner Linux. Causa ainda indeterminada.

## Proveniência histórica do recut13

A pesquisa GitHub por recut13 no código indexado, em commits e em issues do proprietário retornou zero. A inspeção de assets de releases e dos metadados paginados do Actions no Investor Experience, Cinema Beta e Manager não encontrou nome contendo recut nem digest de artefato igual a `cdc919debb961818ae954c27d93955a5c1422ea8a4f4f74b00705ae2bce36bc1`. O digest exposto pelo Actions identifica o pacote externo e não permite descartar um ZIP aninhado ou um artefato expirado. A cadeia documental anterior segue válida e a fonte histórica remota segue sem vínculo comprovado. O ZIP não foi modificado.

No Cinema, main permaneceu em 1b473ba42ae673ced60da2a83d7c54b0ef159bd4 e a base cinematográfica em d802c1600a2d188b309429c0ee60aa24296d41cf. O PR #1 permaneceu aberto em rascunho, com HEAD em d0b067c. Nenhum merge ou despesa foi autorizado.
