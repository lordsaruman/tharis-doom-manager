# Retomada modular
Ler AGENTS.md, README.md, STATUS.json, CONTRACTS.md e checkpoint ativo; conferir HEAD e commits posteriores. Consultar fontes vigentes. Registrar intenção antes de editar e SHA/testes/pendências depois. Atualizar STATUS e checkpoint juntos; reconciliar divergências com ../balance/STATUS.json. Histórico integral em ../balance/HANDOFF.md. Um incremento por ciclo; não pedir confirmação salvo necessidade. Não declarar testes não executados. Se conversa encerrar, nova conversa recupera estes arquivos. Não alterar main ou produção.

## Fase D — 2026-12-10
Ponte opcional para motor experimental existente com fallback inline sem alteração comportamental intencional. Verificar o loader em navegador; variante secundária divergente permanece intocada. Checkpoint M03 detalha mudanças, verificações e pendências. Estado formal 17/132; próxima extração: PC/PH.

## Fase D — incremento 2
PC/PH: quatro funções puras extraídas para src/balance/power-aggregators.mjs; loader ampliado e fallback legado preservado. Testes Node adicionados (execução pendente); equivalência textual verificada. Próximo: executar regressões e validar carregamento real antes de remover fallback. HTML secundário intocado; 17/132.
