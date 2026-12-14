# ID-06 — Regras Firebase e pré-verificação da migração

Arquivos `firebase/firestore.rules` e `firebase/storage.rules` são **somente propostas, não implantadas**. Nunca substituir regras implantadas sem inspecioná-las e validar no Emulator, pois isso pode interromper o aplicativo existente.

- Firestore: leitura individual de `identityProfiles/{uid}` e `identityProfiles/{uid}/notifications` exige UID de Firebase Auth e email verificado; nenhuma alteração de perfil, notificações, Loja, aprovações, decks, cartas ou economia está autorizada por esse cliente.
- Storage: nenhuma permissão até recuperação e autorização de todos os arquivos e seus vínculos; recursos públicos do GitHub não dependem desse bucket.
- Servidor: funções administrativas, publicações, transferências de ouro e aprovação exigem backend confiável ainda não implementado.

## Pré-verificação offline sem dados privados no GitHub

Execute **somente em ambiente privado**, depois de exportar cópias consistentes por meio autorizado:

`node scripts/verify-legacy-snapshot.mjs SOURCE.json TARGET.json IDENTITY_MAP.json`

Cada snapshot tem formato `{"tables":{"player_profiles":[],"player_wallets":[],"wallet_transactions":[],"staff_notifications":[],"manager_settings":[],"storefront_public":[],"cards":[],"player_decks":[],"development_tasks":[]}}` (arrays preenchidos apenas localmente). O terceiro arquivo mapeia de forma explícita os IDs legados Supabase para os UIDs Firebase, sem inferir vínculos por nome ou e-mail.

O script verifica IDs duplicados, vínculos sem mapeamento e diferenças entre registros com a **mesma chave original**, produz fingerprints SHA-256 e contagens sem expor valores pessoais. Comparação de schemas transformados, imagens, registros relacionados, reversão de importação, permissões e atomicidade ainda precisam de auditoria própria. `safeToStage` nunca significa autorização de migração; `importAuthorized=false` sempre. Os JSONs privados não devem ser publicados nem enviados para este repositório.

### Evidências e impedimentos

Consulta somente leitura confirmou tabelas/colunas de associação da origem Supabase; dados reais, credenciais, imagens e regras Firebase atuais não foram obtidos. Quatro testes unitários offline foram aprovados localmente; nenhum Emulator Firebase ou teste de migração real foi executado. A Beta permanece protegida, sem publicação do ID-06.