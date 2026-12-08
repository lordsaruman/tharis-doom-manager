# Manual de balanceamento — v0.2 experimental
## Arquitetura recuperada
PB = A+D+V (pesos iniciais 1:1:1). PC mede características padronizadas; PH efeitos exclusivos; PS interação incremental; PE valor estratégico residual; PL limitações reais. PT = PB+PC+PH+PS+PE−PL (PDF p.112). A matriz anterior usava PE incluindo sinergia e FL como desconto (pp.13–32). Não somar PS ao PE histórico sem retirar a parcela de sinergia. Os coeficientes recuperados estão em 03_Matriz_Poder.json, todos experimentais.
## Calibração proposta
1. Fixar cenários de referência por rodada, posição, custo, adversário e Vida disponível. Comparar criaturas sem efeitos de PB igual, incluindo 4/4/4, 10/1/1, 1/10/1, 1/1/10 (pp.14–15).
2. Medir dano efetivo, retaliação, sobrevivência, ações úteis, pressão sobre castelo e cartas consumidas. Estimar pesos por regressão com validação em partidas não usadas no ajuste. Não assumir equivalência de A/D/V.
3. Medir efeito isolado de cada característica; PC variável conforme atributos, frequência e alvos. Classificadores AUXILIAR, GUARDIÃO, SACRIFÍCIO e EVOLUIR não recebem automaticamente bônus por nome.
4. PH: decompor efeitos, quantidades, frequência, alcance e probabilidade; não descontar a mesma condição em PH e PL. PS = resultado conjunto menos resultado aditivo isolado, na mesma unidade de poder. PE mede somente vantagem residual de tempo, flexibilidade e território não contabilizada.
5. PL: desconto por restrição efetivamente onerosa; sacrifício pode beneficiar o próprio deck. Teto histórico de 30% é hipótese. Não recompensar restrições irrelevantes.
6. Conversão experimental revisada: máximos de PT por custo 1–10 = 3,7,12,17,23,30,38,47,57,68. Para simulação contínua usar primeiro teto >= PT; convenção nova, não aprovada. PT acima de 68 exige revisão; custo zero precisa de orçamento próprio. Não limitar automaticamente a 10.
## Exemplos de diagnóstico
A3/D3/V3 tem PB9; pela curva revisada, sem outros componentes, custo experimental 3. ATIRADOR histórico 1,2+0,2×A daria 1,8 para A3; a regra atual evita retaliação, logo o benefício depende também da Defesa adversária e número de ataques. Não publicar preço a partir deste exemplo. PE original para indicadores 1,2,2,1,0 = 4,6; na fórmula ampliada retirar sinergia de 1,6 antes de acrescentar PS separado. EC histórica = 100×PT/orçamento do custo; acima de 100 sinaliza revisão, não prova desequilíbrio.
## Escalas separadas
Criaturas: atributos e ações. Magias: efeito imediato, alvo, resposta, duração e custo de oportunidade. Itens: duração esperada do portador, vulnerabilidade a silêncio e destruição. Construções: atraso de ativação, ocupação de slot e rendimento. Castelos: Vida, proteção, slots, habilidades e valor ao longo da partida; não aplicar curva de criaturas automaticamente.
## Critério de liberação
Coeficientes aprovados, curva incluindo zero, casos de teste, análise de sensibilidade, comparação por arquétipo e justificativa de exceções. Até lá, calculadora em modo experimental, sem alterar custos oficiais.
