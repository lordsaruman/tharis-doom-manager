# CIN-01 — segunda revisão gráfica independente (2026-12-11)

**Decisão:** a revisão corretiva no commit `d0b067c4f4a5803afb49fec5fa6425f07cee919a` melhorou a reconstrução do céu e as articulações. **Protótipo isolado tecnicamente favorável com ressalvas; integração não aprovada**, tarefa mantida em `review`. PR #1 permanece draft e sem merge. A homologação é do usuário.

**Referências:** [PR #1](https://github.com/lordsaruman/tharis-doom-investor-experience/pull/1) · [README](https://github.com/lordsaruman/tharis-doom-investor-experience/blob/d0b067c4f4a5803afb49fec5fa6425f07cee919a/docs/home-cinema/cin-01/README.md) · [céu 100%](https://github.com/lordsaruman/tharis-doom-investor-experience/blob/d0b067c4f4a5803afb49fec5fa6425f07cee919a/docs/home-cinema/cin-01/evidence/sky-100.png) · [céu 200%](https://github.com/lordsaruman/tharis-doom-investor-experience/blob/d0b067c4f4a5803afb49fec5fa6425f07cee919a/docs/home-cinema/cin-01/evidence/sky-200.png) · [juntas 400%](https://github.com/lordsaruman/tharis-doom-investor-experience/blob/d0b067c4f4a5803afb49fec5fa6425f07cee919a/docs/home-cinema/cin-01/evidence/joints-extremes.png) · [GIF](https://github.com/lordsaruman/tharis-doom-investor-experience/blob/d0b067c4f4a5803afb49fec5fa6425f07cee919a/docs/home-cinema/cin-01/evidence/inspection.gif).

## Verificações efetivas

- Governança consultada: GLOBAL_POLICY, ORCHESTRATION, TASK_QUEUE, ERROR_PROTOCOL, ERROR_REGISTRY. CIN-01 `review`, sem reserva CIN-01; outra reserva da Arena preservada.
- Leitura do código `build.cjs`, `browser-test.cjs`, manifest e dos três logs versionados. Mudanças: subamostragem de contornos 16/pixel; tratamento diagonal do céu dentro da máscara, detalhe de textura; cobertura em três amostras por junta nos 12 frames; GIF e closes; diferenças RGB no fechamento do loop.
- Fonte **local** original verificada por SHA-256 `6426e319ce5c35a4a19701e70ef498e2da2433680bf7ea2e5777179ec5094329`; recorte 250×150 a partir de 1672×941.
- **Reprodução visual independente** da nova lógica em Python/CV2/Pillow: 12 frames distintos, diferenças médias de RGB entre quadros contíguos de 0,7801 a 2,1659 e cobertura nos três pivôs igual a 1,0 em todos os frames. Os 8.662 pixels da máscara são reconstruídos; os demais permanecem idênticos ao original na reprodução. Não é execução byte a byte do gerador original em Node.
- Na inspeção visual da reprodução a 100% e a 200%, as nuvens diagonais estão mais contínuas, mas ainda existe diferença fina de textura/suavização na antiga posição da asa direita. As raízes das asas e a cauda não mostram lacunas evidentes nos extremos, dentro da precisão da reprodução aproximada.
- `/mnt/data/recut13.zip` foi localizado **neste ambiente**: 23 entradas, teste CRC do ZIP `PASS`, SHA-256 `cdc919debb961818ae954c27d93955a5c1422ea8a4f4f74b00705ae2bce36bc1`. Integridade local não comprova reconciliação remota do checkpoint.
- GitHub Actions: **zero runs** no novo commit. Os logs versionados declaram êxito em Chrome desktop/mobile/reduced motion; não foram reexecutados no navegador independente nesta revisão. Vercel reporta status `success` mas o comentário do bot indica `Ignored/Skipped Deployment`; status não equivale a preview navegável comprovado.
- API GitHub: PR draft, sem merge; `mergeable_state=clean`; branch base `d802c1600a2d188b309429c0ee60aa24296d41cf` e main `1b473ba42ae673ced60da2a83d7c54b0ef159bd4` preservadas.

## Portões restantes antes de aceitar/integrar

1. **Decisão do usuário** sobre aceitar a diferença residual de textura visível a 200% (em escala nativa é discreta) ou solicitar mais um refinamento focal sem reescrever a cena.
2. Reproduzir a geração/testes no runner independente apropriado e comparar os artefatos efetivos com o manifest; não marcar CI como aprovado quando não executou.
3. Registrar formalmente a proveniência/compatibilidade do `recut13.zip` com o checkpoint histórico; preservar seu conteúdo.
4. Tratar eventual integração como etapa separada, com autorização humana e validação de integridade da abertura completa. Nenhum merge ou alteração de `main`, base da CIN-01, Arena ou Effekseer nesta revisão.

**Limitações declaradas:** os PNG/GIF foram confirmados como presentes no commit e seus hashes foram lidos no manifesto, mas não houve comparação binária local completa dos arquivos de arte do commit; a imagem visual examinada foi reconstruída localmente a partir do código/fontes. Não declarar publicação do preview apenas pelo status Vercel.
