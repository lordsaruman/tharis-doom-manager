# CIN-01 — revisão independente final do runner (2026-12-11)

**Decisão da revisão:** validação técnica independente **aprovada** para o protótipo isolado `d0b067c4f4a5803afb49fec5fa6425f07cee919a`, com homologação visual humana já registrada e ressalva de textura aceita. **Nenhuma autorização de merge, integração, produção ou alteração da main foi concedida.** A proveniência histórica remota de `recut13.zip` continua **não comprovada**; a evidência local anterior de ZIP/CRC/SHA não constitui vínculo remoto.

## Evidência direta

- [Run 48839340786](https://github.com/lordsaruman/tharis-doom-manager/actions/runs/48839340786), no manager, `completed/success`, evento `push`, SHA do workflow `d533ca407ef649347c1e01cc4578d37b93616887`, branch isolada `governance/cin-01-independent-evidence`, Ubuntu 24.04.
- [Job verify 150174709609](https://github.com/lordsaruman/tharis-doom-manager/actions/runs/48839340786/job/150174709609): checkout exato do Investor Experience `d0b067c4f4a5803afb49fec5fa6425f07cee919a`, gerador e conferência de 23 SHA-256 antes e depois, 46 verificações; manifesto idêntico com SHA-256 `5e34ed09a14acf274f3b0f18dbdc564b630d2d1c7afeeef390b41c2089f31dd3`.
- Chromium instalado pelo runner: protótipo `desktop passed`, `mobile passed`, `reduced passed`, `prototype_first=0`; suíte existente do Cinema `desktop passed`, `mobile passed`, `reduced passed`, `legacy_exit=0`. A linha inicial de tentativa de conexão ao localhost `curl: (7) Failed to connect` precede os testes; job concluiu com sucesso e o navegador passou. Não tratá-la como falha da suíte.
- `EncodingError: The source image cannot be decoded` apareceu anteriormente no Windows, mas não se repetiu no Linux; não há causa confirmada nem garantia de eliminação.
- [Relatório Codex](https://github.com/lordsaruman/tharis-doom-manager/blob/e9e1456e5740658c167280d55839cc642994969a/docs/governance/orchestration/CIN-01-INDEPENDENT-RUNNER.md), lido e confrontado com o estado e logs do job.
- [PR #1](https://github.com/lordsaruman/tharis-doom-investor-experience/pull/1): draft, aberto, não merged, HEAD `d0b067c4f4a5803afb49fec5fa6425f07cee919a`, base `d802c1600a2d188b309429c0ee60aa24296d41cf`. `main` e a branch base não foram alteradas nesta revisão.

## Delimitação da aprovação

**Aprovado**: integridade e reprodutibilidade dos artefatos da CIN-01 no runner independente e testes automatizados de protótipo/Cinema em Chromium; a homologação **visual** já pertence ao usuário e continua restrita ao protótipo isolado.

**Pendente**: localizar prova remota da origem histórica de `recut13.zip` (ou registrar limitação definitiva sem inventar proveniência); decisão estratégica sobre formalizar `accepted` para a tarefa e eventual autorização explícita para integração separada; verificação da composição final da abertura após integração. Não condicionar a validade dos testes aprovados à existência futura de artefato histórico inexistente; preservar a pendência de rastreabilidade como risco documental separado.

**Restrições:** nenhuma alteração em main, `preview/abertura-cinematografica`, assets e `recut13`; sem merge, despesas, automações ou Codex acionado nesta revisão.
