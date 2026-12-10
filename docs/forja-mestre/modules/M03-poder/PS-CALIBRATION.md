# PS — Plano experimental de calibração
Fontes: 05_Manual_Balanceamento.md e 08_Mecanicas_Sinergias.md, v0.2. Proposta operacional, não regra aprovada.
1. Fixar referência por rodada, posição, custo, adversário e Vida disponível. Comparar PB igual (4/4/4, 10/1/1, 1/10/1, 1/1/10).
2. Registrar quatro cenários por par, mantendo contexto e métrica comuns; medir dano efetivo, retaliação, sobrevivência, ações úteis, pressão sobre castelo e cartas consumidas. Não somar unidades heterogêneas.
3. Priorizar MULT-ATAQUE + FORTALECER II, MULT-ATAQUE + ATIRADOR, MULT-ATAQUE + DRENAR (proposta de par), ESCUDO DIVINO + REGENERAÇÃO, REABASTECER + CONVOCAR, HERANÇA + SACRIFÍCIO + altar. Registrar regra ID, parâmetros, gatilho, duração, contrajogo, risco e teste. Para três efeitos, medir oito subconjuntos e separar interações de pares da interação de terceira ordem (proposta matemática).
4. Estimar pesos de métricas por regressão, validar em partidas não usadas no ajuste, analisar sensibilidade e arquétipos. Não assumir equivalência A/D/V. Não converter interação em PS até aprovação dos pesos; não converter interação negativa automaticamente em desconto.
5. Auditar dupla contagem PC/PH/PE/PL e PE histórico. Testar ciclos e repetição por turno. Registrar limites explícitos quando exigidos pelas regras.
6. Liberação depende de coeficientes aprovados, curva incluindo zero, casos de teste, sensibilidade, comparação por arquétipo e justificativas de exceções. Nenhum custo oficial alterado.
Próximo incremento: especificar registro de observações e casos de referência com IDs oficiais, sem inventar resultados. Homologação doméstica pendente. CI ampliada 48570764374 ainda em execução na consulta.

## PS.C02 / PS.C03
CI 48570764374 integralmente aprovada. Matriz PS-REFERENCE.json registra quatro perfis PB12, seis famílias de casos com IDs V4.5 e oito métricas operacionais propostas, unidades e direção. Campos desconhecidos null, sem resultados fabricados. C02/C03 definidos documentalmente; fixtures executáveis e coleta pendentes. Comparar quatro cenários por par e oito subconjuntos por trio; fixar contexto, horizonte e política de ação; para métricas de custo inverter interpretação, não somar unidades. Homologação doméstica pendente. 17/132.

## PS.C02–C05 — combate controlado
Fontes 00, 02 V4.5 R03.05/06, R04.02/11/14/15/24/25, 05 e 08 consultadas. Módulo puro ps-controlled-combat.mjs e fixture PS01-FIXTURE.json permitem quatro cenários PS01–03. Defesa atacante 3, Vida alvo 20, custo 3 e política de alvos distintos são escolhas experimentais explícitas. Testes verificam exemplo 15 dano, Vida 2, A9; ATIRADOR e DRENAR, letalidade e interrupção. CI pendente; PS04–06 e demais métricas não implementados. Sem coeficientes, sem integração doméstica nova. 17/132.

## PS04–PS06 — eventos controlados
CI 48572719103: job aprovado, 41 JS, 11 contratos e HTML integral. Fontes 00, 02 V4.5, 05 e 08 reabertas. Novo módulo ps-controlled-events.mjs e PS04-06-FIXTURES.json: PS04 barreira e cura real; PS05 capacidade, convocação paga hipotética, slots e INVESTIDA; PS06 oito subconjuntos, HERANÇA, gatilho SACRIFÍCIO e altar, sem payload inventado. Testes novos pendentes. Não modela resolução do SACRIFÍCIO, pagamento pelo altar, múltiplas rodadas, perfis PB12 ou todas as métricas. Nenhum coeficiente. Homologação doméstica pendente. 17/132.

## Ampliação PB12 e observações temporais
CI 48573259908 aprovado: 46 JS, 11 contratos, Chromium integral. Fontes 00, 02 V4.5, 05 e 08 consultadas diretamente. Novo ps-observation.mjs: quatro perfis PB12, três janelas de turno próprio para PS01–03, oito métricas com política explícita, dano persistente, pagamento integral altar/suprimentos R06.04. Alvos externos roteirizados, sem turno adversário simulado; ações úteis definidas como ação natural com dano positivo, consumo de cartas fornecido externamente, oportunidades de castelo por janela. Ataques ao castelo com efeitos não modelados rejeitados. PS04–06 multi-turno e efeitos completos pendentes; nenhum coeficiente. CI novo pendente, homologação doméstica pendente, 17/132.

## PS04–06 temporal
CI 48574355146: JS, contratos e Chromium isolado aprovados; HTML integral pendente na consulta. Fontes 00, 02 V4.5 R02.02, R04.09/12/19/26/27/28, R06.04, 05 e 08 abertas diretamente. Novo ps-temporal-events.mjs e três testes: eventos adversários roteirizados, persistência de Vida, barreira, ocupação, fonte de suprimentos, mão, estoque e altar. Não é motor de partida: remoções e dano adversário são entradas, cartas jogadas são observações externas, SACRIFÍCIO sem payload, sem simulação completa de ações adversárias ou castelo. Sem coeficientes. CI novo e homologação doméstica pendentes. 17/132.

## Executor experimental unificado
CI 48574355146 e 48574709082 aprovados (50 e 53 JS, respectivamente; 11 contratos e Chromium integral). Consultados 00, 02 V4.5 R02.01–05/R03.01–07, 05, 08 e 13. ps-executor.mjs agrega seis famílias, política scripted-v1, agenda alternada PLANEJADA (não log de execução), 18 métricas com null quando indisponíveis, quatro/oito subconjuntos e interações de pares/trio. Não implementa motor adversário autônomo nem turnos alternados efetivos para PS01–03; eventos PS04–06 continuam roteirizados. Consumo externo não é tratado como medição. Testes novos pendentes. Nenhum coeficiente; 17/132; doméstico pendente.
