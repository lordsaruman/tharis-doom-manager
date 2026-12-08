# Balanceamento — Etapa 00
Estado: homologação parcial, não aprovada.
Fontes: índice v0.2, manual de balanceamento v0.2, matriz experimental, especificação técnica v0.2. PB=A+D+V experimental; demais componentes nulos.
Criados modules/balance/power-engine.mjs e tests/balance/power-engine.test.mjs. Node 22: cinco testes locais aprovados; Chromium/Playwright: teste básico de clique aprovado, não teste da Forja.
index.html blob 5aa9c7d08f221f49c076dc4196566ba23918dbe8 e HTML legado blob 751a9b3267dfed680208d8401538c551faac0fe2 divergem; preservar ambos até identificar implantação real. server.js ausente na branch. Clone direto bloqueado por DNS; conector GitHub funciona.
Arquitetura: motor puro, contrato JSON versionado, adaptadores local e Supabase separados, preservar IDs e campos desconhecidos. Aprovação no servidor, RLS e permissões a validar em ambiente de teste. Nenhuma alteração no Supabase ou main.
Próximo: obter cópia executável integral da branch, validar dependências e HTML ativo, integrar PB em ambiente isolado, testar atualização, rascunhos, Artesão e reversão. Não iniciar etapas seguintes antes de homologação. Roadmap original de 132 subetapas permanece proposta; entregas independentes conforme auditoria.

## Retomada 08/12/2026
HEAD conferido 14629c55e1925870ed2808bd311359a833910637. Fontes v0.2 e manual V4.5 reabertos. Node 22: 5/5 testes repetidos; hashes locais correspondem aos blobs publicados. Git ls-remote falhou por DNS. Intenção: criar prova isolada de adaptador de dados da Forja e validar sem modificar HTML principal divergente. Não declarar homologação integral.
