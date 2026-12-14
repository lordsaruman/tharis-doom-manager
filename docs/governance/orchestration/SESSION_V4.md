# Sessões de ajustes • complemento da V4

Thiago autorizou este fluxo em 14/12/2026. Aplicar nos módulos registrados, mantendo atribuições, foco, ERR-003, protocolo visual, controles de concorrência e homologação. O agente classifica pelo maior risco sem pedir ao usuário que escolha um modo.

- **Rápido N1** para texto, CSS, arte ou posição sem efeito funcional. Especificação curta com alvo e resultado observável. Conferir estrutura, sintaxe, recursos e aparência afetada. Mostrar prévia local quando possível. Chromium completo dispensado como gate N1.
- **Normal N2** para comportamento localizado. Somar testes específicos e navegador se mudar interação. Verificar motor quando aplicável.
- **Crítico N3** para regras oficiais, coeficientes, economia, segurança, dados, integração ampla e consolidação. Exigir regressão pertinente, Chromium completo para UI, revisão independente e homologação. Manter autorização humana específica para atos protegidos, inclusive produção, credenciais e custos.

## Uma reserva por lote

1. Confirmar fila, checkpoint, HEAD, escopo e proprietário. Reservar tarefa e branch juntas por SHA vigente da fila. Na mesma sessão aproveitar leituras pelos SHAs dos blobs inalterados e testes com entradas idênticas. Revalidar HEAD remoto, fila, reserva e mudanças locais antes de escrever. Conflito exige releitura. Manter reservas externas.
2. Agrupar pedidos consecutivos no mesmo módulo, escopo e branch sob o mesmo ID. Registrar cada ajuste e evidência no checkpoint do bloco. Ao mudar risco reclassificar e ampliar testes. Para novo escopo ou branch, reconciliar a tarefa antes de prosseguir. Sem expiração automática.
3. Informar a etapa real quando mudar e for útil. Distinguir análise, implementação, testes, pronto localmente, push confirmado, aguardando publicação e URL verificada. Reportar falhas e pendências. Na sessão visual oferecer atualização da página local entre ajustes. Fechar no fim do lote solicitado ou ao concluir o pedido único. Não manter reserva ociosa aguardando pedidos hipotéticos.
4. Publicar Beta uma vez por lote autorizado, respeitando o fluxo do módulo. Em N1 dispensar espera de deploy salvo pedido de verificação ou dependência concreta. Sem evidência marcar publicação pendente. Registrar commit, testes, omissões justificadas, CI e revisão. Liberar somente a própria reserva ao concluir ou confirmar parada. Resultado desconhecido segue ERR-003. Sem autoaprovação, produção ou executor automático.

## Ferramenta local do gerenciador

Node 22+ e Git. Na pasta de desenvolvimento autorizada, usar o caminho absoluto de session.mjs desta branch de governança. Neste computador, a cópia fica em C:\Users\User\tharis-doom-manager\.workflow-v4\docs\governance\orchestration. Verificar versão antes do uso.

- node <caminho> serve — abrir http://127.0.0.1:4173/ e atualizar após cada edição. Ctrl+C encerra. Somente recursos rastreados de tipos permitidos. A página preserva integrações externas. Usar ambiente de teste sem efetuar operações reais.
- node <caminho> check — antes e depois, verificar scripts inline e igualdade binária. Complementar com testes do nível. O verificador cobre o formato atual do gerenciador.
- node <caminho> sync — executar após editar apenas index.html em branch reservada. Revalida e copia se a base era idêntica e o espelho está limpo. Em c7e71191 os HTMLs já divergem. Preservar ambos até reconciliar a necessidade do espelho em escopo próprio.
- node <caminho-do-session.test.mjs> — teste isolado das ferramentas.

## Piloto das próximas cinco tarefas

Codex registra cada uma das próximas cinco tarefas de ajuste deste computador com a mesma cópia da ferramenta. Ao começar executar node <caminho> mark ID analise. A cada transição repetir com codigo, testes, github, deploy, avaliacao ou pausa. Finalizar com fim, inclusive antes de devolver o controle sem espera. Usar IDs distintos por pedido dentro do lote. Contabilizar tempo compartilhado uma única vez. Não incluir esta implantação. Sem coleta automática em segundo plano.

Usar node <caminho> report para consultar .git/session-five.json da cópia de governança. Durações em ms entre marcações, sem texto dos pedidos ou credenciais. Após cinco encerramentos, apresentar a Thiago tempos por etapa, trabalho e esperas separados, gargalo observado, lacunas e recomendação. Não inferir economia sem referência comparável.

## Texto para o projeto do ChatGPT

No Tharis Doom TCG, consulte lordsaruman/tharis-doom-manager na branch governance/multiagent-v1, docs/governance/orchestration/GLOBAL_POLICY.md e SESSION_V4.md. Classifique cada pedido pelo risco, agrupe ajustes visuais compatíveis, especifique critérios curtos e diferencie prévia local, push e publicação verificada. Preserve reservas, homologações e autorizações. Sem acesso à fonte atual, declare a limitação.
