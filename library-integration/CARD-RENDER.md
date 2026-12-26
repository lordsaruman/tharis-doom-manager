# Carta completa · td-card-v1

A Forja usa window.tdCardRenderer.galleryPNG(card) para gerar a carta completa em PNG de 388 × 772. O editor passa o modelo editável com a arte original. A publicação aprovada grava libraryCard.renderVersion e libraryCard.galleryImageAsset junto dos campos editáveis. A arte de campo continua separada.

Game e futuros leitores da Arena devem fixar uma revisão da Library, aceitar somente entradas aprovadas do catálogo, conferir a identidade do envelope e ler artes/<sha256>.png da mesma revisão. Validar SHA-256, assinatura e dimensões antes de mostrar a imagem inteira com proporção preservada. Não sobrepor símbolos ou textos. Uma versão desconhecida ou arquivo inconsistente deve preservar a última revisão válida.

Cartas sem versão são legadas. O Game usa o renderizador fixado no script forge-render.mjs com a arte original, sem modificar a Library. A próxima republicação pela Forja adiciona o PNG. Alterações incompatíveis exigem nova versão e atualização dos leitores antes da emissão. Uma atualização da Forja exige revisar o SHA fixado para o caminho legado.
