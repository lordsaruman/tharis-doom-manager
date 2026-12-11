# TRANSPORT-001 — independent review of definitive offline integration
Date 2026-12-11. Reviewed commit: `758a8ac292ae98c18d550306ea57544df88e3e8d` on `governance/transport-pilot`.
Decision: **conditional technical acceptance for offline code change; task remains review, human homologation and activation NOT approved**.

## GitHub verification
- Commit files: `core.mjs`, `review.test.mjs`, `INTEGRATION.md`, `INTEGRATION.tap`. No modifications to `transport.mjs` or `github.mjs`.
- The exact integrated `core.mjs` was reproduced locally from GitHub connector content; Git blob `c0130b7199bcadd9032337db25fb475045fd9ae8` and SHA-256 `421a49a58497ea2f36f4a36a03e1f17a500b3e0fb1ba5b3b8877870cd53c20f8` matched the published file and report.
- Reviewed all 5 module/test files and the published `INTEGRATION.tap` and `INTEGRATION.md` via GitHub. Original 7 tests remain in `transport.test.mjs`; additional 6 live integration tests in `review.test.mjs`. The historical-original-code rejection test was replaced with a test of current same-branch review and invalid alternate commit behavior; report transparently discloses this.
- Windows Node 26.14.0 run **reported by Codex**, not independently rerun on Windows: `node --test --test-concurrency=1 --test-reporter=tap transport.test.mjs review.test.mjs`, TAP 13/13, 0 failed/skipped, duration 586.7339 ms, exit 0 according to INTEGRATION.md.
- GitHub workflow checks for integration SHA: push runs 0, pull_request runs 0; no claim of CI success.
- Current central queue: TRANSPORT-001 state review, automationEnabled false, no locks at read; isolated queue automationEnabled false, no locks; AUTO-PROBE-001 blocked.
## Independently executed verification
On ChatGPT Linux Node v22.16.0, exact GitHub-integrated core.mjs (matching Git blob and SHA-256) tested using independent `node:test` fixtures, command `node --test --test-concurrency=1 --test-reporter=tap independent.test.mjs`. Result **7/7 passed, 0 failed, exit 0, 127.456164 ms**. Cases:
1. Matching same-branch review reservation accepted without commit.
2. Alternate review branch accepted only with matching ID/repository, explicit evidence branch and valid SHA.
3. Missing evidence SHA, invalid SHA, or missing evidence branch rejected.
4. Unrelated branch and non-review alternate reservation rejected.
5. Cross-repository lock rejected.
6. Duplicate reservations for the same target rejected.
7. AUTO-PROBE-001 not emitted as a notification.
This was independent validation of `core.mjs`, **not** an independent rerun of the full 13-test transport suite or a Windows execution. The original 13-case TAP is published by Codex.
## Review conclusions
- Change confined to reservation predicate and regression tests; preserve previous fsync, atomic rename, writer lock, outbox and network allowlist implementation by unchanged Git blob hashes.
- No hardening, scheduler, model call or real transport request performed during review.
- The original execution order required **both sequential and parallel** 13-case runs. Integration evidence shows sequential only. Previously reported parallel performance runs used a pre-integration offline diagnostic package, not this integrated commit. Require a parallel fixture-only 13-case run and published TAP to meet the full acceptance checklist; do not treat earlier runs as substitution.
- No independent Windows end-to-end authenticated validation; historical 64-second slowdown cause still undetermined.
- Do not enable central or isolated automation, launch a live pilot, merge main, or grant human homologation. Keep state review.

## Parallel offline gate closure — 2026-12-11
- GitHub connector fetched the published `TRANSPORT-001-PARALLEL-758a8ac.tap` at commit `336553313918c1bdec03d71e0d944d7ed0746c7f`, blob SHA `0b5d136c691565ddb8d316c26f91f56cfd092fd6`. All 13 subtests are marked `ok`; footer reports 13 passed, zero failed/cancelled/skipped/todo, duration 209.8873 ms.
- Canonical queue records Windows Node v26.14.0, `node --test --test-concurrency=2 --test-reporter=tap transport.test.mjs review.test.mjs`, exit 0, fixture-only, five verified Git blobs, and tested commit `758a8ac292ae98c18d550306ea57544df88e3e8d`. Execution was reported by Codex, not independently rerun on Windows by ChatGPT.
- Checkpoint commit `6f49964d48420e57a30363f73a8a581bbce4f682` and queue commit `02407bab5603845e8cb754fa240f61e20c0143ef` verified as updates exclusively to the expected files; queue at review read remains automationEnabled=false, TRANSPORT-001=review, existing Arena lock preserved. Isolated queue remains disabled and probe blocked.
- **Updated decision: offline technical integration accepted (both sequential and parallel regression criteria met).** The earlier pending parallel test item is closed. No CI or authenticated end-to-end production test is claimed. Human homologation and operational activation remain separate gates; neither is granted by this review. Do not enable either automation queue, launch pilot, or modify main.
