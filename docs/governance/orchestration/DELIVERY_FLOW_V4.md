# Fluxo de entregas funcionais — complemento operacional V4 (2026-12-12)

Esta rotina executa a política V4 existente; **não a substitui**. Fonte: `GLOBAL_POLICY.md`, `ORCHESTRATION.md` e `TASK_QUEUE.json`. Escopo: repositórios e módulos Tharis Doom TCG, com prioridade à Forja funcional e às integrações sem trabalho concorrente.

## Unidade de trabalho

1. **Entrega utilizável** = mudança específica verificável para o usuário, não quantidade de consultas, commits, testes ou subetapas. Definir resultado demonstrável e critério de aceite antes da implementação. Agrupar alterações relacionadas em um bloco.
2. **Diagnóstico mínimo** = ler checkpoint único do módulo, tarefa pertinente, reservas, HEAD e aprovações. Se existe solução comprovada, não recriá-la; apontar lacuna concreta e somente nela atuar. Sem consultas redundantes de governança dentro do mesmo bloco.
3. **Execução coordenada** = preservar `main`, executores e worktrees alheios, ERR-003, processos, versões oficiais e dados; usar CAS com HEAD esperado em cada escrita. Sem tomar tarefas `claimed`/`blocked` ou branches de outros agentes. O status administrativo isolado não implica bloqueio permanente, mas execução concorrente real tem precedência.
4. **Validação proporcional** = N1 para CSS/imagens/textos sem comportamento; N2 para controles/estado/integrações localizadas; N3 para integração de módulo, produção e alterações de maior risco. Reusar resultado aprovado se o escopo e dependências não mudaram. Nunca reduzir os gates N3 aplicáveis.
5. **Checkpoint condensado** = registrar após entrega significativa ou mudança de estado: SHA, o que funciona, evidências reutilizadas, testes novos e omissões justificadas, publicação verificada, pendências de homologação e próxima entrega. Não publicar um commit para cada revisão redundante. Preservar os documentos históricos e contagens oficiais.
6. **Decisão humana separada** = aprovação de regras, coeficientes, custo oficial, publicação em produção, credenciais e gastos não são deduzidos da CI ou homologação visual. Na ausência de decisão, usar apenas apresentação **experimental** explícita e não aplicar valores oficiais.

## Estado de aplicação inicial

- **M03 consolidado** em `docs/forja-mestre/modules/M03-poder/M03-CONSOLIDATED-2026-12-12.md` (branch `preview/ajustes-gerenciador`). Etapas 04.4–04.10 têm critérios técnicos históricos e CIs aprovadas; falta homologação formal e calibração. **Manter 17/132**; nenhum fechamento retroativo nem testes novos para consolidar.
- **Forja / Biblioteca**: salvar/reabrir/modos e molduras já implementados em tasks existentes `review`, sem refazer trabalhos. Completar revisão independente se houver evidência faltante, sem publicar cartas fictícias em dados reais.
- **Arena / Campo**: `PE-ARENA-CREATURE-FIELD-FRAME-001` pertence a outro repositório/branch em revisão. Reconciliar sua própria reserva e publicação; não duplicar consumidor nem interferir no Codex ativo.
- **Próxima entrega independente:** `FORJA-COST-PREVIEW-05-1-001`, status `ready`, sem reserva e sem execução automática. Conectar `src/balance/cost-integration.mjs` existente a uma **prévia experimental e somente leitura** na Forja, mostrando lacunas e requisitos de revisão. Sem aplicar coeficiente, custo oficial ou afetar Arena. N2 somente para integração DOM/estado alterada; publicação Beta comprovada antes de homologação visual.

## Comunicação de continuidade

Cada atualização deve distinguir **implementado / validado / publicado / aceito**, apontar um único próximo resultado concreto e oferecer o link estável do Gerenciador local: http://127.0.0.1:8080/#sector-development (funciona somente com o servidor local ativo). Não declarar operação automática ou monitoramento contínuo sem prova operacional.
