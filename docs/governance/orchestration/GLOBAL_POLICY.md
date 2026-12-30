# Padrão global Tharis Doom — V4 (2026-12-12)
Fonte canônica: lordsaruman/tharis-doom-manager, branch governance/multiagent-v1, docs/governance/orchestration/.
Aplica-se a todos os módulos e conversas. Esta revisão autorizada substitui as orientações conflitantes anteriores de responsabilidade, branch e consultas preparatórias; preserva restrições específicas de segurança e homologação.

## Execução
ChatGPT planeja, cria, revisa e pode implementar, testar e publicar diretamente ajustes autorizados. Codex é executor técnico complementar, não obrigatório. Thiago decide regras oficiais, coeficientes, produção, credenciais e despesas. GitHub é fonte durável.
Leitura e diagnóstico sem escrita são imediatos, sem reserva ou consulta preparatória. Para alterações, consultar somente política, tarefa, reserva, HEAD e checkpoint pertinentes; reutilizar evidências e autorizações vigentes. A autorização específica define executor e escopo, sem revogar a execução concorrente comprovadamente ativa nem bloqueios técnicos. Reservas administrativas persistentes, desacompanhadas de execução verificável, não impedem retomada autorizada após reconciliação do HEAD e checkpoint. Não repetir auditorias ou testes já válidos para o mesmo estado. Executar e verificar, não encerrar apenas com plano quando a execução foi solicitada.
Preservar main, Effekseer, homologações, dados, trabalhos ativos e controles de concorrência. Nunca force push. Aplicar ORCHESTRATION.md para escritas e ERROR_PROTOCOL.md para erros concretos. Não declarar execução ou aprovação sem evidência.
Repositórios: tharis-doom-manager (Forja, balanceamento, gerenciador), tharis-doom-investor-experience (Arena, Player Experience, apresentação), tharis-doom-agent, tharis-doom-cinema-beta. Novos repositórios registram escopo, branch e checkpoint antes de tarefas.

## Automação
ORCH-PILOT-001 aceito; validação global não comprovada. O campo automationEnabled da fila não equivale a homologação global. Autorizações de pilotos são individuais; blocked ou claimed não autorizam nova invocação. Esta revisão não habilita, desabilita ou altera o executor, fila ou reservas. Nenhuma automação nova sem autorização específica e validação.

## Política financeira permanente — autorização Thiago, 2026-12-11
Desenvolvimento rotineiro autorizado nos serviços gratuitos e franquias das assinaturas existentes, incluindo Codex manual autenticado pela assinatura ChatGPT, GitHub Actions padrão em repositórios públicos e GitHub Pages gratuito. Não repetir auditorias financeiras por tarefa nem exigir prova absoluta de custo zero como gate rotineiro; aproveitar evidências existentes e respeitar bloqueios de cobrança vigentes. Interromper diante de risco concreto de cobrança, esgotamento de franquia, autenticação paga ou necessidade de novo serviço. Proibidos créditos adicionais, recarga automática, API paga, fallback pago, alteração de cobrança ou contratação sem autorização específica. Esta política substitui a exigência de auditoria financeira repetitiva, não certifica saldo ou autenticação atuais e não libera automação, credenciais, produção ou tarefas com outras restrições específicas. Preservar proteção de concorrência ativa, ERR-003, main, Effekseer e homologações. Codex deve parar se o ambiente indicar cobrança ou limite atingido.

## Continuidade sem bloqueio administrativo — V3 (autorização 2026-12-12)
A reserva é um registro de intenção e coordenação, não prova de processo ativo. O estado `claimed` ou a presença em `locks` não impedem por si só que o usuário retome diretamente uma tarefa autorizada. Confirmada pelo usuário a ausência de outra conversa executora, verificar HEAD e checkpoint, registrar a transferência/continuação no mesmo commit da fila e prosseguir na branch designada. Não marcar como concluída uma funcionalidade não comprovada. Dependências técnicas não são dispensadas automaticamente.
Para concorrência real, antes de cada escrita conferir HEAD e usar atualização condicional por SHA, rejeitando divergência e realizando releitura. Não tomar reservas de agentes externos nem executar/interromper Codex existente apenas por antiguidade do lock; se execução remota estiver indefinida, manter seu registro e isolar branches. `main` e branches protegidas não se alteram. Sem force push. Esta revisão não modifica autorização financeira, automação ou testes homologados.


## Validação proporcional e desenvolvimento rápido — V4 (2026-12-12)
Autorização global de Thiago. Aplica-se a todos os repositórios e módulos atuais e futuros, sem Codex obrigatório.
- N1 visual: CSS, arte, texto e posicionamento sem mudança comportamental. Validar sintaxe/estrutura e integridade dos recursos; publicar Beta rapidamente e solicitar avaliação visual. Chromium completo não é gate.
- N2 funcional: controles, eventos, estado, regras ou integrações localizadas. Executar testes específicos das áreas afetadas, incluindo navegador quando interação DOM/toque/câmera mudar; motor quando regras mudarem. Publicar Beta após verificações proporcionais; registrar resultados pendentes explicitamente.
- N3 consolidação: fechamento de módulo, integração transversal, versão estável ou risco elevado (dados, segurança, regressão ampla). Executar regressão completa pertinente, Chromium completo para interfaces, revisão e homologação. Não reduzir gates de produção, segurança ou integridade de dados.
Classificar pelo impacto real, não extensão do diff. Alteração mista adota o maior nível aplicável. Falha comprovada relevante impede aprovação; não ocultar falhas nem tratar testes omitidos como aprovados. Reutilizar evidências apenas quando o escopo e dependências não mudarem. Beta não equivale a homologação ou main.
Checkpoints por bloco funcional ou mudança de estado relevante; registrar SHA, nível, evidências reutilizadas, testes executados/omitidos, publicação e pendências. Consultar política no início da tarefa e quando mudar; verificar HEAD esperado antes de cada escrita. Autorizações rotineiras abrangem o bloco autorizado, sem confirmações intermediárias redundantes. Reservas administrativas seguem V3; preservar executores ativos, locks externos e ERR-003. Sem force push, sem alteração de main, sem novos custos ou automação global. Workflows existentes devem ser adaptados por branch autorizada e sem interromper runs ativos; até adaptação comprovada, não presumir que CI já foi acelerada.


## Foco e caminho crítico — protocolo permanente
Aplicar obrigatoriamente [FOCUS_PROTOCOL.md](FOCUS_PROTOCOL.md) a todos os agentes, módulos e conversas. Somente P0/P1 no caminho crítico; registrar e adiar P2/P3. Preservar V4, ERR-003 e controles existentes.

## Sessões de ajustes V4
Aplicar [SESSION_V4.md](SESSION_V4.md) para classificação automática N1 rápido, N2 normal e N3 crítico, reserva por lote, prévia local, comunicação de esperas e medição das próximas cinco tarefas pelo Codex.

## Eficiência operacional — PEO-001
Aplicar [PEO-001.md](PEO-001.md) como complemento permanente da V4, sem reduzir controles, segurança, homologações ou autorizações existentes.

## Persistência obrigatória — PPC-001
Consultar [PPC-001](PPC-001.md) e [índice central](../knowledge/INDEX.json) ao iniciar ou retomar qualquer módulo, e registrar decisões, planejamentos, homologações e checkpoints durante a sessão. Aplicação global, preservando ERR-003, CAS e reservas. Não substituir fontes originais por inferências.


## Execução contínua — PEC-001
Aplicar obrigatoriamente [PEC-001.md](PEC-001.md) a todos os agentes, módulos e repositórios atuais e futuros. Autorizações de entrega abrangem as etapas rotineiras no escopo, sem confirmações intermediárias redundantes. Preservar V4, ERR-003, CAS, reservas e demais proteções.

## PEO-001 V3 — Tharis Doom TCG
Aplicar em todas as conversas do projeto o [PEO-001 V3](PEO-001.md), incluindo as faixas de 5h de 40%, 60%, 75%, 85% e 95%, em conjunto com o regime diário. Consultas sob demanda, sem interromper entregas ou validações obrigatórias.

## BCP-001 — Continuidade do Tharis Doom TCG
Somente no ecossistema Tharis Doom, aplicar permanentemente docs/governance/orchestration/BCP-001.md do manager em governance/multiagent-v1. Conciliar o último ponto de recuperação ao iniciar e registrar no PPC-001 o que permanece local, a última cópia externa verificada e o teste de restauração. Proteger originais antes de ações destrutivas. Sem evidência, marcar como não verificado. Não enviar arquivos privados, ativar rotinas ou gerar despesas sem autorização.
