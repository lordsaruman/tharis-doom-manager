# Estado da Forja e do balanceamento — handoff do Codex

## Estado para revisão

- Repositório: `lordsaruman/tharis-doom-manager`. Base de desenvolvimento: `preview/ajustes-gerenciador`.
- HEAD remoto observado do preview e SHA base/final do checkout de implementação: `14a95c3097ce765841f79d9e3ff16aaf034f726c`. O checkout local isolado `.forja-05-1` está em HEAD destacado. A implementação 05.1 da interface ainda está em alterações locais, sem SHA próprio.
- Progresso formal registrado: **17/132 (12,88%)**. Próxima pendência formal: **04.4**. O avanço técnico de M04 é independente dessa contagem.
- As etapas 04.9 e 04.10 cumpriram os critérios técnicos no escopo experimental automatizado. A [regressão 48682978732](https://github.com/lordsaruman/tharis-doom-manager/actions/runs/48682978732) é a evidência remota registrada. A homologação doméstica continua separada.

## 05.1 — núcleo e interface

| Entrega | Estado e evidência |
|---|---|
| Núcleo experimental de custo | Publicado em `cb1e47f79683bc605a0b285e5fea355a9f1b0d55`. |
| Testes do núcleo | Publicados em `f21113ae3389ec2fc522080c0fbce9255e5a7b61`. [Regressão 48683319413](https://github.com/lordsaruman/tharis-doom-manager/actions/runs/48683319413) concluída com sucesso em JavaScript, contrato de avaliação, fixture de navegador e HTML integral. |
| Interface 05.1 | Implementada e testada localmente sobre `14a95c3`. O painel reutiliza a avaliação da Forja, aceita custo manual zero e sinaliza ausência, valor inválido ou avaliação que exige revisão. A interface experimental preserva o custo oficial e os coeficientes aprovados. |
| Checkpoint remoto | Ainda marca o núcleo como aguardando CI. A atualização local registra o resultado remoto do núcleo e a validação local da interface. |
| Publicação e homologação da interface | Pendentes. O relatório de governança documenta a implementação local. A publicação de código exige sua própria revisão e reserva na fila. |

## Inventário local

- Interface ativa: `index.html`. O HTML legado já divergia no SHA base e não contém a Forja atual. Ficou intacto.
- Núcleo e apresentação: `src/balance/cost-integration.mjs`, `src/balance/power-panel-presenter.mjs`.
- Regressões: `tests/forja-browser-integration.mjs`, `tests/forja-full-html-integration.mjs`, `tests/power-panel-presenter.test.mjs`.
- Documentação: `docs/PROGRESSO_VISUAL.md`, `docs/forja-mestre/CONTINUITY.md`, `docs/forja-mestre/STATUS.json`, `docs/forja-mestre/modules/M04-custo/CHECKPOINT.md`.
- Total no checkout de implementação: **10 arquivos rastreados modificados**, mais `node_modules/` local para testes, fora da entrega.

## Validação local da interface

| Verificação | Resultado |
|---|---|
| `node --test tests/*.test.mjs tests/balance/*.test.mjs` | 117 passaram, zero falhas. |
| Fixture do painel no Chrome headless via Playwright | Passou em modo modular e fallback, com custo manual zero, ausente, negativo e positivo. |
| HTML integral no Chrome headless via Playwright | Passou em ambos os modos. Nove etapas, retenção do rascunho e integração da 05.1 verificadas. Mídia e fontes decorativas foram bloqueadas na execução local que passou. |
| Verificações estáticas | Sintaxe dos 16 scripts inline do HTML principal e dos sete do legado aprovada. `git diff --check` sem erros. |

Resultados locais e a CI do núcleo são evidências distintas. A interface local ainda não teve CI remota própria nem homologação humana.

## Sequência de retomada

1. Revisar este handoff no ChatGPT. Manter o Codex como responsável pela implementação 05.1 em andamento.
2. Reconciliar a 05.1 antes de atribuir a 05.2. Conferir HEAD e reserva da branch, revisar o diff de implementação e combinar a publicação em branch independente. Verificar SHA e CI da interface antes de registrar a conclusão técnica.
3. Depois da reconciliação, seguir para 05.2 (fórmula experimental) e 05.3 (curva experimental), preservando o balanceamento oficial. A 04.4 continua na fila formal e as etapas validadas não precisam ser refeitas.

O ERR-003 V2 permanece vigente. Em caso de confirmação de escrita perdida, conferir a referência remota antes de repetir. Este handoff é documental e não autoriza automação, alterações na Arena, mudanças no Supabase ou publicação em produção.
