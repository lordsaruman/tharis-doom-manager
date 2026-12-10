# Arquitetura proposta
M01 fornece conhecimento; M02 produz rascunhos; M03 avalia componentes; M04 calcula PT/custo; M05–M08 analisam e simulam; M09 integra; M10 calibra e expande. Extrair gradualmente lógica pura para módulos, manter adaptadores DOM e persistência separados. Código atual permanece em index.html e src/balance/experimental-power.mjs. Não remover código antes de regressão e integração. Dependências futuras são propostas, não APIs implementadas.


## Fase D — extração gradual
`src/balance/experimental-power-loader.mjs` importa o motor puro já existente e publica API congelada em `window.TharisExperimentalPower`. O painel de `index.html` usa a API externa quando disponível, conservando fallback inline original até validação em navegador. O loader não grava dados, não modifica custos oficiais e não acrescenta coeficientes. PC/PH e persistência continuam no HTML. HTML secundário divergente não foi sincronizado por sobrescrita.
