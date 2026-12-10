# Homologação doméstica da Forja

Base validada em CI: f185d49c65c05fccecf93df809af6d07468d5741. Usar versão atual da branch preview/ajustes-gerenciador. Não sobrescrever rascunhos existentes: usar perfil de navegador separado ou janela privada, sem exportar nem salvar na biblioteca.

1. Iniciar o gerenciador pelo atalho habitual e abrir a Forja do Mestre.
2. Confirmar abertura e navegação nas nove etapas.
3. Em rascunho descartável, escolher Criatura, Ataque 3, Defesa 3, Vida 3, custo previsto 7. Cadastrar uma característica e uma habilidade textual; atribuir PC 2, PH 3, PS 0, PE 0, PL 0.
4. Confirmar PB 9, PT 14, custo sugerido 4 e custo previsto 7 intacto.
5. Alterar descrição da habilidade e confirmar PH pendente até reavaliação.
6. No console do navegador, consultar `Boolean(window.TharisExperimentalPower)`; esperado true. Não executar comandos que modifiquem dados.
7. Fechar rascunho descartável sem exportar. Informar resultados e eventuais erros. Fallback já validado em CI; não precisa bloquear recursos no ambiente doméstico.

Não homologar automaticamente. Biblioteca real e Lady Jocastha continuam em validação própria.

## Confirmação do operador — 10/12/2026
Seis testes domésticos aprovados conforme relato do operador; sem discriminação individual ou confirmação adicional do loader.

## E.02 — confirmação do loader doméstico
Atualize a branch de desenvolvimento pelo procedimento habitual, abra a Forja do Mestre, recarregue a página e abra o console do navegador (F12). Execute `typeof window.TharisExperimentalPower?.mountExperimentalPanel`. Resultado esperado: `function`. Na etapa 04, execute `typeof document.querySelector('[data-experimental-panel]')?.refreshExperimental`. Esperado: `function`. Informe ambos os resultados; se o primeiro retornar `undefined`, não remova o fallback e investigue a entrega dos arquivos .mjs. Não é necessário fornecer token ou dados privados.

## E.02 — confirmação doméstica
Captura do operador confirma typeof window.TharisExperimentalPower?.mountExperimentalPanel === 'function' após correção do manifesto. Erro 404 do loader ausente; dois 404 de molduras permanecem. Segundo comando refreshExperimental na etapa 04 ainda não demonstrado. Não homologar E.02 integralmente antes dessa confirmação.

## E.02 homologada / E.03 iniciada
Operador confirmou segundo comando refreshExperimental retornando function; loader confirmado anteriormente por captura. E.02 concluída. E.03 adiciona regressão de reconstrução do painel ao navegar entre etapas, preservando PC/PH/PS/PE/PL, PT e custo manual em modo modular e fallback. Fixture sintética sem acesso ao banco doméstico; persistência entre sessões e biblioteca real ainda não homologadas. Aguardar CI. Dois 404 de molduras permanecem fora do escopo. 17/132.

## E.03–E.05 concluídas / E.06 iniciada
CI 48567107375 concluída com sucesso (31 JS, 11 contratos, Chromium isolado e HTML integral). O teste integral inclui salvar IndexedDB, recarregar e reabrir rascunho em ambos os modos. E.03 concluída no escopo local sintético; E.04 contrato documentado e validado; E.05 consolidação documental. E.06 revisão de liberação iniciada. Próxima atividade funcional M03 04.4 PS, sem inventar coeficientes; M02 biblioteca real/Lady Jocastha e persistência remota permanecem pendentes, assim como dois 404 de molduras. Fallback mantido. 17/132 inalterado. Branch preview/ajustes-gerenciador; não alterar main.
