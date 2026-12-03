# Protocolo Oficial de Desenvolvimento Visual — Tharis Doom v1.1

Status: aprovado pelo responsável do projeto em 03/12/2026. Aplicação obrigatória a todas as interfaces novas e revisões visuais, em qualquer conversa ou fluxo de trabalho.

## Etapas sequenciais
| Etapa | Nome | Entrega e critério de conclusão |
|---|---|---|
| 00 | Validação da Matriz Visual | Criar ou selecionar referência visual, respeitar a identidade global, identificar versão e obter aprovação explícita do responsável. Armazenar a referência no repositório e vinculá-la à interface. |
| 01 | Planejamento estrutural | Definir distribuição de painéis, botões, banners, menus e áreas de interação. |
| 02 | Prototipagem em CSS | Construir diretamente no gerenciador com superfícies estilizadas, bordas, cores e texturas provisórias. |
| 03 | Implementação funcional | Configurar todos os botões, permissões, formulários e interações antes da produção artística. |
| 04 | Ajustes de proporção | Validar dimensões, alinhamentos, espaçamentos, textos e comportamento em diferentes resoluções. |
| 05 | Aprovação estrutural | O responsável testa e aprova explicitamente a interface funcional no gerenciador. Marco obrigatório antes da produção artística. |
| 06 | Mapeamento artístico | Catalogar artes necessárias, dimensões exatas, proporções, transparências e áreas úteis. |
| 07 | Produção artística | Gerar imagens especificamente para os espaços aprovados. |
| 08 | Implantação artística | Substituir superfícies provisórias por artes definitivas sem alterar a estrutura aprovada. |
| 09 | Animações e acabamento | Adicionar iluminação, partículas, movimentos e efeitos de interação, respeitando desempenho e movimento reduzido. |
| 10 | Validação final | Conferir fidelidade à matriz aprovada, desempenho, responsividade e funcionamento; obter aprovação final. |

## Regras obrigatórias
- Consultar este documento e o registro de progresso antes de qualquer intervenção visual. Identificar a interface, a matriz e a etapa atual.
- Não pular etapas nem presumir aprovação. Registrar evidência explícita dos marcos 00, 05 e 10. Aprovação da matriz não autoriza produção artística definitiva.
- Cada interface possui matriz própria, versionada e vinculada ao registro. Mudanças significativas na proposta exigem nova versão e aprovação da matriz.
- A matriz é referência, nunca uma imagem única usada para simular interface funcional. Textos e dados dinâmicos permanecem separados das artes.
- Durante as etapas 02–05 usar superfícies CSS provisórias; não iniciar mapeamento, produção ou implantação artística definitiva antes do marco 05.
- Não alterar estrutura aprovada durante a implantação artística sem autorização. Se necessário, retornar à etapa estrutural pertinente e obter nova aprovação.
- Preservar permissões, funcionalidades, identidade global e alterações existentes; trabalhar na Preview conforme AGENTS.md.
- Ao concluir cada intervenção, atualizar o registro de progresso, indicar etapas concluídas, testes realizados, pendências e próxima etapa. Não declarar validação sem evidência.
- Quando não houver matriz acessível ou aprovação registrada, informar o impedimento e solicitar a referência/aprovação necessária, sem inventar arquivos ou evidências.

## Registro
Consultar [PROGRESSO_VISUAL.md](PROGRESSO_VISUAL.md). Registrar por interface: matriz e versão, localização da referência, evidências de aprovação, etapa atual, entregas, testes, pendências e próxima ação.
