# Validação proporcional V4 — checkpoint de implantação

| Nível | Verificação mínima | Quando subir de nível |
| --- | --- | --- |
| N1 | Verificar diff, estrutura e integridade dos recursos pertinentes. Solicitar revisão visual na Beta quando houver mudança visual. | Dependência de comportamento, dados ou cobertura ambígua. |
| N2 | Executar testes específicos do comportamento alterado. Incluir navegador para DOM, toque ou câmera e motor para regras. | Mudança transversal, risco elevado ou escopo não classificável com segurança. |
| N3 | Executar a regressão completa pertinente e manter gates de segurança, dados, produção e revisão. | Base ausente, histórico divergente ou mudança de classificação não reconhecida seguem o nível conservador. |

Manter um workflow coordenador por branch de entrega. Chamar suítes reutilizáveis e retirar disparos de push redundantes. Preservar os casos de teste e a verificação manual independente quando útil. Registrar SHA, nível, testes executados e omitidos, motivo, deploy e limites do escopo. Usar a política financeira vigente e conservar ERR-003.

## Evidências e escopo por módulo

- Arena, 62d83c1. Run 48992210371: teste específico de câmera no Chromium 1/1, motor omitido por escopo, Pages confirmou o SHA exato. O seletor de câmera desse checkpoint é específico ao SHA de base. A reserva contemporânea PE-ARENA-DYNAMIC-STATS-001 de ChatGPT impediu substituir o seletor na própria branch sem interferir em trabalho ativo. O checkpoint anterior da expansão continua homologado.
- Forja, 3dde09a0eb93af2b9e0f947b6e66331dfe2d76bc. Run 48993144650: classificador N3, regressão completa e fixture isolada passaram. Workflow Pages existente 48993143876 passou. Em repositório temporário, o classificador real retornou N1 para documentação, N2 para ajuste exclusivo do fixture de biblioteca, N3 para HTML, N3 para base ausente. Na Forja, HTML embute comportamento, por isso é conservador. O fixture continua disponível para chamada e execução manual; só o coordenador dispara no push.
- Cinema Beta. O ref de trabalho permanece reservado a CIN-02-BETA. O workflow listado no repositório não estava presente no ref consultado. Nenhuma mudança aplicada.
- Agent. A branch autorizada de governança não contém workflow a adaptar. Nenhum gatilho foi criado.
- Conector GitHub nesta sessão retornou -32001 Unknown tool; acesso e escritas confirmados pela CLI existente. ERR-003 preservado. Sem alteração de executores, credenciais, automações ativas ou cobrança.

## Revisão independente ChatGPT — 2026-12-12

- GOV-V4-TECHNICAL-001: revisão documental e CI concluída; `accepted` para implementação técnica do escopo da Forja. Fonte: commit `3dde09a0eb93af2b9e0f947b6e66331dfe2d76bc`, workflows `48993144650` (classify, regression, isolated: success) e `48993143876` (Pages: success). Sem repetir testes.
- Arena commit `62d83c1f1af010f8121e7770fe2d4af2bb48718e`, run `48992210371`: browser direcionado e publish success; engine skipped por escopo. Classificação da Arena ainda restrita a SHA, sem homologação visual implícita.
- Limites mantidos: Cinema reservado; Agent sem workflow no ref consultado. Não há validação global dos demais módulos nem mudança em main, executores ou ERR-003.
- Próxima atividade após esta revisão: PE-ARENA-INDICATORS-LAYOUT-001. Pedido expresso de adiamento; não implementar até retomada. Prioridade: apenas custo à direita na mão; no campo vida à esquerda, custo à direita, demais atributos abaixo; vincular os orbes à transformação visual de flutuação e testar riscos direcionados.

## PE-ARENA-INDICATORS-LAYOUT-001 — promoção Beta em andamento (2026-12-12)

- Codex: commit `463400df60d51db4cdf138881b57ff6e35a9e5e3`, descendente direto de `62d83c1f1af010f8121e7770fe2d4af2bb48718e`.
- GitHub Actions N2 direcionado `48995781776`: 9/9 Chromium aprovados; engine omitido na execução isolada porque nenhuma regra do jogo foi alterada.
- ChatGPT conferiu refs, diff, logs e fila; atualizou `preview/arena-pve` por CAS (expected HEAD `62d83c1`), confirmou HEAD `463400d` por releitura.
- Publicação iniciada automaticamente pelo workflow `48996132368`, ainda sem conclusão na última consulta. O coordenador existente possui classificação limitada a SHA, portanto executou CI adicional no push; não declarar deploy até Pages sucesso.
- Reserva administrativa `PE-ARENA-DYNAMIC-STATS-001` preservada com owner original e HEAD reconciliado; não remover locks de terceiros, não alterar main ou Effekseer. Homologação visual humana ainda pendente.

## Indicadores Arena — conclusão técnica
Run 48996132368: motor aprovado, Chromium 42/43, Pages não executado. Correção 84223c8 do seletor de brilho; integração ab57e3ef7b708b9ee4ccb91afd9fa06176fbf330. Run 48996766620: classificação V4 aprovada, Chromium 4/4, motor omitido com evidência anterior, Pages aprovado (job 150704018032, pages_build_version igual ao SHA integrado). Tarefa tecnicamente concluída, review humano visual pendente. Reservas preservadas.

Homologação humana: Thiago aprovou explicitamente os seis itens dos indicadores em 2026-12-12. PE-ARENA-INDICATORS-LAYOUT-001 accepted; reservas externas preservadas.

### PE-ARENA-DYNAMIC-STATS-001
Baseline a800763: engine, Chromium and Pages success (48999626591). Catalog 65d8817 and expiry/cost 50fef31 integrated by CAS; final CI pending. Card-specific temporary effect resolution not inferred. Preserve lock and visual acceptance.

### Life indicator correction — PE-ARENA-DYNAMIC-STATS-001
26b1535 integrated by CAS. Negative priority, positive bonus, normal otherwise. User reports traits not working despite previous CI. Cache refresh mitigation; root cause not proven. Official GENERAL II session test and color priority test added; final CI and other official trigger validation pending. Preserve reservation.

### Targeted validation correction
Run 49002915237: 67 engine and 42 browser passed, one swap fixture failed due to versioned session URL. Pages skipped. 7ec8974 corrects fixture and adds official trait/browser CSS test; scoped reuse of passing evidence. Final CI pending.

### Dynamic stats — technical publication
7ec8974: run 49003447451, browser job 150725412792, two targeted tests passed (4.1s); 109 prior passing results reused. Pages job 150725587428 success, pages_build_version exact SHA. Engine skipped by scoped classifier, not rerun. Official traits checked in browser-loaded engine, CSS colors on test element; human real-match and visual acceptance pending. Temporary/cost card-specific resolvers remain pending. Preserve reservations.

### Trait follow-up
6ca0f76: separate test deck and effective inspection stats integrated. GENERAL and layout accepted by user; DEBILITAR reported failing; regeneration not evaluated. UI combat validation and root cause pending; default CI triggered.

### Trait UI validation
49006891668 engine/browser/Pages success. 64ef691 adds targeted official DEBILITAR field clicks and inspection test with seeded field fixture; no motor change. Pending targeted CI and root cause confirmation.

### Impact feedback
8284875: render combat stats at impact callback and floating damage/heal/modifier labels; motor unchanged. Chromium assertion added to existing combat test. CI pending. User observed DEBILITAR working and deferred REGENERAÇÃO acceptance. Parent cb761b0 preserved.

### Impact feedback regression
49010012253: 68 engine and 45 browser passed, one DEBILITAR fixture failure. Enemy logical slot 0 maps to DOM index 5. b25deac corrects fixture and checks identity/life; targeted CI only, publication pending.

### Impact feedback targeted validation
49010561026: one Chromium test passed (2.8s), 113 previous passes reused. Publication in_progress. Human visual acceptance pending; regeneration deferred.

### Impact feedback publication
49010561026 Pages job 150748671585 succeeded for b25deac1d1b86d0ae95b3079155e64f57746a50b. 114 checks approved across two runs; no additional tests. Technical checkpoint complete; visual acceptance pending and regeneration deferred. Reservations preserved.

### Consolidated visual effects
3329740: six visual changes, engine unchanged. User confirmed REGENERAÇÃO in real match. Scoped browser validation pending. CSS pulses are initial visual prototypes; heal event has no source and modifier origin creature is not recorded. Preserve reservations and prior 114 passing checks.

### Visual effects validation
49013903700: six targeted Chromium tests passed in 37.9s; engine skipped, prior 114 historical passes retained. Pages in_progress. Human visual acceptance remains pending.

### Visual effects Beta publication
49013903700 Pages job 150759851824 succeeded for 3329740aefa039658a57f3fb19c3e7ee02ee7f9a. Six targeted tests passed, 114 historical passes retained. No additional tests. Technical checkpoint complete; six visual items awaiting human acceptance. Reservations preserved.

### Combat forecast and shadow refinement
22bb4610fac07735be81b1fa8983f14ae3ddedb3: R05.02 protected inspection, isolated engine attack forecast and layered mist. Engine unchanged; INFILTRAR exception pending. Targeted browser validation pending; prior evidence preserved.

### Combat forecast Beta publication
49015380108: six targeted Chromium tests passed (36.2s), engine skipped, prior 120 historical passes retained. Pages job 150764615313 succeeded for 22bb4610fac07735be81b1fa8983f14ae3ddedb3. Technical checkpoint complete; visual acceptance pending for PROTEGIDO, forecast and SOMBRA. INFILTRAR exception and touch forecast remain pending. No additional tests or Codex. Reservations preserved.

### Forecast refinement
User accepted PROTEGIDO, forecast and SOMBRA from 22bb461. 403299580ad999a6200632b6af6269a3ed8eaf22 adds forecast styling, swap confirmation with state revalidation, official SOMBRAS description. Targeted browser validation pending. Engine unchanged; prior evidence retained.

### Forecast refinement — N2 validation and Beta publication (2026-12-12)
Commit `403299580ad999a6200632b6af6269a3ed8eaf22` on `preview/arena-pve`: run `49017654682` completed `success` (attempt 1, 2026-12-12 19:42:29 UTC). `classify` success (job 150771486329), `browser / chromium` success (job 150771536257), `publish` success with `deploy-pages@v4` (job 150771698868), `engine` skipped by scoped workflow (job 150771537572); existing engine evidence reused, no engine modifications. Scope: crossed swords/combat forecast colors and attacker outcome; confirmation of allied swap; official SOMBRAS inspection. GitHub branch HEAD reread equals this commit. N2 technical and Beta publication gates satisfied; human visual homologation remains pending. INFILTRAR and touch forecast remain out of scope. No Codex, no repeated tests, main/Effekseer preserved. Task remains `review`; reservation not released.

### Forecast refinement — human homologation (2026-12-12)
Thiago explicitly accepted all three refinements of `403299580ad999a6200632b6af6269a3ed8eaf22`: forecast styling and attacker outcome, allied swap confirmation, official SOMBRAS inspection. N2 run 49017654682 and Beta deployment evidence reused. This package is accepted and checkpoint closed. Parent PE-ARENA-DYNAMIC-STATS-001 remains in review; INFILTRAR and touch forecast remain pending. Existing reservations preserved; no code changes, repeated tests or Codex.
