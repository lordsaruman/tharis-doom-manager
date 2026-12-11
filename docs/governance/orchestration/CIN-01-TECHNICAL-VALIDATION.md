# CIN-01 — validação técnica de d0b067c

Commit validado: `d0b067c4f4a5803afb49fec5fa6425f07cee919a`, PR #1. A homologação visual de Thiago foi registrada em `eb50d5162bae7da5c8cb6205a170064ad6a6d45e`, com integração fora do escopo.

## Reprodução e hashes

Checkout com HEAD confirmado e nenhum arquivo rastreado modificado. O gerador foi reexecutado em diretório separado com Node v26.14.0, reutilizando as dependências locais. Os **23 arquivos** listados no manifesto conferiram com o SHA-256 declarado antes e depois da geração. O manifesto ficou byte a byte idêntico, SHA-256 `5e34ed09a14acf274f3b0f18dbdc564b630d2d1c7afeeef390b41c2089f31dd3`. Saída do processo, código 0:

```
PASS: original SHA-256, 4 RGBA layers, 12 distinct frames, no geometric clipping, joint coverage and unmasked sky pixels
PASS 23 committed and regenerated SHA-256 hashes
```

Chrome local, com servidor HTTP temporário. A primeira execução do protótipo retornou código 1 em `img.decode()` com `EncodingError: The source image cannot be decoded`. Na repetição, a imagem respondeu HTTP 200 com 65.275 bytes. Protótipo e regressão existente imprimiram `desktop passed`, `mobile passed` e `reduced passed`. A regressão existente foi executada em cópia temporária com seleção do canal Chrome e sem vídeo. O erro intermitente de decodificação fica registrado. A repetição local não substitui um runner independente do ambiente de implementação. Nenhum runner hospedado foi acionado.

## Proveniência do recut13

Cadeia documental: a [segunda revisão](CIN-01-SECOND-REVIEW.md) registra o caminho `/mnt/data/recut13.zip`, 23 entradas e CRC aprovado. O commit [dd7f634](https://github.com/lordsaruman/tharis-doom-manager/commit/dd7f634dd4be129eca1ae32bf559e93e3392aee2) registra o mesmo SHA-256, `cdc919debb961818ae954c27d93955a5c1422ea8a4f4f74b00705ae2bce36bc1`, e o teste isolado com 12 quadros distintos, alpha preservado e 7.673 pixels visíveis alterados.

A busca por caminho e mensagem no histórico disponível do Cinema não encontrou recut13. A busca no checkpoint `d802c1600a2d188b309429c0ee60aa24296d41cf` não encontrou o nome nem o prefixo do digest na documentação. A consulta exata de artefatos Actions por nome retornou zero no Investor Experience e no Cinema Beta. Esses resultados não descartam um artefato expirado ou publicado com outro nome. O caminho da sessão anterior não está acessível no Windows e nenhum ZIP foi localizado nas pastas locais pesquisadas. A identidade do ZIP está registrada na cadeia documental. A origem histórica remota segue sem vínculo verificável a um commit ou artefato, e o digest não foi recalculado nesta execução.

Refs conferidas: main `1b473ba42ae673ced60da2a83d7c54b0ef159bd4`, preview cinematográfica `d802c1600a2d188b309429c0ee60aa24296d41cf`, revisão isolada `d0b067c4f4a5803afb49fec5fa6425f07cee919a`. A publicação se limita à governança. Nenhum merge, despesa adicional ou alteração no ZIP.
