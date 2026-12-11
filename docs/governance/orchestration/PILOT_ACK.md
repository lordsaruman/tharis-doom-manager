# ORCH-PILOT-001

Executado por Codex em 2026-12-10. Protocolo e fila central lidos em `governance/multiagent-v1`. Reserva registrada no commit `317ecd98bae997dbebb6fe52bc642899207be6ff`.

Teste executado em um Git worktree independente no commit base `65f33df1ec7a49a2d5ab2997322188fdc72fde00`, com Node.js `v26.14.0`. O SHA do commit deste registro consta na evidência da fila central.

Comando `node --test docs/governance/orchestration/queue.test.mjs` (código de saída 0).

```text
✔ exclusive claim and immutable input (0.8796ms)
✔ independent approval binds evidence and human gate (0.246ms)
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 71.1
```

O workflow de regressão da Forja dispara por push em `preview/ajustes-gerenciador`. A evidência deste piloto é o teste local acima.
