# ID-06 — Migração Firebase (bloco 01: identidade e notificações)

Base: 4662079728f0b5e1c28b05f782aa264d8c416f4b (Beta). Nível N3: integração transversal exigida, **não concluída**.
Governança: V4, ERR-003, nenhuma reserva ID-06 na fila canônica na consulta de 2026-12-13. IDs 04 e 05 preservados.
Mudança: leitor Firebase de notificações por caminho identityProfiles/{uid}/notifications, sem publicações e sem privilégios Supabase; status do serviço reflete erros de leitura.
A infraestrutura real de regras Firestore e Storage não existe neste repositório; publicação de regras, migração do histórico, edição de identidade, saldo, Loja, aprovação, Biblioteca, Decks, Desenvolvimento e Economia dependem de contrato autorizado e validação remota. Não habilitar escrita no cliente sem regras e validação N3.
Auditoria index.html (base): cloudUser 217, isStaff 59, isAdmin 58, sb.from 106. Painel "Cartas pendentes" usa valor e aviso fixos, sem fluxo migrado. Loja usa manager_settings e storefront_public; notificações antigas usam staff_notifications; autenticação herdada de Supabase ainda opera separadamente.
A interface original, GitHub admin publication e Forja permanecem sem mudança. Teste do bloco: Chromium identity-profile-browser, com fixture document owner notifications. Testes de backend reais, autorização e dados históricos: não executados/sem acesso. Não marcar ID-06 como concluído.
Próxima entrega P0: estabelecer regras Firestore/Storage e endpoints confiáveis para migração segura de dados e funções; depois integrar cada módulo e executar N3 real antes da Beta completa.

## Bloco 02 — Contrato seguro e pré-verificação de migração (2026-12-13)
Branch isolada PR #3; a Beta permanece em 4662079728f0b5e1c28b05f782aa264d8c416f4b. ID-04, ID-05 e ERR-003 preservados.
Propostas versionadas: firebase/firestore.rules define leitura do próprio identityProfiles/{uid} e notificações apenas com Firebase Auth verificado; demais leituras e TODAS as escritas negadas. firebase/storage.rules nega toda leitura/gravação. **Não implantadas**: verificar regras reais no Firebase antes de substituir qualquer configuração.
scripts/verify-legacy-snapshot.mjs: auditor offline SHA-256 de snapshots privados (9 tabelas) e mapa de UID explícito. Conta registros novos/idênticos/conflitantes e vínculos sem UID, rejeita duplicados, não faz importações, não imprime dados de linhas; relatório sem identificação direta. safeToStage nunca autoriza import.
Origem Supabase: esquema de associação confirmado por SELECT de metadata, sem exportação de registros, sem escrita, sem alteração de RLS ou dados. Não foi verificado um destino Firebase real, export de Storage ou mapeamento legado UID.
Validação local de 4 casos de verificador e contrato: 4/4 passaram (Node 22). CI registrada em .github/workflows/identity-profile-id04.yml, a confirmar após commit. Firebase Emulator, regras implantadas, escrita de perfil, import real, transações de ouro, publicação Loja e aprovação de cartas ainda sem N3; NÃO promover como migração completa.
Próximo P0: inspecionar/validar regras atualmente implantadas em Firebase, obter export privado preservando hashes/vínculos, conferir migração em staging confiável, só então executar importador idempotente com rollback e autorização remota. Nenhum dado privado em GitHub.
