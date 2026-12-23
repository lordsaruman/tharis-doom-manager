# CBT-002 — Consolidação final homologada
Data: 2026-12-23. Autor da homologação: Thiago. Planejamento conceitual encerrado; implementação e testes pendentes.
## Aprovação literal
Homologo as seguintes propostas finais de CBT-002:
Simultaneidade por esgotamento: Se ambos os jogadores esgotarem seus recursos na mesma resolução, a partida termina empatada.
Condições mistas: Se um jogador perder o castelo e o outro esgotar seus recursos na mesma resolução, a partida termina empatada.
Igualdade entre condições de derrota: Nenhuma das duas condições padrão possui prioridade sobre a outra.
Momento de verificação: Após a resolução completa da ação e de seus efeitos obrigatórios, antes da próxima ação independente.
Efeitos automáticos: Verificar também após a resolução dos efeitos de início e encerramento de turnos e rodadas.
Encerramento definitivo: Após a confirmação do resultado, nenhuma nova ação de combate poderá ser executada.
Desistência voluntária: O jogador que desistir será imediatamente derrotado.
Limite de rodadas: Não estabelecer um limite máximo de rodadas nesta primeira versão.
Consolide e encerre o planejamento conceitual de CBT-002. Registre conforme PPC-001 e preserve ERR-003.
## Regras consolidadas
Derrota por destruição do castelo ou esgotamento definitivo de recursos; nenhuma prioridade entre ambas. No ponto de verificação, avaliar ambos os jogadores no mesmo estado resolvido: nenhum derrotado continua; um derrotado dá vitória ao outro; ambos derrotados empatam, inclusive destruição simultânea dos castelos, esgotamento simultâneo ou condições mistas. Desistência voluntária é derrota imediata. Não há limite máximo de rodadas na V1.
Esgotamento: baralho e mão vazios e ausência de recurso válido em campo ou habilidade ativa do castelo. Conforme CBT-002-001, se restar exclusivamente criatura atordoada, magia rápida preparada, construção com efeito passivo ou habilidade ativa do castelo, continua; construção sem efeito utilizável não impede derrota. Criatura disponível também impede derrota. Ausência temporária de ações ou suprimentos não equivale a esgotamento. 
Verificar após resolução completa da ação e efeitos obrigatórios, antes da próxima ação independente, e após efeitos automáticos de início/fim de turno e rodada. Resultado terminal impede novas ações de combate. Registrar motivo(s), rodada, turno e eventos causais nas Crônicas da Batalha conforme COMBAT-V1.
## Critérios de aceitação para implementação futura
Testar vitória/derrota por cada condição, empate por ambas e condições mistas nas duas direções, dupla condição no mesmo jogador, cinco exceções homologadas, baralho/mão vazios isoladamente, falta temporária de ações, recuperação de criatura por efeito obrigatório antes da verificação, efeitos automáticos, ações posteriores rejeitadas, desistência imediata e ausência de limite artificial. Validar resultado único e registro cronológico em PvE/PvP. Critérios técnicos propostos, não testes executados.
## Relações e limites
Complementa COMBAT-V1 (c3564ec33aad780c636ad6d1dad8504b95494f08), CBT-001-002 (8a56dc94f463a2f069ec7fb1ae3e9ea7e3307ffe) e CBT-002-001 (3d97e30435945303051d0b93178cc4e8625df44e); prevalece sobre propostas conflitantes relativas ao encerramento. Preservar registros históricos. Vida/Defesa pertencem a CBT-001; reconexão, abandono, timeout, anulação técnica e ciclos infinitos não homologados nesta decisão; semântica de recuperação de castelo destruído e efeitos pendentes especiais pertence à especificação do motor, sem reabrir as regras homologadas. Atualização do manual consolidado pendente.
## Checkpoint
Base 3d97e30435945303051d0b93178cc4e8625df44e; fila blob 6181a431a8c075fae36615a5ea8168baf95efde5; sem reserva conflitante observada. Sem alterações de código, fila, reservas, main, ERR-003 ou automação. Próxima ação: CBT-001 atributos experimentais do castelo. Nenhuma implementação, teste funcional ou publicação de jogo realizada.
