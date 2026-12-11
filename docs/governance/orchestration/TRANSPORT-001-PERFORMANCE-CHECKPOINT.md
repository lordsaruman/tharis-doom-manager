# TRANSPORT-001 — consolidated technical checkpoint
2026-12-11. Source: user-provided PowerShell output, offline-performance, Node v26.14.0, win32, manifestVerified true, liveNetworkAuthorized false. Both concurrency=1 and 2: exitCode 0, passed13 true. 26 successful test executions; raw TAP files not supplied for this run. Wall times 353.4377 and 337.9161 ms; prior offline run 64117.7493 ms. Prior slowdown not reproduced; root cause unknown. Instrumented package differs from prior package; do not attribute improvement causally.
Each mode reports two process profiles, 13+23 calls per operation. Aggregated totals and maxima (ms):
| Operation | Sequential total | Sequential max | Parallel total | Parallel max |
|---|---:|---:|---:|---:|
| open |20.8945|9.6602|53.9105|11.9112|
| writeFile |4.3278|0.4362|18.3621|6.5659|
| fsync |50.7510|2.6933|142.8890|9.7464|
| close |2.8959|0.1475|11.8394|2.4760|
| rename |12.6627|0.4389|24.1572|1.9150|
| unlink |3.3433|0.1811|5.4306|0.2045|
Totals overlap across processes; not wall time. No durability optimization warranted. Retain fsync, atomic rename, cleanup, exclusive writer and outbox replay. Sequential execution is conservative recommendation, not a production change.
## Integration handoff
Original implementation c2623b1394af833f8e430d23a0f82b3586e1bb05; corrected evidence 38103dc43458d98eeb6a4f97a4f8117052d24d8f. Candidate predicate and six regression cases in TRANSPORT-001-WINDOWS-PARTIAL-REVIEW.md; previous Windows evidence in TRANSPORT-001-WINDOWS-OFFLINE-EVIDENCE.md. Before implementation reconcile current branch HEAD, policy for review locks, and acquire exclusive reservation via CAS. Preserve exact repo/id match, unique repo+branch, alternate review branch only with explicit evidence.branch and valid commit. Retain seven original tests plus six regression tests; verify no instrumentation in functional code; publish actual TAP and hashes, independent review. No Codex invocation in this phase. No new real module request. No activation or human homologation. Functional integration remains pending. Both queues disabled; isolated probe blocked. No reservation changes.

## Definitive offline integration — 2026-12-11

Implemented the reservation predicate on `governance/transport-pilot` at `758a8ac292ae98c18d550306ea57544df88e3e8d`. Same-branch review reservations are valid. Alternate review reservations require the same task ID and repository, the explicit evidence branch and a valid commit SHA. Repository and branch exclusivity remains enforced. Transport durability and read-only behavior are preserved.

Windows Node v26.14.0, fixture-only, sequential Node test runner: 13 passed, 0 failed, exit 0. Five source files, the report and TAP were verified by exact GitHub readback. No push or PR workflow run was returned for this SHA. The task remains in review, pending independent review of this integration. No transport activation, scheduler or model calls.

[Report and hashes](https://github.com/lordsaruman/tharis-doom-manager/blob/758a8ac292ae98c18d550306ea57544df88e3e8d/docs/governance/orchestration/transport/INTEGRATION.md) · [TAP](https://github.com/lordsaruman/tharis-doom-manager/blob/758a8ac292ae98c18d550306ea57544df88e3e8d/docs/governance/orchestration/transport/INTEGRATION.tap)

## Parallel offline rerun — 2026-12-11

Tested commit `758a8ac292ae98c18d550306ea57544df88e3e8d` on Windows with Node v26.14.0 after verifying all five Git blobs. Command: `node --test --test-concurrency=2 --test-reporter=tap transport.test.mjs review.test.mjs`. Result: 13 passed, 0 failed, 0 cancelled or skipped, exit 0, 209.8873 ms reported by TAP. Fixture-only, with simulated readers and no live transport network calls. The functional commit remains unchanged. Task state remains `review`.

[Raw TAP](https://github.com/lordsaruman/tharis-doom-manager/blob/336553313918c1bdec03d71e0d944d7ed0746c7f/docs/governance/orchestration/TRANSPORT-001-PARALLEL-758a8ac.tap)
