# M02 — construtor
03.1–03.15 parciais; 03.16 pendente: biblioteca doméstica e Lady Jocastha. Baseline 138 asserções DOM simulado.

## Escopo
- 03.1 — Interface: pending
- 03.2 — Gatilhos: pending
- 03.3 — Categorias de efeito: pending
- 03.4 — Intensidade: pending
- 03.5 — Alvos e cobertura: pending
- 03.6 — Condições: pending
- 03.7 — Duração e frequência: pending
- 03.8 — Custos de ativação: pending
- 03.9 — Limites: pending
- 03.10 — Múltiplos efeitos: pending
- 03.11 — Condicionais e alternativas: pending
- 03.12 — Texto mecânico proposto: pending
- 03.13 — Modelos reutilizáveis: pending
- 03.14 — Editar e duplicar: pending
- 03.15 — Prévia: pending
- 03.16 — Validar biblioteca e Lady Jocastha: pending

## Recuperação
Consultar ../../CONTINUITY.md, ../../CONTRACTS.md e ../../../balance/HANDOFF.md. Registrar intenção, commits, testes e próxima ação. Homologação exige evidência funcional e integração.

## M02 — Validação estrutural orientativa do Construtor (2026-12-12)

Revisão orientada a funcionalidade, sem recriar as 03.1–03.15 já parciais (138 asserções históricas de DOM simulado). Verificada a lacuna concreta em `index.html`: botão **Validar habilidade** tratava campos opcionais vazios como erro e não identificava categorias obrigatórias, alternativas sem condição e limite explicitamente incompleto. Corrigido para efetuar `refresh()` e distinguir: gatilho técnico reconhecido, categoria principal reconhecida, categorias dos efeitos adicionais ativos, condições para alternativas e limites explicitamente limitados completos. Mensagem de sucesso é apenas **estrutura básica preenchida; validação mecânica e homologação pendentes**, nunca aprovação da regra.

**Implementação:** `fecea10fd3d4656992070cce3a67b8fb6f0959c6`; fixture corrigida em `01c4b4f00e226dd3608c7634fbcd997b9ab130d0`. Primeira CI [49017954278](https://github.com/lordsaruman/tharis-doom-manager/actions/runs/49017954278) falhou em asserção incorreta da própria fixture: existia um efeito adicional sem categoria, e o teste exigia sucesso. Não houve remoção da validação correta. Correção pontual mudou expectativa para exigir categoria de efeito adicional; CI de correção [49018070520](https://github.com/lordsaruman/tharis-doom-manager/actions/runs/49018070520) disparada automaticamente (registrar aprovação somente após consulta conclusiva).

**Limites e concorrência:** `abilityBuilderDraftV1` permanece no rascunho; não alterados coeficientes, custo, motor de regras, cartas existentes, Biblioteca GitHub (tarefa externa `LIBRARY-GITHUB-001`), main, ERR-003, reservas ou UX. A validação é estrutural/descritiva e não substitui homologação de habilidades reais nem integração Lady Jocastha (03.16). `STATUS.json`: 17/132; M02 continua 03.1–03.16 formalmente pendente. HEAD consultado: `01c4b4f00e226dd3608c7634fbcd997b9ab130d0`.

## M02 — Condições comparativas e alternativas compostas (2026-12-12)

Entrega direcionada **N2**, sem recriar a interface ou alterar a mecânica: o botão existente **Validar habilidade** agora detecta condições de comparação iniciadas mas incompletas (valor fornecido sem operador; operador comparativo sem valor; operador/valor sem descrição nem referência de condição). Campos de condição completamente vazios continuam opcionais. Conectores `E`, `OU` e `NÃO` não são equiparados a comparação numérica. Alternativa adicional contendo apenas espaços não exige condição e não produz aviso falso; alternativa preenchida continua exigindo condição textual não vazia. Efeitos adicionais removidos não participam do bloqueio. Tudo permanece orientação **estrutural**; sem avaliação automática do Manual ou aprovação de habilidades.

Código no commit `8eea5d1e08d3094671b006ae3b7e228206b387a4` (`index.html` e extensão da fixture `tests/ability-builder-draft.test.mjs`), sobre o HEAD anterior `409508913ec9b0b6b26a1b9d5f86ce55b7057ee2`. Regressão automática acionada pelo workflow existente: [49022825097](https://github.com/lordsaruman/tharis-doom-manager/actions/runs/49022825097). Classificação e Biblioteca isolada já haviam passado no primeiro acompanhamento; registrar a aprovação integral **somente quando o run concluir**, sem repetir testes manuais. O comportamento anterior de gatilho, categoria principal, exportação, persistência de rascunho e modelos foi preservado. Refinamento visual permanece em `FORJA-EXPERIMENTAL-PANELS-UX-001` (adiado).

**Limites e pendências:** revisão técnica do M02/03.6 (Condições), 03.10 (Múltiplos efeitos) e 03.11 (Condicionais e alternativas) sem formalização de etapas. M02/03.16 Biblioteca e Lady Jocastha continua reservado/dependente de integração separada. `STATUS.json` preservado em **17/132**, próximo formal `04.4`; sem alteração de main, ERR-003, coeficientes, custo, motor, automação ou reservas externas. Estado da versão publicada no GitHub Pages não verificado independentemente; commit em preview não é homologação da Beta servida.

## M02 — Prévia de texto mecânico com condições compostas (2026-12-12)

Lacuna independente 03.12 confirmada: a prévia descritiva `proposedText()` em `index.html` mostrava gatilho, efeito principal e adicionais mas omitira as condições numeradas, referências, conectores/operadores e valores de comparação já armazenados no rascunho. A prévia passa a mostrar as condições configuradas e a categoria reconhecida de cada efeito adicional ativo, sem preencher campos vazios, reinterpretar operadores ou alterar valores, exportação, armazenamento, motor de regras ou homologações. A prévia segue marcada `PROPOSTA — revisão necessária` e é somente leitura.

Código: `240881cf6f28ff353b1b0874e8dc22057f899ce5`; teste direcionado estendido na fixture `tests/ability-builder-draft.test.mjs` no commit `eab2bc1719860c78579ac1f89ae3573e03bb7b02`. Os workflows N2 existentes [49023865573](https://github.com/lordsaruman/tharis-doom-manager/actions/runs/49023865573) e [49023861306](https://github.com/lordsaruman/tharis-doom-manager/actions/runs/49023861306) foram disparados automaticamente pelos dois commits e **concluídos com sucesso** (classify, regression com Chromium e library/isolated), sem reexecução manual; revisão técnica N2 concluída, sem homologação formal ou confirmação independente da versão servida no Pages. Nenhuma tarefa `LIBRARY-GITHUB-001` foi tocada; M02/03.16, custos e coeficientes oficiais, `main`, ERR-003 e UX adiada permanecem intactos. Progresso formal `17/132`, sem crédito por este bloco; status `review` até CI conclusiva.

## M02 / 03.16 — Lady Jocasta e casos reais da biblioteca (2026-12-12)

**Fonte real recuperada**: `data/balance/library-ability-review.json`, 47 registros, todos `analise_proposta`, todos `structuredAbility:null`; **não** tratar como biblioteca oficial nem como autorização de migração. Exemplo canônico de revisão: `Lady Jocasta D'Meer` (ID `d00e296c-4cd3-4f56-8c26-9c29c6999479`, índice 35), característica `ESCUDO DIVINO`, **DOMO DE PLATINA**: "Ao entrar em campo, todos ganham Barreira"; **VOZ DE BAHAMAS**: "Saca Guardião de Platina". Fonte mantém lacunas de vínculo/allegiance, inclusão da própria carta, duração e gatilho de obtenção; nenhuma inferência as preenche.

**Falha funcional comprovada**: o Construtor aceitava estruturalmente a concessão de característica com alvos "todos" sem vínculo de alvo ou informação de inclusão própria, embora o caso real mantenha exatamente essa ambiguidade. `index.html` agora alerta `concessão coletiva: revisar vínculo dos alvos e inclusão da própria carta` somente no caso de `grant.trait` com alvo/cobertura total e valores faltantes. Não escolhe aliado/inimigo, não assume que a própria carta é afetada, não define duração ou o segundo gatilho.

**Teste real N2** em `tests/ability-builder-real-library-0316.test.mjs`: consome diretamente o registro histórico versionado, monta o rascunho DOMO com uma segunda descrição VOZ, verifica `field.enter` e `grant.trait`, exige pendência da concessão coletiva e pendência da categoria da segunda habilidade não classificada, confirma o texto original e `structuredAbility:null`. Também verifica Nimui como outro registro com ressalvas não aprovadas. Nenhuma publicação ou migração de cartas; código `7a826ea38f9ca28064fe5417b715214069f998e5` e fixture `f689f31094e646c6c7595224ff9f6836fe937084`.

**CI N2:** [49024498719](https://github.com/lordsaruman/tharis-doom-manager/actions/runs/49024498719), **completed/success**, com jobs classify, regression (incluindo Chromium) e library/isolated aprovados. Registro conferido na fila central; não constitui homologação formal nem publicação live independente. Regresso histórico do M02 já aprovado e não reexecutado manualmente. **03.16 parcial**, pois validar 47 cartas como habilidades oficiais e a Biblioteca GitHub depende de revisão humana e tarefa externa `LIBRARY-GITHUB-001` com lock Codex; não tocar nessa branch. `STATUS.json` preservado **17/132**, nenhum fechamento de 03.16, regras/coeficientes oficiais, `main`, ERR-003, UX adiada e reservas preservadas.
