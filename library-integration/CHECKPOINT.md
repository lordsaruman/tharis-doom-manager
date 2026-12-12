# LIBRARY-GITHUB-001

## Acesso e fluxo da Forja
O acesso de gravação usa sessão GitHub em memória, checa a identidade e a permissão do repositório e mantém as permissões do restante do Gerenciador separadas. A gravação exige confirmação explícita, restringe os dados publicados e relê a carta pela revisão resultante antes de atualizar a Biblioteca local. Rascunhos privados ficam no fluxo existente. Falhas mantêm o rascunho e impedem confirmação de sucesso.

Evidências anteriores reutilizadas: 49022909065 (leitura) e 49023172297 (adaptador). A prova real escreveu exclusivamente carta e catálogo sintéticos em `codex/library-github-001-synthetic`, commit `f0f2a296a4abfcb3abfbf60556b18c4354418e83`. Os dois arquivos foram relidos pelo conector GitHub autenticado. A branch pública de catálogo `preview/library-v1` conservou o HEAD 8f531f452c331a17b786382c984b9c627bd821c2. A prova remota atesta a identidade do conector. A interação de sessão do navegador foi exercitada com credencial sintética.

## Migração e gates
Inventário atual somente leitura: 47 aprovadas, 47 IDs estáveis, 33 referências locais válidas, 14 sem arte e zero publicadas. Fingerprint de entrada 311e9414ef5f3f12b5b7b0d9d83d5c8b4e030f13181e91c208d96b6b081f3c4d. A migração deve recuperar as 14 fontes, usar as artes originais e as molduras aprovadas do Gerenciador, validar render e fidelidade em resolução final e enviar cartas e catálogo em uma única atualização condicional. Conferir ID, estatísticas, ilustração, moldura, modos e exclusão de dados de equipe por carta. Preservar SQLite e fontes até conferência do lote completo.

A Arena permanece reservada por PE-ARENA-DYNAMIC-STATS-001. Beta depende do catálogo aprovado e da integração Arena, com validação N3 do conjunto. Nenhuma carta real foi publicada nesta etapa.

## Arquivos grandes e Carta Pronta

O Manager grava arte principal, Campo e fonte opcional em blobs binários endereçados por SHA-256. O cartão mantém referências pequenas. O catálogo, envelope e referências aos blobs entram no mesmo commit, com verificação do HEAD e publicação sem force push. A leitura pelo commit exato valida os bytes antes de reabrir. Envelopes legados com imagens incorporadas continuam válidos. O teto local é 16 MiB por imagem.

O caminho de edição restaura o modo Carta Pronta a partir do registro. O salvamento mantém a imagem pronta e o Campo já existente. Uma nova composição de Campo exige fonte própria quando o modo é Carta Pronta.

Validação focalizada: 43/43 imagens do lote privado idênticas, incluindo os 27 envelopes acima do limite anterior. Cinco edições e salvamentos de cartas prontas preservaram modo, ID e imagem. A fixture do adaptador testa o blob binário acima de 1 MB, leitura pública e autenticada pela revisão exata e rejeição após adulteração dos bytes. GitHub foi simulado nos testes, sem publicação de cartas. Quatro fontes ausentes seguem adiadas.
