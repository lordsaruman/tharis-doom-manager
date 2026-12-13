# ID-06 — Migração Firebase (bloco 01: identidade e notificações)

Base: 4662079728f0b5e1c28b05f782aa264d8c416f4b (Beta). Nível N3: integração transversal exigida, **não concluída**.
Governança: V4, ERR-003, nenhuma reserva ID-06 na fila canônica na consulta de 2026-12-13. IDs 04 e 05 preservados.
Mudança: leitor Firebase de notificações por caminho identityProfiles/{uid}/notifications, sem publicações e sem privilégios Supabase; status do serviço reflete erros de leitura.
A infraestrutura real de regras Firestore e Storage não existe neste repositório; publicação de regras, migração do histórico, edição de identidade, saldo, Loja, aprovação, Biblioteca, Decks, Desenvolvimento e Economia dependem de contrato autorizado e validação remota. Não habilitar escrita no cliente sem regras e validação N3.
Auditoria index.html (base): cloudUser 217, isStaff 59, isAdmin 58, sb.from 106. Painel "Cartas pendentes" usa valor e aviso fixos, sem fluxo migrado. Loja usa manager_settings e storefront_public; notificações antigas usam staff_notifications; autenticação herdada de Supabase ainda opera separadamente.
A interface original, GitHub admin publication e Forja permanecem sem mudança. Teste do bloco: Chromium identity-profile-browser, com fixture document owner notifications. Testes de backend reais, autorização e dados históricos: não executados/sem acesso. Não marcar ID-06 como concluído.
Próxima entrega P0: estabelecer regras Firestore/Storage e endpoints confiáveis para migração segura de dados e funções; depois integrar cada módulo e executar N3 real antes da Beta completa.
